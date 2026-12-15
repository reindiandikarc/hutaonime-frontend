/* Hutaonime — konverter subtitle.
   Elemen <track> browser HANYA bisa membaca WebVTT, padahal provider Aniraku sering
   mengirim .srt (mis. krussdomi) dan .ass. File ini mengubah ketiganya (VTT/SRT/ASS)
   menjadi WebVTT bersih di sisi klien, tanpa mengubah backend.
   Fungsi murni: bisa diuji di Node (module.exports) dan dipakai browser (window.HutaoSubs). */
(function (root) {
  'use strict';

  const pad = (n, w) => String(n).padStart(w || 2, '0');

  /** detik -> "HH:MM:SS.mmm" */
  function stamp(sec) {
    const ms = Math.max(0, Math.round((Number(sec) || 0) * 1000));
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return pad(h) + ':' + pad(m) + ':' + pad(s) + '.' + pad(ms % 1000, 3);
  }

  /** "HH:MM:SS,mmm" | "MM:SS.mmm" | "H:MM:SS.cc" -> detik (NaN bila tidak valid). */
  function clock(str) {
    const parts = String(str || '').trim().replace(',', '.').split(':');
    if (parts.length < 2 || parts.length > 3) return NaN;
    let total = 0;
    for (const p of parts) {
      const v = parseFloat(p);
      if (!isFinite(v)) return NaN;
      total = total * 60 + v;
    }
    return total;
  }

  /** Bersihkan teks cue supaya valid sebagai isi WebVTT. */
  function cleanText(text) {
    return String(text)
      .replace(/\{\\[^}]*\}/g, '')            // override ASS yang ikut terbawa di SRT: {\an8}
      .replace(/<\/?font[^>]*>/gi, '')       // <font color=...> tidak didukung VTT
      .replace(/\\N/g, '\n').replace(/\\h/g, ' ')
      .replace(/&(?!(amp|lt|gt|nbsp|lrm|rlm);)/g, '&amp;')
      .replace(/<(?!\/?(i|b|u|c|v|lang|ruby|rt)(\s|\.|>))/gi, '&lt;')  // '<' liar jangan jadi tag
      .replace(/-->/g, '->')
      .split('\n').map((l) => l.trim()).filter((l) => l !== '').join('\n')
      .trim();
  }

  /** WebVTT atau SRT (struktur blok sama; VTT memakai titik, SRT koma). */
  function parseCueBlocks(text) {
    const cues = [];
    for (const block of text.split(/\n{2,}/)) {
      const lines = block.split('\n');
      const i = lines.findIndex((l) => l.includes('-->'));
      if (i < 0) continue;
      const m = lines[i].match(/([\d:.,]+)\s*-->\s*([\d:.,]+)/);
      if (!m) continue;
      const start = clock(m[1]);
      const end = clock(m[2]);
      const body = cleanText(lines.slice(i + 1).join('\n'));
      if (!isFinite(start) || !isFinite(end) || end <= start || !body) continue;
      cues.push({ start, end, text: body, top: false });
    }
    return cues;
  }

  /** ASS/SSA: ambil baris Dialogue dari [Events], urutan kolom mengikuti baris Format. */
  function parseAss(text) {
    const cues = [];
    let inEvents = false;
    let cols = null;
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (/^\[.*\]$/.test(line)) { inEvents = line.toLowerCase() === '[events]'; continue; }
      if (!inEvents) continue;
      if (/^format:/i.test(line)) { cols = line.slice(7).split(',').map((s) => s.trim().toLowerCase()); continue; }
      if (!/^dialogue:/i.test(line)) continue;
      const names = cols || ['layer', 'start', 'end', 'style', 'name', 'marginl', 'marginr', 'marginv', 'effect', 'text'];
      let rest = line.slice(9).replace(/^\s+/, '');
      const parts = [];
      for (let k = 0; k < names.length - 1; k++) {
        const idx = rest.indexOf(',');
        if (idx < 0) break;
        parts.push(rest.slice(0, idx));
        rest = rest.slice(idx + 1);
      }
      parts.push(rest); // kolom terakhir (Text) boleh berisi koma
      const col = (n) => parts[names.indexOf(n)];
      const start = clock(col('start'));
      const end = clock(col('end'));
      let body = col('text');
      if (!isFinite(start) || !isFinite(end) || end <= start || typeof body !== 'string') continue;
      if (/\{[^}]*\\p[1-9]/.test(body)) continue;                // gambar vektor (typesetting), bukan teks
      const top = /\{[^}]*\\an[789]/.test(body);
      body = body.replace(/\{[^}]*\}/g, '').replace(/\\N/g, '\n').replace(/\\n/g, ' ').replace(/\\h/g, ' ');
      body = cleanText(body);
      if (!body) continue;
      cues.push({ start, end, text: body, top });
    }
    cues.sort((a, b) => a.start - b.start);
    return cues;
  }

  /** Teks subtitle (VTT/SRT/ASS) -> string WebVTT, atau '' bila tidak ada cue yang terbaca. */
  function toVtt(input) {
    if (typeof input !== 'string') return '';
    const text = input.replace(/^\uFEFF/, '').replace(/\r\n|\r/g, '\n');
    const isAss = /^\s*\[Script Info\]/im.test(text) || /^\s*\[Events\]/im.test(text);
    const cues = isAss ? parseAss(text) : parseCueBlocks(text);
    if (!cues.length) return '';
    const out = ['WEBVTT', ''];
    for (const c of cues) {
      out.push(stamp(c.start) + ' --> ' + stamp(c.end) + (c.top ? ' line:12%' : ''));
      out.push(c.text);
      out.push('');
    }
    return out.join('\n');
  }

  const LANG_NAMES = {
    'bahasa melayu': 'ms', malay: 'ms', indonesian: 'id', indonesia: 'id', english: 'en', inggris: 'en', japanese: 'ja',
    thai: 'th', vietnamese: 'vi', spanish: 'es', portuguese: 'pt', french: 'fr', german: 'de', arabic: 'ar',
  };

  /** Kode bahasa 2 huruf dari item {lang,label}; '' bila tidak diketahui. */
  function langOf(item) {
    const raw = String((item && (item.lang || '')) || '').toLowerCase().trim();
    if (/^[a-z]{2}(-[a-z0-9]+)?$/.test(raw)) return raw.slice(0, 2);
    const hay = (raw + ' ' + String((item && item.label) || '').toLowerCase());
    for (const k of Object.keys(LANG_NAMES)) if (hay.includes(k)) return LANG_NAMES[k];
    if (/(^|[^a-z])(id|ind)([^a-z]|$)/.test(hay)) return 'id';
    if (/(^|[^a-z])(en|eng)([^a-z]|$)/.test(hay)) return 'en';
    return '';
  }

  /** Indeks subtitle default: bahasa pilihan, lalu Indonesia, lalu Inggris, lalu yang pertama; -1 bila kosong. */
  function pickDefault(items, preferred) {
    if (!Array.isArray(items) || !items.length) return -1;
    for (const want of [preferred, 'id', 'en']) {
      if (!want) continue;
      const i = items.findIndex((it) => langOf(it) === want);
      if (i >= 0) return i;
    }
    return 0;
  }

  const api = { toVtt, pickDefault, langOf, clock, stamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HutaoSubs = api;
})(typeof window !== 'undefined' ? window : globalThis);
