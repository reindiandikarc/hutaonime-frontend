<?php
declare(strict_types=1);

require __DIR__ . '/../../app/bootstrap.php';

/**
 * Proxy media same-origin: api/sakuranime-proxy.php?... -> {backend}/api/v1/proxy?...
 *
 * - Hanya GET/HEAD. POST ditolak (405).
 * - Target SELALU {backend}/api/v1/proxy; tidak pernah URL arbitrer.
 * - Hanya query url, headers, k, al, rn yang diteruskan (nilai tidak diubah, k opaque).
 * - Range diteruskan; Content-Type/Range/Length/Disposition/Cache-Control dikembalikan.
 * - Playlist HLS (.m3u8) ditulis ulang: link /api/v1/proxy milik backend -> proxy ini,
 *   sehingga hls.js tidak pernah menyentuh host backend (CSP connect-src 'self').
 * - Redirect tidak diikuti. Verifikasi TLS selalu aktif.
 */

function sakuranime_proxy_fail(int $status, string $msg): never
{
    while (ob_get_level() > 0) {
        @ob_end_clean();
    }
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    echo $msg;
    exit;
}

if (function_exists('wajib_akses_api')) {
    wajib_akses_api('streaming');
}

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method !== 'GET' && $method !== 'HEAD') {
    header('Allow: GET, HEAD');
    sakuranime_proxy_fail(405, 'Method tidak diizinkan');
}
if (!function_exists('curl_init')) {
    sakuranime_proxy_fail(500, 'Ekstensi PHP cURL diperlukan untuk Hutaonime proxy');
}

// Susun ulang query hanya dari parameter yang diizinkan, nilai dipertahankan mentah (tanpa decode/encode ulang).
$allowed = ['url' => true, 'headers' => true, 'k' => true, 'al' => true, 'rn' => true];
$pairs = [];
foreach (explode('&', (string) ($_SERVER['QUERY_STRING'] ?? '')) as $part) {
    if ($part === '') {
        continue;
    }
    $eq = strpos($part, '=');
    $name = urldecode($eq === false ? $part : substr($part, 0, $eq));
    if (!isset($allowed[$name]) || $eq === false) {
        continue;
    }
    $pairs[] = $name . '=' . substr($part, $eq + 1);
}
if (!$pairs) {
    sakuranime_proxy_fail(400, 'Parameter proxy tidak valid');
}

$target = sakuranime_backend_url() . '/api/v1/proxy?' . implode('&', $pairs);

$reqHeaders = [];
$range = $_SERVER['HTTP_RANGE'] ?? '';
if (is_string($range) && preg_match('/^bytes=\d*-\d*(,\s*\d*-\d*)*$/', $range) === 1) {
    $reqHeaders[] = 'Range: ' . $range;
}
// Biarkan backend tahu host publik asli supaya requestPublicBaseURL benar.
$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$xfProto = $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '';
if (is_string($xfProto) && in_array(strtolower($xfProto), ['http', 'https'], true)) {
    $scheme = strtolower($xfProto);
}
$publicHost = (string) ($_SERVER['HTTP_HOST'] ?? '');
if ($publicHost !== '' && preg_match('/^[A-Za-z0-9.\-:\[\]]+$/', $publicHost) === 1) {
    $reqHeaders[] = 'X-Forwarded-Proto: ' . $scheme;
    $reqHeaders[] = 'X-Forwarded-Host: ' . $publicHost;
}

@ignore_user_abort(true);
@set_time_limit(0);
while (ob_get_level() > 0) {
    @ob_end_clean();
}

$ch = curl_init($target);
if ($ch === false) {
    sakuranime_proxy_fail(500, 'curl_init gagal');
}

$forward = [
    'content-type' => 'Content-Type',
    'content-length' => 'Content-Length',
    'content-range' => 'Content-Range',
    'accept-ranges' => 'Accept-Ranges',
    'cache-control' => 'Cache-Control',
    'etag' => 'ETag',
    'last-modified' => 'Last-Modified',
    'content-disposition' => 'Content-Disposition',
];

$status = 200;
$headers = [];          // header upstream yang lolos filter (blok respons terakhir)
$mode = 'undecided';    // undecided | stream | playlist
$buffer = '';
$sent = false;
$maxPlaylist = 5 * 1024 * 1024;

$emitHeaders = static function (bool $dropLength) use (&$status, &$headers): void {
    http_response_code($status);
    foreach ($headers as $name => $value) {
        if ($dropLength && $name === 'Content-Length') {
            continue;
        }
        header($name . ': ' . $value, true);
    }
};

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => false,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_TIMEOUT => 0,
    CURLOPT_BUFFERSIZE => 262144,
    CURLOPT_HTTPHEADER => $reqHeaders,
    CURLOPT_USERAGENT => 'Hutaonime-Proxy/2.0',
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_NOBODY => $method === 'HEAD',
    CURLOPT_HEADERFUNCTION => static function ($c, string $line) use (&$status, &$headers, $forward): int {
        $len = strlen($line);
        $t = trim($line);
        if ($t === '') {
            return $len;
        }
        if (preg_match('#^HTTP/\S+\s+(\d{3})#', $t, $m) === 1) {
            $status = (int) $m[1];
            $headers = []; // blok respons baru (mis. setelah 100 Continue)
            return $len;
        }
        $pos = strpos($t, ':');
        if ($pos !== false) {
            $name = strtolower(trim(substr($t, 0, $pos)));
            if (isset($forward[$name])) {
                $headers[$forward[$name]] = trim(substr($t, $pos + 1));
            }
        }
        return $len;
    },
    CURLOPT_WRITEFUNCTION => static function ($c, string $chunk) use (&$mode, &$buffer, &$sent, &$status, &$headers, $emitHeaders, $maxPlaylist): int {
        $n = strlen($chunk);
        if ($mode === 'undecided') {
            $ct = strtolower($headers['Content-Type'] ?? '');
            $looksPlaylist = $status >= 200 && $status < 300
                && (str_contains($ct, 'mpegurl') || str_starts_with(ltrim($chunk, "\xEF\xBB\xBF \t\r\n"), '#EXTM3U'));
            $mode = $looksPlaylist ? 'playlist' : 'stream';
            if ($mode === 'stream') {
                $emitHeaders(false);
                $sent = true;
            }
        }
        if ($mode === 'playlist') {
            $buffer .= $chunk;
            return strlen($buffer) > $maxPlaylist ? 0 : $n;
        }
        echo $chunk;
        @flush();
        return $n;
    },
]);

sakuranime_apply_curl_tls($ch);

$ok = curl_exec($ch);
$curlError = curl_error($ch);
curl_close($ch);

if ($ok === false) {
    if (!$sent && $mode !== 'playlist') {
        error_log('Hutaonime proxy error: ' . $curlError);
        sakuranime_proxy_fail(502, 'Hutaonime proxy: backend tidak terjangkau');
    }
    if ($mode !== 'playlist') {
        exit; // body sudah mulai dikirim; putus saja
    }
    if (strlen($buffer) > $maxPlaylist) {
        sakuranime_proxy_fail(502, 'Playlist terlalu besar');
    }
}

if ($mode === 'playlist') {
    // PENTING: URI di dalam playlist di-resolve oleh hls.js terhadap URL playlist ini
    // (.../api/sakuranime-proxy.php?...), BUKAN terhadap halaman. Link relatif
    // "api/sakuranime-proxy.php" akan menjadi ".../api/api/sakuranime-proxy.php" (404) dan
    // memunculkan levelLoadError. Jadi tulis sebagai path absolut-origin milik skrip ini.
    $selfPath = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
    if ($selfPath === '' || $selfPath[0] !== '/' || preg_match('#^[A-Za-z0-9/_.~%\-]+$#', $selfPath) !== 1) {
        // Fallback aman: nama file saja, ter-resolve ke folder yang sama dengan playlist.
        $selfPath = basename((string) ($_SERVER['SCRIPT_NAME'] ?? 'sakuranime-proxy.php'));
    }
    $lines = preg_split('/\r\n|\n|\r/', $buffer) ?: [];
    foreach ($lines as $i => $ln) {
        if ($ln === '') {
            continue;
        }
        if ($ln[0] === '#') {
            $lines[$i] = preg_replace_callback('/URI="([^"]*)"/', static function (array $m) use ($selfPath): string {
                return 'URI="' . sakuranime_rewrite_proxy_urls($m[1], $selfPath) . '"';
            }, $ln) ?? $ln;
        } else {
            $lines[$i] = (string) sakuranime_rewrite_proxy_urls(trim($ln), $selfPath);
        }
    }
    $out = implode("\n", $lines);
    $headers['Content-Type'] = 'application/vnd.apple.mpegurl';
    $headers['Cache-Control'] = 'no-store';
    unset($headers['Content-Range'], $headers['ETag'], $headers['Last-Modified']);
    $emitHeaders(true);
    header('Content-Length: ' . strlen($out), true);
    if ($method !== 'HEAD') {
        echo $out;
    }
    exit;
}

if (!$sent) {
    // Tanpa body (HEAD, 204, 304, atau error tanpa isi): kirim status + header saja.
    $emitHeaders(false);
}
