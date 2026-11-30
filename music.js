/* music.js — lecteur de musique : playlist offerte + bibliothèque importée (hors ligne) */
(function () {
  const { C, $, $$, esc, uid, DB, toast, confirmBox } = Core;
  const audio = new Audio(); audio.preload = 'metadata';
  let queue = [], idx = -1, shuffle = false, repeat = 'off', curUrl = null, el = null, lib = [];

  const shipped = () => (C.songs || []).map((s, i) => ({ id: 'ship:' + s.file, title: s.title, artist: s.artist || '', file: s.file, shipped: true }));
  async function loadLib() { try { lib = (await DB.all('tracks')).filter(t => !t.id.startsWith('ship:')).sort((a, b) => a.added - b.added); } catch (e) { lib = []; } }
  const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';

  async function urlFor(t) {
    if (t.shipped) {
      let rec = null; try { rec = await DB.get('tracks', t.id); } catch (e) {}
      if (rec && rec.blob) return URL.createObjectURL(rec.blob);
      const r = await fetch(t.file); if (!r.ok) throw new Error('indisponible'); const blob = await r.blob();
      try { await DB.put('tracks', { id: t.id, title: t.title, artist: t.artist, blob, added: Date.now() }); } catch (e) {}
      return URL.createObjectURL(blob);
    }
    const rec = await DB.get('tracks', t.id); return URL.createObjectURL(rec.blob);
  }
  async function playAt(i, q) {
    if (q) queue = q; if (!queue.length) return; idx = (i + queue.length) % queue.length; const t = queue[idx];
    try {
      const u = await urlFor(t); if (curUrl) URL.revokeObjectURL(curUrl); curUrl = u; audio.src = u; await audio.play();
      if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || 'Ma musique' }); }
    } catch (e) { toast('Impossible de lire ce titre (connexion ?)'); }
    refresh();
  }
  const next = () => { if (!queue.length) return; if (shuffle && queue.length > 1) { let r; do { r = Math.floor(Math.random() * queue.length); } while (r === idx); playAt(r); } else playAt(idx + 1); };
  const prev = () => { if (audio.currentTime > 4) audio.currentTime = 0; else playAt(idx - 1); };
  const toggle = () => { if (idx < 0) return; audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
  audio.addEventListener('ended', () => { if (repeat === 'one') { audio.currentTime = 0; audio.play(); } else if (repeat === 'off' && idx === queue.length - 1 && !shuffle) refresh(); else next(); });
  ['play', 'pause'].forEach(ev => audio.addEventListener(ev, refresh));
  audio.addEventListener('timeupdate', () => {
    const s = $('#mseek'); if (s && audio.duration) { s.max = audio.duration; s.value = audio.currentTime; $('#mcur').textContent = fmt(audio.currentTime); $('#mdur').textContent = fmt(audio.duration); }
  });
  if ('mediaSession' in navigator) { try { navigator.mediaSession.setActionHandler('play', toggle); navigator.mediaSession.setActionHandler('pause', toggle); navigator.mediaSession.setActionHandler('nexttrack', next); navigator.mediaSession.setActionHandler('previoustrack', prev); } catch (e) {} }

  /* Mini-lecteur persistant */
  function mini() {
    const m = $('#mini'); if (!m) return; const t = queue[idx];
    if (!t || (el && $('#mnow'))) { m.hidden = true; return; }
    m.hidden = false; m.innerHTML = `<span class="mt">🎵 <b>${esc(t.title)}</b></span><button class="vb2" data-p>${audio.paused ? '▶' : '⏸'}</button><button class="vb2" data-n>⏭</button>`;
    $('[data-p]', m).onclick = toggle; $('[data-n]', m).onclick = next;
  }
  function refresh() {
    mini(); if (!el || !$('#mnow')) return; const t = queue[idx];
    $('#mnow').innerHTML = t ? `<div class="disc ${audio.paused ? '' : 'spin'}">🎵</div><b>${esc(t.title)}</b><small>${esc(t.artist || '')}</small>` : `<div class="disc">🎵</div><b>Rien en cours</b><small>Choisis un titre ci-dessous</small>`;
    $('#mplay').textContent = audio.paused ? '▶' : '⏸'; $('#mshuf').classList.toggle('on', shuffle); $('#mrep').textContent = repeat === 'one' ? '🔂' : '🔁'; $('#mrep').classList.toggle('on', repeat !== 'off');
    $$('.trk', el).forEach(b => b.classList.toggle('cur', queue[idx] && b.dataset.id === queue[idx].id));
  }

  async function render(root) {
    el = root; await loadLib();
    const sh = shipped();
    el.innerHTML = `<div class="head"><h1 class="script">Ma musique</h1><div class="sub">Tes titres restent sur ce téléphone, même sans internet.</div></div>
      <div class="card2 player"><div id="mnow" class="now"></div><div class="seek"><span id="mcur">0:00</span><input type="range" id="mseek" min="0" max="100" step="0.1" value="0"><span id="mdur">0:00</span></div>
      <div class="ctrl"><button class="vb2" id="mshuf">🔀</button><button class="vb2" id="mprev">⏮</button><button class="vb2 big" id="mplay">▶</button><button class="vb2" id="mnext">⏭</button><button class="vb2" id="mrep">🔁</button></div></div>
      ${sh.length ? `<div class="sec"><h3>💝 Offert pour toi</h3></div><div>${sh.map(t => trk(t)).join('')}</div>` : ''}
      <div class="sec"><h3>Ma bibliothèque</h3><button class="btn small primary" id="madd">＋ Importer</button></div>
      <div id="mlib">${lib.length ? lib.map(t => trk(t, true)).join('') : '<p class="empty small">Importe des fichiers audio (mp3, m4a…) depuis ton téléphone.</p>'}</div>
      <input type="file" id="mfile" accept="audio/*" multiple hidden>`;
    const seek = $('#mseek', el); seek.oninput = () => { audio.currentTime = +seek.value; };
    $('#mplay', el).onclick = () => { if (idx < 0) { const all = [...sh, ...lib]; if (all.length) playAt(0, all); } else toggle(); };
    $('#mprev', el).onclick = prev; $('#mnext', el).onclick = next;
    $('#mshuf', el).onclick = () => { shuffle = !shuffle; refresh(); };
    $('#mrep', el).onclick = () => { repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off'; refresh(); };
    $('#madd', el).onclick = () => $('#mfile', el).click();
    $('#mfile', el).onchange = async e => { const fs = [...e.target.files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)); e.target.value = '';
      for (const f of fs) { try { await DB.put('tracks', { id: uid(), title: f.name.replace(/\.[^.]+$/, ''), artist: '', blob: f, added: Date.now() }); } catch (er) { toast('Stockage plein ?'); } }
      if (fs.length) { toast(fs.length + ' titre' + (fs.length > 1 ? 's ajoutés' : ' ajouté')); render(el); } };
    $$('.trk', el).forEach(b => { b.querySelector('[data-play]').onclick = () => { const all = [...sh, ...lib]; playAt(all.findIndex(t => t.id === b.dataset.id), all); };
      const d = b.querySelector('[data-del]'); if (d) d.onclick = async () => { if (!await confirmBox('Retirer ce titre ?', 'Retirer')) return; if (queue[idx] && queue[idx].id === b.dataset.id) { audio.pause(); idx = -1; queue = []; }
        await DB.del('tracks', b.dataset.id); render(el); }; });
    refresh();
  }
  const trk = (t, del) => `<div class="trk" data-id="${esc(t.id)}"><button class="tp" data-play><span>▶</span><span class="tn"><b>${esc(t.title)}</b><small>${esc(t.artist || '')}</small></span></button>${del ? '<button class="vb2" data-del>✕</button>' : ''}</div>`;
  function destroy() { el = null; setTimeout(mini, 0); }

  Mods.music = { render, destroy, mini, isLoaded: () => idx >= 0 };
})();
