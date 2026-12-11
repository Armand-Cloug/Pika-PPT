(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const counter = document.getElementById('slide-counter');
  const progress = document.getElementById('progress');
  const chapter = document.getElementById('chapter-name');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  const overview = document.getElementById('overview');
  const sources = document.getElementById('sources');
  const rehearsal = document.getElementById('rehearsal');
  const rehearsalButton = document.getElementById('rehearsal-button');
  const deckTitle = stage.dataset.deckTitle || document.title;
  const PLANNED_TOTAL = 600; // 10 minutes de présentation, hors slides de références.
  let current = -1;
  let wheelSum = 0;
  let wheelTimer;
  let lastWheel = 0;
  let touchStart = null;
  let statusTimer;
  let chronoStart = 0;
  let tickTimer = 0;
  let presenter = null;

  // Icône d’onglet : logo partagé du site Pika-PPT quand la page est servie en HTTP(S),
  // icône locale hors ligne (file://), où /assets/logo.png n’existe pas.
  const favicon = document.getElementById('favicon');
  if (favicon && /^https?:$/.test(location.protocol)) { favicon.type = 'image/png'; favicon.href = '/assets/logo.png'; }

  // Métadonnées : une seule source, metadata.js. Valeur vide = texte d’origine conservé ou champ masqué.
  const meta = Object.assign({
    school: '', schoolShort: '', program: '', course: '', presentationType: '', semester: '', academicYear: '',
    author: '', authorShort: '', tutor: '', tutorShort: '', date: '', contact: ''
  }, window.DECK_META || {});
  document.querySelectorAll('[data-meta]').forEach(element => {
    const value = meta[element.dataset.meta];
    if (typeof value === 'string' && value) element.textContent = value;
  });
  document.querySelectorAll('[data-meta-optional]').forEach(element => {
    element.hidden = !meta[element.dataset.metaOptional];
  });

  // Minutage prévu : data-time (secondes) sur chaque slide ; 0 = hors temps.
  const timing = [];
  slides.reduce((start, slide) => {
    const duration = Number(slide.dataset.time) || 0;
    timing.push({ start, end: start + duration, duration });
    return start + duration;
  }, 0);
  const total = timing.reduce((sum, item) => sum + item.duration, 0);
  if (total !== PLANNED_TOTAL) console.warn(`Minutage : ${total} s prévus au lieu de ${PLANNED_TOTAL} s.`);

  function clock(seconds) {
    const s = Math.max(0, Math.round(seconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function span(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m ? `${m} min${s ? ` ${String(s).padStart(2, '0')}` : ''}` : `${s} s`;
  }
  function planLabel(index) {
    const plan = timing[index];
    return plan.duration ? `${clock(plan.start)} → ${clock(plan.end)} · ${span(plan.duration)}` : 'Hors temps de présentation';
  }
  function pageLabel(index) {
    return `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }
  function elapsed() {
    return chronoStart ? (performance.now() - chronoStart) / 1000 : 0;
  }
  function isLate(index) {
    const plan = timing[index];
    return Boolean(chronoStart && plan.duration && elapsed() > plan.end);
  }
  function resize() {
    // Variante portrait (téléphone) : scène de 760 × 1180 sous un ratio 4:5.
    const portrait = window.matchMedia('screen and (max-aspect-ratio: 4/5)').matches;
    const width = portrait ? 760 : 1600;
    const height = portrait ? 1180 : 900;
    const root = document.documentElement;
    const viewWidth = root.clientWidth || window.innerWidth;
    const viewHeight = root.clientHeight || window.innerHeight;
    stage.style.setProperty('--scale', Math.min(viewWidth / width, viewHeight / height));
  }
  function announce(message) {
    const status = document.getElementById('status-message');
    status.textContent = message;
    status.classList.add('visible');
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status.classList.remove('visible'), 3500);
  }

  // Chronomètre partagé par le minutage (R) et la fenêtre orateur (N).
  function startChrono() {
    chronoStart = performance.now();
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, 500);
    tick();
  }
  function tick() {
    updateRehearsal();
    updatePresenterClock();
    if (rehearsal.hidden && !presenterDoc()) { clearInterval(tickTimer); tickTimer = 0; }
  }
  function updateRehearsal() {
    if (rehearsal.hidden || current < 0) return;
    document.getElementById('rh-window').textContent = planLabel(current);
    const node = document.getElementById('rh-elapsed');
    node.textContent = `écoulé ${clock(elapsed())}`;
    node.classList.toggle('late', isLate(current));
  }
  function toggleRehearsal() {
    const on = rehearsal.hidden;
    rehearsal.hidden = !on;
    rehearsalButton.setAttribute('aria-pressed', String(on));
    rehearsalButton.setAttribute('aria-label', on ? 'Masquer le minutage de répétition' : 'Afficher le minutage de répétition');
    if (on) {
      startChrono();
      announce('Minutage de répétition : chronomètre lancé. Aucune avance automatique.');
    }
  }

  // Fenêtre orateur : notes, fenêtre de temps prévue, chronomètre, slide suivante.
  // Les notes (.notes) ne sont jamais affichées sur la scène projetée ni à l’impression.
  const TOKENS = ['--bg', '--bg-2', '--card', '--card-2', '--ink', '--muted', '--cyan', '--cyan-tint', '--amber', '--line', '--on-accent'];
  function presenterDoc() {
    try { return presenter && !presenter.closed ? presenter.document : null; }
    catch { return null; }
  }
  function presenterCss() {
    const styles = getComputedStyle(document.documentElement);
    const vars = TOKENS.map(token => `${token}:${styles.getPropertyValue(token).trim()}`).join(';');
    const font = name => new URL(`assets/fonts/${name}`, location.href).href;
    return `@font-face{font-family:'DM Sans';src:url('${font('dm-sans-400.ttf')}');font-weight:400}
@font-face{font-family:'DM Sans';src:url('${font('dm-sans-700.ttf')}');font-weight:700}
:root{${vars}}
*{box-sizing:border-box}
body{margin:0;padding:24px 32px;min-height:100vh;display:flex;flex-direction:column;gap:16px;background:var(--bg);color:var(--ink);font:20px/1.5 'DM Sans',system-ui,sans-serif}
header{display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--line)}
.page{font-weight:700;font-size:28px;font-variant-numeric:tabular-nums}
.chap{font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--muted)}
.clock{margin-left:auto;font-weight:700;font-size:28px;font-variant-numeric:tabular-nums;padding:2px 14px;border-radius:999px;background:var(--card-2)}
.clock.late{background:var(--amber);color:var(--on-accent)}
button{font:inherit;font-size:15px;font-weight:700;color:var(--ink);background:var(--card-2);border:1px solid var(--line);border-radius:999px;padding:6px 14px;cursor:pointer}
button:hover{background:var(--cyan);color:var(--on-accent)}
h1{margin:0;font-size:30px;line-height:1.2}
.window{margin:0;font-size:17px;color:var(--cyan);font-weight:700}
.notes{flex:1;overflow:auto;padding:18px 22px;border-radius:14px;background:var(--card);font-size:24px;line-height:1.55}
.notes p{margin:0 0 14px}.notes i{color:var(--muted);font-size:19px}
footer{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:17px}
footer .nav{margin-left:auto;display:flex;gap:8px}`;
  }
  function el(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function openPresenter() {
    if (presenterDoc()) { presenter.focus(); return; }
    presenter = window.open('', 'pos-cicd-docker-orateur', 'popup,width=1000,height=760');
    const doc = presenterDoc();
    if (!doc) {
      presenter = null;
      announce('Fenêtre orateur bloquée : autorisez les fenêtres surgissantes pour cette page.');
      return;
    }
    doc.documentElement.lang = 'fr';
    doc.title = `Notes orateur — ${deckTitle}`;
    doc.head.replaceChildren(el(doc, 'style', '', presenterCss()));
    const header = el(doc, 'header');
    const reset = el(doc, 'button', '', 'Remettre à zéro');
    reset.addEventListener('click', startChrono);
    header.append(el(doc, 'span', 'page'), el(doc, 'span', 'chap'), el(doc, 'span', 'clock'), reset);
    const footer = el(doc, 'footer');
    const nav = el(doc, 'span', 'nav');
    const back = el(doc, 'button', '', '← Précédente');
    const forward = el(doc, 'button', '', 'Suivante →');
    back.addEventListener('click', () => show(current - 1));
    forward.addEventListener('click', () => show(current + 1));
    nav.append(back, forward);
    footer.append(el(doc, 'span', 'next'), nav);
    doc.body.replaceChildren(header, el(doc, 'h1'), el(doc, 'p', 'window'), el(doc, 'section', 'notes'), footer);
    doc.addEventListener('keydown', onKey);
    if (!chronoStart || !tickTimer) startChrono();
    updatePresenter();
  }
  function updatePresenterClock() {
    const doc = presenterDoc();
    if (!doc || current < 0) return;
    const node = doc.querySelector('.clock');
    if (!node) return;
    node.textContent = `${clock(elapsed())} / ${clock(PLANNED_TOTAL)}`;
    node.classList.toggle('late', isLate(current));
  }
  function updatePresenter() {
    const doc = presenterDoc();
    if (!doc || current < 0 || !doc.querySelector('.notes')) return;
    const slide = slides[current];
    doc.querySelector('.page').textContent = pageLabel(current);
    doc.querySelector('.chap').textContent = slide.dataset.chapter;
    doc.querySelector('h1').textContent = slide.dataset.title;
    doc.querySelector('.window').textContent = `Prévu : ${planLabel(current)}`;
    const notes = doc.querySelector('.notes');
    const source = slide.querySelector('.notes');
    notes.replaceChildren(...(source ? Array.from(source.children, child => doc.importNode(child, true)) : [el(doc, 'p', '', 'Aucune note.')]));
    const following = slides[current + 1];
    doc.querySelector('.next').textContent = following ? `Suivante : ${String(current + 2).padStart(2, '0')} · ${following.dataset.title}` : 'Dernière slide';
    updatePresenterClock();
  }

  function show(index, updateHash = true) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    if (index === current) return;
    const old = slides[current];
    if (old) {
      old.classList.remove('is-active');
      old.classList.add('is-leaving');
      window.setTimeout(() => old.classList.remove('is-leaving'), 520);
    }
    current = index;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
      if (!active) slide.classList.remove('is-active');
      if (active) slide.classList.remove('is-leaving');
    });
    const slide = slides[index];
    slide.classList.add('is-active');
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    counter.textContent = pageLabel(index);
    chapter.textContent = slide.dataset.chapter;
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    document.title = `${slide.dataset.title} — ${deckTitle}`;
    document.querySelectorAll('.chapters button').forEach(button => {
      const active = button.textContent === slide.dataset.chapter;
      button.classList.toggle('current', active);
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    document.querySelectorAll('.overview-item').forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
    updateRehearsal();
    updatePresenter();
    if (updateHash) {
      try { history.replaceState(null, '', `#${index + 1}`); }
      catch { location.hash = String(index + 1); }
    }
  }
  function fromHash() {
    const value = /^#(\d+)$/.exec(location.hash);
    show(value ? Number(value[1]) - 1 : 0, false);
  }
  function openDialog(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    dialog.querySelector('.close-dialog').focus();
    if (dialog === overview) {
      requestAnimationFrame(() => overview.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' }));
    }
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else announce('Utilisez le mode plein écran de votre navigateur.');
    } catch { announce('Utilisez le mode plein écran de votre navigateur.'); }
  }

  // Bas de page : école · matière · auteur · tuteur, écrit une seule fois,
  // affiché dans la barre de contrôle à l’écran et dans chaque slide à l’impression.
  const deckInfo = [
    meta.schoolShort || meta.school,
    meta.course ? `${meta.course} — POS` : 'POS',
    meta.authorShort || meta.author,
    meta.tutorShort || meta.tutor ? `Tuteur : ${meta.tutorShort || meta.tutor}` : ''
  ].filter(Boolean).join(' · ');
  document.getElementById('deck-info').textContent = deckInfo;

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositive');
    slide.setAttribute('aria-label', `${index + 1} sur ${slides.length} : ${slide.dataset.title}`);
    slide.querySelectorAll('.reveal').forEach((element, i) => element.style.setProperty('--delay', `${Math.min(80 + i * 60, 380)}ms`));
    const footer = document.createElement('footer');
    footer.className = 'slide-footer';
    footer.setAttribute('aria-hidden', 'true');
    const footerText = document.createElement('span');
    footerText.textContent = deckInfo;
    const footerPage = document.createElement('span');
    footerPage.textContent = pageLabel(index);
    footer.append(footerText, footerPage);
    slide.append(footer);

    const button = document.createElement('button');
    button.className = 'overview-item';
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('b');
    title.textContent = slide.dataset.title;
    const label = document.createElement('small');
    label.textContent = slide.dataset.chapter.toUpperCase();
    const time = document.createElement('em');
    const plan = timing[index];
    time.textContent = plan.duration ? `${clock(plan.start)}–${clock(plan.end)}` : 'hors temps';
    button.append(number, title, label, time);
    button.addEventListener('click', () => { overview.close(); show(index); });
    document.getElementById('overview-grid').append(button);
  });
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => {
    button.closest('dialog')?.close();
    show(Number(button.dataset.go) - 1);
  }));
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  document.getElementById('overview-button').addEventListener('click', () => openDialog(overview));
  document.getElementById('sources-button').addEventListener('click', () => openDialog(sources));
  document.getElementById('fullscreen-button').addEventListener('click', toggleFullscreen);
  document.getElementById('notes-button').addEventListener('click', openPresenter);
  rehearsalButton.addEventListener('click', toggleRehearsal);
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  function onKey(event) {
    if (overview.open || sources.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.matches && event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    const fromPresenter = event.target.ownerDocument !== document;
    // Entrée / Espace gardent leur comportement natif sur les boutons et liens.
    if (key === ' ' && event.target.closest && event.target.closest('button, a')) return;
    if (['arrowright', 'arrowdown', 'pagedown', ' '].includes(key)) { event.preventDefault(); show(current + 1); }
    else if (['arrowleft', 'arrowup', 'pageup'].includes(key)) { event.preventDefault(); show(current - 1); }
    else if (key === 'home') { event.preventDefault(); show(0); }
    else if (key === 'end') { event.preventDefault(); show(slides.length - 1); }
    else if (fromPresenter) return;
    else if (key === 's') { event.preventDefault(); openDialog(overview); }
    else if (key === 'f') { event.preventDefault(); toggleFullscreen(); }
    else if (key === 'r') { event.preventDefault(); toggleRehearsal(); }
    else if (key === 'n') { event.preventDefault(); openPresenter(); }
  }
  document.addEventListener('keydown', onKey);
  stage.addEventListener('wheel', event => {
    if (overview.open || sources.open || event.ctrlKey) return;
    // En portrait, le contenu peut défiler : la molette ne change pas de slide au-dessus d’un contenu défilant.
    const scroller = event.target.closest('.content');
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 1) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheel < 900) return;
    const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 20 : 1);
    if (Math.sign(delta) !== Math.sign(wheelSum)) wheelSum = 0;
    wheelSum += delta;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheelSum = 0; }, 180);
    if (Math.abs(wheelSum) >= 80) { show(current + Math.sign(wheelSum)); wheelSum = 0; lastWheel = now; }
  }, { passive: false });
  stage.addEventListener('touchstart', event => {
    if (event.touches.length === 1 && !event.target.closest('button, a')) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    else touchStart = null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!touchStart || overview.open || sources.open) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('pagehide', () => { if (presenterDoc()) presenter.close(); });
  document.addEventListener('fullscreenchange', () => {
    const on = Boolean(document.fullscreenElement);
    document.getElementById('fullscreen-button').setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Activer le plein écran');
    resize();
  });
  resize();
  fromHash();
})();
