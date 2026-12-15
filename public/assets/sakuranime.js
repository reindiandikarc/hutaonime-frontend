/* Hutaonime — UI bergaya Aniraku (aplikasi satu halaman, tanpa build).
   Routing lewat hash:  #/  #/search  #/trending  #/schedule  #/history  #/bookmarks
                        #/profile  #/anime/:id  #/watch/:id/:ep
   Semua data dari api/sakuranime-stream.php (same-origin). hls.js dimuat terpisah. */
(() => {
  'use strict';

  const root = document.getElementById('sn-root');
  if (!root) return;
  const D = root.dataset;
  const API = D.api || 'api/sakuranime-stream.php';
  const BRAND = D.brand || 'Hutaonime';

  /* ------------------------------------------------------------------ util */
  const ICONS = {
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
    userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    playc: '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    chevL: '<polyline points="15 18 9 12 15 6"/>',
    chevR: '<polyline points="9 18 15 12 9 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    cc: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M10 10a2 2 0 1 0 0 4M17 10a2 2 0 1 0 0 4"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>',
    back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  };
  const FILLED = new Set(['play', 'star']);
  const ic = (name, extra = '') => {
    const t = document.createElement('template');
    const fill = FILLED.has(name) || extra === 'fill';
    t.innerHTML = `<svg class="ic${fill ? ' fill' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
    return t.content.firstChild;
  };

  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'vars') { for (const [vk, vv] of Object.entries(v)) if (vv) n.style.setProperty(vk, vv); }
        else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid === null || kid === undefined || kid === false) continue;
      n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return n;
  }

  const safeUrl = (u) => (typeof u === 'string' && /^(https?:\/\/|\/|assets\/|api\/)/i.test(u) ? u : '');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('sn:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('sn:' + k, JSON.stringify(v)); } catch { /* mode privat */ } },
  };
  const enc = encodeURIComponent;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Horror', 'Mahou Shoujo', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];
  const GENRE_COLOR = { Action: '#FF4500', Adventure: '#FFD700', Comedy: '#FF69B4', Drama: '#FF6347', Ecchi: '#FF00FF', Fantasy: '#8A2BE2', Horror: '#DC143C', 'Mahou Shoujo': '#FF1493', Mecha: '#00CED1', Music: '#1E90FF', Mystery: '#9400D3', Psychological: '#FF8C00', Romance: '#FF69B4', 'Sci-Fi': '#00FF7F', 'Slice of Life': '#32CD32', Sports: '#1E90FF', Supernatural: '#FF00FF', Thriller: '#FF6347' };
  const FORMAT_LABEL = { TV: 'TV', TV_SHORT: 'TV Short', MOVIE: 'Movie', SPECIAL: 'Special', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Music' };
  const STATUS_LABEL = { RELEASING: 'Airing', FINISHED: 'Finished', NOT_YET_RELEASED: 'Not yet aired', CANCELLED: 'Cancelled', HIATUS: 'Hiatus' };

  const titleOf = (m) => {
    const t = m?.title || {};
    return t.userPreferred || t.english || t.romaji || t.native || 'Untitled';
  };
  const coverOf = (m) => safeUrl(m?.coverImage?.extraLarge || m?.coverImage?.large || '');
  const smallCover = (m) => safeUrl(m?.coverImage?.large || m?.coverImage?.extraLarge || '');
  const fmtFormat = (f) => FORMAT_LABEL[f] || (f ? String(f) : '?');
  const airedCount = (m) => {
    const total = Number(m?.episodes) || 0;
    const n = m?.nextAiringEpisode;
    if (n && n.episode) return Math.max(Number(n.episode) - 1, 0);
    return total;
  };
  const cleanDesc = (s) => {
    if (!s) return '';
    const html = String(s).replace(/<br\s*\/?>/gi, '\n');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  };
  const compact = (sec) => {
    if (sec >= 86400) return `${Math.round(sec / 86400)}d`;
    if (sec >= 3600) return `${Math.round(sec / 3600)}h`;
    return `${Math.max(Math.round(sec / 60), 1)}m`;
  };
  const hhmm = (ts) => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const fmtDate = (d) => (d && d.year ? [d.year, d.month && String(d.month).padStart(2, '0'), d.day && String(d.day).padStart(2, '0')].filter(Boolean).join('-') : '?');
  const cap = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : '');

  /* ------------------------------------------------------------------ state */
  const settings = Object.assign({ lang: 'sub', autoplay: true, autonext: true, sublang: 'id', subOff: false }, store.get('settings', {}));
  const saveSettings = () => store.set('settings', settings);
  let bookmarks = store.get('bookmarks', []);
  let history = store.get('history', []);
  let seen = store.get('seen', {});
  let progress = store.get('progress', {});
  const isBookmarked = (id) => bookmarks.some((b) => b.id === id);
  function toggleBookmark(m) {
    const id = Number(m.id);
    if (isBookmarked(id)) {
      bookmarks = bookmarks.filter((b) => b.id !== id);
      toast(`Removed ${titleOf(m)} from bookmarks`);
    } else {
      bookmarks.unshift({ id, title: titleOf(m), image: smallCover(m), format: m.format || '', score: m.averageScore || 0, year: m.seasonYear || 0, episodes: m.episodes || 0 });
      bookmarks = bookmarks.slice(0, 200);
      toast(`Bookmarked ${titleOf(m)}`);
    }
    store.set('bookmarks', bookmarks);
    updateBadges();
    return isBookmarked(id);
  }
  function pushHistory(entry) {
    history = [entry, ...history.filter((h) => h.id !== entry.id)].slice(0, 40);
    store.set('history', history);
  }

  /* ------------------------------------------------------------------ api */
  const cache = new Map();
  async function api(action, params = {}, opts = {}) {
    const url = new URL(API, location.href);
    url.searchParams.set('action', action);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
    const key = url.href;
    if (opts.ttl) {
      const c = cache.get(key);
      if (c && Date.now() - c.t < opts.ttl) return c.d;
    }
    const res = await fetch(key, { headers: { Accept: 'application/json' }, signal: opts.signal });
    const data = await res.json().catch(() => null);
    if (data === null || !res.ok || data.ok === false) {
      const pesan = (data && data.error)
        || (data === null ? `Server membalas HTTP ${res.status} tanpa pesan (bukan JSON): backend streaming kemungkinan mati atau terlalu lama merespons` : `HTTP ${res.status}`);
      const err = new Error(pesan);
      err.data = data;
      throw err;
    }
    if (opts.ttl) cache.set(key, { t: Date.now(), d: data });
    return data;
  }
  const browse = (p, ttl = 120000) => api('browse', p, { ttl });

  /* ------------------------------------------------------------------ toast */
  const toastBox = el('div', { class: 'toastBox', role: 'status', 'aria-live': 'polite' });
  function toast(msg) {
    const t = el('div', { class: 'toast', text: msg });
    toastBox.append(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ------------------------------------------------------------------ theme */
  const THEMES = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark'], ['anilist', 'AniList'], ['catppuccin', 'Catppuccin']];
  let theme = 'system';
  try { theme = localStorage.getItem('sn:theme') || 'system'; } catch { /* abaikan */ }
  const mqLight = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function applyTheme(t, persist = true) {
    theme = THEMES.some(([k]) => k === t) ? t : 'system';
    if (persist) { try { localStorage.setItem('sn:theme', theme); } catch { /* abaikan */ } }
    const resolved = theme === 'system' ? (mqLight && mqLight.matches ? 'light' : 'dark') : theme;
    document.documentElement.setAttribute('data-sn-theme', resolved);
    const meta = document.getElementById('snThemeColor');
    if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--meta-theme-color').trim() || '#080808');
    document.querySelectorAll('[data-theme-pick]').forEach((b) => { b.dataset.current = String(b.dataset.themePick === theme); b.classList.toggle('on', b.dataset.themePick === theme); });
  }
  if (mqLight) mqLight.addEventListener('change', () => { if (theme === 'system') applyTheme('system', false); });

  /* ------------------------------------------------------------------ shell */
  const logo = safeUrl(D.logo) || 'assets/logo-japan-amga.png';
  const mascot = safeUrl(D.mascot) || logo;
  const loggedIn = D.loggedIn === '1';
  const userName = D.userName || '';
  const userAvatar = safeUrl(D.userAvatar);

  const viewEl = el('main', { class: 'view', id: 'sn-view', tabindex: '-1' });
  let notifOpen = false;

  const searchInput = el('input', { type: 'search', placeholder: 'Search anime…', autocomplete: 'off', 'aria-label': 'Search anime', enterkeyhint: 'search' });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const q = searchInput.value.trim(); go(q ? `/search?q=${enc(q)}` : '/search'); searchInput.blur(); }
  });

  const brandLink = (cls) => el('a', { class: cls || 'navLogo', href: '#/', title: BRAND }, el('img', { src: logo, alt: BRAND, width: 44, height: 44 }), el('span', { text: BRAND }));
  const badgeNotif = el('span', { class: 'nbBadge', hidden: true });
  const bmBadge = el('span', { class: 'nbBadge', hidden: true });
  const diceBtn = el('button', { class: 'nbBtn hideSm', type: 'button', 'aria-label': 'Random anime', title: 'Random', onclick: () => rollRandom() }, ic('dice'));
  const notifBtn = el('button', { class: 'nbBtn hideSm', type: 'button', 'aria-label': 'Notifications', onclick: () => toggleNotif() }, ic('bell'), badgeNotif);
  const heartBtn = el('a', { class: 'nbBtn', href: '#/bookmarks', 'aria-label': 'Bookmarks', title: 'Bookmarks' }, ic('heart'));
  const profileBtn = el('a', { class: 'nbBtn' + (userAvatar ? ' avatarBtn' : ''), href: '#/profile', 'aria-label': 'Profile' }, userAvatar ? el('img', { class: 'nbAvatar', src: userAvatar, alt: '' }) : ic('user'));

  const navbar = el('header', { class: 'navbar' },
    el('div', { class: 'topContainer' },
      el('div', { class: 'leftGroup' },
        el('button', { class: 'nbBtn', type: 'button', 'aria-label': 'Open menu', onclick: () => toggleMenu(true) }, ic('menu')),
        brandLink()),
      el('div', { class: 'searchSection', role: 'search' }, el('label', { class: 'navSearchBar' }, ic('search'), searchInput)),
      el('div', { class: 'rightContent' }, diceBtn, notifBtn, heartBtn, profileBtn)));

  /* side menu */
  const NAV = [['/', 'Home', 'home'], ['/trending', 'Trending', 'trending'], ['/schedule', 'Schedule', 'calendar'], ['/history', 'History', 'clock']];
  const menuBackdrop = el('div', { class: 'sideMenuBackdrop', 'aria-hidden': 'true', onclick: () => toggleMenu(false) });
  const menuItems = NAV.map(([p, label, icon]) => el('a', { class: 'navItem', href: '#' + p, 'data-path': p, onclick: () => toggleMenu(false) }, ic(icon), el('span', { text: label })));
  const authItems = loggedIn ? [] : [
    el('a', { class: 'navItem', href: D.loginUrl || '#', title: 'Login ke akun Ekskul Jepang' }, ic('login'), el('span', { text: 'Login' })),
    el('a', { class: 'navItem', href: D.signupUrl || '#', title: 'Buat akun Ekskul Jepang' }, ic('userplus'), el('span', { text: 'Sign-up' })),
  ];
  const sideMenu = el('aside', { class: 'sideMenu', role: 'dialog', 'aria-label': 'Side menu', 'aria-modal': 'true' },
    el('div', { class: 'sideMenuHeader' }, brandLink(), el('button', { class: 'sideMenuClose', type: 'button', 'aria-label': 'Close menu', onclick: () => toggleMenu(false) }, ic('x'))),
    el('nav', { class: 'sideMenuNav', 'aria-label': 'Side navigation' }, el('div', { class: 'navList' }, menuItems, authItems)),
    el('div', { class: 'themeSection' }, el('div', { class: 'themeButtons' }, THEMES.map(([k, label]) => el('button', { class: 'themeBtn', type: 'button', 'data-theme-pick': k, 'aria-label': `Switch to ${label} theme`, onclick: () => applyTheme(k) }, label)))),
    el('div', { class: 'bottomSection' },
      el('div', { class: 'profileRow' },
        el('a', { class: 'profileLink', href: '#/profile', onclick: () => toggleMenu(false) },
          userAvatar ? el('img', { class: 'profileAvatar', src: userAvatar, alt: '' }) : el('span', { class: 'initial', text: (userName || 'S').charAt(0).toUpperCase() }),
          el('span', { text: userName || 'Profile' })),
        el('a', { class: 'iconBtn', href: '#/profile', 'aria-label': 'Settings', onclick: () => toggleMenu(false) }, ic('gear'))),
      el('div', { class: 'sideLinks' },
        el('a', { href: D.homeUrl || '#', text: '← Ekskul Jepang' }),
        D.hutaoUrl ? el('a', { href: D.hutaoUrl, text: 'Hutao AI' }) : null,
        D.forumUrl ? el('a', { href: D.forumUrl, text: 'Forum' }) : null)));

  function toggleMenu(open) {
    sideMenu.classList.toggle('open', open);
    menuBackdrop.classList.toggle('open', open);
    document.body.classList.toggle('sn-lock', open || notifOpen);
    if (open) { toggleNotif(false); sideMenu.querySelector('.navItem')?.focus({ preventScroll: true }); }
  }

  /* notifications drawer */
  const notifBody = el('div', { class: 'drawerBody' });
  const notifBackdrop = el('div', { class: 'sideMenuBackdrop', 'aria-hidden': 'true', onclick: () => toggleNotif(false) });
  const notifDrawer = el('aside', { class: 'drawer', role: 'dialog', 'aria-label': 'Notifications' },
    el('div', { class: 'drawerHead' }, el('h2', { text: 'Notifications' }), el('button', { class: 'sideMenuClose', type: 'button', 'aria-label': 'Close', onclick: () => toggleNotif(false) }, ic('x'))),
    notifBody);
  function toggleNotif(force) {
    notifOpen = typeof force === 'boolean' ? force : !notifOpen;
    notifDrawer.classList.toggle('open', notifOpen);
    notifBackdrop.classList.toggle('open', notifOpen);
    notifBtn.classList.toggle('show', notifOpen);
    document.body.classList.toggle('sn-lock', notifOpen);
    if (notifOpen) { toggleMenu(false); loadNotifications(); }
  }
  async function loadNotifications() {
    notifBody.replaceChildren(el('p', { class: 'muted', text: 'Loading…', style: 'padding:1rem;text-align:center' }));
    try {
      const now = Math.floor(Date.now() / 1000);
      const data = await api('schedule', { from: now - 3600, to: now + 86400, page: 1 }, { ttl: 120000 });
      const ids = new Set([...bookmarks.map((b) => b.id), ...history.map((h) => h.id)]);
      const mine = data.items.filter((r) => ids.has(r.media.id));
      const rest = data.items.filter((r) => !ids.has(r.media.id)).slice(0, 10);
      const out = [];
      if (mine.length) {
        out.push(el('h3', { class: 'sectionTitle sm', text: 'From your list', style: 'margin:0.25rem 0.25rem 0.1rem' }));
        mine.forEach((r) => out.push(scheduleRow(r, now)));
      } else {
        out.push(el('div', { class: 'emptyBox', text: 'Bookmark an anime or watch one to get airing alerts here.' }));
      }
      if (rest.length) {
        out.push(el('h3', { class: 'sectionTitle sm', text: 'Airing soon', style: 'margin:0.9rem 0.25rem 0.1rem' }));
        rest.forEach((r) => out.push(scheduleRow(r, now)));
      }
      notifBody.replaceChildren(...out);
    } catch (err) {
      notifBody.replaceChildren(el('div', { class: 'errBox' }, el('p', { text: `Gagal memuat: ${err.message}` })));
    }
  }
  async function primeBadge() {
    try {
      const now = Math.floor(Date.now() / 1000);
      const data = await api('schedule', { from: now - 3600, to: now + 86400, page: 1 }, { ttl: 120000 });
      const ids = new Set([...bookmarks.map((b) => b.id), ...history.map((h) => h.id)]);
      notifCount = data.items.filter((r) => ids.has(r.media.id)).length;
      updateBadges();
    } catch { /* badge opsional */ }
  }
  let notifCount = 0;
  function updateBadges() {
    badgeNotif.hidden = !notifCount;
    badgeNotif.textContent = notifCount > 99 ? '99+' : String(notifCount);
    bnNotifBadge.hidden = !notifCount;
    bnNotifBadge.textContent = badgeNotif.textContent;
    bmBadge.hidden = true;
  }

  /* bottom nav */
  let rolling = false;
  const bnNotifBadge = el('span', { class: 'bnBadge', hidden: true });
  const BN = [
    ['home', 'Home', 'home', () => go('/')],
    ['search', 'Search', 'search', () => { go('/search'); setTimeout(() => document.getElementById('sn-q')?.focus(), 150); }],
    ['notifications', 'Notificat…', 'bell', () => toggleNotif()],
    ['random', 'Random', 'dice', () => rollRandom()],
    ['history', 'History', 'clock', () => go('/history')],
    ['profile', 'Profile', 'user', () => go('/profile')],
  ];
  const bnTabs = BN.map(([key, label, icon, fn]) => el('button', { class: 'bnTab', type: 'button', 'data-key': key, 'aria-label': key === 'notifications' ? 'Notifications' : label, 'data-active': 'false', onclick: fn }, ic(icon), el('span', { text: label }), key === 'notifications' ? bnNotifBadge : null));
  const bottomNav = el('nav', { class: 'bottomNav', 'aria-label': 'Mobile navigation' }, bnTabs);

  async function rollRandom() {
    if (rolling) return;
    rolling = true;
    diceBtn.classList.add('rolling');
    bnTabs[3].classList.add('rolling');
    try {
      const page = 1 + Math.floor(Math.random() * 120);
      const data = await browse({ sort: 'POPULARITY_DESC', page, perPage: 1 }, 0);
      const m = data.items[0];
      if (m) go(`/anime/${m.id}`); else toast('Tidak ada hasil, coba lagi.');
    } catch (err) { toast(`Gagal: ${err.message}`); }
    rolling = false;
    diceBtn.classList.remove('rolling');
    bnTabs[3].classList.remove('rolling');
  }

  /* footer */
  const footer = el('footer', { class: 'snFooter' },
    el('nav', { 'aria-label': 'Footer' },
      el('a', { href: '#/', text: 'Home' }), el('a', { href: '#/trending', text: 'Trending' }), el('a', { href: '#/schedule', text: 'Schedule' }),
      el('a', { href: D.homeUrl || '#', text: 'Ekskul Jepang' })),
    el('p', { text: `${BRAND} — nonton anime bareng di sela belajar bahasa Jepang. Antarmuka terinspirasi Aniraku.` }),
    el('p', { text: `${BRAND} tidak menghosting video apa pun. Pastikan kamu punya hak atas sumber yang diputar dan patuhi hukum setempat.` }));

  root.replaceChildren(navbar, menuBackdrop, sideMenu, notifBackdrop, notifDrawer, viewEl, footer, bottomNav, toastBox);
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 4), { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { toggleMenu(false); toggleNotif(false); }
    else if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) { e.preventDefault(); (document.getElementById('sn-q') || searchInput).focus(); }
  });

  /* ------------------------------------------------------------------ components */
  // Loader hutao: lima kelopak berdenyut + bar geser. Dipakai di halaman dan di player.
  const loaderNode = (text) => el('div', { class: 'snLoader' },
    el('div', { class: 'snPetals', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map((n) => el('i', { vars: { '--n': String(n) } }))),
    text ? el('p', { text }) : null,
    el('div', { class: 'snBar', 'aria-hidden': 'true' }, el('i')));
  const spinnerBlock = (text) => el('div', { class: 'sn-boot', role: 'status' }, loaderNode(text));
  const errorBox = (msg, retry) => el('div', { class: 'errBox' }, el('p', { text: msg }), retry ? el('button', { class: 'btn', type: 'button', onclick: retry }, 'Coba lagi') : null,
    el('p', { class: 'muted', style: 'margin-top:0.75rem;font-size:0.75rem', text: 'Pastikan backend Aniraku berjalan dan sakuranime_backend_url di config.local.php benar. Pengurus bisa membuka /api/sakuranime-tes.php untuk memeriksa sambungannya.' }));
  const skelGrid = (n = 12) => el('div', { class: 'cardGrid' }, Array.from({ length: n }, () => el('div', null, el('div', { class: 'skel', style: 'aspect-ratio:133/184' }), el('div', { class: 'skel', style: 'height:0.8rem;margin-top:0.6rem;width:80%' }))));
  const sectionHead = (kicker, title, right) => el('div', { class: 'sectionHead' }, el('div', null, kicker ? el('span', { class: 'sectionKicker', text: kicker }) : null, el('h2', { class: 'sectionTitle', text: title })), right || null);

  function card(m) {
    const id = Number(m.id);
    const title = titleOf(m);
    const aired = airedCount(m);
    const score = m.averageScore ? m.averageScore : '?';
    const on = isBookmarked(id);
    const bm = el('button', { class: 'bmBtn', type: 'button', 'data-on': String(on), 'aria-pressed': String(on), 'aria-label': `Bookmark ${title}` }, ic(on ? 'bookmark' : 'bookmark', on ? 'fill' : ''));
    bm.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const now = toggleBookmark(m);
      bm.dataset.on = String(now); bm.setAttribute('aria-pressed', String(now));
      bm.replaceChildren(ic('bookmark', now ? 'fill' : ''));
    });
    const next = m.nextAiringEpisode;
    const timeBadge = next && next.timeUntilAiring > 0 ? compact(next.timeUntilAiring) : '';
    const img = smallCover(m);
    return el('div', { class: 'cardItem', vars: { '--cc': m.coverImage?.color } },
      el('a', { class: 'card', href: `#/anime/${id}`, 'aria-label': `Open ${title}` },
        el('div', { class: 'cardImgBox' },
          img ? el('img', { class: 'cardImg', src: img, alt: '', loading: 'lazy', decoding: 'async' }) : null,
          el('div', { class: 'playIcon' }, ic('play')),
          m.status ? el('span', { class: 'statusDot', 'data-s': m.status, title: STATUS_LABEL[m.status] || m.status }) : null,
          (aired || timeBadge) ? el('div', { class: 'posterBadges', 'aria-hidden': 'true' }, el('span', { text: aired ? `EP ${aired}` : '' }), el('span', { text: timeBadge })) : null),
        el('div', { class: 'titleContainer' },
          el('h3', { class: 'cardTitle', text: title }),
          el('div', { class: 'cardDetails' },
            el('span', { class: 'cardDetail', text: `${fmtFormat(m.format)} · ${m.seasonYear || '?'}` }),
            el('span', { class: 'cardDetail', title: 'Episodes' }, ic('cc'), String(aired || m.episodes || '?')),
            el('span', { class: 'cardDetail score' }, ic('star'), String(score))))),
      bm);
  }
  const cardGrid = (items) => el('div', { class: 'cardGrid' }, items.map(card));
  const bmCard = (b) => card({ id: b.id, title: { userPreferred: b.title }, coverImage: { large: b.image }, format: b.format, averageScore: b.score, seasonYear: b.year, episodes: b.episodes });

  function scheduleRow(r, now) {
    const m = r.media;
    const past = r.airingAt <= now;
    return el('a', { class: 'schedRow', href: `#/anime/${m.id}` },
      el('img', { src: smallCover(m), alt: '', loading: 'lazy' }),
      el('div', { class: 'lr' }, el('b', { text: titleOf(m) }), el('small', { text: `${fmtFormat(m.format)} · Episode ${r.episode}` })),
      el('div', { class: 'at' }, el('b', { text: hhmm(r.airingAt) }), el('small', { text: past ? 'aired' : `in ${compact(r.airingAt - now)}` })));
  }

  /* ------------------------------------------------------------------ router */
  let token = 0;
  let teardown = null;
  function go(path) { location.hash = '#' + path; }
  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [p, q = ''] = raw.split('?');
    const parts = p.split('/').filter(Boolean);
    return { parts, qs: new URLSearchParams(q), path: '/' + parts.join('/') };
  }
  function setActive(route) {
    const top = route.parts[0] || '';
    const key = { '': 'home', search: 'search', history: 'history', profile: 'profile', bookmarks: 'profile' }[top];
    bnTabs.forEach((b) => { b.dataset.active = String(b.dataset.key === key); });
    menuItems.forEach((a) => a.classList.toggle('active', (a.dataset.path === '/' ? top === '' : a.dataset.path === '/' + top)));
    const watching = top === 'watch';
    document.body.classList.toggle('has-bottom-nav', !watching);
    bottomNav.style.display = watching ? 'none' : '';
  }
  function route() {
    const r = parseHash();
    token += 1;
    const my = token;
    if (teardown) { try { teardown(); } catch { /* abaikan */ } teardown = null; }
    setActive(r);
    toggleMenu(false); toggleNotif(false);
    window.scrollTo(0, 0);
    document.title = `${BRAND} | Ekskul Jepang`;
    const top = r.parts[0] || '';
    const done = (node) => { if (my === token) { viewEl.replaceChildren(node); } };
    try {
      if (top === '') renderHome(my, done);
      else if (top === 'search') renderSearch(my, done, r.qs);
      else if (top === 'trending') renderTrending(my, done);
      else if (top === 'schedule') renderSchedule(my, done);
      else if (top === 'history') renderHistory(done);
      else if (top === 'bookmarks') renderBookmarks(done);
      else if (top === 'profile') renderProfile(done);
      else if (top === 'anime' && /^\d+$/.test(r.parts[1] || '')) renderInfo(my, done, Number(r.parts[1]));
      else if (top === 'watch' && /^\d+$/.test(r.parts[1] || '')) renderWatch(my, done, Number(r.parts[1]), Math.max(1, Number(r.parts[2]) || 1), r.qs);
      else done(el('div', { class: 'emptyBox anim-in' }, el('h2', { text: 'Halaman tidak ditemukan' }), el('div', { class: 'btnRow' }, el('a', { class: 'btn primary', href: '#/', text: 'Kembali ke Home' }))));
    } catch (err) {
      console.error('Hutaonime route error', err);
      done(errorBox(`Terjadi kesalahan: ${err.message}`, () => route()));
    }
  }
  window.addEventListener('hashchange', route);

  /* ------------------------------------------------------------------ HOME */
  function heroSlide(m, mobile) {
    const id = Number(m.id);
    const img = safeUrl(mobile ? (m.coverImage?.extraLarge || m.bannerImage) : (m.bannerImage || m.coverImage?.extraLarge));
    const aired = airedCount(m);
    const desc = cleanDesc(m.description);
    return el('div', { class: 'heroSlide' },
      img ? el('img', { class: 'heroImg', src: img, alt: '', decoding: 'async' }) : null,
      el('div', { class: 'heroShade' }), el('div', { class: 'heroFade' }),
      m.status === 'RELEASING' && aired ? el('div', { class: 'heroBadge' }, el('span', { text: `EP ${aired} airing` })) : null,
      el('div', { class: 'heroDetails' },
        el('h2', { class: 'heroTitle', text: titleOf(m) }),
        el('div', { class: 'heroRow' },
          el('span', { class: 'chip', text: fmtFormat(m.format) }),
          m.averageScore ? el('span', { class: 'chip' }, ic('star'), String(m.averageScore)) : null,
          m.duration ? el('span', { class: 'chip' }, ic('clock'), `${m.duration} mins`) : null),
        m.genres && m.genres.length ? el('div', { class: 'heroRow' }, el('span', { class: 'chip', text: m.genres.slice(0, 3).join(' · ') })) : null,
        desc ? el('p', { class: 'heroDesc', text: desc }) : null),
      el('div', { class: 'heroActions' },
        el('a', { class: 'heroBtn', href: `#/anime/${id}` }, ic('info'), 'DETAILS'),
        el('a', { class: 'heroBtn', href: `#/watch/${id}/1` }, ic('playc'), 'WATCH NOW')));
  }

  function buildHero(items) {
    const mobile = window.innerWidth <= 700;
    const list = items.filter((m) => m.bannerImage || m.coverImage).slice(0, 8);
    if (!list.length) return el('div');
    const slides = list.map((m) => heroSlide(m, mobile));
    const frac = el('div', { class: 'frac' });
    let idx = 0; let timer = 0;
    const show = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      frac.replaceChildren(String(idx + 1), el('small', { text: ` / ${slides.length}` }));
    };
    const start = () => { stop(); timer = setInterval(() => show(idx + 1), 7000); };
    const stop = () => clearInterval(timer);
    const prev = el('button', { type: 'button', 'aria-label': 'Previous', onclick: () => { show(idx - 1); start(); } }, ic('chevL'));
    const next = el('button', { type: 'button', 'aria-label': 'Next', onclick: () => { show(idx + 1); start(); } }, ic('chevR'));
    const hero = el('section', { class: 'hero', 'aria-label': 'Featured anime' }, slides, el('div', { class: 'heroPager' }, prev, frac, next));
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); }
      x0 = null; start();
    }, { passive: true });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0); start();
    const prevTeardown = teardown;
    teardown = () => { stop(); if (prevTeardown) prevTeardown(); };
    return hero;
  }

  function buildGenreRail() {
    const scroll = el('div', { class: 'genreScroll', role: 'region', 'aria-label': 'Scrollable genres list' },
      el('div', { class: 'genreInner', role: 'list' }, GENRES.map((g) => el('a', { class: 'genreChip', role: 'listitem', href: `#/search?genre=${enc(g)}`, vars: { '--gc': GENRE_COLOR[g] }, text: g }))));
    const left = el('button', { class: 'genreBtn l', type: 'button', 'aria-label': 'Scroll genres left', onclick: () => scroll.scrollBy({ left: -200, behavior: 'smooth' }) }, ic('chevL'));
    const right = el('button', { class: 'genreBtn r', type: 'button', 'aria-label': 'Scroll genres right', onclick: () => scroll.scrollBy({ left: 200, behavior: 'smooth' }) }, ic('chevR'));
    const rail = el('div', { class: 'genreRail' }, left, scroll, right);
    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = scroll;
      let mask = 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)';
      let l = true; let r = true;
      if (scrollWidth <= clientWidth + 1) { mask = 'none'; l = false; r = false; }
      else if (scrollLeft <= 0) { mask = 'linear-gradient(to right, black, black 10%, black 90%, transparent)'; l = false; }
      else if (scrollLeft + clientWidth >= scrollWidth - 1) { mask = 'linear-gradient(to right, transparent, black 10%, black 90%, black)'; r = false; }
      scroll.style.setProperty('--genre-mask', mask);
      left.classList.toggle('on', l); right.classList.toggle('on', r);
    };
    scroll.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    requestAnimationFrame(() => { scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2; update(); });
    return rail;
  }

  function historyCard(h, onRemove) {
    const pct = h.d ? clamp((h.t / h.d) * 100, 0, 100) : 0;
    const rm = el('button', { class: 'hRemove', type: 'button', 'aria-label': `Remove ${h.title} from history`, onclick: (e) => { e.preventDefault(); e.stopPropagation(); onRemove(h); } }, ic('x'));
    return el('a', { class: 'hCard', href: `#/watch/${h.id}/${h.ep}?lang=${h.lang || settings.lang}` },
      h.image ? el('img', { src: safeUrl(h.image), alt: '', loading: 'lazy' }) : null,
      rm,
      el('div', { class: 'hInfo' }, el('b', { text: h.title }), el('span', { text: `Episode ${h.ep}` })),
      pct ? el('div', { class: 'hBar' }, el('i', { style: `width:${pct}%` })) : null);
  }
  function removeHistory(h) { history = history.filter((x) => x.id !== h.id); store.set('history', history); }

  function buildHistoryRail() {
    if (!history.length) return null;
    const rail = el('div', { class: 'hRail' });
    const sec = el('section', null, sectionHead('Your Watchlist', 'Watch History'), rail);
    const fill = () => {
      if (!history.length) { sec.remove(); return; }
      rail.replaceChildren(...history.slice(0, 10).map((h) => historyCard(h, (x) => { removeHistory(x); fill(); })), el('a', { class: 'hMore', href: '#/history', text: 'View More' }));
    };
    fill();
    return sec;
  }

  function buildNotice() {
    const msgs = ['Share it with your friends!', 'Add it to your bookmarks!', 'Join the Japanese club!'];
    const spans = msgs.map((m) => el('span', { text: m }));
    let i = 0;
    const paint = () => spans.forEach((s, k) => { s.style.transform = `translateY(${(k - i) * 100}%)`; s.style.opacity = k === i ? '1' : '0'; });
    paint();
    const t = setInterval(() => { i = (i + 1) % msgs.length; paint(); }, 4000);
    const prev = teardown;
    teardown = () => { clearInterval(t); if (prev) prev(); };
    return el('section', { class: 'notice', 'aria-label': 'Community notice' },
      el('img', { class: 'noticeImg', src: mascot, alt: '' }),
      el('div', { class: 'noticeText' }, el('b', { text: `Love ${BRAND}?` }), el('div', { class: 'noticeSub' }, spans)));
  }

  const HOME_TABS = [
    ['newest', 'NEWEST', { sort: 'START_DATE_DESC', status: 'RELEASING' }],
    ['popular', 'POPULAR', { sort: 'POPULARITY_DESC' }],
    ['top', 'TOP RATED', { sort: 'SCORE_DESC' }],
  ];

  function buildTabs() {
    let tab = 0; let page = 1; let lastPage = 99;
    const gridBox = el('div');
    const pgLabel = el('div', { class: 'pg', text: '1' });
    const prev = el('button', { type: 'button', 'aria-label': 'Previous page', onclick: () => { page -= 1; load(); } }, ic('chevL'));
    const next = el('button', { type: 'button', 'aria-label': 'Next page', onclick: () => { page += 1; load(); } }, ic('chevR'));
    const tabBtns = HOME_TABS.map(([k, label], i) => el('button', { class: 'tab', type: 'button', onclick: () => { tab = i; page = 1; load(); } }, label));
    const row = el('div', { class: 'tabsRow' }, el('div', { class: 'tabsScroll' }, el('div', { class: 'tabs', role: 'tablist' }, tabBtns)), el('div', { class: 'pager' }, prev, pgLabel, next));
    const wrap = el('section', null, row, gridBox);
    let seq = 0;
    async function load() {
      const my = ++seq;
      tabBtns.forEach((b, i) => { b.classList.toggle('on', i === tab); b.setAttribute('aria-selected', String(i === tab)); });
      pgLabel.textContent = String(page);
      prev.disabled = page <= 1;
      gridBox.replaceChildren(skelGrid(12));
      try {
        const data = await browse({ ...HOME_TABS[tab][2], page, perPage: 18 });
        if (my !== seq) return;
        lastPage = data.pageInfo && data.pageInfo.lastPage ? data.pageInfo.lastPage : 99;
        next.disabled = !(data.pageInfo ? data.pageInfo.hasNextPage : true);
        gridBox.replaceChildren(data.items.length ? cardGrid(data.items) : el('div', { class: 'emptyBox', text: 'Tidak ada anime.' }));
      } catch (err) {
        if (my !== seq) return;
        gridBox.replaceChildren(errorBox(`Gagal memuat: ${err.message}`, load));
      }
    }
    load();
    return wrap;
  }

  function buildSidePanels(trending) {
    const now = Math.floor(Date.now() / 1000);
    const schedBox = el('div', null, el('div', { class: 'skel', style: 'height:6rem' }));
    const sched = el('section', { class: 'panel' }, el('h3', { text: 'Airing Today' }), schedBox, el('div', { class: 'btnRow', style: 'margin-top:0.6rem' }, el('a', { class: 'linkBtn', href: '#/schedule' }, ic('calendar'), 'Full schedule')));
    api('schedule', { from: now - 3600, to: now + 86400, page: 1 }, { ttl: 120000 }).then((d) => {
      const rows = d.items.slice(0, 8).map((r) => el('a', { class: 'listRow', href: `#/anime/${r.media.id}` },
        el('img', { src: smallCover(r.media), alt: '', loading: 'lazy' }),
        el('div', { class: 'lr' }, el('b', { text: titleOf(r.media) }), el('small', { text: `Episode ${r.episode}` })),
        el('span', { class: 'time', text: hhmm(r.airingAt) })));
      schedBox.replaceChildren(...(rows.length ? rows : [el('p', { class: 'muted', text: 'Tidak ada jadwal.' })]));
    }).catch(() => schedBox.replaceChildren(el('p', { class: 'muted', text: 'Jadwal tidak tersedia.' })));
    const top = el('section', { class: 'panel' }, el('h3', { text: 'Top Trending' }),
      trending.slice(0, 10).map((m, i) => el('a', { class: 'listRow', href: `#/anime/${m.id}` },
        el('span', { class: 'rank', text: String(i + 1) }),
        el('img', { src: smallCover(m), alt: '', loading: 'lazy' }),
        el('div', { class: 'lr' }, el('b', { text: titleOf(m) }), el('small', { text: `${fmtFormat(m.format)} · ${m.averageScore ? '★ ' + m.averageScore : '—'}` })))));
    return el('aside', { class: 'stack' }, sched, top);
  }

  async function renderHome(my, done) {
    const heroBox = el('div', null, el('div', { class: 'skel heroSkeleton' }));
    const sideBox = el('div');
    const hist = buildHistoryRail();
    const page = el('div', { class: 'stack anim-in' },
      heroBox, buildGenreRail(), hist, buildNotice(),
      el('div', { class: 'homeCols' }, buildTabs(), sideBox));
    done(page);
    try {
      const data = await browse({ sort: 'TRENDING_DESC', page: 1, perPage: 16 });
      if (my !== token) return;
      heroBox.replaceChildren(buildHero(data.items));
      sideBox.replaceChildren(buildSidePanels(data.items));
    } catch (err) {
      if (my !== token) return;
      heroBox.replaceChildren(errorBox(`Gagal memuat: ${err.message}`, () => route()));
    }
  }

  /* ------------------------------------------------------------------ SEARCH / TRENDING */
  function renderSearch(my, done, qs) {
    const f = { q: qs.get('q') || '', genre: qs.get('genre') || '', format: qs.get('format') || '', status: qs.get('status') || '', sort: qs.get('sort') || '', year: qs.get('year') || '' };
    const sel = (name, label, opts) => {
      const s = el('select', { id: `sn-${name}`, 'aria-label': label }, opts.map(([v, t]) => el('option', { value: v, text: t })));
      s.value = f[name];
      s.addEventListener('change', () => { f[name] = s.value; apply(); });
      return el('label', { class: 'field' }, label, s);
    };
    const q = el('input', { id: 'sn-q', type: 'search', placeholder: 'Title…', value: f.q, autocomplete: 'off' });
    let qt = 0;
    q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { f.q = q.value.trim(); apply(); }, 350); });
    const year = new Date().getFullYear() + 1;
    const filters = el('div', { class: 'filters' },
      el('label', { class: 'field wide' }, 'Search', q),
      sel('genre', 'Genre', [['', 'Any'], ...GENRES.map((g) => [g, g])]),
      sel('format', 'Format', [['', 'Any'], ...Object.entries(FORMAT_LABEL)]),
      sel('status', 'Status', [['', 'Any'], ['RELEASING', 'Airing'], ['FINISHED', 'Finished'], ['NOT_YET_RELEASED', 'Not yet aired']]),
      sel('year', 'Year', [['', 'Any'], ...Array.from({ length: year - 1979 }, (_, i) => [String(year - i), String(year - i)])]),
      sel('sort', 'Sort', [['', 'Best match'], ['POPULARITY_DESC', 'Popularity'], ['TRENDING_DESC', 'Trending'], ['SCORE_DESC', 'Score'], ['START_DATE_DESC', 'Newest'], ['TITLE_ROMAJI', 'Title A–Z']]));
    const results = el('div');
    const meta = el('p', { class: 'muted', style: 'margin:0 0 0.75rem;font-size:0.85rem' });
    const more = el('div', { class: 'loadMore' });
    let page = 1; let seq = 0; let all = [];
    function apply() {
      const p = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => { if (v) p.set(k, v); });
      history_replace(`#/search${p.toString() ? '?' + p : ''}`);
      page = 1; all = []; load();
    }
    async function load() {
      const mine = ++seq;
      if (page === 1) results.replaceChildren(skelGrid(12));
      more.replaceChildren();
      try {
        const data = await browse({ query: f.q, genre: f.genre, format: f.format, status: f.status, year: f.year, sort: f.sort || (f.q ? 'SEARCH_MATCH' : 'POPULARITY_DESC'), page, perPage: 24 });
        if (mine !== seq || my !== token) return;
        all = all.concat(data.items);
        results.replaceChildren(all.length ? cardGrid(all) : el('div', { class: 'emptyBox', text: 'Tidak ada hasil. Coba kata kunci atau filter lain.' }));
        meta.textContent = all.length ? `${all.length}${data.pageInfo?.total ? ' of ' + data.pageInfo.total : ''} results` : '';
        if (data.pageInfo?.hasNextPage) more.replaceChildren(el('button', { class: 'btn', type: 'button', onclick: () => { page += 1; load(); } }, 'Load more'));
      } catch (err) {
        if (mine !== seq || my !== token) return;
        results.replaceChildren(errorBox(`Gagal memuat: ${err.message}`, load));
      }
    }
    done(el('div', { class: 'anim-in' }, el('h1', { class: 'pageTitle', text: f.genre ? `Genre: ${f.genre}` : 'Search' }), filters, meta, results, more));
    load();
  }
  function history_replace(hash) { try { window.history.replaceState(null, '', hash); } catch { /* abaikan */ } }

  function renderTrending(my, done) {
    const grid = el('div'); const more = el('div', { class: 'loadMore' });
    let page = 1; let all = [];
    async function load() {
      if (page === 1) grid.replaceChildren(skelGrid(18));
      more.replaceChildren();
      try {
        const data = await browse({ sort: 'TRENDING_DESC', page, perPage: 24 });
        if (my !== token) return;
        all = all.concat(data.items);
        grid.replaceChildren(cardGrid(all));
        if (data.pageInfo?.hasNextPage) more.replaceChildren(el('button', { class: 'btn', type: 'button', onclick: () => { page += 1; load(); } }, 'Load more'));
      } catch (err) { if (my === token) grid.replaceChildren(errorBox(`Gagal memuat: ${err.message}`, load)); }
    }
    done(el('div', { class: 'anim-in' }, sectionHead('Right now', 'Trending'), grid, more));
    load();
  }

  /* ------------------------------------------------------------------ SCHEDULE */
  function renderSchedule(my, done) {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
    let sel = 0; let page = 1; let all = []; let seq = 0;
    const list = el('div'); const more = el('div', { class: 'loadMore' });
    const tabs = el('div', { class: 'dayTabs', role: 'tablist' }, days.map((d, i) => el('button', { class: 'dayTab', type: 'button', role: 'tab', onclick: () => { sel = i; page = 1; all = []; paint(); load(); } },
      el('small', { text: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }) }), el('b', { text: String(d.getDate()) }))));
    const paint = () => [...tabs.children].forEach((b, i) => { b.classList.toggle('on', i === sel); b.setAttribute('aria-selected', String(i === sel)); });
    async function load() {
      const mine = ++seq;
      if (page === 1) list.replaceChildren(el('div', { class: 'skel', style: 'height:8rem' }));
      more.replaceChildren();
      const from = Math.floor(days[sel].getTime() / 1000);
      try {
        const data = await api('schedule', { from, to: from + 86400, page }, { ttl: 120000 });
        if (mine !== seq || my !== token) return;
        all = all.concat(data.items);
        const now = Math.floor(Date.now() / 1000);
        list.replaceChildren(all.length ? el('div', { class: 'schedGrid' }, all.map((r) => scheduleRow(r, now))) : el('div', { class: 'emptyBox', text: 'Tidak ada anime tayang hari ini.' }));
        if (data.pageInfo?.hasNextPage) more.replaceChildren(el('button', { class: 'btn', type: 'button', onclick: () => { page += 1; load(); } }, 'Load more'));
      } catch (err) { if (mine === seq && my === token) list.replaceChildren(errorBox(`Gagal memuat: ${err.message}`, load)); }
    }
    done(el('div', { class: 'anim-in' }, sectionHead('Airing', 'Schedule'), tabs, list, more));
    paint(); load();
  }

  /* ------------------------------------------------------------------ HISTORY / BOOKMARKS / PROFILE */
  function renderHistory(done) {
    const grid = el('div', { class: 'hGrid' });
    const clearBtn = el('button', { class: 'linkBtn', type: 'button', onclick: async () => { if (await window.konfirmasi('Hapus semua riwayat tontonan?', { judul: 'Hapus riwayat?', ya: 'Ya, hapus' })) { history = []; store.set('history', history); fill(); } } }, ic('x'), 'Clear all');
    const fill = () => {
      grid.replaceChildren(...history.map((h) => historyCard(h, (x) => { removeHistory(x); fill(); })));
      clearBtn.hidden = !history.length;
      if (!history.length) grid.replaceChildren(el('div', { class: 'emptyBox', style: 'grid-column:1/-1' }, el('p', { text: 'Belum ada riwayat tontonan.' }), el('div', { class: 'btnRow' }, el('a', { class: 'btn primary', href: '#/', text: 'Mulai nonton' }))));
    };
    fill();
    done(el('div', { class: 'anim-in' }, sectionHead('Your Watchlist', 'History', clearBtn), grid));
  }

  function renderBookmarks(done) {
    done(el('div', { class: 'anim-in' }, sectionHead('Saved on this device', 'Bookmarks'),
      bookmarks.length ? el('div', { class: 'cardGrid' }, bookmarks.map(bmCard)) : el('div', { class: 'emptyBox' }, el('p', { text: 'Belum ada bookmark. Tekan ikon penanda di poster anime.' }), el('div', { class: 'btnRow' }, el('a', { class: 'btn primary', href: '#/', text: 'Jelajahi anime' })))));
  }

  function renderProfile(done) {
    const eps = Object.values(seen).reduce((n, a) => n + a.length, 0);
    const seg = (items, cur, fn) => el('div', { class: 'seg' }, items.map(([v, t]) => el('button', { type: 'button', class: v === cur ? 'on' : '', onclick: (e) => { fn(v); [...e.currentTarget.parentNode.children].forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, t)));
    const chk = (label, key) => {
      const i = el('input', { type: 'checkbox' }); i.checked = !!settings[key];
      i.addEventListener('change', () => { settings[key] = i.checked; saveSettings(); });
      return el('label', { class: 'setRow' }, el('span', { text: label }), i);
    };
    done(el('div', { class: 'anim-in stack' },
      el('h1', { class: 'pageTitle', text: 'Profile' }),
      el('div', { class: 'panel profileCard' },
        userAvatar ? el('img', { class: 'profileAvatar', src: userAvatar, alt: '' }) : el('span', { class: 'initial', text: (userName || 'S').charAt(0).toUpperCase() }),
        el('div', { style: 'min-width:0;flex:1' }, el('b', { style: 'font-size:1.2rem', text: userName || 'Guest' }), el('p', { class: 'muted', style: 'margin:0.2rem 0 0.6rem;font-size:0.85rem', text: loggedIn ? 'Akun Ekskul Jepang' : 'Login ke akun Ekskul Jepang untuk profil lengkap.' }),
          el('div', { class: 'btnRow' },
            loggedIn ? el('a', { class: 'btn', href: D.profileUrl || '#', text: 'Profil situs' }) : [el('a', { class: 'btn primary', href: D.loginUrl || '#', text: 'Login' }), el('a', { class: 'btn', href: D.signupUrl || '#', text: 'Sign-up' })]))),
      el('div', { class: 'statRow' },
        el('div', { class: 'stat' }, el('b', { text: String(bookmarks.length) }), el('small', { text: 'Bookmarks' })),
        el('div', { class: 'stat' }, el('b', { text: String(history.length) }), el('small', { text: 'In history' })),
        el('div', { class: 'stat' }, el('b', { text: String(eps) }), el('small', { text: 'Episodes watched' }))),
      el('section', { class: 'panel' }, el('h3', { text: 'Settings' }),
        el('div', { class: 'setRow' }, el('span', { text: 'Default audio' }), seg([['sub', 'Sub'], ['dub', 'Dub']], settings.lang, (v) => { settings.lang = v; saveSettings(); })),
        el('div', { class: 'setRow' }, el('span', { text: 'Theme' }), el('div', { class: 'seg', style: 'flex-wrap:wrap' }, THEMES.map(([k, t]) => el('button', { type: 'button', 'data-theme-pick': k, class: k === theme ? 'on' : '', onclick: () => applyTheme(k) }, t)))),
        chk('Autoplay video', 'autoplay'), chk('Auto-play next episode', 'autonext')),
      el('section', { class: 'panel' }, el('h3', { text: 'Bookmarks' }),
        bookmarks.length ? el('div', { class: 'cardGrid' }, bookmarks.slice(0, 12).map(bmCard)) : el('p', { class: 'muted', text: 'Belum ada bookmark.' }),
        bookmarks.length > 12 ? el('div', { class: 'btnRow', style: 'margin-top:0.75rem' }, el('a', { class: 'linkBtn', href: '#/bookmarks', text: 'See all' })) : null),
      el('p', { class: 'muted', style: 'font-size:0.78rem;margin:0', text: 'Bookmark, riwayat, dan pengaturan disimpan di browser perangkat ini.' })));
    applyTheme(theme, false);
  }

  /* ------------------------------------------------------------------ INFO */
  const epNum = (e, i) => Number(e.number ?? e.episode ?? e.ep ?? i + 1) || i + 1;
  function normEpisodes(list, media) {
    let eps = (Array.isArray(list) ? list : []).map((e, i) => ({ n: epNum(e, i), title: typeof e.title === 'string' ? e.title : (e.title && (e.title.english || e.title.romaji)) || '', image: safeUrl(e.image || e.thumbnail || e.img || '') }));
    eps.sort((a, b) => a.n - b.n);
    if (!eps.length && media) {
      const count = airedCount(media) || Number(media.episodes) || 0;
      eps = Array.from({ length: count }, (_, i) => ({ n: i + 1, title: '', image: '' }));
    }
    return eps;
  }
  async function loadEpisodes(id, media) {
    try {
      const d = await api('episodes', { animeId: id }, { ttl: 300000 });
      return normEpisodes(d.episodes, media);
    } catch { return normEpisodes([], media); }
  }

  function episodeBrowser(id, eps, current, lang, mode0) {
    let mode = mode0;
    const box = el('div');
    const fill = () => {
      if (!eps.length) { box.replaceChildren(el('div', { class: 'emptyBox', text: 'Daftar episode belum tersedia.' })); return; }
      if (mode === 'grid') {
        box.replaceChildren(el('div', { class: 'epGrid' }, eps.map((e) => el('a', { class: `epBtn${e.n === current ? ' on' : ''}${(seen[id] || []).includes(e.n) ? ' seen' : ''}`, href: `#/watch/${id}/${e.n}?lang=${lang}`, title: e.title || `Episode ${e.n}`, text: String(e.n), style: 'display:block;text-align:center' }))));
      } else {
        box.replaceChildren(el('div', { class: 'epList' }, eps.map((e) => el('a', { class: `epRow${e.n === current ? ' on' : ''}`, href: `#/watch/${id}/${e.n}?lang=${lang}` },
          e.image ? el('img', { src: e.image, alt: '', loading: 'lazy' }) : null,
          el('span', { class: 'n', text: String(e.n) }),
          el('span', { class: 't' }, e.title || `Episode ${e.n}`, (seen[id] || []).includes(e.n) ? el('small', { text: 'Watched' }) : null)))));
      }
      box.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    };
    const gBtn = el('button', { type: 'button', 'aria-label': 'Grid view', onclick: () => { mode = 'grid'; store.set('epmode', mode); sync(); } }, ic('grid'));
    const lBtn = el('button', { type: 'button', 'aria-label': 'List view', onclick: () => { mode = 'list'; store.set('epmode', mode); sync(); } }, ic('list'));
    const sync = () => { gBtn.classList.toggle('on', mode === 'grid'); lBtn.classList.toggle('on', mode === 'list'); fill(); };
    sync();
    return el('section', null, el('div', { class: 'epHead' }, el('h2', { class: 'sectionTitle sm', text: `Episodes${eps.length ? ` (${eps.length})` : ''}` }), el('div', { class: 'seg' }, gBtn, lBtn)), box);
  }

  async function renderInfo(my, done, id) {
    done(el('div', { class: 'stack' }, el('div', { class: 'skel', style: 'height:22rem' }), skelGrid(6)));
    let media;
    try { media = (await api('detail', { animeId: id }, { ttl: 300000 })).media; }
    catch (err) { if (my === token) done(errorBox(`Gagal memuat detail: ${err.message}`, () => route())); return; }
    if (my !== token) return;
    const title = titleOf(media);
    document.title = `${title} | ${BRAND}`;
    const desc = cleanDesc(media.description);
    const aired = airedCount(media);
    const h = history.find((x) => x.id === id);
    const startEp = h ? h.ep : 1;
    const on = isBookmarked(id);
    const bmBtn = el('button', { class: `btn pill${on ? ' active' : ''}`, type: 'button' }, ic('bookmark', on ? 'fill' : ''), on ? 'Bookmarked' : 'Bookmark');
    bmBtn.addEventListener('click', () => {
      const now = toggleBookmark(media);
      bmBtn.className = `btn pill${now ? ' active' : ''}`;
      bmBtn.replaceChildren(ic('bookmark', now ? 'fill' : ''), now ? 'Bookmarked' : 'Bookmark');
    });
    const studio = media.studios?.nodes?.[0]?.name;
    const aliases = [media.title?.native, media.title?.english, media.title?.romaji].filter((t, i, a) => t && t !== title && a.indexOf(t) === i);
    const descEl = el('p', { class: 'desc clamp', text: desc || 'Belum ada sinopsis.' });
    const descToggle = desc.length > 280 ? el('button', { class: 'linkBtn', type: 'button', style: 'margin-top:0.5rem', onclick: (e) => { const c = descEl.classList.toggle('clamp'); e.currentTarget.textContent = c ? 'Read more' : 'Show less'; } }, 'Read more') : null;
    if (!descToggle) descEl.classList.remove('clamp');
    const dl = (rows) => el('dl', { class: 'dataList' }, rows.filter((r) => r[1]).map(([k, v]) => el('div', null, el('dt', { text: k }), el('dd', { text: String(v) }))));
    const epSlot = el('div', null, el('div', { class: 'skel', style: 'height:8rem' }));
    const relEdges = (media.relations?.edges || []).filter((e) => e.node && e.node.type === 'ANIME' && !e.node.isAdult).slice(0, 12);
    const recs = (media.recommendations?.nodes || []).map((n) => n.mediaRecommendation).filter((m) => m && !m.isAdult).slice(0, 12);
    const trailer = media.trailer && media.trailer.site === 'youtube' && /^[\w-]{6,20}$/.test(media.trailer.id || '') ? `https://www.youtube.com/watch?v=${media.trailer.id}` : '';

    const page = el('div', { class: 'anim-in' },
      el('section', { class: 'infoHero' },
        safeUrl(media.bannerImage || media.coverImage?.extraLarge) ? el('img', { class: 'infoBanner', src: safeUrl(media.bannerImage || media.coverImage?.extraLarge), alt: '' }) : null,
        el('div', { class: 'infoBannerShade' }),
        el('div', { class: 'infoRow' },
          el('img', { class: 'poster', src: coverOf(media), alt: title }),
          el('div', { class: 'infoMain' },
            el('h1', { class: 'infoTitle', text: title }),
            aliases.length ? el('p', { class: 'infoSub', text: aliases.slice(0, 2).join(' · ') }) : null,
            el('div', { class: 'chips' },
              el('span', { class: 'chip', text: fmtFormat(media.format) }),
              media.status ? el('span', { class: 'chip', text: STATUS_LABEL[media.status] || media.status }) : null,
              media.averageScore ? el('span', { class: 'chip' }, ic('star'), String(media.averageScore)) : null,
              media.duration ? el('span', { class: 'chip', text: `${media.duration} mins` }) : null,
              media.seasonYear ? el('span', { class: 'chip', text: `${cap(media.season)} ${media.seasonYear}`.trim() }) : null),
            el('div', { class: 'chips' }, (media.genres || []).map((g) => el('a', { class: 'chip genre', href: `#/search?genre=${enc(g)}`, text: g }))),
            el('div', { class: 'btnRow' },
              el('a', { class: 'btn primary pill', href: `#/watch/${id}/${startEp}` }, ic('play'), h ? `Continue EP ${startEp}` : 'Watch now'),
              bmBtn,
              trailer ? el('a', { class: 'btn pill', href: trailer, target: '_blank', rel: 'noopener noreferrer' }, ic('external'), 'Trailer') : null)))),
      el('div', { class: 'infoCols' },
        el('aside', { class: 'panel' }, el('h3', { text: 'Details' }), dl([
          ['Format', fmtFormat(media.format)], ['Status', STATUS_LABEL[media.status] || ''], ['Episodes', media.episodes || (aired ? `${aired}+` : '')],
          ['Duration', media.duration ? `${media.duration} mins` : ''], ['Season', media.seasonYear ? `${cap(media.season)} ${media.seasonYear}` : ''],
          ['Aired', fmtDate(media.startDate) !== '?' ? fmtDate(media.startDate) : ''], ['Studio', studio], ['Source', cap((media.source || '').replace(/_/g, ' '))],
          ['Score', media.averageScore ? `${media.averageScore} / 100` : ''], ['Popularity', media.popularity ? media.popularity.toLocaleString() : ''],
          ['Next episode', media.nextAiringEpisode ? `EP ${media.nextAiringEpisode.episode} · ${new Date(media.nextAiringEpisode.airingAt * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : '']])),
        el('div', { class: 'stack' },
          el('section', null, el('h2', { class: 'sectionTitle sm', text: 'Synopsis', style: 'margin-bottom:0.6rem' }), descEl, descToggle),
          epSlot,
          relEdges.length ? el('section', null, el('h2', { class: 'sectionTitle sm', style: 'margin-bottom:0.6rem', text: 'Related' }), el('div', { class: 'cardGrid' }, relEdges.map((e) => card({ ...e.node, nextAiringEpisode: null })))) : null,
          recs.length ? el('section', null, el('h2', { class: 'sectionTitle sm', style: 'margin-bottom:0.6rem', text: 'You might like' }), el('div', { class: 'cardGrid' }, recs.map((m) => card(m)))) : null)));
    done(page);

    const eps = await loadEpisodes(id, media);
    if (my !== token) return;
    epSlot.replaceChildren(episodeBrowser(id, eps, h ? h.ep : 0, settings.lang, store.get('epmode', eps.length > 60 ? 'grid' : 'list')));
  }

  /* ------------------------------------------------------------------ WATCH */
  const KEY = (id, ep) => `${id}:${ep}`;
  function renderWatch(my, done, id, ep, qs) {
    let lang = qs.get('lang') === 'dub' ? 'dub' : (qs.get('lang') === 'sub' ? 'sub' : settings.lang);
    let media = null; let eps = [];
    let hls = null; let sources = []; let srcIdx = 0; let streamData = null;
    let lastSave = 0; let ended = false; let gone = false; const tried = new Set();
    let extSubs = []; let embSubs = []; let subItems = []; let subCur = -1; let subPicked = false; let subToken = 0; const subBlobs = new Map();

    const video = el('video', { controls: true, playsinline: true, preload: 'metadata', controlsList: 'nofullscreen', 'aria-label': 'Video player' });
    /* Subtitle sebagai TEKS DOM (bukan ::cue bawaan video) supaya bisa diterjemahkan browser
       (Google Translate/Chrome, Edge, Firefox, ekstensi penerjemah). Overlay ada di dalam playerBox. */
    const subTop = el('div', { class: 'subLines subTop', translate: 'yes' });
    const subBot = el('div', { class: 'subLines subBot', translate: 'yes' });
    const subOverlay = el('div', { class: 'subOverlay', translate: 'yes', 'aria-hidden': 'true' }, subTop, subBot);
    const fsBtn = el('button', { class: 'fsBtn', type: 'button', 'aria-label': 'Layar penuh', title: 'Layar penuh' }, '⛶');
    const msg = el('div', { class: 'playerMsg', role: 'status', 'aria-live': 'polite' }, loaderNode('Mencari sumber streaming…'));
    const buf = el('div', { class: 'bufSpin', hidden: true, 'aria-hidden': 'true' }, el('span', { class: 'sn-spinner' }));
    const skipBtn = el('button', { class: 'skipBtn', type: 'button', hidden: true, text: 'Skip intro ›' });
    const playerBox = el('div', { class: 'playerBox' }, video, subOverlay, buf, msg, skipBtn, fsBtn);
    const titleEl = el('h1', { class: 'watchTitle', text: `Episode ${ep}` });
    const subEl = el('p', { class: 'muted', style: 'margin:0;font-size:0.85rem', text: `Episode ${ep}` });
    const srcSel = el('select', { class: 'sel', 'aria-label': 'Server' });
    const subSel = el('select', { class: 'sel', 'aria-label': 'Subtitle', title: 'Subtitle' }, el('option', { value: '-1', text: 'Subtitle: …' }));
    const langSeg = el('div', { class: 'seg' }, [['sub', 'Sub'], ['dub', 'Dub']].map(([v, t]) => el('button', { type: 'button', class: v === lang ? 'on' : '', onclick: () => go(`/watch/${id}/${ep}?lang=${v}`) }, t)));
    const prevBtn = el('a', { class: 'btn', href: '#/watch/' + id + '/' + ep, style: 'opacity:0.4;pointer-events:none', 'aria-disabled': 'true', 'aria-label': 'Previous episode' }, ic('chevL'), 'Prev');
    const nextBtn = el('a', { class: 'btn', href: '#/watch/' + id + '/' + ep, style: 'opacity:0.4;pointer-events:none', 'aria-disabled': 'true', 'aria-label': 'Next episode' }, 'Next', ic('chevR'));
    const autoChk = el('input', { type: 'checkbox' }); autoChk.checked = !!settings.autonext;
    autoChk.addEventListener('change', () => { settings.autonext = autoChk.checked; saveSettings(); });
    const epSlot = el('div', null, el('div', { class: 'skel', style: 'height:10rem' }));
    const bmBox = el('div');

    const page = el('div', { class: 'anim-in' },
      el('div', { class: 'watchCols' },
        el('div', null,
          playerBox,
          el('div', { class: 'watchBar' }, el('div', { class: 'watchOpts' }, prevBtn, nextBtn), el('div', { class: 'watchOpts' }, langSeg, srcSel, subSel, el('label', { class: 'toggle' }, autoChk, 'Auto-next'))),
          titleEl, subEl, bmBox,
          el('p', { class: 'legal', text: `${BRAND} tidak menghosting video. Pastikan kamu punya hak atas sumber yang dipakai.` })),
        epSlot));
    done(page);

    const showMsg = (text, spin = false, retry = false) => {
      msg.hidden = false;
      buf.hidden = true;
      const parts = [];
      if (spin) parts.push(loaderNode(text));
      else parts.push(el('p', { text }));
      if (retry) {
        const row = el('div', { class: 'btnRow' }, el('button', { class: 'btn', type: 'button', onclick: () => { tried.clear(); loadStream(); } }, 'Coba lagi'));
        if (sources.length > 1) row.append(el('button', { class: 'btn', type: 'button', onclick: () => nextSource() }, 'Server lain'));
        parts.push(row);
      }
      msg.replaceChildren(...parts);
    };
    const hideMsg = () => { msg.hidden = true; };
    const stageMsg = (text) => { const p = msg.querySelector('.snLoader p'); if (p && !msg.hidden) p.textContent = text; };

    function destroyHls() { if (hls) { try { hls.destroy(); } catch { /* sudah hilang */ } hls = null; } }
    function clearVideo() {
      destroyHls();
      try { video.pause(); } catch { /* abaikan */ }
      video.querySelectorAll('track').forEach((t) => t.remove());
      video.removeAttribute('src');
      video.load();
    }

    function saveProgress(force) {
      if (!media || !video.duration || !isFinite(video.duration)) return;
      const now = Date.now();
      if (!force && now - lastSave < 5000) return;
      lastSave = now;
      progress[KEY(id, ep)] = { t: Math.floor(video.currentTime), d: Math.floor(video.duration) };
      const keys = Object.keys(progress);
      if (keys.length > 300) delete progress[keys[0]];
      store.set('progress', progress);
      pushHistory({ id, title: titleOf(media), image: coverOf(media) || smallCover(media), ep, t: Math.floor(video.currentTime), d: Math.floor(video.duration), at: now, lang });
      if (video.currentTime / video.duration > 0.8) {
        seen[id] = Array.from(new Set([...(seen[id] || []), ep])).sort((a, b) => a - b);
        store.set('seen', seen);
      }
    }
    video.addEventListener('timeupdate', () => {
      saveProgress(false);
      const intro = streamData?.intro;
      if (intro && intro.end > intro.start) skipBtn.hidden = !(video.currentTime >= intro.start && video.currentTime < intro.end - 1);
    });
    video.addEventListener('pause', () => saveProgress(true));
    video.addEventListener('playing', () => { hideMsg(); buf.hidden = true; });
    video.addEventListener('loadedmetadata', () => { hideMsg(); });
    video.addEventListener('canplay', () => { hideMsg(); buf.hidden = true; });
    video.addEventListener('waiting', () => { if (msg.hidden) buf.hidden = false; });
    video.addEventListener('seeked', () => { buf.hidden = true; });
    video.addEventListener('error', () => { if (!gone && video.src) nextSource('Sumber tidak bisa diputar.'); });
    video.addEventListener('ended', () => {
      if (ended) return; ended = true;
      saveProgress(true);
      const nx = eps.find((e) => e.n === ep + 1);
      if (settings.autonext && nx) go(`/watch/${id}/${nx.n}?lang=${lang}`);
    });
    skipBtn.addEventListener('click', () => { if (streamData?.intro) video.currentTime = streamData.intro.end; skipBtn.hidden = true; });
    const onHide = () => saveProgress(true);
    window.addEventListener('pagehide', onHide);
    teardown = () => { gone = true; saveProgress(true); window.removeEventListener('pagehide', onHide); document.removeEventListener('fullscreenchange', bindSubTracks); document.removeEventListener('fullscreenchange', lepasKunci); document.removeEventListener('webkitfullscreenchange', lepasKunci); document.removeEventListener('webkitfullscreenchange', bindSubTracks); clearVideo(); revokeSubs(); };

    /* ----- Subtitle -----
       Sumber: (1) subtitle eksternal dari backend (SRT/ASS/VTT; dikonversi ke WebVTT oleh
       sakuranime-subs.js karena <track> hanya paham WebVTT) dan (2) subtitle bawaan playlist HLS. */
    /* ----- Subtitle sebagai teks DOM -----
       Track dibuat mode 'hidden' (cue tetap dimuat, tidak digambar browser) lalu cue aktif ditulis ke
       .subOverlay. iPhone (tanpa fullscreen elemen) dan fullscreen native video memakai cue bawaan. */
    const canBoxFs = !!(playerBox.requestFullscreen || playerBox.webkitRequestFullscreen);
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const subNativeNow = () => !canBoxFs || fsEl() === video;
    const boundTracks = new WeakSet();
    function renderSubOverlay() {
      subTop.replaceChildren(); subBot.replaceChildren();
      if (subNativeNow()) return;
      let any = false;
      for (const tr of Array.from(video.textTracks)) {
        if (tr.mode !== 'hidden' || (tr.kind !== 'subtitles' && tr.kind !== 'captions') || !tr.activeCues) continue;
        for (const cue of Array.from(tr.activeCues)) {
          const line = el('div', { class: 'subLine' });
          try { line.append(cue.getCueAsHTML()); } catch { line.textContent = cue.text || ''; }
          subBot.append(line); // selalu di bawah, termasuk cue ASS yang berposisi atas
          any = true;
        }
      }
      const cur = subItems[subCur];
      const code = cur && cur.code ? cur.code : '';
      if (code) subOverlay.setAttribute('lang', code); else subOverlay.removeAttribute('lang');
      subOverlay.classList.toggle('on', any);
    }
    function bindSubTracks() {
      const target = subNativeNow() ? 'showing' : 'hidden';
      for (const tr of Array.from(video.textTracks)) {
        if (tr.kind !== 'subtitles' && tr.kind !== 'captions') continue;
        if (!boundTracks.has(tr)) { boundTracks.add(tr); tr.addEventListener('cuechange', renderSubOverlay); }
        if (tr.mode !== 'disabled' && tr.mode !== target) tr.mode = target;
      }
      renderSubOverlay();
    }
    video.textTracks.addEventListener('addtrack', bindSubTracks);
    video.textTracks.addEventListener('change', bindSubTracks);
    document.addEventListener('fullscreenchange', bindSubTracks);
    document.addEventListener('webkitfullscreenchange', bindSubTracks);
    fsBtn.hidden = !canBoxFs;
    fsBtn.addEventListener('click', () => {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const r = (playerBox.requestFullscreen || playerBox.webkitRequestFullscreen).call(playerBox);
      const kunci = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch { /* tidak didukung */ } };
      if (r && r.then) r.then(kunci).catch(() => {}); else kunci();
    });
    const lepasKunci = () => { if (!fsEl()) { try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch { /* abaikan */ } } };
    document.addEventListener('fullscreenchange', lepasKunci);
    document.addEventListener('webkitfullscreenchange', lepasKunci);
    function removeSubTracks() { video.querySelectorAll('track[data-sn]').forEach((t) => t.remove()); renderSubOverlay(); }
    function revokeSubs() { subBlobs.forEach((u) => { try { URL.revokeObjectURL(u); } catch { /* abaikan */ } }); subBlobs.clear(); }
    const subLib = () => window.HutaoSubs || { toVtt: () => '', pickDefault: () => -1, langOf: () => '' };

    function renderSubMenu() {
      subItems = extSubs.concat(embSubs);
      if (!subItems.length) {
        subSel.replaceChildren(el('option', { value: '-1', text: 'Subtitle: tidak tersedia' }));
        subSel.disabled = true;
        return;
      }
      subSel.disabled = false;
      subSel.replaceChildren(el('option', { value: '-1', text: 'Subtitle: Off' }), ...subItems.map((it, i) => el('option', { value: String(i), text: `Subtitle: ${it.label}` })));
      subSel.value = String(subCur);
    }

    /* Ambil teks subtitle lewat proxy; retry 1x untuk 502/503 (sering transient:
       token proxy baru di-mint atau CDN upstream provider sedang goyah) sebelum
       menyerah. Timeout per percobaan 15s supaya 2 percobaan tetap wajar (<~32s). */
    async function fetchSubtitleText(url, signal) {
      const attempt = async () => {
        const ctl = new AbortController();
        const onAbort = () => ctl.abort();
        signal.addEventListener('abort', onAbort, { once: true });
        const to = setTimeout(() => ctl.abort(), 15000);
        try {
          const r = await fetch(url, { credentials: 'same-origin', signal: ctl.signal, cache: 'no-store' });
          if (!r.ok) {
            const err = new Error(`HTTP ${r.status}`);
            err.status = r.status;
            throw err;
          }
          return await r.text();
        } finally {
          clearTimeout(to);
          signal.removeEventListener('abort', onAbort);
        }
      };
      try {
        return await attempt();
      } catch (err) {
        if (signal.aborted) throw err;
        const retriable = err && (err.status === 502 || err.status === 503 || err.name === 'AbortError');
        if (!retriable) throw err;
        await new Promise((r) => setTimeout(r, 800));
        if (signal.aborted) throw err;
        return await attempt();
      }
    }

    async function chooseSub(i) {
      const tk = ++subToken;
      subCur = i;
      removeSubTracks();
      if (hls) { try { hls.subtitleTrack = -1; } catch { /* belum ada track */ } }
      subSel.value = String(i);
      const it = subItems[i];
      if (i < 0 || !it) return;
      if (it.kind === 'hls') {
        if (hls) { try { hls.subtitleDisplay = subNativeNow(); hls.subtitleTrack = it.index; } catch { /* abaikan */ } bindSubTracks(); }
        return;
      }
      try {
        let blob = subBlobs.get(it.url);
        if (!blob) {
          subSel.disabled = true;
          const ctl = new AbortController();
          const raw = await fetchSubtitleText(it.url, ctl.signal);
          if (gone || tk !== subToken) return;
          const vtt = subLib().toVtt(raw);
          if (!vtt) throw new Error('format subtitle tidak dikenali');
          blob = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
          subBlobs.set(it.url, blob);
        }
        if (gone || tk !== subToken) return;
        const t = document.createElement('track');
        t.kind = 'subtitles'; t.label = it.label; t.src = blob; t.setAttribute('data-sn', '1');
        if (/^[a-z]{2,3}$/.test(it.code || '')) t.srclang = it.code;
        if (subNativeNow()) t.default = true;
        video.append(t);
        t.track.mode = subNativeNow() ? 'showing' : 'hidden';
        bindSubTracks();
      } catch (err) {
        if (!gone && tk === subToken) {
          const reason = err && err.name === 'AbortError' ? 'timeout'
            : err && err.status ? `server membalas HTTP ${err.status}`
            : (err && err.message) || 'error';
          toast(`Subtitle gagal dimuat (${reason}). Coba pilih ulang atau ganti server.`);
        }
      } finally {
        if (!gone) subSel.disabled = !subItems.length;
      }
    }

    function applySubtitles(subs) {
      subToken += 1; removeSubTracks();
      embSubs = []; subCur = -1; subPicked = false;
      const count = {};
      extSubs = (Array.isArray(subs) ? subs : []).filter((x) => x && (x.url || x.URL)).map((x, i) => {
        const base = (x.label || x.lang || `Subtitle ${i + 1}`).toString().slice(0, 40);
        count[base] = (count[base] || 0) + 1;
        return { kind: 'ext', url: x.url || x.URL, code: subLib().langOf(x), label: count[base] > 1 ? `${base} (${count[base]})` : base };
      });
      renderSubMenu();
      if (settings.subOff || lang === 'dub') return; // dub: subtitle mati secara default
      const k = subLib().pickDefault(extSubs, settings.sublang);
      if (k >= 0) chooseSub(k);
    }

    function onEmbeddedSubs(list) {
      embSubs = (Array.isArray(list) ? list : []).map((t, i) => ({
        kind: 'hls', index: i, label: String(t.name || t.lang || `Subtitle ${i + 1}`).slice(0, 40), code: subLib().langOf({ lang: t.lang, label: t.name }),
      }));
      renderSubMenu();
      const cur = subItems[subCur];
      if (hls && (!cur || cur.kind !== 'hls')) { try { hls.subtitleTrack = -1; } catch { /* abaikan */ } } // cegah double-subtitle
      if (subCur < 0 && !subPicked && !extSubs.length && lang === 'sub' && !settings.subOff) {
        const k = subLib().pickDefault(embSubs, settings.sublang);
        if (k >= 0) chooseSub(extSubs.length + k);
      }
    }
    subSel.addEventListener('change', () => {
      subPicked = true;
      const i = Number(subSel.value);
      const it = subItems[i];
      settings.subOff = !(i >= 0 && it);
      if (it && it.code) settings.sublang = it.code;
      saveSettings();
      chooseSub(i);
    });

    function nextSource(reason) {
      tried.add(srcIdx);
      const n = sources.findIndex((_, i) => !tried.has(i));
      if (n === -1) { showMsg(`${reason || 'Semua sumber gagal.'} Coba episode lain atau Sub/Dub.`, false, true); return; }
      srcSel.value = String(n);
      setSource(n);
    }

    async function setSource(i) {
      const s = sources[i];
      if (!s) return;
      srcIdx = i;
      clearVideo();
      showMsg('Menghubungkan ke server…', true);
      applySubtitles(s.subtitles);
      const url = s.url;
      const isHls = s.type === 'hls' || /\.m3u8(\?|$)/i.test(url);
      const startAt = (() => { const p = progress[KEY(id, ep)]; return p && p.t > 5 && p.d && p.t < p.d * 0.95 ? p.t : 0; })();
      const resume = () => { if (startAt && !video.dataset.resumed) { video.dataset.resumed = '1'; try { video.currentTime = startAt; } catch { /* abaikan */ } } };
      delete video.dataset.resumed;
      video.addEventListener('loadedmetadata', resume, { once: true });

      if (isHls && window.Hls && window.Hls.isSupported()) {
        const H = window.Hls;
        hls = new H({ enableWorker: false, lowLatencyMode: false, renderTextTracksNatively: true, capLevelToPlayerSize: false, minAutoBitrate: 0, appendInSequenceGaps: true, forceKeyFrameOnDiscontinuity: true, startFragPrefetch: true, defaultAudioCodec: 'mp4a.40.2' });
        let mediaRetries = 0; let netRetries = 0;
        hls.once(H.Events.MANIFEST_PARSED, () => stageMsg('Menyiapkan video…'));
        hls.once(H.Events.FRAG_LOADING, () => stageMsg('Buffering…'));
        hls.on(H.Events.SUBTITLE_TRACKS_UPDATED, (_e, d) => onEmbeddedSubs((d && d.subtitleTracks) || (hls && hls.subtitleTracks) || []));
        hls.on(H.Events.ERROR, (_e, d) => {
          if (!d || !d.fatal) return;
          const details = d.details || d.type || 'unknown';
          console.error('Hutaonime HLS error', details);
          if (details === (H.ErrorDetails && H.ErrorDetails.MANIFEST_PARSING_ERROR)) {
            destroyHls(); video.src = url; video.load(); return;
          }
          if (d.type === (H.ErrorTypes && H.ErrorTypes.MEDIA_ERROR) && mediaRetries < 1) { mediaRetries += 1; try { hls.recoverMediaError(); return; } catch { /* lanjut */ } }
          if (d.type === (H.ErrorTypes && H.ErrorTypes.NETWORK_ERROR) && netRetries < 1) { netRetries += 1; try { hls.startLoad(); return; } catch { /* lanjut */ } }
          nextSource(`HLS error: ${details}.`);
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      } else if (isHls && video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
      } else if (s.type === 'mp4' || !isHls) {
        video.src = url;
      } else {
        nextSource('Browser tidak mendukung HLS.');
        return;
      }
      if (settings.autoplay) { try { await video.play(); } catch { hideMsg(); /* autoplay diblokir */ } }
    }

    async function loadStream() {
      showMsg('Mencari sumber streaming…', true);
      try {
        const data = await api('stream', { animeId: id, episode: ep, lang, quality: 'auto', refresh: '1' });
        if (gone || my !== token) return;
        streamData = data.stream || {};
        const pool = (streamData.sources || []).map((s) => ({ ...s, label: s.label || '' }));
        (streamData.servers || []).forEach((sv) => (sv.sources || []).forEach((s) => pool.push({ ...s, label: sv.name || sv.provider || '' })));
        sources = pool.filter((s) => s && s.url && s.playable !== false && s.verification !== 'dead' && s.type !== 'embed');
        if (!sources.length) { showMsg('Tidak ada sumber video yang bisa diputar. Coba episode lain atau Sub/Dub.', false, true); return; }
        srcSel.replaceChildren(...sources.map((s, i) => el('option', { value: String(i), text: `${s.label || 'Server ' + (i + 1)} · ${s.quality || 'auto'}` })));
        srcSel.style.display = sources.length > 1 ? '' : 'none';
        tried.clear();
        await setSource(0);
      } catch (err) {
        if (gone || my !== token) return;
        showMsg(`Gagal memutar: ${err.message}`, false, true);
      }
    }
    srcSel.addEventListener('change', () => { tried.clear(); setSource(Number(srcSel.value) || 0); });

    // detail + daftar episode (paralel dengan stream)
    api('detail', { animeId: id }, { ttl: 300000 }).then(async (d) => {
      if (gone || my !== token) return;
      media = d.media;
      const poster = safeUrl(media?.bannerImage) || coverOf(media);
      if (poster) msg.style.setProperty('--sn-poster', `url("${poster.replace(/["\\\n\r]/g, '')}")`);
      const t = titleOf(media);
      document.title = `EP ${ep} · ${t} | ${BRAND}`;
      titleEl.replaceChildren(el('a', { href: `#/anime/${id}`, text: t }));
      eps = await loadEpisodes(id, media);
      if (gone || my !== token) return;
      const cur = eps.find((e) => e.n === ep);
      subEl.textContent = cur && cur.title ? `Episode ${ep} — ${cur.title}` : `Episode ${ep}`;
      const p = eps.find((e) => e.n === ep - 1); const n = eps.find((e) => e.n === ep + 1);
      [[prevBtn, p], [nextBtn, n]].forEach(([b, tgt]) => { if (tgt) { b.href = `#/watch/${id}/${tgt.n}?lang=${lang}`; b.removeAttribute('aria-disabled'); b.style.opacity = ''; b.style.pointerEvents = ''; } });
      epSlot.replaceChildren(episodeBrowser(id, eps, ep, lang, store.get('epmode', 'grid')));
      const on = isBookmarked(id);
      const bmBtn = el('button', { class: `btn pill${on ? ' active' : ''}`, type: 'button', style: 'margin-top:0.75rem' }, ic('bookmark', on ? 'fill' : ''), on ? 'Bookmarked' : 'Bookmark');
      bmBtn.addEventListener('click', () => { const now = toggleBookmark(media); bmBtn.className = `btn pill${now ? ' active' : ''}`; bmBtn.replaceChildren(ic('bookmark', now ? 'fill' : ''), now ? 'Bookmarked' : 'Bookmark'); });
      bmBox.replaceChildren(bmBtn);
      pushHistory({ id, title: t, image: coverOf(media) || smallCover(media), ep, t: (progress[KEY(id, ep)] || {}).t || 0, d: (progress[KEY(id, ep)] || {}).d || 0, at: Date.now(), lang });
    }).catch(() => {
      if (gone || my !== token) return;
      titleEl.textContent = `Anime ${id}`;
      epSlot.replaceChildren();
    });
    loadStream();
  }

  /* ------------------------------------------------------------------ boot */
  applyTheme(theme, false);
  updateBadges();
  primeBadge();
  if (D.animeId && !location.hash) location.replace(`#/anime/${D.animeId}`);
  route();
})();
