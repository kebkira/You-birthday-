/* reads.js — lectures : livres à lire / en cours / lus, progression, notes, citations, objectif annuel */
(function () {
  const { $, $$, esc, uid, kv, today, toast, openModal, ask, confirmBox } = Core;
  const ST = { reading: 'En cours', toread: 'À lire', read: 'Lus' };
  let el, books = [], goal = 12, tab = 'reading';

  const save = () => kv.set('books', books);
  const hue = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const cover = b => { const h = hue(b.title); return `<div class="bk" style="background:linear-gradient(135deg,hsl(${h},42%,46%),hsl(${(h + 35) % 360},45%,28%))"><span>${esc(b.title.slice(0, 2).toUpperCase())}</span></div>`; };

  async function render(root) { el = root; books = await kv.get('books', []); goal = await kv.get('readgoal', 12); draw(); }
  function destroy() {}

  function draw() {
    const y = String(new Date().getFullYear()), readY = books.filter(b => b.status === 'read' && (b.finished || '').startsWith(y)).length;
    const pct = goal ? Math.min(100, Math.round(readY / goal * 100)) : 0;
    const count = s => books.filter(b => b.status === s).length;
    const quotes = books.flatMap(b => (b.quotes || []).map(q => ({ ...q, book: b })));
    let list = '';
    if (tab === 'quotes') {
      list = quotes.length ? quotes.map(q => `<div class="quote"><p>« ${esc(q.text)} »</p><small>${esc(q.book.title)}${q.book.author ? ' — ' + esc(q.book.author) : ''}</small><button class="vb2" data-copy="${q.id}" aria-label="Copier">⧉</button></div>`).join('')
        : '<p class="empty">Aucune citation pour l\'instant.<br>Ouvre un livre pour y garder tes phrases préférées.</p>';
    } else {
      const arr = books.filter(b => b.status === tab).sort((a, b) => ((b.finished || b.started || '') + b.added).localeCompare((a.finished || a.started || '') + a.added));
      list = arr.length ? arr.map(b => `<button class="book" data-id="${b.id}">${cover(b)}<span class="bi"><b>${esc(b.title)}</b><small>${esc(b.author || 'Auteur inconnu')}</small>
          ${b.status === 'reading' && b.pages ? `<span class="bar"><i style="width:${Math.min(100, Math.round((b.page || 0) / b.pages * 100))}%"></i></span><small>p. ${b.page || 0} / ${b.pages}</small>` : ''}
          ${b.status === 'read' ? `<span class="stars">${stars(b.rating || 0)}</span>` : ''}</span></button>`).join('')
        : `<p class="empty">${tab === 'reading' ? 'Aucun livre en cours.<br>Commence ta prochaine lecture !' : tab === 'toread' ? 'Ta pile à lire est vide.<br>Note ici les livres qui te tentent.' : 'Aucun livre terminé pour l\'instant.'}</p>`;
    }
    el.innerHTML = `<div class="head"><h1 class="script">Mes lectures</h1><div class="sub">Un livre, une plage, une sirène 🌊</div></div>
      <div class="card2"><div class="goal"><b>${readY} / ${goal}</b><span>livres lus en ${y}</span><button class="vb2" id="rgoal" aria-label="Modifier l'objectif">✏️</button></div><span class="bar big"><i style="width:${pct}%"></i></span></div>
      <div class="chips">${['reading', 'toread', 'read'].map(s => `<button class="chip ${tab === s ? 'on' : ''}" data-tab="${s}">${ST[s]} (${count(s)})</button>`).join('')}<button class="chip ${tab === 'quotes' ? 'on' : ''}" data-tab="quotes">❝ Citations (${quotes.length})</button></div>
      <div id="rlist">${list}</div><button class="fab" id="radd" aria-label="Ajouter un livre">＋</button>`;
    $('#radd', el).onclick = () => editor(null);
    $('#rgoal', el).onclick = async () => { const v = await ask({ title: 'Objectif de lectures pour cette année', value: String(goal), ok: 'Enregistrer' }); const n = parseInt(v, 10); if (n > 0 && n < 1000) { goal = n; await kv.set('readgoal', n); draw(); } };
    $$('[data-tab]', el).forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    $$('.book', el).forEach(b => b.onclick = () => editor(books.find(x => x.id === b.dataset.id)));
    $$('[data-copy]', el).forEach(b => b.onclick = async () => { const q = quotes.find(x => x.id === b.dataset.copy); try { await navigator.clipboard.writeText('« ' + q.text + ' » — ' + q.book.title); toast('Citation copiée'); } catch (e) { toast('Copie impossible'); } });
  }

  function editor(book) {
    const isNew = !book;
    const b = book ? JSON.parse(JSON.stringify(book)) : { id: uid(), title: '', author: '', pages: 0, page: 0, status: tab === 'quotes' ? 'reading' : tab, rating: 0, notes: '', quotes: [], added: Date.now() };
    const mo = openModal(`<h3>${isNew ? 'Ajouter un livre' : 'Mon livre'}</h3>
      <input data-t placeholder="Titre" maxlength="120" value="${esc(b.title)}"><input data-a placeholder="Auteur" maxlength="80" value="${esc(b.author)}">
      <div class="chips cc">${Object.entries(ST).map(([k, v]) => `<button class="chip ${b.status === k ? 'on' : ''}" data-s="${k}">${k === 'read' ? 'Lu' : v}</button>`).join('')}</div>
      <div class="two"><label>Nombre de pages<input type="number" inputmode="numeric" min="0" data-p value="${b.pages || ''}"></label><label data-cw>Page actuelle<input type="number" inputmode="numeric" min="0" data-c value="${b.page || ''}"></label></div>
      <div data-rw><div class="eyebrow">Ma note</div><div class="rate">${[1, 2, 3, 4, 5].map(n => `<button data-r="${n}">${n <= b.rating ? '★' : '☆'}</button>`).join('')}</div></div>
      <textarea data-n placeholder="Mes notes, mon avis…">${esc(b.notes)}</textarea>
      <div class="sec" style="margin:4px 0"><h3>Citations</h3><button class="btn small" data-q>＋ Ajouter</button></div><div data-ql></div>
      <div class="row">${isNew ? '' : '<button class="btn" data-del>🗑️</button>'}<button class="btn" data-x>Annuler</button><button class="btn primary" data-save>Enregistrer</button></div>`, 'big');
    const sync = () => { $('[data-cw]', mo.el).style.display = b.status === 'reading' ? '' : 'none'; $('[data-rw]', mo.el).style.display = b.status === 'read' ? '' : 'none';
      $$('[data-s]', mo.el).forEach(c => c.classList.toggle('on', c.dataset.s === b.status)); $$('[data-r]', mo.el).forEach(r => r.textContent = +r.dataset.r <= b.rating ? '★' : '☆'); };
    const quotesDraw = () => { const q = $('[data-ql]', mo.el); q.innerHTML = b.quotes.length ? b.quotes.map(x => `<div class="quote sm"><p>« ${esc(x.text)} »</p><button class="vb2" data-dq="${x.id}">✕</button></div>`).join('') : '<p class="empty small">Aucune citation.</p>';
      $$('[data-dq]', q).forEach(d => d.onclick = () => { b.quotes = b.quotes.filter(x => x.id !== d.dataset.dq); quotesDraw(); }); };
    $$('[data-s]', mo.el).forEach(c => c.onclick = () => { b.status = c.dataset.s; sync(); });
    $$('[data-r]', mo.el).forEach(r => r.onclick = () => { b.rating = b.rating === +r.dataset.r ? 0 : +r.dataset.r; sync(); });
    $('[data-q]', mo.el).onclick = async () => { const t = await ask({ title: 'Une phrase qui t\'a marquée', multiline: true, ok: 'Ajouter' }); if (t) { b.quotes.push({ id: uid(), text: t.slice(0, 600) }); quotesDraw(); } };
    $('[data-x]', mo.el).onclick = mo.close;
    const del = $('[data-del]', mo.el); if (del) del.onclick = async () => { if (!await confirmBox('Supprimer ce livre ?')) return; books = books.filter(x => x.id !== b.id); await save(); mo.close(); draw(); };
    $('[data-save]', mo.el).onclick = async () => {
      const title = $('[data-t]', mo.el).value.trim(); if (!title) return toast('Donne un titre');
      const pages = parseInt($('[data-p]', mo.el).value, 10) || 0; let cur = parseInt($('[data-c]', mo.el).value, 10) || 0; if (pages && cur > pages) cur = pages;
      const prev = book ? book.status : null;
      Object.assign(b, { title, author: $('[data-a]', mo.el).value.trim(), pages, page: b.status === 'read' && pages ? pages : cur, notes: $('[data-n]', mo.el).value.trim() });
      if (b.status === 'reading' && !b.started) b.started = today();
      if (b.status === 'read' && prev !== 'read') { b.finished = today(); }
      if (b.status !== 'read') { b.finished = ''; }
      const i = books.findIndex(x => x.id === b.id); if (i >= 0) books[i] = b; else books.push(b);
      await save(); mo.close(); tab = b.status; draw(); toast(b.status === 'read' && prev !== 'read' ? 'Bravo, un livre de plus 🎉' : 'Enregistré 📚');
      if (b.status === 'read' && prev !== 'read' && window.FX) FX.confetti();
    };
    sync(); quotesDraw(); if (isNew) setTimeout(() => $('[data-t]', mo.el).focus(), 250);
  }

  async function dailyQuote() {
    const bs = await kv.get('books', []); const all = bs.flatMap(b => (b.quotes || []).map(q => ({ text: q.text, title: b.title })));
    return all.length ? all[Math.floor(Date.now() / 864e5) % all.length] : null;
  }
  async function counts() { const bs = await kv.get('books', []); return { reading: bs.filter(b => b.status === 'reading').length, read: bs.filter(b => b.status === 'read').length }; }

  Mods.reads = { render, destroy, dailyQuote, counts };
})();
