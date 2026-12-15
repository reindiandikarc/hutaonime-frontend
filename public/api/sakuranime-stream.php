<?php
declare(strict_types=1);

require __DIR__ . '/../../app/bootstrap.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if (function_exists('wajib_akses_api')) {
    wajib_akses_api('streaming');
}

if (strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET')) !== 'GET') {
    header('Allow: GET');
    sakuranime_respond(['ok' => false, 'error' => 'Hanya GET'], 405);
}

function sakuranime_respond(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/** Status HTTP untuk error backend: 4xx dipertahankan, selain itu 502. */
function sakuranime_upstream_status(array $res): int
{
    $s = (int) ($res['status'] ?? 0);
    return in_array($s, [400, 404, 429], true) ? $s : 502;
}

function sakuranime_param(string $key): string
{
    $v = $_GET[$key] ?? '';
    return is_scalar($v) ? trim((string) $v) : '';
}

function sakuranime_anime_id(): int
{
    $id = sakuranime_param('animeId');
    if ($id === '' || !ctype_digit($id) || (int) $id < 1) {
        sakuranime_respond(['ok' => false, 'error' => 'animeId harus angka positif'], 400);
    }
    return (int) $id;
}

function sakuranime_lang(): string
{
    return sakuranime_param('lang') === 'dub' ? 'dub' : 'sub';
}

function sakuranime_bool(string $key): bool
{
    return in_array(strtolower(sakuranime_param($key)), ['1', 'true', 'yes'], true);
}

function sakuranime_clean_token(string $v, int $max = 64): string
{
    $v = substr($v, 0, $max);
    return preg_match('/^[A-Za-z0-9._:\-]*$/', $v) === 1 ? $v : '';
}

/** Ambil param yang harus ada di daftar putih; kosong bila tidak cocok. */
function sakuranime_enum(string $key, array $allowed): string
{
    $v = strtoupper(sakuranime_param($key));
    return in_array($v, $allowed, true) ? $v : '';
}

$action = sakuranime_param('action') ?: 'list';

try {
    switch ($action) {
        case 'list': {
            $res = sakuranime_anilist(sakuranime_trending_query(), ['page' => 1, 'perPage' => 24]);
            [$items, , $err] = sakuranime_extract_page($res);
            if ($err !== null) {
                sakuranime_respond(['ok' => false, 'error' => $err, 'items' => []], sakuranime_upstream_status($res));
            }
            sakuranime_respond(['ok' => true, 'items' => $items]);
        }

        case 'search': {
            $query = trim(preg_replace('/\s+/u', ' ', sakuranime_param('query')) ?? '');
            if (function_exists('mb_substr')) {
                $query = mb_substr($query, 0, 120);
            }
            $page = max(1, min(500, (int) sakuranime_param('page') ?: 1));
            $perPage = max(1, min(50, (int) sakuranime_param('perPage') ?: 24));
            if ($query === '') {
                sakuranime_respond(['ok' => false, 'error' => 'query wajib diisi', 'items' => []], 400);
            }
            $res = sakuranime_anilist(sakuranime_search_query(), ['page' => $page, 'perPage' => $perPage, 'search' => $query]);
            [$items, $pageInfo, $err] = sakuranime_extract_page($res);
            if ($err !== null) {
                sakuranime_respond(['ok' => false, 'error' => $err, 'items' => []], sakuranime_upstream_status($res));
            }
            sakuranime_respond(['ok' => true, 'items' => $items, 'pageInfo' => $pageInfo ?? new stdClass()]);
        }

        case 'browse': {
            $page = max(1, min(500, (int) sakuranime_param('page') ?: 1));
            $perPage = max(1, min(50, (int) sakuranime_param('perPage') ?: 24));
            $vars = ['page' => $page, 'perPage' => $perPage];

            $query = trim(preg_replace('/\s+/u', ' ', sakuranime_param('query')) ?? '');
            if (function_exists('mb_substr')) {
                $query = mb_substr($query, 0, 120);
            }
            $sort = sakuranime_enum('sort', SAKURANIME_SORTS) ?: ($query !== '' ? 'SEARCH_MATCH' : 'POPULARITY_DESC');
            if ($query !== '') {
                $vars['search'] = $query;
            } elseif ($sort === 'SEARCH_MATCH') {
                $sort = 'POPULARITY_DESC';
            }
            $vars['sort'] = [$sort];

            $genre = sakuranime_param('genre');
            if ($genre !== '' && preg_match('/^[A-Za-z][A-Za-z\- ]{0,29}$/', $genre) === 1) {
                $vars['genre'] = $genre;
            }
            if (($f = sakuranime_enum('format', SAKURANIME_FORMATS)) !== '') {
                $vars['format'] = $f;
            }
            if (($st = sakuranime_enum('status', SAKURANIME_STATUSES)) !== '') {
                $vars['status'] = $st;
            }
            if (($se = sakuranime_enum('season', SAKURANIME_SEASONS)) !== '') {
                $vars['season'] = $se;
            }
            $year = (int) sakuranime_param('year');
            if ($year >= 1960 && $year <= 2100) {
                $vars['seasonYear'] = $year;
            }

            $res = sakuranime_anilist(sakuranime_browse_query(), $vars);
            [$items, $pageInfo, $err] = sakuranime_extract_page($res);
            if ($err !== null) {
                sakuranime_respond(['ok' => false, 'error' => $err, 'items' => []], sakuranime_upstream_status($res));
            }
            sakuranime_respond(['ok' => true, 'items' => $items, 'pageInfo' => $pageInfo ?? new stdClass()]);
        }

        case 'detail': {
            $id = sakuranime_anime_id();
            $res = sakuranime_anilist(sakuranime_detail_query(), ['id' => $id]);
            if (!$res['ok']) {
                sakuranime_respond(['ok' => false, 'error' => $res['error']], sakuranime_upstream_status($res));
            }
            $media = $res['data']['data']['Media'] ?? null;
            if (!is_array($media)) {
                $first = $res['data']['errors'][0]['message'] ?? 'Anime tidak ditemukan';
                sakuranime_respond(['ok' => false, 'error' => is_string($first) ? $first : 'Anime tidak ditemukan'], 404);
            }
            if (!empty($media['isAdult'])) {
                sakuranime_respond(['ok' => false, 'error' => 'Anime ini tidak tersedia di Hutaonime'], 404);
            }
            sakuranime_respond(['ok' => true, 'media' => $media]);
        }

        case 'schedule': {
            $from = (int) sakuranime_param('from');
            $to = (int) sakuranime_param('to');
            $now = time();
            if ($from < 1 || $to <= $from) {
                $from = $now - 3600;
                $to = $now + 86400;
            }
            // Batasi rentang maksimal 8 hari supaya satu request tidak membebani AniList.
            $to = min($to, $from + 8 * 86400);
            $page = max(1, min(20, (int) sakuranime_param('page') ?: 1));
            $res = sakuranime_anilist(sakuranime_schedule_query(), ['page' => $page, 'perPage' => 50, 'from' => $from, 'to' => $to]);
            if (!$res['ok']) {
                sakuranime_respond(['ok' => false, 'error' => $res['error'], 'items' => []], sakuranime_upstream_status($res));
            }
            $pg = $res['data']['data']['Page'] ?? null;
            if (!is_array($pg)) {
                sakuranime_respond(['ok' => false, 'error' => 'Respons jadwal tidak valid', 'items' => []], 502);
            }
            $items = [];
            foreach (is_array($pg['airingSchedules'] ?? null) ? $pg['airingSchedules'] : [] as $row) {
                if (is_array($row) && is_array($row['media'] ?? null) && empty($row['media']['isAdult'])) {
                    $items[] = $row;
                }
            }
            sakuranime_respond(['ok' => true, 'items' => $items, 'pageInfo' => $pg['pageInfo'] ?? new stdClass()]);
        }

        case 'anime': {
            $id = sakuranime_anime_id();
            $res = sakuranime_http_json('GET', '/api/v1/anime/' . $id, null, 30);
            if (!$res['ok']) {
                sakuranime_respond(['ok' => false, 'error' => $res['error']], sakuranime_upstream_status($res));
            }
            sakuranime_respond(['ok' => true, 'anime' => sakuranime_rewrite_proxy_urls($res['data'])]);
        }

        case 'episodes': {
            $id = sakuranime_anime_id();
            $res = sakuranime_http_json('GET', '/api/v1/anime/' . $id . '/episodes', null, 30);
            if (!$res['ok']) {
                sakuranime_respond(['ok' => false, 'error' => $res['error'], 'episodes' => []], sakuranime_upstream_status($res));
            }
            $d = $res['data'] ?? [];
            // Backend bisa mengirim {"episodes":[...]} atau array langsung.
            $eps = isset($d['episodes']) && is_array($d['episodes']) ? $d['episodes'] : (($d === [] || array_keys($d) === range(0, count($d) - 1)) ? $d : []);
            sakuranime_respond(['ok' => true, 'episodes' => sakuranime_rewrite_proxy_urls($eps)]);
        }

        case 'servers': {
            $id = sakuranime_anime_id();
            $episode = max(1, (int) sakuranime_param('episode') ?: 1);
            $qs = ['animeId' => $id, 'episode' => $episode, 'lang' => sakuranime_lang()];
            $provider = sakuranime_clean_token(sakuranime_param('provider'));
            if ($provider !== '') {
                $qs['provider'] = $provider;
            }
            if (sakuranime_bool('refresh')) {
                $qs['refresh'] = '1';
            }
            $genres = sakuranime_param('genres');
            if ($genres !== '') {
                $qs['genres'] = substr($genres, 0, 200);
            }
            $res = sakuranime_http_json('GET', '/api/v1/servers?' . http_build_query($qs), null, 45);
            if (!$res['ok']) {
                sakuranime_respond(['ok' => false, 'error' => $res['error'], 'servers' => []], sakuranime_upstream_status($res));
            }
            $servers = sakuranime_rewrite_proxy_urls($res['data']);
            // Hutaonime: provider "anipm" (ani.pm) disuntiki watermark "THIS SITE IS
            // FAKE / Watch free on ani.pm" oleh situs itu sendiri di video/embed-nya.
            // Disembunyikan dari daftar server supaya tidak pernah dipilih user.
            if (is_array($servers)) {
                $servers = array_values(array_filter($servers, static function ($sv): bool {
                    return !(is_array($sv) && sakuranime_is_anipm_server($sv));
                }));
            }
            sakuranime_respond(['ok' => true, 'servers' => $servers]);
        }

        case 'stream': {
            // Fallback non-anipm (lihat bawah) bisa memanggil backend beberapa kali
            // berurutan; naikkan batas waktu eksekusi skrip supaya tidak terpotong
            // sebelum provider terakhir sempat dicoba. no-op bila dimatikan hosting.
            @set_time_limit(120);
            $id = sakuranime_anime_id();
            $episode = (int) sakuranime_param('episode');
            if ($episode < 1) {
                sakuranime_respond(['ok' => false, 'error' => 'episode wajib diisi (mulai dari 1)'], 400);
            }
            $quality = sakuranime_clean_token(sakuranime_param('quality'), 16) ?: 'auto';
            $lang = sakuranime_lang();
            $refresh = sakuranime_bool('refresh');
            $slug = sakuranime_clean_token(sakuranime_param('slug'), 160);
            $explicitProvider = sakuranime_clean_token(sakuranime_param('provider'));

            $makePayload = static function (string $provider = '') use ($id, $episode, $lang, $quality, $refresh, $slug): array {
                $p = [
                    'animeId' => $id,
                    'episode' => $episode,
                    'lang' => $lang,
                    'quality' => $quality,
                    'refresh' => $refresh,
                ];
                if ($provider !== '') {
                    $p['provider'] = $provider;
                }
                if ($slug !== '') {
                    $p['slug'] = $slug;
                }
                return $p;
            };

            $hasPlayable = static function (array $stream): bool {
                return (bool) array_filter($stream['sources'], static fn(array $s): bool => $s['playable'])
                    || (bool) array_filter($stream['servers'], static fn(array $sv): bool => (bool) array_filter($sv['sources'], static fn(array $s): bool => $s['playable']));
            };

            if ($explicitProvider !== '') {
                // Provider diminta eksplisit (mis. dari dropdown server) — hormati pilihan,
                // termasuk bila itu anipm/mochi/daifuku.
                $res = sakuranime_http_json('POST', '/api/v1/stream', $makePayload($explicitProvider), 50);
                if (!$res['ok']) {
                    sakuranime_respond(['ok' => false, 'error' => $res['error'], 'stream' => ['sources' => []]], sakuranime_upstream_status($res));
                }
                $stream = sakuranime_norm_stream($res['data'] ?? []);
                if (!$hasPlayable($stream)) {
                    sakuranime_respond([
                        'ok' => false,
                        'error' => 'Backend tidak mengirim sumber yang bisa diputar (HLS/MP4) untuk episode ini.',
                        'stream' => $stream,
                    ], 404);
                }
                sakuranime_respond(['ok' => true, 'stream' => $stream]);
            }

            // Tidak ada provider eksplisit: JANGAN panggil backend tanpa provider
            // (auto), karena urutan fallback bawaan backend menaruh "anipm" di
            // posisi pertama — ani.pm menyuntik watermark "THIS SITE IS FAKE /
            // Watch free on ani.pm" ke videonya sendiri. Coba tiap provider LAIN
            // secara eksplisit dan berurutan sampai dapat yang punya sumber
            // playable; anipm hanya dicoba sebagai upaya paling terakhir bila
            // semua provider lain gagal, supaya user tetap kebagian tontonan
            // walau tidak ideal. Timeout per percobaan dipersingkat (bukan 50
            // detik) dan daftar dibatasi supaya total waktu tunggu tetap wajar
            // walau beberapa provider pertama gagal/lambat.
            $fallbackOrder = ['kaa', 'flixcloud', 'megavid', 'anv', 'anikoto'];
            $perTryTimeout = 12;
            $lastRes = null;
            $lastStream = null;
            foreach ($fallbackOrder as $prov) {
                $res = sakuranime_http_json('POST', '/api/v1/stream', $makePayload($prov), $perTryTimeout);
                $lastRes = $res;
                if (!$res['ok']) {
                    continue; // provider ini gagal/tidak ada sumber, coba berikutnya
                }
                $stream = sakuranime_norm_stream($res['data'] ?? []);
                $lastStream = $stream;
                if ($hasPlayable($stream)) {
                    sakuranime_respond(['ok' => true, 'stream' => $stream]);
                }
            }

            // Semua provider non-anipm gagal: upaya terakhir, coba anipm secara
            // eksplisit (lebih baik ada tontonan berwatermark daripada tidak ada
            // sama sekali).
            $res = sakuranime_http_json('POST', '/api/v1/stream', $makePayload('anipm'), $perTryTimeout);
            if (!$res['ok']) {
                $fallback = $lastRes ?? $res;
                sakuranime_respond(['ok' => false, 'error' => $fallback['error'], 'stream' => ['sources' => []]], sakuranime_upstream_status($fallback));
            }
            $stream = sakuranime_norm_stream($res['data'] ?? []);
            if (!$hasPlayable($stream)) {
                sakuranime_respond([
                    'ok' => false,
                    'error' => 'Backend tidak mengirim sumber yang bisa diputar (HLS/MP4) untuk episode ini.',
                    'stream' => $lastStream ?? $stream,
                ], 404);
            }
            sakuranime_respond(['ok' => true, 'stream' => $stream]);
        }

        default:
            sakuranime_respond(['ok' => false, 'error' => 'action tidak dikenal'], 404);
    }
} catch (Throwable $err) {
    error_log('Hutaonime API error: ' . $err->getMessage());
    sakuranime_respond(['ok' => false, 'error' => 'Hutaonime gagal memproses permintaan'], 500);
}
