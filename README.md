# Hutaonime Frontend

Frontend streaming anime berbasis PHP + JavaScript (tanpa build step) yang dirancang untuk dipasangkan dengan backend **Aniraku**. Repo ini berisi **bagian streaming anime secara keseluruhan**: tampilan (UI), klien pemutar, endpoint API same-origin (PHP), dan format respons yang dipakai UI.

> Fokus repo ini adalah layer frontend/bridge streaming. Backend pemutar/metadata ada di repo backend Aniraku (lihat bagian [Backend](#backend)).

## Fitur tampilan (UI)

- Single-page app (routing hash `#/...`) dengan nuansa dark/light/system theme.
- Halaman beranda/trending, pencarian, browse (genre/format/status/musim/tahun/sort), jadwal rilis.
- Halaman detail anime (sinopsis, metadata, relasi/rekomendasi, daftar episode).
- Pemutar episode dengan HLS (`hls.js`), pilihan server/provider, subtitle, kualitas, resume posisi tontonan.
- Watchlist & riwayat tontonan lokal (localStorage).
- Fallback UI saat sinyal lemah/offline dan loading state.
- Avatar/branding dapat dikonfigurasi lewat atribut `data-*` pada root element.

## Struktur berkas

```text
app/
  streaming.php                  Integrasi/bridge PHP ke backend Aniraku + helper query GraphQL
  layout-streaming.php           Layout HTML mandiri halaman streaming (memuat CSS/JS)
  pages/streaming.php            Entry halaman streaming (root #sn-root + data-* config)
  ca/
    ca-bundle.pem                CA bundle untuk verifikasi TLS cURL
    yr2.pem                      Sertifikat intermediate (referensi)

public/
  api/
    sakuranime-stream.php        Endpoint JSON same-origin untuk UI (aksi list/search/detail/dll)
    sakuranime-proxy.php         Proxy media same-origin ke backend /api/v1/proxy
  assets/
    sakuranime.js                Aplikasi frontend + player (tanpa bundler)
    sakuranime.css               Gaya/tampilan
    sakuranime-subs.js           Dukungan subtitle
    hls.min.js                   hls.js (bundled)
    hutao-avatar-kecil.jpg       Aset avatar contoh
```

## Arsitektur singkat

```text
Browser (sakuranime.js)
   │  fetch same-origin (CSP-friendly)
   ▼
public/api/sakuranime-stream.php  ──►  app/streaming.php  ──►  Aniraku Backend (/api/v1/*)
public/api/sakuranime-proxy.php   ──►  Aniraku Backend (/api/v1/proxy)  ──►  CDN/HLS upstream
```

- UI **tidak** memanggil backend langsung; semua lewat endpoint same-origin di bawah `public/api/`.
- Proxy menulis ulang playlist HLS agar segmen/subtitle tetap lewat proxy same-origin.
- Verifikasi TLS cURL selalu aktif (`CURLOPT_SSL_VERIFYPEER`/`VERIFYHOST`).

## Persyaratan

- PHP 8.0+ dengan ekstensi `curl`.
- Web server yang bisa menjalankan PHP (Nginx+PHP-FPM/Apache/shared hosting).
- Backend Aniraku yang berjalan dan bisa dijangkau dari server PHP.

## Instalasi

1. Salin folder `app/` dan `public/` ke proyek PHP Anda.
2. Pastikan `app/streaming.php` dapat di-`require` oleh bootstrap aplikasi Anda.
3. Pasang endpoint:
   - `public/api/sakuranime-stream.php`
   - `public/api/sakuranime-proxy.php`
4. Pasang aset:
   - `public/assets/sakuranime.js`
   - `public/assets/sakuranime.css`
   - `public/assets/sakuranime-subs.js`
   - `public/assets/hls.min.js`
5. Render halaman streaming dengan layout `app/layout-streaming.php` dan konten `app/pages/streaming.php` (atau set `data-*` sesuai aplikasi Anda).

### Konfigurasi URL backend

Atur lewat environment variable (prioritas tertinggi):

```bash
export ANIRAKU_BACKEND_URL=http://127.0.0.1:43211
# atau
export SAKURANIME_BACKEND_URL=https://your-aniraku-backend.example
```

Fallback yang dibaca oleh `app/streaming.php` (berurutan):
`SAKURANIME_BACKEND_URL` → `ANIRAKU_BACKEND_URL` → `config('sakuranime_backend_url')` → `config('aniraku_backend_url')` → `config('sakuranime.backend_url')` → `http://127.0.0.1:43211`.

Pada shared hosting yang memblokir `putenv()`, Anda bisa mendefinisikan `$config['sakuranime_backend_url']` di berkas konfigurasi lokal (jangan di-commit).

Opsional: `SAKURANIME_CAINFO` / `CURL_CA_BUNDLE` untuk path CA bundle custom.

## Kontrak API (same-origin)

Semua respons JSON memakai bentuk umum:

```json
{ "ok": true, "...": "..." }
```

Saat gagal:

```json
{ "ok": false, "error": "pesan galat", "...": [] }
```

### `GET public/api/sakuranime-stream.php?action=...`

| Action | Parameter | Respons sukses (ringkas) |
|---|---|---|
| `list` | - | `{ ok, items: AnimeCard[] }` (trending) |
| `search` | `query`, `page?`, `perPage?` | `{ ok, items: AnimeCard[], pageInfo }` |
| `browse` | `query?`, `page?`, `perPage?`, `sort?`, `genre?`, `format?`, `status?`, `season?`, `year?` | `{ ok, items: AnimeCard[], pageInfo }` |
| `detail` | `animeId` | `{ ok, media: AniListMedia }` |
| `schedule` | `from?`, `to?`, `page?` (unix detik) | `{ ok, items: AiringSchedule[], pageInfo }` |
| `anime` | `animeId` | `{ ok, anime: object }` (metadata backend, URL proxy sudah ditulis ulang) |
| `episodes` | `animeId` | `{ ok, episodes: Episode[] }` |
| `servers` | `animeId`, `episode`, `lang?=sub\|dub`, `provider?`, `refresh?`, `genres?` | `{ ok, servers: Server[] }` |
| `stream` | `animeId`, `episode`, `lang?`, `quality?=auto`, `provider?`, `refresh?`, `slug?` | `{ ok, stream: StreamPayload }` |

### Bentuk data utama

**AnimeCard** (hasil normalisasi AniList):
```json
{
  "id": 123,
  "slug": "judul-anime-123",
  "judul": "Judul Anime",
  "judul_asli": "Native/English/Romaji",
  "poster": "https://...",
  "poster_large": "https://...",
  "rating": 82,
  "tipe": "TV",
  "episode": 12,
  "status": "RELEASING",
  "tahun": 2026,
  "genres": ["Action", "Fantasy"]
}
```

**Server** (dari backend, contoh field yang umum dipakai UI):
```json
{
  "id": "server-id",
  "name": "Server Name",
  "provider": "provider",
  "lang": "sub",
  "quality": "1080p",
  "type": "hls"
}
```

**StreamPayload** (diteruskan dari backend, URL media ditulis ulang ke proxy lokal):
```json
{
  "url": "api/sakuranime-proxy.php?url=...&k=...",
  "type": "hls",
  "subtitles": [{ "lang": "id", "url": "api/sakuranime-proxy.php?...", "label": "Indonesia" }],
  "intro": { "start": 0, "end": 90 },
  "outro": { "start": 1290, "end": 1380 }
}
```

> Catatan: field bisa bertambah mengikuti respons backend; UI membaca field yang dikenal dan mengabaikan sisanya.

### `GET/HEAD public/api/sakuranime-proxy.php`

Proxy media same-origin ke `{BACKEND}/api/v1/proxy`.

- Hanya `GET`/`HEAD` (selain itu `405`).
- Query yang diteruskan (allowlist): `url`, `headers`, `k`, `al`, `rn`.
- `Range` diteruskan; header respons penting (`Content-Type/Range/Length/Disposition/Cache-Control`, dll.) dikembalikan.
- Playlist HLS (`.m3u8`) ditulis ulang agar URL segmen/key tetap ke proxy ini.
- Redirect upstream tidak diikuti; verifikasi TLS aktif.

Contoh:

```text
/api/sakuranime-proxy.php?url=https%3A%2F%2Fcdn.example%2Fvideo.m3u8&k=...
```

## Catatan keamanan

- Jangan menaruh secret backend (Supabase/TMDB/API key) di repo/frontend ini.
- Endpoint streaming sebaiknya diproteksi sesuai aplikasi Anda (repo ini memanggil `wajib_akses_api('streaming')` bila fungsi tersedia).
- Proxy membatasi parameter dan hanya menarget backend `/api/v1/proxy` (bukan URL arbitrer bebas).
- Jangan menonaktifkan verifikasi TLS.

## Backend

Frontend ini membutuhkan backend Aniraku yang menyediakan endpoint `/api/v1/*` (anime, episodes, servers, stream, proxy, anilist). Jalankan backend secara terpisah, lalu arahkan `ANIRAKU_BACKEND_URL` ke alamat backend.

## Pengembangan lokal

```bash
# dari root repo, jalankan server PHP untuk folder public
php -S 127.0.0.1:8080 -t public
```

Pastikan backend Aniraku aktif dan variabel `ANIRAKU_BACKEND_URL` sudah di-set.

## Lisensi

MIT. Lihat [LICENSE](LICENSE). Aset pihak ketiga (mis. hls.js) mengikuti lisensi asalnya.
