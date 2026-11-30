/* story.js — effets, écran de code cadeau, compte à rebours, histoire animée, mini-jeux */
(function () {
  const { C, $, esc, store } = Core;
  const app = $('#app'), dots = $('#dots'), sheet = $('#sheet'), lightbox = $('#lightbox');

  /* ---------- Pétales ---------- */
  const pc = $('#petals'), px = pc.getContext('2d');
  let petals = [], petalsOn = false;
  function sizeCanvas(c) { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; }
  function newPetal(anywhere) {
    const s = (6 + Math.random() * 9) * devicePixelRatio;
    return { x: Math.random() * pc.width, y: anywhere ? Math.random() * pc.height : -20, s, vy: (.3 + Math.random() * .6) * devicePixelRatio,
      vx: (Math.random() - .5) * .4 * devicePixelRatio, a: Math.random() * 6.28, va: (Math.random() - .5) * .03, o: .25 + Math.random() * .35 };
  }
  function drawPetals() {
    if (!petalsOn) return;
    px.clearRect(0, 0, pc.width, pc.height);
    for (const p of petals) {
      p.y += p.vy; p.x += p.vx + Math.sin(p.y / 60) * .3; p.a += p.va;
      if (p.y > pc.height + 20) Object.assign(p, newPetal(false));
      px.save(); px.translate(p.x, p.y); px.rotate(p.a); px.globalAlpha = p.o; px.fillStyle = '#e8a0ac';
      px.beginPath(); px.ellipse(0, 0, p.s * .55, p.s, 0, 0, 6.28); px.fill(); px.restore();
    }
    requestAnimationFrame(drawPetals);
  }
  function petalsStart() { if (petalsOn) return; sizeCanvas(pc); petals = Array.from({ length: 22 }, () => newPetal(true)); petalsOn = true; pc.style.display = ''; drawPetals(); }
  function petalsStop() { petalsOn = false; px.clearRect(0, 0, pc.width, pc.height); pc.style.display = 'none'; }

  /* ---------- Confettis ---------- */
  const cc = $('#confetti'), cx = cc.getContext('2d');
  let bits = [], confettiOn = false;
  function confetti() {
    sizeCanvas(cc);
    const cols = [C.theme.accent, C.theme.gold, '#e8a0ac', '#fff', '#f3c6a5'];
    bits = Array.from({ length: 130 }, () => ({ x: cc.width / 2, y: cc.height * .55, vx: (Math.random() - .5) * 14 * devicePixelRatio,
      vy: (-Math.random() * 15 - 4) * devicePixelRatio, s: (4 + Math.random() * 6) * devicePixelRatio, c: cols[(Math.random() * cols.length) | 0], a: Math.random() * 6, va: Math.random() * .3 }));
    if (!confettiOn) { confettiOn = true; tick(); }
    function tick() {
      cx.clearRect(0, 0, cc.width, cc.height);
      bits.forEach(b => { b.vy += .28 * devicePixelRatio; b.x += b.vx; b.y += b.vy; b.a += b.va;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); cx.restore(); });
      bits = bits.filter(b => b.y < cc.height + 30);
      if (bits.length) requestAnimationFrame(tick); else { cx.clearRect(0, 0, cc.width, cc.height); confettiOn = false; }
    }
    if (navigator.vibrate) navigator.vibrate(60);
  }
  window.FX = { confetti, petalsStart, petalsStop };

  /* ---------- Musique du cadeau ---------- */
  const soundBtn = $('#sound'); let audio = null;
  if (C.music) {
    audio = new Audio(C.music); audio.loop = true;
    soundBtn.onclick = () => { if (audio.paused) { audio.play().catch(() => {}); soundBtn.textContent = '🔊'; } else { audio.pause(); soundBtn.textContent = '🔈'; } };
  }
  function giftChrome(on) { soundBtn.hidden = !(on && C.music); if (!on && audio) { audio.pause(); soundBtn.textContent = '🔈'; } dots.hidden = !on; }

  function show(html, cls) { app.innerHTML = `<section class="screen ${cls || ''}">${html}</section>`; return app.firstElementChild; }

  /* ---------- Code du cadeau ---------- */
  function lockView(onOk) {
    petalsStart();
    const s = show(`<div class="center lock" style="flex:1">
      <div style="font-size:3rem">🔒</div>
      <h2 class="script" style="margin:0">Pour ${esc(Core.who())}</h2>
      <p class="sub">Entre le code secret pour ouvrir ton cadeau.</p>
      <input id="code" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="Code secret">
      <p class="hint">${esc(C.codeHint || '')}</p>
      <button class="btn primary" id="ok">Ouvrir</button></div>`);
    const input = $('#code', s);
    const go = () => {
      if (input.value.trim().toLowerCase() === String(C.secretCode).toLowerCase()) { store.set('unlocked', true); onOk(); }
      else { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); input.value = ''; if (navigator.vibrate) navigator.vibrate(120); }
    };
    $('#ok', s).onclick = go; input.onkeydown = e => { if (e.key === 'Enter') go(); };
  }

  /* ---------- Compte à rebours ---------- */
  function countdown(onOpen) {
    const target = new Date(C.unlockDate).getTime();
    if (/[?&]preview/.test(location.search) || isNaN(target) || Date.now() >= target) return onOpen();
    petalsStart();
    const s = show(`<div class="center" style="flex:1">
      <div class="eyebrow">Bientôt</div><h2 class="script" style="margin:0">Pour ${esc(Core.who())}</h2>
      <p class="sub">Ton cadeau s'ouvre le ${esc(C.eventDate)}.</p><div class="count" id="cd"></div><p class="hint">Reviens à ce moment-là 💝</p></div>`);
    let timer;
    const upd = () => {
      const d = Math.max(0, target - Date.now());
      if (d <= 0) { clearInterval(timer); return onOpen(); }
      const j = Math.floor(d / 864e5), h = Math.floor(d % 864e5 / 36e5), m = Math.floor(d % 36e5 / 6e4), sec = Math.floor(d % 6e4 / 1e3);
      $('#cd', s).innerHTML = [[j, 'jours'], [h, 'heures'], [m, 'min'], [sec, 'sec']].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
    };
    upd(); timer = setInterval(upd, 1000);
  }

  /* ---------- Histoire ---------- */
  const steps = [
    { html: () => `<div class="center" style="flex:1"><div class="eyebrow">${esc(C.eventDate)}</div><h1 class="script">Pour<br>${esc(Core.who())}</h1><p class="sub">${esc(C.subtitle)}</p><div class="heart">💗</div></div>`, nav: ['next'] },
    { html: () => `<div class="body letter">${C.letter.map((p, i) => `<p style="animation-delay:${.3 + i * .7}s">${esc(p)}</p>`).join('')}</div>`, nav: ['prev', 'next'] },
    { html: () => `<h2 class="script">Mes vœux pour toi</h2><div class="body"><div class="grid">${C.wishes.map((w, i) =>
        `<div class="card" data-i="${i}"><div class="in"><div class="f"><span class="ic">${w.icon}</span><span class="script">${esc(w.title)}</span><span>Touche-moi</span></div><div class="b"><span class="script" style="color:#fff">${esc(w.title)}</span>${esc(w.text)}</div></div></div>`).join('')}</div></div><div class="progress" id="wp"></div>`,
      init(s) { const seen = new Set(), total = C.wishes.length;
        s.querySelectorAll('.card').forEach(c => c.onclick = () => { c.classList.toggle('flip'); seen.add(c.dataset.i);
          $('#wp', s).textContent = seen.size + ' / ' + total + ' vœux découverts'; if (seen.size === total) confetti(); }); }, nav: ['prev', 'next'] },
    { html: () => { const op = store.get('shells', []);
        return `<h2 class="script">18 coquillages</h2><p class="sub" style="text-align:center;margin:0 0 10px">${esc(C.reasonsIntro)}</p>
        <div class="reason" id="reason"><small>Raison n°</small><p>${op.length ? '' : 'Touche un coquillage 🐚'}</p></div>
        <div class="shells">${C.reasons.map((r, i) => `<button class="shell ${op.includes(i) ? 'op' : ''}" data-i="${i}" aria-label="Coquillage ${i + 1}"><span>${op.includes(i) ? '✨' : '🐚'}</span><i>${i + 1}</i></button>`).join('')}</div>
        <div class="progress" id="sp">${op.length} / ${C.reasons.length} ouverts</div>`; },
      init(s) { let op = store.get('shells', []); const total = C.reasons.length;
        const showR = i => { const r = $('#reason', s); r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); r.innerHTML = `<small>Raison n° ${i + 1}</small><p>${esc(C.reasons[i])}</p>`; };
        s.querySelectorAll('.shell').forEach(b => b.onclick = () => { const i = +b.dataset.i; showR(i);
          if (!op.includes(i)) { op.push(i); store.set('shells', op); b.classList.add('op'); b.firstElementChild.textContent = '✨';
            $('#sp', s).textContent = op.length + ' / ' + total + ' ouverts'; if (navigator.vibrate) navigator.vibrate(30);
            if (op.length === total) { confetti(); setTimeout(() => { $('#reason', s).innerHTML = `<small>Les 18 sont ouverts</small><p>${esc(C.reasonsDone)}</p>`; }, 2600); } } });
        const last = op[op.length - 1]; if (last !== undefined && op.length < total) showR(last); else if (op.length === total) $('#reason', s).innerHTML = `<small>Les 18 sont ouverts</small><p>${esc(C.reasonsDone)}</p>`; }, nav: ['prev', 'next'] },
    { html: () => { const d = store.get('games', {});
        const g = (id, ic, t, sm) => `<button class="game ${d[id] ? 'done' : ''}" data-g="${id}"><span class="ic">${ic}</span><span><b>${t}</b><small>${sm}</small></span><span class="ck">✅</span></button>`;
        return `<h2 class="script">Petites surprises</h2><div class="body"><div class="menu">${g('quiz', '🧠', 'Le quiz', 'Me connais-tu bien ?')}${g('scratch', '🎟️', 'Cartes à gratter', C.scratch.length + ' bons cachés')}${g('chest', '🎁', 'Le coffre', 'Un secret à débloquer')}</div></div>`; },
      init(s) { s.querySelectorAll('.game').forEach(b => b.onclick = () => ({ quiz, scratch, chest })[b.dataset.g]()); }, nav: ['prev', 'next'] },
    { html: () => `<div class="body"><div class="center" style="min-height:100%"><div class="eyebrow">Pour ${esc(Core.who())}</div><h1 class="script" style="font-size:2.3rem">${esc(C.nickname)}</h1>
        <div class="script" style="color:var(--gold);font-size:1.3rem">${C.age} ans, aujourd'hui.</div>
        <div class="cake"><div class="t2"></div><div class="t1"></div><div class="candle">${C.age}</div><div class="flame" id="flame"></div></div>
        <button class="btn primary" id="blow">🕯️ Souffler la bougie</button>
        <div id="fin" class="hide"><p>${esc(C.finalMessage)}</p><p class="script" style="font-size:1.4rem">${esc(C.from)}</p><div class="eyebrow">— Fin —</div></div></div></div>`,
      init(s) { const done = () => { $('#flame', s).classList.add('off'); $('#blow', s).classList.add('hide'); $('#fin', s).classList.remove('hide'); confetti(); };
        $('#blow', s).onclick = done; $('.cake', s).onclick = done; }, nav: ['prev', 'space'] }
  ];

  let cur = 0, onSpace = () => {};
  function play(cb) {
    onSpace = cb; petalsStart(); giftChrome(true);
    dots.innerHTML = steps.map(() => '<i></i>').join(''); go(0, false);
  }
  function go(i, back) {
    cur = i; const st = steps[i];
    const btn = { prev: '<button class="btn" data-a="prev">Précédent</button>', next: '<button class="btn primary" data-a="next">Suivant</button>',
      space: '<button class="btn gold" data-a="space">Ouvrir mon espace ✨</button>' };
    const s = show(st.html() + `<div class="nav">${st.nav.map(n => btn[n]).join('')}</div>`, back ? 'back' : '');
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a;
      if (a === 'next') go(cur + 1, false); else if (a === 'prev') go(cur - 1, true); else { giftChrome(false); onSpace(); } });
    if (st.init) st.init(s);
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
  }
  function stop() { giftChrome(false); petalsStop(); app.innerHTML = ''; }
  let sx = null;
  app.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  app.addEventListener('touchend', e => { if (sx === null || !dots.children.length || !steps[cur] || dots.hidden) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) < 80) return;
    if (dx < 0 && cur < steps.length - 1 && steps[cur].nav.includes('next')) go(cur + 1, false);
    if (dx > 0 && cur > 0) go(cur - 1, true); }, { passive: true });

  /* ---------- Mini-jeux ---------- */
  function openSheet(html) { sheet.innerHTML = `<button class="btn close" id="x">✕ Fermer</button>${html}`; sheet.hidden = false; sheet.scrollTop = 0; $('#x').onclick = closeSheet; return sheet; }
  function closeSheet() { sheet.hidden = true; sheet.innerHTML = ''; go(cur, false); }
  function mark(id) { const d = store.get('games', {}); d[id] = true; store.set('games', d); }

  function quiz() {
    let i = 0, score = 0; const s = openSheet('<div id="qz"></div>'), box = $('#qz', s);
    (function render() {
      if (i >= C.quiz.length) { mark('quiz'); if (score === C.quiz.length) confetti();
        box.innerHTML = `<div class="center"><h2 class="script">Terminé !</h2><div style="font-size:3rem">${score === C.quiz.length ? '🏆' : '👏'}</div><p>Score : <b>${score} / ${C.quiz.length}</b></p><button class="btn primary" id="again">Rejouer</button></div>`;
        $('#again', box).onclick = () => { i = 0; score = 0; render(); }; return; }
      const q = C.quiz[i];
      box.innerHTML = `<div class="eyebrow">Question ${i + 1} / ${C.quiz.length}</div><div class="q">${esc(q.q)}</div>${q.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}<div class="fb" id="fb"></div>`;
      box.querySelectorAll('.opt').forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = k === q.answer; if (ok) score++;
        box.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('good'); });
        if (!ok) b.classList.add('bad'); $('#fb', box).textContent = ok ? q.ok : q.ko; setTimeout(() => { i++; render(); }, 1300); });
    })();
  }
  function scratch() {
    const s = openSheet(`<h2 class="script">Gratte les cartes</h2>${C.scratch.map((c, i) => `<div class="eyebrow">${esc(c.label)}</div><div class="scr"><div class="under">${esc(c.reveal)}</div><canvas data-i="${i}"></canvas></div>`).join('')}`);
    let opened = 0;
    s.querySelectorAll('canvas').forEach(cv => {
      const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight, d = devicePixelRatio || 1;
      cv.width = w * d; cv.height = h * d; const g = cv.getContext('2d'); g.scale(d, d);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d7b1b8'); gr.addColorStop(.5, '#f1d9a8'); gr.addColorStop(1, '#d7b1b8');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5a60'; g.font = '500 15px Poppins'; g.textAlign = 'center'; g.fillText('✨ Gratte ici ✨', w / 2, h / 2 + 5);
      let down = false, revealed = false;
      const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      const scr = e => { if (!down || revealed) return; e.preventDefault(); const [x, y] = pos(e); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 18, 0, 6.28); g.fill(); };
      const check = () => { down = false; if (revealed) return; const dt = g.getImageData(0, 0, cv.width, cv.height).data; let c = 0, n = 0;
        for (let k = 3; k < dt.length; k += 40) { n++; if (dt[k] === 0) c++; }
        if (c / n > .5) { revealed = true; cv.style.opacity = 0; cv.style.pointerEvents = 'none'; if (++opened === C.scratch.length) { mark('scratch'); confetti(); } } };
      cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); scr(e); });
      cv.addEventListener('pointermove', scr); cv.addEventListener('pointerup', check); cv.addEventListener('pointercancel', check);
    });
  }
  function chest() {
    let n = 0; const s = openSheet(`<div class="center" style="flex:1"><h2 class="script">Le coffre</h2><div class="chest" id="ch">🎁</div><p id="ct" class="sub">Touche 3 fois pour l'ouvrir</p></div>`);
    $('#ch', s).onclick = () => { const el = $('#ch', s); if (n >= 3) return; n++; el.classList.remove('k'); void el.offsetWidth; el.classList.add('k');
      if (navigator.vibrate) navigator.vibrate(40);
      if (n === 3) { el.textContent = '✨'; $('#ct', s).innerHTML = `<b>${esc(C.chest)}</b>`; mark('chest'); confetti(); } else $('#ct', s).textContent = 'Encore ' + (3 - n) + '…'; };
  }

  /* ---------- Saisie du nom (1re ouverture) ---------- */
  function nameView(onDone) {
    petalsStart();
    const s = show(`<div class="center lock" style="flex:1"><div style="font-size:3rem">🧜‍♀️</div>
      <h2 class="script" style="margin:0">Bienvenue, ma petite sirène</h2>
      <p class="sub">Avant d'ouvrir ton cadeau, dis-moi comment tu t'appelles.</p>
      <input id="fn" placeholder="Prénom" autocomplete="given-name" style="letter-spacing:normal;font-size:1.1rem">
      <input id="ln" placeholder="Nom (facultatif)" autocomplete="family-name" style="letter-spacing:normal;font-size:1.1rem">
      <button class="btn primary" id="go">Continuer</button></div>`);
    const go = () => { const p = $('#fn', s).value.trim(); if (!p) { $('#fn', s).classList.remove('shake'); void $('#fn', s).offsetWidth; $('#fn', s).classList.add('shake'); return; }
      store.set('name', { prenom: p.slice(0, 40), nom: $('#ln', s).value.trim().slice(0, 60) }); Core.applyName(); onDone(); };
    $('#go', s).onclick = go; $('#ln', s).onkeydown = e => { if (e.key === 'Enter') go(); };
  }

  window.Story = { lockView, countdown, play, stop, nameView };
})();
