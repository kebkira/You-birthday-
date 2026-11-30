/* journal.js — journal intime : une page par jour, humeur, série d'écriture, recherche */
(function () {
  const { $, $$, esc, uid, DB, store, ymd, today, parse, fmtLong, toast, openModal, confirmBox } = Core;
  const MOODS = [['😍', 'Au top'], ['😄', 'Joyeuse'], ['🙂', 'Bien'], ['😴', 'Fatiguée'], ['😔', 'Triste'], ['😡', 'Énervée']];
  const PROMPTS = ['Trois choses pour lesquelles je suis reconnaissante aujourd\'hui…', 'Ce qui m\'a fait sourire aujourd\'hui…', 'Quelque chose que j\'ai appris récemment…',
    'Une chose dont je suis fière…', 'Ce que je voudrais dire à la moi d\'il y a un an…', 'Mon plus grand rêve en ce moment…', 'Le livre ou la phrase qui m\'a le plus marquée…', 'Mon endroit idéal au bord de l\'eau, décrit en détail…', 'Ce qui me pèse et que je veux poser ici…',
    'Une personne qui compte pour moi, et pourquoi…', 'Ce que j\'aimerais accomplir cette semaine…', 'Un moment que je veux garder en mémoire…', 'Une phrase ou un mot qui m\'a marquée aujourd\'hui…'];
  let el, entries = [], q = '';

  async function render(root) { el = root; try { entries = await DB.all('journal'); } catch (e) { entries = []; } draw(); }
  function destroy() {}
  const sorted = () => [...entries].sort((a, b) => b.date.localeCompare(a.date) || (b.created - a.created));

  function streak() {
    const days = new Set(entries.map(e => e.date)); let n = 0; const d = new Date();
    if (!days.has(ymd(d))) d.setDate(d.getDate() - 1);
    while (days.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); } return n;
  }
  function draw() {
    const t = today(), list = sorted().filter(e => !q || (e.text + ' ' + e.title).toLowerCase().includes(q.toLowerCase()));
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(ymd(d)); }
    const moodOf = s => { const e = sorted().find(x => x.date === s && x.mood); return e ? e.mood : null; };
    const p = PROMPTS[Math.floor(Date.now() / 864e5) % PROMPTS.length];
    el.innerHTML = `<div class="head"><h1 class="script">Mon journal</h1><div class="sub">🔥 ${streak()} jour${streak() > 1 ? 's' : ''} d'écriture d'affilée · ${entries.length} page${entries.length > 1 ? 's' : ''}</div></div>
      <div class="card2"><div class="eyebrow">Mon humeur, 14 derniers jours</div><div class="moods">${days.map(s => `<span title="${s}" class="${s === t ? 'now' : ''}">${moodOf(s) || '·'}</span>`).join('')}</div></div>
      <button class="prompt" id="jnew"><span>✍️ Écrire aujourd'hui</span><small>${esc(p)}</small></button>
      <input class="search" id="jq" placeholder="🔎 Rechercher dans mon journal" value="${esc(q)}">
      <div id="jlist">${list.length ? list.map(e => `<button class="entry" data-id="${e.id}"><span class="em">${e.mood || '📝'}</span><span class="et"><b>${esc(e.title || e.text.split('\n')[0].slice(0, 50) || 'Sans titre')}</b>
        <small>${esc(fmtLong(e.date))}</small><i>${esc(e.text.slice(0, 90))}</i></span></button>`).join('') : `<p class="empty">${entries.length ? 'Aucun résultat.' : 'Ton journal est vide.<br>Écris ta première page, rien que pour toi.'}</p>`}</div>`;
    $('#jnew', el).onclick = () => editor(null, p);
    const qi = $('#jq', el); qi.oninput = () => { q = qi.value; const pos = qi.selectionStart; draw(); const n = $('#jq', el); n.focus(); n.setSelectionRange(pos, pos); };
    $$('.entry', el).forEach(b => b.onclick = () => editor(entries.find(e => e.id === b.dataset.id)));
  }

  function editor(ent, prompt) {
    const isNew = !ent; const draft = store.get('jdraft', null);
    ent = ent || { id: uid(), date: today(), mood: '', title: '', text: draft && draft.text ? draft.text : '', created: Date.now() };
    const mo = openModal(`<div class="jhead"><b>${esc(fmtLong(ent.date))}</b><button class="vb2" data-x>✕</button></div>
      <div class="moodpick">${MOODS.map(([e, l]) => `<button class="mp ${ent.mood === e ? 'on' : ''}" data-m="${e}" title="${l}">${e}</button>`).join('')}</div>
      <input data-t placeholder="Titre (optionnel)" value="${esc(ent.title)}" maxlength="80">
      <textarea data-x2 class="jtext" placeholder="${esc(prompt || 'Écris ce que tu ressens…')}">${esc(ent.text)}</textarea>
      <div class="row">${isNew ? '' : '<button class="btn" data-del>🗑️</button>'}<button class="btn primary" data-s>Enregistrer</button></div>`, 'big full');
    let mood = ent.mood; const ta = $('[data-x2]', mo.el);
    $$('[data-m]', mo.el).forEach(b => b.onclick = () => { mood = mood === b.dataset.m ? '' : b.dataset.m; $$('[data-m]', mo.el).forEach(x => x.classList.toggle('on', x.dataset.m === mood)); });
    if (isNew) ta.oninput = () => store.set('jdraft', { text: ta.value });
    const quit = async () => { if (isNew && ta.value.trim() && !await confirmBox('Quitter sans enregistrer ? (le brouillon est gardé)', 'Quitter')) return; mo.close(); };
    $('[data-x]', mo.el).onclick = quit; mo.onBackdrop = () => {};
    const del = $('[data-del]', mo.el); if (del) del.onclick = async () => { if (!await confirmBox('Supprimer cette page ?')) return; await DB.del('journal', ent.id); mo.close(); entries = entries.filter(e => e.id !== ent.id); draw(); };
    $('[data-s]', mo.el).onclick = async () => {
      const text = ta.value.trim(); if (!text) return toast('Écris quelque chose d\'abord');
      Object.assign(ent, { text, title: $('[data-t]', mo.el).value.trim(), mood, updated: Date.now() });
      await DB.put('journal', ent); if (isNew) { store.del('jdraft'); entries.push(ent); } mo.close(); draw(); toast('Page enregistrée 📖');
    };
    if (isNew) setTimeout(() => ta.focus(), 250);
  }
  Mods.journal = { render, destroy, count: async () => { try { return (await DB.all('journal')).length; } catch (e) { return 0; } }, streakOf: async () => { try { entries = await DB.all('journal'); } catch (e) { entries = []; } return streak(); } };
})();
