<?php
// Layout mandiri untuk halaman Hutaonime (dipanggil dari app/layout.php).
// Variabel dari index.php: $judul, $isi, $page, $versi (closure cache-busting).
?>
<!doctype html>
<html lang="id" class="js" data-sn-theme="dark">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf" content="<?= e(token_csrf()) ?>">
    <meta name="theme-color" content="#080808" id="snThemeColor">
    <title>Hutaonime | <?= e(config('nama_ekskul')) ?></title>
    <link rel="icon" href="<?= e($versi('assets/favicon.ico')) ?>" sizes="48x48">
    <link rel="icon" type="image/png" sizes="32x32" href="<?= e($versi('assets/favicon-32x32.png')) ?>">
    <link rel="apple-touch-icon" sizes="180x180" href="<?= e($versi('assets/apple-touch-icon.png')) ?>">
    <link rel="manifest" href="<?= e($versi('site.webmanifest')) ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script>
    // Terapkan tema tersimpan sebelum digambar supaya tidak berkedip (system | light | dark | anilist | catppuccin).
    (function () {
        var t = 'system';
        try { t = localStorage.getItem('sn:theme') || 'system'; } catch (e) {}
        var r = t;
        if (t === 'system') r = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
        document.documentElement.setAttribute('data-sn-theme', r);
    })();
    </script>
    <script>
    /* Peringatan sinyal lemah: muncul bila halaman lama selesai dimuat atau perangkat offline.
       Sengaja inline + gaya sendiri supaya tetap tampil walau style.css belum sempat termuat. */
    (function () {
        if (window.__sinyalLemah) return; window.__sinyalLemah = true;
        var kotak = null, tutupManual = false, selesai = false, timer = null;
        var koneksi = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        function lambat() {
            return !!(koneksi && (koneksi.saveData || /(^|-)2g$/.test(koneksi.effectiveType || '') || (koneksi.downlink && koneksi.downlink < 0.7)));
        }
        function bikin() {
            if (kotak) return kotak;
            var st = document.createElement('style');
            st.textContent = '.sinyal-pop{position:fixed;left:50%;top:max(.75rem,env(safe-area-inset-top));z-index:2147483000;transform:translate(-50%,-14px);' +
                'width:min(92vw,380px);display:flex;gap:.7rem;align-items:flex-start;padding:.8rem .9rem;border-radius:14px;opacity:0;pointer-events:none;' +
                'background:#1f2433;color:#f4f5fa;border:1px solid #3a4258;box-shadow:0 14px 40px -12px rgba(0,0,0,.55);font:500 .86rem/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;transition:opacity .2s,transform .2s}' +
                '.sinyal-pop.tampil{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
                '.sinyal-pop b{display:block;font-weight:700;margin-bottom:.1rem}' +
                '.sinyal-ikon{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#ffb02e;color:#2a1c00;font-weight:800}' +
                '.sinyal-isi{flex:1;min-width:0}' +
                '.sinyal-tutup{flex:none;border:0;background:transparent;color:inherit;font-size:1.3rem;line-height:1;padding:0 .2rem;cursor:pointer;opacity:.7}' +
                '.sinyal-bar{height:3px;margin-top:.5rem;border-radius:3px;background:#3a4258;overflow:hidden}' +
                '.sinyal-bar i{display:block;height:100%;width:40%;background:#ffb02e;border-radius:3px;animation:sinyalGeser 1.3s ease-in-out infinite}' +
                '@keyframes sinyalGeser{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}' +
                '@media (prefers-reduced-motion:reduce){.sinyal-pop,.sinyal-bar i{transition:none;animation:none}}';
            document.documentElement.appendChild(st);
            kotak = document.createElement('div');
            kotak.className = 'sinyal-pop'; kotak.setAttribute('role', 'status'); kotak.setAttribute('aria-live', 'polite');
            kotak.innerHTML = '<span class="sinyal-ikon" aria-hidden="true">!</span><div class="sinyal-isi"><b></b><span></span><div class="sinyal-bar"><i></i></div></div>' +
                '<button type="button" class="sinyal-tutup" aria-label="Tutup peringatan">&times;</button>';
            kotak.querySelector('button').addEventListener('click', function () { tutupManual = true; sembunyi(); });
            document.documentElement.appendChild(kotak);
            return kotak;
        }
        function tampil(judul, teks, bar) {
            if (tutupManual || selesai && bar) return;
            var k = bikin();
            k.querySelector('b').textContent = judul;
            k.querySelector('span:not(.sinyal-ikon)').textContent = teks;
            k.querySelector('.sinyal-bar').style.display = bar ? '' : 'none';
            requestAnimationFrame(function () { k.classList.add('tampil'); });
        }
        function sembunyi() { if (kotak) kotak.classList.remove('tampil'); }
        function cek() {
            if (navigator.onLine === false) tampil('Kamu sedang offline', 'Sambungkan ke internet dulu. Halaman akan dimuat otomatis begitu sinyal kembali.', true);
            else if (!selesai) tampil('Sinyal kamu lemah', 'Halaman memuat lebih lama dari biasanya. Tunggu sebentar ya, jangan ditutup dulu.', true);
        }
        function mulaiTunggu() {
            clearTimeout(timer);
            if (selesai) return;
            timer = setTimeout(cek, navigator.onLine === false ? 0 : (lambat() ? 2500 : 6000));
        }
        window.addEventListener('load', function () { selesai = true; clearTimeout(timer); sembunyi(); });
        window.addEventListener('offline', function () { tutupManual = false; tampil('Kamu sedang offline', 'Sambungkan ke internet dulu. Halaman akan dimuat otomatis begitu sinyal kembali.', false); });
        window.addEventListener('online', function () { if (selesai) sembunyi(); else mulaiTunggu(); });
        mulaiTunggu();
    })();
    </script>
    <link rel="stylesheet" href="<?= e($versi('assets/sakuranime.css')) ?>">
    <link rel="stylesheet" href="<?= e($versi('assets/konfirmasi.css')) ?>">
</head>
<body class="hal-streaming">
<?= $isi ?>
<script src="<?= e($versi('assets/konfirmasi.js')) ?>" defer></script>
<script src="<?= e($versi('assets/hls.min.js')) ?>" defer></script>
<script src="<?= e($versi('assets/sakuranime-subs.js')) ?>" defer></script>
<script src="<?= e($versi('assets/sakuranime.js')) ?>" defer></script>
</body>
</html>
