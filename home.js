/* home.js — verrou personnel (code PIN), accueil, réglages, sauvegarde */
(function () {
  const { C, $, $$, esc, uid, DB, kv, store, ymd, today, parse, fmtLong, toast, openModal, ask, confirmBox, resizeImage, blobToDataURL, download } = Core;

  /* ---------- Verrou PIN ---------- */
  const Lock = (() => {
    async function hash(p) {
      try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sirene:' + p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
      catch (e) { return 'plain:' + p; }
    }
    const hasPin = () => !!store.get('pin', null);
    function enter(title, sub, opts = {}) {
      return new Promise(res => {
        const ov = document.createElement('div'); ov.className = 'lockov';
        ov.innerHTML = `<div class="lockbox"><div style="font-size:2.4rem">🔒</div><h2 class="script">${esc(title)}</h2><p class="sub" id="lsub">${esc(sub || '')}</p>
          <div class="pdots"><i></i><i></i><i></i><i></i></div>
          <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-forgot class="sm">${opts.forgot ? 'Oublié ?' : ''}</button><button data-k="0">0</button><button data-back class="sm">⌫</button></div>
          ${opts.cancel ? '<button class="btn" data-cancel>Annuler</button>' : ''}</div>`;
        document.body.appendChild(ov); let pin = '';
        const upd = () => $$('.pdots i', ov).forEach((d, i) => d.classList.toggle('on', i < pin.length));
        const done = v => { ov.remove(); res(v); };
        ov.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.k !== undefined && pin.length < 4) { pin += b.dataset.k; upd(); if (pin.length === 4) setTimeout(() => done({ pin, el: ov }), 120); }
          else if (b.hasAttribute('data-back')) { pin = pin.slice(0, -1); upd(); }
          else if (b.hasAttribute('data-cancel')) done(null);
          else if (b.hasAttribute('data-forgot') && opts.forgot) done({ forgot: true, el: ov });
        });
        ov._reset = (msg) => { pin = ''; upd(); $('#lsub', ov).textContent = msg; const d = $('.pdots', ov); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); if (navigator.vibrate) navigator.vibrate(100); };
        ov._keep = ov; // l'overlay est retiré avant la résolution : on le remet si besoin
        ov._reattach = () => document.body.appendChild(ov);
      });
    }
    let active = false;
    async function guard() {
      if (!hasPin() || active) return; active = true;
      let msg = 'Entre ton code pour ouvrir';
      for (;;) {
        const r = await enter(Core.who() === 'toi' ? 'Mon espace' : 'Bon retour, ' + Core.who(), msg, { forgot: true });
        if (r.forgot) {
          const c = await ask({ title: 'Code oublié : saisis le code du cadeau', placeholder: 'Code du cadeau', ok: 'Réinitialiser' });
          if (c && c.toLowerCase() === String(C.secretCode).toLowerCase()) { store.del('pin'); toast('Verrou désactivé'); break; }
          msg = 'Code du cadeau incorrect'; continue;
        }
        if ((await hash(r.pin)) === store.get('pin')) break;
        msg = 'Code incorrect, réessaie';
      }
      active = false;
    }
    async function setup() {
      let a = await enter('Nouveau code', 'Choisis 4 chiffres', { cancel: true }); if (!a) return false;
      let b = await enter('Confirme', 'Saisis-le encore une fois', { cancel: true }); if (!b) return false;
      if (a.pin !== b.pin) { toast('Les codes ne correspondent pas'); return false; }
      store.set('pin', await hash(a.pin)); toast('Verrou activé 🔒'); return true;
    }
    // Reverrouillage quand l'app revient d'arrière-plan
    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hasPin() && hiddenAt && Date.now() - hiddenAt > 30000) { const sh = $('#shell'); if (sh && !sh.hidden) guard(); }
    });
    return { guard, setup, hasPin };
  })();

  /* ---------- Accueil ---------- */
  async function render(el) {
    const h = new Date().getHours(), hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const msgs = C.dailyMessages || [], msg = msgs.length ? msgs[Math.floor(Date.now() / 864e5) % msgs.length] : '';
    const [pc, jc, st, up, quote] = await Promise.all([Mods.gallery.count(), Mods.journal.count(), Mods.journal.streakOf(), Mods.agenda.upcoming(4), Mods.reads.dailyQuote()]);
    let together = '';
    if (C.since) { const d = Math.floor((Date.now() - new Date(C.since).getTime()) / 864e5); if (d >= 0) together = `<div class="stat"><b>💞 ${d}</b><span>jours ensemble</span></div>`; }
    const A = Mods.agenda.CATS;
    el.innerHTML = `<div class="head"><div class="eyebrow">${esc(fmtLong(today()))}</div><h1 class="script">${hello},<br>${esc(Core.who() === 'toi' ? C.nickname.toLowerCase() : Core.who())} 🧜‍♀️</h1>${Core.who() === 'toi' ? '' : `<div class="sub">${esc(C.nickname.toLowerCase())}</div>`}</div>
      <div class="card2 msg"><div class="eyebrow">Le petit mot du jour</div><p>${esc(msg)}</p><small>— ${esc(C.from)}</small></div>
      ${quote ? `<div class="card2 msg"><div class="eyebrow">📚 Une citation de tes lectures</div><p>« ${esc(quote.text)} »</p><small>— ${esc(quote.title)}</small></div>` : ''}
      <div class="stats"><div class="stat"><b>📷 ${pc}</b><span>photos</span></div><div class="stat"><b>📖 ${jc}</b><span>pages</span></div><div class="stat"><b>🔥 ${st}</b><span>jours d'écriture</span></div>${together}</div>
      <button class="envcard" data-go="envelopes"><span>💌</span><span class="et"><b>Mes enveloppes</b><small>« Ouvre quand… » : ${(C.envelopes || []).length} messages pour les bons et les moins bons jours</small></span></button>
      <div class="sec"><h3>Prochainement</h3><button class="btn small" data-go="agenda">Agenda</button></div>
      ${up.length ? up.map(({ s, e, k }) => `<div class="ev static"><span class="dot" style="background:${A[e.cat].c}">${A[e.cat].ic}</span><span class="evt"><b>${esc(e.title)}</b><small>${k === 0 ? 'Aujourd\'hui' : k === 1 ? 'Demain' : esc(fmtLong(s))}${e.time ? ' · ' + e.time : ''}</small></span></div>`).join('') : '<p class="empty small">Rien de prévu pour le moment.</p>'}
      <div class="sec"><h3>Raccourcis</h3></div>
      <div class="quick"><button data-go="journal">✍️<span>Écrire</span></button><button data-go="gallery">📷<span>Photos</span></button><button data-go="reads">📚<span>Lire</span></button><button data-go="music">🎶<span>Musique</span></button><button data-go="agenda">➕<span>Événement</span></button></div>
      <div class="row spaced"><button class="btn" id="replay">🎁 Revoir mon cadeau</button><button class="btn" id="settings">⚙️ Réglages</button></div>`;
    $$('[data-go]', el).forEach(b => b.onclick = () => window.App.go(b.dataset.go));
    $('#replay', el).onclick = () => window.App.replay();
    $('#settings', el).onclick = settings;
  }

  /* ---------- Réglages ---------- */
  async function settings() {
    let usage = '';
    try { const e = await navigator.storage.estimate(); usage = `Espace utilisé : ${(e.usage / 1048576).toFixed(1)} Mo`; } catch (er) {}
    const notif = 'Notification' in window ? Notification.permission : 'unsupported';
    const m = openModal(`<h3>Réglages</h3><div class="col">
      <button class="btn" data-pin>${Lock.hasPin() ? '🔒 Changer / désactiver le verrou' : '🔒 Activer un code de verrouillage'}</button>
      <button class="btn" data-notif>🔔 Rappels : ${notif === 'granted' ? 'activés ✅' : notif === 'denied' ? 'bloqués (voir réglages Chrome)' : notif === 'unsupported' ? 'non disponibles' : 'activer'}</button>
      <button class="btn" data-name>✏️ Modifier mon prénom</button>
      <button class="btn" data-exp>💾 Sauvegarder mes données</button>
      <button class="btn" data-imp>📥 Restaurer une sauvegarde</button>
      <button class="btn" data-x>Fermer</button></div><p class="hint">${esc(usage)}<br>Tout reste sur ce téléphone. Fais une sauvegarde de temps en temps et avant de changer de téléphone.</p>
      <input type="file" id="impf" accept="application/json,.json" hidden>`);
    $('[data-x]', m.el).onclick = m.close;
    $('[data-pin]', m.el).onclick = async () => {
      m.close();
      if (!Lock.hasPin()) return Lock.setup();
      const c = openModal(`<h3>Verrouillage</h3><div class="col"><button class="btn" data-ch>Changer le code</button><button class="btn" data-off>Désactiver</button><button class="btn" data-x>Annuler</button></div>`);
      $('[data-x]', c.el).onclick = c.close; $('[data-ch]', c.el).onclick = () => { c.close(); Lock.setup(); };
      $('[data-off]', c.el).onclick = async () => { c.close(); if (await confirmBox('Désactiver le verrou ?', 'Désactiver')) { store.del('pin'); toast('Verrou désactivé'); } };
    };
    $('[data-notif]', m.el).onclick = async () => { if ('Notification' in window) { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Rappels activés 🔔' : 'Rappels non autorisés'); } m.close(); };
    $('[data-name]', m.el).onclick = async () => { m.close(); const n = store.get('name', null) || {}; const v = await ask({ title: 'Ton prénom', value: n.prenom || '', ok: 'Enregistrer' });
      if (v) { store.set('name', { prenom: v.slice(0, 40), nom: n.nom || '' }); Core.applyName(); toast('Prénom mis à jour'); } };
    $('[data-exp]', m.el).onclick = async () => { m.close(); try { await exportAll(); } catch (e) { toast('Échec de la sauvegarde'); } };
    const f = $('#impf', m.el); $('[data-imp]', m.el).onclick = () => f.click();
    f.onchange = async () => { const file = f.files[0]; if (!file) return; m.close(); try { await importAll(file); } catch (e) { toast('Fichier de sauvegarde invalide'); } };
  }
  async function exportAll() {
    toast('Préparation…');
    const [photos, events, journal, kvAll] = await Promise.all(['photos', 'events', 'journal', 'kv'].map(DB.all));
    const ph = []; for (const p of photos) ph.push({ id: p.id, album: p.album, fav: p.fav, date: p.date, added: p.added, data: await blobToDataURL(p.blob) });
    const data = { app: 'sirene', v: 1, exported: new Date().toISOString(), photos: ph, events, journal, kv: kvAll };
    download(new Blob([JSON.stringify(data)], { type: 'application/json' }), 'sauvegarde-' + today() + '.json');
    toast('Sauvegarde téléchargée (la musique n\'est pas incluse)');
  }
  async function importAll(file) {
    const data = JSON.parse(await file.text()); if (data.app !== 'sirene') throw new Error('bad');
    if (!await confirmBox('Fusionner cette sauvegarde avec tes données actuelles ?', 'Restaurer')) return;
    toast('Restauration…');
    for (const e of data.events || []) await DB.put('events', e);
    for (const j of data.journal || []) await DB.put('journal', j);
    for (const k of data.kv || []) await DB.put('kv', k);
    for (const p of data.photos || []) { const blob = await (await fetch(p.data)).blob(); const thumb = await resizeImage(blob, 360, .8);
      await DB.put('photos', { id: p.id, album: p.album, fav: p.fav, date: p.date, added: p.added, blob, thumb }); }
    toast('Sauvegarde restaurée ✅'); window.App.go('home');
  }

  Mods.home = { render, destroy() {} };
  window.Lock = Lock;
})();
