/* gallery.js — galerie privée : photos stockées sur le téléphone, albums, favoris */
(function () {
  const { $, $$, esc, uid, DB, kv, toast, openModal, ask, confirmBox, resizeImage, download, fmtShort, ymd } = Core;
  let el, urls = [], filter = 'all', photos = [], albums = [];

  async function render(root) {
    el = root; filter = filter || 'all';
    el.innerHTML = `<div class="head"><h1 class="script">Ma galerie</h1><div class="sub" id="gcount"></div></div>
      <div class="chips" id="gchips"></div><div class="gal" id="ggrid"></div>
      <input type="file" id="gfile" accept="image/*" multiple hidden>
      <button class="fab" id="gadd" aria-label="Ajouter des photos">＋</button>`;
    $('#gadd', el).onclick = () => $('#gfile', el).click();
    $('#gfile', el).onchange = e => importFiles([...e.target.files]).then(() => { e.target.value = ''; });
    await load();
  }
  function destroy() { revoke(); }
  function revoke() { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }

  async function load() {
    try { photos = (await DB.all('photos')).sort((a, b) => (b.date || 0) - (a.date || 0)); albums = await kv.get('albums', []); }
    catch (e) { el.innerHTML += '<p class="empty">Le stockage du téléphone n\'est pas disponible (navigation privée ?).</p>'; return; }
    draw();
  }
  function visible() { return photos.filter(p => filter === 'all' ? true : filter === 'fav' ? p.fav : p.album === filter); }
  function draw() {
    revoke();
    const list = visible();
    $('#gcount', el).textContent = photos.length + (photos.length > 1 ? ' photos' : ' photo') + ' · stockées uniquement sur ce téléphone';
    const chip = (id, label) => `<button class="chip ${filter === id ? 'on' : ''}" data-f="${esc(id)}">${label}</button>`;
    $('#gchips', el).innerHTML = chip('all', 'Toutes') + chip('fav', '❤️ Favoris') + albums.map(a => chip(a, '📁 ' + esc(a))).join('') +
      `<button class="chip add" id="newalb">＋ Album</button>` + (albums.includes(filter) ? `<button class="chip add" id="editalb">✏️</button>` : '');
    $$('.chip[data-f]', el).forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
    $('#newalb', el).onclick = async () => { const n = await ask({ title: 'Nom du nouvel album', placeholder: 'Ex. Vacances', ok: 'Créer' });
      if (n && !albums.includes(n) && n.length < 40) { albums.push(n); await kv.set('albums', albums); filter = n; draw(); } };
    const ea = $('#editalb', el); if (ea) ea.onclick = manageAlbum;
    const g = $('#ggrid', el);
    if (!list.length) { g.innerHTML = `<div class="empty"><div style="font-size:3rem">🖼️</div><p>${photos.length ? 'Rien dans cette catégorie.' : 'Ta galerie est vide.<br>Touche ＋ pour ajouter tes premières photos.'}</p></div>`; return; }
    g.innerHTML = list.map(p => { const u = URL.createObjectURL(p.thumb || p.blob); urls.push(u); return `<button class="th" data-id="${p.id}"><img src="${u}" alt="" loading="lazy">${p.fav ? '<span class="hf">❤️</span>' : ''}</button>`; }).join('');
    $$('.th', g).forEach(b => b.onclick = () => openViewer(list, list.findIndex(p => p.id === b.dataset.id)));
  }

  async function manageAlbum() {
    const m = openModal(`<h3>Album « ${esc(filter)} »</h3><div class="col"><button class="btn" data-r>Renommer</button><button class="btn" data-d>Supprimer l'album (les photos restent)</button><button class="btn" data-c>Fermer</button></div>`);
    $('[data-c]', m.el).onclick = m.close;
    $('[data-r]', m.el).onclick = async () => { m.close(); const n = await ask({ title: 'Nouveau nom', value: filter, ok: 'Renommer' }); if (!n || albums.includes(n)) return;
      const old = filter; albums = albums.map(a => a === old ? n : a); await kv.set('albums', albums);
      for (const p of photos.filter(p => p.album === old)) { p.album = n; await DB.put('photos', p); } filter = n; draw(); };
    $('[data-d]', m.el).onclick = async () => { m.close(); if (!await confirmBox('Supprimer cet album ?')) return; const old = filter;
      albums = albums.filter(a => a !== old); await kv.set('albums', albums);
      for (const p of photos.filter(p => p.album === old)) { p.album = ''; await DB.put('photos', p); } filter = 'all'; draw(); };
  }

  async function importFiles(files) {
    files = files.filter(f => f.type.startsWith('image/')); if (!files.length) return toast('Choisis des images');
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      toast(`Import ${i + 1} / ${files.length}…`);
      try {
        const blob = await resizeImage(files[i], 1800, .86), thumb = await resizeImage(blob, 360, .8);
        await DB.put('photos', { id: uid(), blob, thumb, album: albums.includes(filter) ? filter : '', fav: filter === 'fav', date: files[i].lastModified || Date.now(), added: Date.now() }); ok++;
      } catch (e) { console.warn(e); }
    }
    toast(ok + ' photo' + (ok > 1 ? 's ajoutées' : ' ajoutée')); await load();
  }

  /* Visionneuse plein écran */
  function openViewer(list, idx) {
    const v = document.createElement('div'); v.className = 'viewer'; document.body.appendChild(v);
    let url = null, sx = null;
    const show = async () => {
      const p = list[idx]; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(p.blob);
      v.innerHTML = `<div class="vtop"><button class="vb" data-x>✕</button><span>${idx + 1} / ${list.length} · ${esc(fmtShort(ymd(new Date(p.date || Date.now()))))}</span></div>
        <img src="${url}" alt=""><div class="vbar"><button class="vb" data-fav>${p.fav ? '❤️' : '🤍'}</button><button class="vb" data-alb>📁</button><button class="vb" data-dl>⬇️</button><button class="vb" data-del>🗑️</button></div>`;
      $('[data-x]', v).onclick = close;
      $('[data-fav]', v).onclick = async () => { p.fav = !p.fav; await DB.put('photos', p); $('[data-fav]', v).textContent = p.fav ? '❤️' : '🤍'; };
      $('[data-dl]', v).onclick = () => download(p.blob, 'photo-' + p.id + '.jpg');
      $('[data-alb]', v).onclick = () => chooseAlbum(p);
      $('[data-del]', v).onclick = async () => { if (!await confirmBox('Supprimer cette photo ?')) return; await DB.del('photos', p.id);
        photos = photos.filter(x => x.id !== p.id); list.splice(idx, 1); if (!list.length) { close(); return; } idx = Math.min(idx, list.length - 1); show(); };
    };
    const close = () => { if (url) URL.revokeObjectURL(url); v.remove(); load(); };
    v.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 60) { idx = (idx + (dx < 0 ? 1 : -1) + list.length) % list.length; show(); } }, { passive: true });
    show();
  }
  function chooseAlbum(p) {
    const m = openModal(`<h3>Ranger dans un album</h3><div class="col">${albums.map(a => `<button class="btn ${p.album === a ? 'primary' : ''}" data-a="${esc(a)}">📁 ${esc(a)}</button>`).join('')}
      <button class="btn" data-n>＋ Nouvel album</button><button class="btn" data-none>Aucun album</button></div>`);
    m.ov.style.zIndex = 300;
    const set = async a => { p.album = a; await DB.put('photos', p); m.close(); toast(a ? 'Rangée dans « ' + a + ' »' : 'Retirée de l\'album'); };
    $$('[data-a]', m.el).forEach(b => b.onclick = () => set(b.dataset.a));
    $('[data-none]', m.el).onclick = () => set('');
    $('[data-n]', m.el).onclick = async () => { m.close(); const n = await ask({ title: 'Nom du nouvel album', ok: 'Créer' }); if (n && !albums.includes(n)) { albums.push(n); await kv.set('albums', albums); set(n); } };
  }

  Mods.gallery = { render, destroy, count: async () => { try { return (await DB.all('photos')).length; } catch (e) { return 0; } } };
})();
