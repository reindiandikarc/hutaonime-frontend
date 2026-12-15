<?php
declare(strict_types=1);

/**
 * Hutaonime — integrasi backend Aniraku untuk Ekskul Jepang (ditulis ulang).
 *
 * Kontrak: Aniraku-Backend-main (tidak diubah).
 *   POST /api/v1/anilist   GET /api/v1/anime/{id}   GET /api/v1/anime/{id}/episodes
 *   POST /api/v1/stream    GET /api/v1/servers      GET /api/v1/proxy
 *
 * URL backend (urutan): SAKURANIME_BACKEND_URL, ANIRAKU_BACKEND_URL,
 * $config['sakuranime_backend_url'], $config['aniraku_backend_url'],
 * $config['sakuranime.backend_url'], default http://127.0.0.1:43211.
 *
 * Tidak ada secret di file ini. TLS verification TIDAK PERNAH dimatikan.
 */

const SAKURANIME_BRAND = 'Hutaonime';
const SAKURANIME_PROXY_PATH = '/api/v1/proxy';
const SAKURANIME_LOCAL_PROXY = 'api/sakuranime-proxy.php';

/** Baca nilai config tanpa error bila config() belum dimuat. */
function sakuranime_cfg(string $key): ?string
{
    if (!function_exists('config')) {
        return null;
    }
    $v = config($key);
    return is_string($v) && trim($v) !== '' ? trim($v) : null;
}

function sakuranime_env(string $key): ?string
{
    $v = getenv($key);
    return is_string($v) && trim($v) !== '' ? trim($v) : null;
}

function sakuranime_backend_url(): string
{
    $url = sakuranime_env('SAKURANIME_BACKEND_URL')
        ?? sakuranime_env('ANIRAKU_BACKEND_URL')
        ?? sakuranime_cfg('sakuranime_backend_url')
        ?? sakuranime_cfg('aniraku_backend_url')
        ?? sakuranime_cfg('sakuranime.backend_url')
        ?? 'http://127.0.0.1:43211';
    return rtrim($url, '/');
}

function sakuranime_backend_host(): string
{
    $host = parse_url(sakuranime_backend_url(), PHP_URL_HOST);
    return is_string($host) ? strtolower($host) : '';
}

function sakuranime_backend_port(): int
{
    $parts = parse_url(sakuranime_backend_url());
    if (!is_array($parts)) {
        return 0;
    }
    if (isset($parts['port'])) {
        return (int) $parts['port'];
    }
    return (($parts['scheme'] ?? 'http') === 'https') ? 443 : 80;
}

/** Path CA bundle untuk cURL (explicit -> app/ca/ca-bundle.pem). */
function sakuranime_ca_info(): ?string
{
    $explicit = sakuranime_env('SAKURANIME_CAINFO') ?? sakuranime_env('CURL_CA_BUNDLE') ?? sakuranime_cfg('sakuranime_cainfo');
    if ($explicit !== null && is_file($explicit)) {
        return $explicit;
    }
    $bundled = __DIR__ . '/ca/ca-bundle.pem';
    return is_file($bundled) ? $bundled : null;
}

/**
 * Terapkan TLS aman ke handle cURL. Verifikasi sertifikat selalu aktif.
 * @param \CurlHandle $ch
 */
function sakuranime_apply_curl_tls($ch): void
{
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
    $ca = sakuranime_ca_info();
    if ($ca !== null) {
        curl_setopt($ch, CURLOPT_CAINFO, $ca);
    }
    if (is_dir('/etc/ssl/certs')) {
        curl_setopt($ch, CURLOPT_CAPATH, '/etc/ssl/certs');
    }
}

/**
 * Klien JSON ke backend. Mengembalikan:
 *   ['ok'=>bool, 'status'=>int, 'data'=>array|null, 'error'=>string|null]
 * Error backend (400/404/429/502, {"error":...}) diteruskan apa adanya.
 *
 * @param array<string,mixed>|null $payload
 * @return array{ok:bool,status:int,data:?array,error:?string}
 */
function sakuranime_http_json(string $method, string $path, ?array $payload = null, int $timeout = 45): array
{
    if (!function_exists('curl_init')) {
        return ['ok' => false, 'status' => 0, 'data' => null, 'error' => 'Ekstensi PHP cURL tidak aktif'];
    }
    $url = sakuranime_backend_url() . $path;
    // Batasi total waktu supaya PHP sempat membalas JSON berisi alasan galat. Tanpa batas ini backend yang
    // mati/lambat membuat hosting memutus lebih dulu dan pengunjung hanya melihat "HTTP 502" tanpa keterangan.
    $timeout = max(5, min($timeout, 28));
    $headers = ['Accept: application/json'];
    $body = null;
    if ($payload !== null) {
        $body = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($body === false) {
            return ['ok' => false, 'status' => 0, 'data' => null, 'error' => 'Payload tidak valid'];
        }
        $headers[] = 'Content-Type: application/json; charset=utf-8';
    }

    $ch = curl_init($url);
    if ($ch === false) {
        return ['ok' => false, 'status' => 0, 'data' => null, 'error' => 'curl_init gagal'];
    }
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => min(6, $timeout),
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CUSTOMREQUEST => strtoupper($method),
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_USERAGENT => 'Hutaonime/2.0',
    ]);
    sakuranime_apply_curl_tls($ch);
    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    }
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if (!is_string($raw)) {
        $msg = $curlErr !== '' ? 'Backend tidak terjangkau: ' . $curlErr : 'Backend tidak terjangkau';
        return ['ok' => false, 'status' => $status, 'data' => null, 'error' => $msg];
    }

    $decoded = json_decode($raw, true);
    $data = is_array($decoded) ? $decoded : null;
    $ok = $status >= 200 && $status < 300 && $data !== null;

    $error = null;
    if (!$ok) {
        if (is_array($data)) {
            $e = $data['error'] ?? $data['message'] ?? null;
            if (is_array($e)) {
                $e = $e['message'] ?? json_encode($e, JSON_UNESCAPED_UNICODE);
            }
            $error = is_string($e) && $e !== '' ? $e : null;
        }
        if ($error === null) {
            $error = $status >= 200 && $status < 300 ? 'Respons backend bukan JSON' : 'Backend membalas HTTP ' . $status;
        } elseif ($status >= 400) {
            $error .= ' (HTTP ' . $status . ')';
        }
    }
    return ['ok' => $ok, 'status' => $status, 'data' => $data, 'error' => $error];
}

/**
 * POST /api/v1/anilist.
 * @param array<string,mixed> $variables
 */
function sakuranime_anilist(string $query, array $variables = []): array
{
    return sakuranime_http_json('POST', '/api/v1/anilist', [
        'query' => $query,
        'variables' => (object) $variables,
    ], 30);
}

/**
 * Ubah link /api/v1/proxy milik backend menjadi proxy same-origin.
 * - Tidak membungkus dua kali (link yang sudah api/sakuranime-proxy.php dibiarkan).
 * - Tidak pernah menghasilkan link 127.0.0.1 / host backend ke browser.
 * - Hanya path persis /api/v1/proxy dari host backend (atau relatif) yang ditulis ulang.
 */
function sakuranime_rewrite_proxy_urls(mixed $value, string $local = SAKURANIME_LOCAL_PROXY): mixed
{
    if (is_array($value)) {
        $out = [];
        foreach ($value as $k => $v) {
            $out[$k] = sakuranime_rewrite_proxy_urls($v, $local);
        }
        return $out;
    }
    if (!is_string($value) || $value === '') {
        return $value;
    }
    if (str_starts_with($value, $local)) {
        return $value; // sudah di-rewrite
    }

    $parts = parse_url($value);
    if (!is_array($parts)) {
        return $value;
    }
    $path = (string) ($parts['path'] ?? '');
    if ($path !== SAKURANIME_PROXY_PATH) {
        return $value;
    }
    $host = strtolower((string) ($parts['host'] ?? ''));
    $isRelative = $host === '' && !isset($parts['scheme']);
    if (!$isRelative) {
        // Absolut: terima host backend, atau host lain yang menunjuk /api/v1/proxy
        // (backend di belakang reverse proxy bisa memakai host publik berbeda).
        if (!in_array($parts['scheme'] ?? '', ['http', 'https'], true)) {
            return $value;
        }
    }
    $q = (string) ($parts['query'] ?? '');
    return $local . ($q !== '' ? '?' . $q : '');
}

/** Normalisasi satu Subtitle: url/URL -> url. */
function sakuranime_norm_subtitle(mixed $s): ?array
{
    if (!is_array($s)) {
        return null;
    }
    $url = $s['url'] ?? $s['URL'] ?? null;
    if (!is_string($url) || $url === '') {
        return null;
    }
    return [
        'url' => $url,
        'lang' => is_string($s['lang'] ?? null) ? $s['lang'] : '',
        'label' => is_string($s['label'] ?? null) ? $s['label'] : '',
    ];
}

/** Normalisasi Source dan tandai playable. */
function sakuranime_norm_source(mixed $s): ?array
{
    if (!is_array($s)) {
        return null;
    }
    $url = $s['url'] ?? $s['URL'] ?? null;
    if (!is_string($url) || $url === '') {
        return null;
    }
    $type = strtolower(is_string($s['type'] ?? null) ? $s['type'] : '');
    $verification = strtolower(is_string($s['verification'] ?? null) ? $s['verification'] : '');
    $path = (string) parse_url($url, PHP_URL_PATH);
    // Link proxy tidak membawa ekstensi; percaya type dari backend.
    $isHls = $type === 'hls' || ($type === '' && preg_match('/\.m3u8$/i', $path) === 1);
    $isMp4 = $type === 'mp4' || ($type === '' && preg_match('/\.mp4$/i', $path) === 1);
    $playable = ($isHls || $isMp4) && $verification !== 'dead' && $type !== 'embed';

    $subs = [];
    foreach (is_array($s['subtitles'] ?? null) ? $s['subtitles'] : [] as $sub) {
        $n = sakuranime_norm_subtitle($sub);
        if ($n !== null) {
            $subs[] = $n;
        }
    }
    return [
        'url' => $url,
        'type' => $type,
        'quality' => is_string($s['quality'] ?? null) ? $s['quality'] : '',
        'verification' => $verification,
        'subtitles' => $subs,
        'playable' => $playable,
    ];
}

/** @return list<array<string,mixed>> */
function sakuranime_norm_sources(mixed $list): array
{
    $out = [];
    foreach (is_array($list) ? $list : [] as $s) {
        $n = sakuranime_norm_source($s);
        if ($n !== null) {
            $out[] = $n;
        }
    }
    return $out;
}

/** @return list<array{url:string,label:string}> */
function sakuranime_norm_downloads(mixed $list): array
{
    $out = [];
    foreach (is_array($list) ? $list : [] as $d) {
        if (is_array($d) && is_string($d['url'] ?? null) && $d['url'] !== '') {
            $out[] = ['url' => $d['url'], 'label' => is_string($d['label'] ?? null) ? $d['label'] : 'Download'];
        }
    }
    return $out;
}

function sakuranime_norm_skip(mixed $t): ?array
{
    if (!is_array($t)) {
        return null;
    }
    $start = $t['start'] ?? null;
    $end = $t['end'] ?? null;
    if (!is_numeric($start) && !is_numeric($end)) {
        return null;
    }
    return ['start' => is_numeric($start) ? (float) $start : 0.0, 'end' => is_numeric($end) ? (float) $end : 0.0];
}

/**
 * Normalisasi StreamResult dari backend (sudah-rewrite proxy dulu).
 * @param array<string,mixed> $raw
 */
function sakuranime_norm_stream(array $raw): array
{
    $raw = sakuranime_rewrite_proxy_urls($raw);
    $servers = [];
    foreach (is_array($raw['servers'] ?? null) ? $raw['servers'] : [] as $sv) {
        if (!is_array($sv)) {
            continue;
        }
        $servers[] = [
            'name' => is_string($sv['name'] ?? null) ? $sv['name'] : '',
            'provider' => is_string($sv['provider'] ?? null) ? $sv['provider'] : '',
            'lang' => is_string($sv['lang'] ?? null) ? $sv['lang'] : '',
            'sources' => sakuranime_norm_sources($sv['sources'] ?? []),
            'downloads' => sakuranime_norm_downloads($sv['downloads'] ?? []),
        ];
    }
    $qualities = [];
    foreach (is_array($raw['qualities'] ?? null) ? $raw['qualities'] : [] as $q) {
        if (is_string($q) || is_int($q)) {
            $qualities[] = (string) $q;
        }
    }
    return [
        'sources' => sakuranime_norm_sources($raw['sources'] ?? []),
        // Header upstream tidak dikirim ke browser: proxy backend sudah menyegelnya di token k.
        'qualities' => $qualities,
        'servers' => $servers,
        'downloads' => sakuranime_norm_downloads($raw['downloads'] ?? []),
        'intro' => sakuranime_norm_skip($raw['intro'] ?? null),
        'outro' => sakuranime_norm_skip($raw['outro'] ?? null),
    ];
}

const SAKURANIME_MEDIA_FIELDS = 'id idMal title { romaji english native userPreferred } coverImage { large extraLarge color } bannerImage '
    . 'episodes duration status format season seasonYear averageScore popularity genres description(asHtml: false) '
    . 'nextAiringEpisode { airingAt episode timeUntilAiring }';

/** Field ringkas untuk baris relasi/rekomendasi. */
const SAKURANIME_MINI_FIELDS = 'id title { romaji english userPreferred } coverImage { large color } format status episodes averageScore seasonYear isAdult';

/** Nilai enum yang diizinkan (daftar putih) untuk query browse. */
const SAKURANIME_SORTS = ['TRENDING_DESC', 'POPULARITY_DESC', 'SCORE_DESC', 'START_DATE_DESC', 'UPDATED_AT_DESC', 'FAVOURITES_DESC', 'TITLE_ROMAJI', 'SEARCH_MATCH'];
const SAKURANIME_FORMATS = ['TV', 'TV_SHORT', 'MOVIE', 'SPECIAL', 'OVA', 'ONA', 'MUSIC'];
const SAKURANIME_STATUSES = ['RELEASING', 'FINISHED', 'NOT_YET_RELEASED', 'CANCELLED', 'HIATUS'];
const SAKURANIME_SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];

/** Query trending. */
function sakuranime_trending_query(): string
{
    return 'query SakuranimeTrending($page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { '
        . 'media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ' . SAKURANIME_MEDIA_FIELDS . ' } } }';
}

/** Query pencarian sesuai MD. */
function sakuranime_search_query(): string
{
    return 'query SakuranimeSearch($page: Int, $perPage: Int, $search: String) { Page(page: $page, perPage: $perPage) { '
        . 'pageInfo { total lastPage hasNextPage currentPage perPage } '
        . 'media(type: ANIME, search: $search, sort: SEARCH_MATCH, isAdult: false) { ' . SAKURANIME_MEDIA_FIELDS . ' } } }';
}

/** Query jelajah: urutan, genre, format, status, musim/tahun, dan pencarian (semua opsional). */
function sakuranime_browse_query(): string
{
    return 'query SakuranimeBrowse($page: Int, $perPage: Int, $sort: [MediaSort], $genre: String, $format: MediaFormat, '
        . '$status: MediaStatus, $search: String, $season: MediaSeason, $seasonYear: Int) { Page(page: $page, perPage: $perPage) { '
        . 'pageInfo { total lastPage hasNextPage currentPage perPage } '
        . 'media(type: ANIME, isAdult: false, sort: $sort, genre: $genre, format: $format, status: $status, search: $search, '
        . 'season: $season, seasonYear: $seasonYear) { ' . SAKURANIME_MEDIA_FIELDS . ' } } }';
}

/** Query detail satu anime (info lengkap, relasi, rekomendasi). */
function sakuranime_detail_query(): string
{
    return 'query SakuranimeDetail($id: Int) { Media(id: $id, type: ANIME) { ' . SAKURANIME_MEDIA_FIELDS . ' isAdult source '
        . 'trailer { id site } studios(isMain: true) { nodes { name } } synonyms '
        . 'startDate { year month day } endDate { year month day } '
        . 'relations { edges { relationType(version: 2) node { ' . SAKURANIME_MINI_FIELDS . ' type } } } '
        . 'recommendations(perPage: 12, sort: RATING_DESC) { nodes { mediaRecommendation { ' . SAKURANIME_MINI_FIELDS . ' } } } } }';
}

/** Query jadwal tayang pada rentang waktu (unix detik). */
function sakuranime_schedule_query(): string
{
    return 'query SakuranimeSchedule($page: Int, $perPage: Int, $from: Int, $to: Int) { Page(page: $page, perPage: $perPage) { '
        . 'pageInfo { hasNextPage currentPage } '
        . 'airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) { id episode airingAt '
        . 'media { id title { romaji english userPreferred } coverImage { large color } format isAdult averageScore } } } }';
}

/**
 * Ambil Page dari respons AniList (data.Page). Kembalikan [items, pageInfo, error].
 * @param array{ok:bool,status:int,data:?array,error:?string} $res
 * @return array{0:list<array>,1:?array,2:?string}
 */
function sakuranime_extract_page(array $res): array
{
    if (!$res['ok']) {
        return [[], null, $res['error'] ?? 'AniList tidak tersedia'];
    }
    $data = $res['data'] ?? [];
    if (!empty($data['errors']) && is_array($data['errors'])) {
        $first = $data['errors'][0]['message'] ?? 'AniList error';
        return [[], null, is_string($first) ? $first : 'AniList error'];
    }
    $page = $data['data']['Page'] ?? null;
    if (!is_array($page)) {
        return [[], null, 'Respons AniList tidak memiliki data.Page'];
    }
    $items = [];
    foreach (is_array($page['media'] ?? null) ? $page['media'] : [] as $m) {
        if (is_array($m) && isset($m['id'])) {
            $items[] = $m;
        }
    }
    return [$items, is_array($page['pageInfo'] ?? null) ? $page['pageInfo'] : null, null];
}

/**
 * True bila entri server dari /api/v1/servers berasal dari provider anipm
 * (ani.pm). Dicek dari field provider ("anipm") dan dari nama server tema
 * manis milik anipm (Warabi/Daifuku/Nama) untuk jaga-jaga bila field
 * provider tidak terisi.
 * @param array<string,mixed> $sv
 */
function sakuranime_is_anipm_server(array $sv): bool
{
    $provider = strtolower(is_string($sv['provider'] ?? null) ? $sv['provider'] : '');
    if ($provider === 'anipm') {
        return true;
    }
    $name = strtolower(is_string($sv['name'] ?? null) ? $sv['name'] : '');
    return in_array($name, ['warabi', 'daifuku', 'nama'], true);
}

/** Daftar trending untuk kompatibilitas halaman lain. */
function ambil_daftar_streaming(): array
{
    [$media] = sakuranime_extract_page(sakuranime_anilist(sakuranime_trending_query(), ['page' => 1, 'perPage' => 24]));
    $out = [];
    foreach ($media as $m) {
        $t = is_array($m['title'] ?? null) ? $m['title'] : [];
        $c = is_array($m['coverImage'] ?? null) ? $m['coverImage'] : [];
        $out[] = [
            'id' => (string) $m['id'],
            'judul' => (string) ($t['userPreferred'] ?? $t['english'] ?? $t['romaji'] ?? $t['native'] ?? ''),
            'episode' => $m['episodes'] ?? null,
            'thumbnail' => (string) ($c['extraLarge'] ?? $c['large'] ?? ''),
            'durasi' => null,
            'status' => $m['status'] ?? null,
            'format' => $m['format'] ?? null,
            'skor' => $m['averageScore'] ?? null,
        ];
    }
    return $out;
}

function ambil_detail_streaming(string $id): ?array
{
    if (!ctype_digit($id)) {
        return null;
    }
    $res = sakuranime_http_json('GET', '/api/v1/anime/' . rawurlencode($id), null, 30);
    return $res['ok'] ? $res['data'] : null;
}

function url_pemutar_streaming(string $id): ?string
{
    return ctype_digit($id) ? url('streaming', ['animeId' => $id]) : null;
}
