/* agenda.js — calendrier mensuel, événements, anniversaires annuels, rappels */
(function () {
  const { C, $, $$, esc, uid, DB, kv, store, pad, ymd, today, parse, fmtLong, MONTHS, toast, openModal, confirmBox } = Core;
  const CATS = { anniv: { ic: '🎂', c: '#d98a95', l: 'Anniversaire' }, etudes: { ic: '📚', c: '#6f8fd6', l: 'Études' }, perso: { ic: '💗', c: '#c9a24b', l: 'Perso' }, autre: { ic: '⭐', c: '#7fb08a', l: 'Autre' } };
  const REMIND = [[null, 'Aucun rappel'], [0, 'À l\'heure'], [10, '10 min avant'], [60, '1 h avant'], [1440, '1 jour avant']];
  let el, events = [], y, m, sel;

  async function loadEvents() { try { events = await DB.all('events'); } catch (e) { events = []; } return events; }
  function occurs(e, d) { return e.date === d || (e.yearly && e.date.slice(5) === d.slice(5) && d > e.date); }
  const on = d => events.filter(e => occurs(e, d)).sort((a, b) => (a.time || '24').localeCompare(b.time || '24'));

  async function seed() {
    if (await kv.get('seeded', false)) return;
    await DB.put('events', { id: uid(), title: 'Mon anniversaire 🎂', date: C.birthday, time: '', cat: 'anniv', yearly: true, remind: 1440, note: '' });
    await kv.set('seeded', true);
  }
  async function render(root) {
    el = root; const d = new Date(); if (y == null) { y = d.getFullYear(); m = d.getMonth(); sel = today(); }
    await seed(); await loadEvents(); draw();
  }
  function destroy() {}

  function draw() {
    const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = today();
    let cells = ''; for (let i = 0; i < off; i++) cells += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const s = y + '-' + pad(m + 1) + '-' + pad(d), ev = on(s);
      cells += `<button class="day ${s === t ? 'today' : ''} ${s === sel ? 'sel' : ''}" data-d="${s}"><b>${d}</b><i>${ev.slice(0, 3).map(e => `<u style="background:${CATS[e.cat].c}"></u>`).join('')}</i></button>`;
    }
    const upcoming = [];
    for (let k = 0; k < 90 && upcoming.length < 5; k++) { const dt = new Date(); dt.setDate(dt.getDate() + k); const s = ymd(dt); on(s).forEach(e => upcoming.push({ s, e })); }
    el.innerHTML = `<div class="head"><h1 class="script">Mon agenda</h1></div>
      <div class="card2"><div class="mhead"><button class="vb2" data-p>‹</button><b>${MONTHS[m]} ${y}</b><button class="vb2" data-n>›</button></div>
      <div class="dow">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${cells}</div></div>
      <div class="sec"><h3>${esc(fmtLong(sel))}</h3><button class="btn small primary" id="aadd">＋ Ajouter</button></div>
      <div id="alist">${list(on(sel), 'Rien de prévu ce jour-là.')}</div>
      <div class="sec"><h3>À venir</h3></div><div>${upcoming.length ? upcoming.map(({ s, e }) => row(e, s)).join('') : '<p class="empty small">Aucun événement à venir.</p>'}</div>`;
    $('[data-p]', el).onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
    $('[data-n]', el).onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    $$('.day', el).forEach(b => b.onclick = () => { sel = b.dataset.d; draw(); });
    $('#aadd', el).onclick = () => form(null, sel);
    $$('[data-e]', el).forEach(b => b.onclick = () => form(events.find(e => e.id === b.dataset.e), b.dataset.s));
  }
  const row = (e, s) => { const bits = []; if (s) bits.push(fmtLong(s)); if (e.time) bits.push(e.time); if (e.yearly) bits.push('chaque année');
    return `<button class="ev" data-e="${e.id}" data-s="${s || ''}"><span class="dot" style="background:${CATS[e.cat].c}">${CATS[e.cat].ic}</span><span class="evt"><b>${esc(e.title)}</b><small>${esc(bits.join(' · '))}</small></span></button>`; };
  const list = (arr, empty) => arr.length ? arr.map(e => row(e, null)).join('') : `<p class="empty small">${empty}</p>`;

  function form(ev, date) {
    const isNew = !ev; ev = ev || { id: uid(), title: '', date: date || today(), time: '', cat: 'perso', yearly: false, remind: null, note: '' };
    const mo = openModal(`<h3>${isNew ? 'Nouvel événement' : 'Modifier'}</h3>
      <input data-t placeholder="Titre" value="${esc(ev.title)}" maxlength="80">
      <div class="two"><label>Date<input type="date" data-d value="${ev.date}"></label><label>Heure (optionnel)<input type="time" data-h value="${ev.time}"></label></div>
      <div class="chips cc">${Object.entries(CATS).map(([k, v]) => `<button class="chip ${ev.cat === k ? 'on' : ''}" data-c="${k}">${v.ic} ${v.l}</button>`).join('')}</div>
      <label class="chk"><input type="checkbox" data-y ${ev.yearly ? 'checked' : ''}> Se répète chaque année (anniversaires…)</label>
      <label>Rappel<select data-r>${REMIND.map(([v, l]) => `<option value="${v == null ? '' : v}" ${ev.remind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <textarea data-note placeholder="Note (optionnel)">${esc(ev.note)}</textarea>
      <div class="row">${isNew ? '' : '<button class="btn" data-del>🗑️</button>'}<button class="btn" data-x>Annuler</button><button class="btn primary" data-s>Enregistrer</button></div>`, 'big');
    let cat = ev.cat;
    $$('[data-c]', mo.el).forEach(b => b.onclick = () => { cat = b.dataset.c; $$('[data-c]', mo.el).forEach(x => x.classList.toggle('on', x === b)); });
    $('[data-x]', mo.el).onclick = mo.close;
    const del = $('[data-del]', mo.el); if (del) del.onclick = async () => { if (!await confirmBox('Supprimer cet événement ?')) return; await DB.del('events', ev.id); mo.close(); await loadEvents(); draw(); };
    $('[data-s]', mo.el).onclick = async () => {
      const title = $('[data-t]', mo.el).value.trim(); if (!title) return toast('Donne un titre');
      const r = $('[data-r]', mo.el).value;
      Object.assign(ev, { title, date: $('[data-d]', mo.el).value || today(), time: $('[data-h]', mo.el).value, cat, yearly: $('[data-y]', mo.el).checked, remind: r === '' ? null : +r, note: $('[data-note]', mo.el).value.trim() });
      await DB.put('events', ev); mo.close(); sel = ev.date; const d = parse(ev.date); y = d.getFullYear(); m = d.getMonth();
      if (ev.remind != null && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
      await loadEvents(); draw(); toast('Enregistré ✅');
    };
  }

  /* Rappels : déclenchés quand l'app est ouverte */
  async function check() {
    try {
      const evs = await loadEvents(), now = Date.now(), fired = store.get('fired', []); let changed = false;
      for (let k = -1; k <= 2; k++) {
        const dt = new Date(); dt.setDate(dt.getDate() + k); const s = ymd(dt);
        for (const e of evs.filter(e => e.remind != null && occurs(e, s))) {
          const at = new Date(s + 'T' + (e.time || '08:00')).getTime(), trig = at - e.remind * 60000, key = e.id + '|' + s;
          if (now >= trig && now < at + 6 * 3600e3 && !fired.includes(key)) { fired.push(key); changed = true; notify(e, s); }
        }
      }
      if (changed) store.set('fired', fired.slice(-200));
    } catch (er) {}
  }
  function notify(e, s) {
    const body = (s === today() ? 'Aujourd\'hui' : fmtLong(s)) + (e.time ? ' à ' + e.time : '');
    toast('🔔 ' + e.title + ' — ' + body);
    if ('Notification' in window && Notification.permission === 'granted') {
      const o = { body, icon: 'icons/icon-192.png', tag: e.id + s };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(r => r.showNotification('🔔 ' + e.title, o)).catch(() => new Notification('🔔 ' + e.title, o));
      else new Notification('🔔 ' + e.title, o);
    }
  }
  async function upcoming(n) { await seed(); await loadEvents(); const out = [];
    for (let k = 0; k < 120 && out.length < n; k++) { const dt = new Date(); dt.setDate(dt.getDate() + k); const s = ymd(dt); on(s).forEach(e => out.push({ s, e, k })); } return out; }

  Mods.agenda = { render, destroy, check, upcoming, CATS };
})();
