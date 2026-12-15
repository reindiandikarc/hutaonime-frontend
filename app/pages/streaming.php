<?php
// Hutaonime — halaman streaming bergaya Aniraku (aplikasi satu halaman, routing lewat #/...).
// Layout mandiri ada di app/layout-streaming.php; skrip/CSS dimuat dari sana.
$animeId = '';
if (isset($_GET['animeId']) && is_string($_GET['animeId']) && ctype_digit($_GET['animeId'])) {
    $animeId = $_GET['animeId'];
}

$akun = null;
try {
    $akun = anggota();
} catch (Throwable $err) {
    error_log((string) $err);
}
$avatarUrl = '';
if ($akun && !empty($akun['foto'])) {
    $avatarUrl = url('berkas', ['jenis' => 'foto', 'id' => $akun['id'], 'v' => substr(md5((string) $akun['foto']), 0, 8)]);
}
$logoUrl = 'assets/logo-japan-amga.png';
?>
<div id="sn-root" class="sn"
    data-api="api/sakuranime-stream.php"
    data-anime-id="<?= e($animeId) ?>"
    data-brand="Hutaonime"
    data-logo="<?= e($logoUrl) ?>"
    data-mascot="assets/hutao-avatar-kecil.jpg?v=20261204"
    data-home-url="<?= e(url('beranda')) ?>"
    data-login-url="<?= e(url('masuk')) ?>"
    data-signup-url="<?= e(url('daftar')) ?>"
    data-profile-url="<?= e(url('profil')) ?>"
    data-hutao-url="<?= e(url('hutao')) ?>"
    data-forum-url="<?= e(url('forum')) ?>"
    data-user-name="<?= e($akun ? (string) $akun['nama'] : '') ?>"
    data-user-avatar="<?= e($avatarUrl) ?>"
    data-logged-in="<?= ($akun || pengurus()) ? '1' : '0' ?>">
    <div class="sn-boot" role="status" aria-live="polite">
        <div class="snLoader">
            <div class="snPetals" aria-hidden="true">
                <i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i><i style="--n:4"></i>
            </div>
            <p>Memuat Hutaonime…</p>
            <div class="snBar" aria-hidden="true"><i></i></div>
        </div>
    </div>
</div>
<noscript><p style="padding:2rem;font-family:sans-serif">Hutaonime membutuhkan JavaScript.</p></noscript>
