/* envelopes.js — enveloppes « Ouvre quand… » : messages à ouvrir selon l'humeur, à relire quand elle veut */
(function () {
  const { C, $, $$, esc, store, openModal } = Core;
  function render(el) {
    const op = store.get('env_open', []), list = C.envelopes || [];
    el.innerHTML = `<div class="head"><button class="btn small" data-back>‹ Accueil</button><h1 class="script" style="margin-top:10px">Mes enveloppes</h1><div class="sub">À ouvrir quand tu en as besoin 💌</div></div>
      ${list.map((e, i) => `<button class="env ${op.includes(i) ? 'op' : ''}" data-i="${i}"><span class="ei">${op.includes(i) ? '📖' : e.icon || '💌'}</span><span class="et"><b>${esc(e.title)}</b><small>${op.includes(i) ? 'Déjà ouverte, tu peux la relire' : 'Scellée'}</small></span></button>`).join('')}
      <p class="hint" style="margin-top:16px">Garde-les pour le bon moment : elles ne s'usent pas. 🤍</p>`;
    $('[data-back]', el).onclick = () => window.App.go('home');
    $$('.env', el).forEach(b => b.onclick = () => {
      const i = +b.dataset.i, e = list[i];
      const m = openModal(`<div class="paper"><div class="eyebrow">${esc(e.title)}</div>${String(e.text).split('\n').map(t => `<p>${esc(t)}</p>`).join('')}<div class="script sign">${esc(C.from)}</div></div><button class="btn primary" data-x>Refermer</button>`, 'big');
      $('[data-x]', m.el).onclick = () => { m.close(); const o = store.get('env_open', []); if (!o.includes(i)) { o.push(i); store.set('env_open', o); } render(el); };
      m.onBackdrop = () => {};
    });
  }
  Mods.envelopes = { render, destroy() {} };
})();
