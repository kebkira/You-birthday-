/* app.js — démarrage et navigation */
(function () {
  const { C, $, $$, store, kv } = Core;
  const shell = $('#shell'), view = $('#view'), tabs = $('#tabs');
  const TABS = [['home', '🏠', 'Accueil'], ['gallery', '🖼️', 'Galerie'], ['agenda', '📅', 'Agenda'], ['journal', '📖', 'Journal'], ['reads', '📚', 'Lectures'], ['music', '🎵', 'Musique']];
  let current = null;

  const r = document.documentElement.style;
  r.setProperty('--accent', C.theme.accent); r.setProperty('--soft', C.theme.soft); r.setProperty('--gold', C.theme.gold);
  document.title = Core.who() === 'toi' ? 'Ma petite sirène' : Core.who() + ' · Ma petite sirène';

  tabs.innerHTML = TABS.map(([id, ic, l]) => `<button data-t="${id}"><span>${ic}</span><small>${l}</small></button>`).join('');
  $$('button', tabs).forEach(b => b.onclick = () => go(b.dataset.t));

  async function go(id) {
    if (current && Mods[current].destroy) Mods[current].destroy();
    current = id; if (TABS.some(t => t[0] === id)) store.set('tab', id);
    $$('button', tabs).forEach(b => b.classList.toggle('on', b.dataset.t === id));
    view.scrollTop = 0; view.innerHTML = '';
    await Mods[id].render(view);
    if (id !== 'music') Mods.music.mini();
  }

  function enterShell() {
    Story.stop(); shell.hidden = false; $('#app').hidden = true;
    go(store.get('tab', 'home') || 'home');
    Mods.agenda.check(); setInterval(Mods.agenda.check, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) Mods.agenda.check(); });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  function replay() {
    shell.hidden = true; $('#app').hidden = false;
    Story.play(() => { store.set('finished', true); enterShell(); });
  }
  window.App = { go, replay };

  async function boot() {
    await Lock.guard();
    const afterCode = () => Story.countdown(() => {
      const start = () => {
        if (store.get('finished', false)) enterShell();
        else Story.play(() => { store.set('finished', true); enterShell(); });
      };
      // Le prénom est demandé dès qu'il manque, même si le cadeau a déjà été vu (ancienne version)
      if (!store.get('name', null)) Story.nameView(() => { document.title = Core.who() + ' · Ma petite sirène'; start(); });
      else start();
    });
    if (!store.get('unlocked', false)) Story.lockView(afterCode); else afterCode();
  }
  boot();

  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
