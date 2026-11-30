/* core.js — outils partagés : stockage, interface, dates */
(function () {
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Petit stockage synchrone (réglages)
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cadeau_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cadeau_' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem('cadeau_' + k); } catch (e) {} }
  };

  // IndexedDB (photos, musique, agenda, journal)
  const STORES = ['photos', 'tracks', 'events', 'journal', 'kv'];
  let dbp = null;
  function open() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('sirene', 1);
      r.onupgradeneeded = () => { const d = r.result; STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: s === 'kv' ? 'k' : 'id' }); }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  const tx = (s, mode, f) => open().then(d => new Promise((res, rej) => {
    const t = d.transaction(s, mode); const r = f(t.objectStore(s));
    t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  }));
  const DB = {
    all: s => tx(s, 'readonly', st => st.getAll()),
    get: (s, id) => tx(s, 'readonly', st => st.get(id)),
    put: (s, o) => tx(s, 'readwrite', st => st.put(o)),
    del: (s, id) => tx(s, 'readwrite', st => st.delete(id)),
    clear: s => tx(s, 'readwrite', st => st.clear())
  };
  const kv = {
    async get(k, d) { try { const r = await DB.get('kv', k); return r ? r.v : d; } catch (e) { return d; } },
    set: (k, v) => DB.put('kv', { k, v })
  };

  // Dates
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => ymd(new Date());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtLong = s => parse(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtShort = s => parse(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  // Interface
  function toast(m) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = m; t.className = 'show'; clearTimeout(toast._t); toast._t = setTimeout(() => t.className = '', 2400);
  }
  function openModal(html, cls) {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = `<div class="panel ${cls || ''}">${html}</div>`;
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
    const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 220); };
    ov.addEventListener('pointerdown', e => { if (e.target === ov && api.onBackdrop) api.onBackdrop(); });
    const api = { el: ov.firstElementChild, ov, close, onBackdrop: close };
    return api;
  }
  function ask({ title, value = '', placeholder = '', ok = 'OK', multiline = false }) {
    return new Promise(res => {
      const m = openModal(`<h3>${esc(title)}</h3>${multiline ? `<textarea data-i placeholder="${esc(placeholder)}">${esc(value)}</textarea>` : `<input data-i value="${esc(value)}" placeholder="${esc(placeholder)}">`}
        <div class="row"><button class="btn" data-c>Annuler</button><button class="btn primary" data-o>${esc(ok)}</button></div>`);
      const i = $('[data-i]', m.el); setTimeout(() => i.focus(), 250); let done = false;
      const fin = v => { if (done) return; done = true; m.close(); res(v); };
      $('[data-c]', m.el).onclick = () => fin(null); $('[data-o]', m.el).onclick = () => fin(i.value.trim());
      i.onkeydown = e => { if (e.key === 'Enter' && !multiline) fin(i.value.trim()); }; m.onBackdrop = () => fin(null);
    });
  }
  function confirmBox(msg, ok = 'Supprimer') {
    return new Promise(res => {
      const m = openModal(`<h3>${esc(msg)}</h3><div class="row"><button class="btn" data-c>Annuler</button><button class="btn primary" data-o>${esc(ok)}</button></div>`);
      let done = false; const fin = v => { if (done) return; done = true; m.close(); res(v); };
      $('[data-c]', m.el).onclick = () => fin(false); $('[data-o]', m.el).onclick = () => fin(true); m.onBackdrop = () => fin(false);
    });
  }

  // Images
  async function resizeImage(src, max, q) {
    let bmp;
    try { bmp = await createImageBitmap(src, { imageOrientation: 'from-image' }); }
    catch (e) { bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(src); }); }
    const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight, k = Math.min(1, max / Math.max(w, h));
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
    if (bmp.close) bmp.close();
    return new Promise(r => cv.toBlob(r, 'image/jpeg', q));
  }
  const blobToDataURL = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  // Prénom saisi par elle ; les {prenom}/{nom} de config.js sont remplacés dynamiquement
  const TPL = JSON.parse(JSON.stringify(C));
  const who = () => (store.get('name', null) || {}).prenom || 'toi';
  function applyName() {
    const n = store.get('name', null) || {}, P = n.prenom || 'toi', N = n.nom || '';
    (function walk(t, o) { for (const k in t) { if (typeof t[k] === 'string') o[k] = t[k].replace(/\{prenom\}/g, P).replace(/\{nom\}/g, N); else if (t[k] && typeof t[k] === 'object') walk(t[k], o[k]); } })(TPL, C);
  }
  applyName();

  window.Core = { who, applyName, C, $, $$, esc, uid, store, DB, kv, pad, ymd, today, parse, fmtLong, fmtShort, MONTHS, toast, openModal, ask, confirmBox, resizeImage, blobToDataURL, download };
  window.Mods = {};
})();
