/*
 * Navigation du diaporama — adaptée de presentations/vacances/script.js (Golden Days).
 * Ajouts : bas de page généré depuis #stage, progression par chapitre, événement
 * « deck:slidechange » pour les activités, chronomètre facultatif (touche T),
 * protection des interactions (quiz, cartes, simulateur) contre la navigation.
 */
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
  const dialogs = [overview, sources];
  const deckTitle = stage.dataset.deckTitle || document.title;
  const chapterButtons = Array.from(document.querySelectorAll('.chapters button'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const plan = window.CS2_PLAN || null;
  let current = -1;
  let wheelSum = 0;
  let wheelTimer;
  let lastWheel = 0;
  let touchStart = null;
  let statusTimer;
  let counterAnimation = 0;

  const pageLabel = index => `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  const anyDialogOpen = () => dialogs.some(d => d && d.open);

  function resize() {
    // Variante portrait (téléphone) : scène de 760 × 1180 sous un ratio 4:5.
    const portrait = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
    const width = portrait ? 760 : 1600;
    const height = portrait ? 1180 : 900;
    stage.style.setProperty('--scale', Math.min(window.innerWidth / width, window.innerHeight / height));
  }
  function announce(message) {
    const status = document.getElementById('status-message');
    status.textContent = message;
    status.classList.add('visible');
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status.classList.remove('visible'), 3500);
  }
  function animateCounter(slide) {
    cancelAnimationFrame(counterAnimation);
    const element = slide.querySelector('[data-count]');
    if (!element) return;
    const target = Number(element.dataset.count);
    const format = value => Math.round(value).toLocaleString('fr-FR');
    if (reduceMotion.matches) { element.textContent = format(target); return; }
    const started = performance.now();
    function frame(now) {
      const ratio = Math.min(1, (now - started) / 1050);
      const eased = 1 - Math.pow(1 - ratio, 3);
      element.textContent = format(target * eased);
      if (ratio < 1) counterAnimation = requestAnimationFrame(frame);
    }
    counterAnimation = requestAnimationFrame(frame);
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
    stage.classList.toggle('on-light', slide.matches('.light'));
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    counter.textContent = pageLabel(index);
    chapter.textContent = slide.dataset.chapter;
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    document.title = `${slide.dataset.title} — ${deckTitle}`;
    // Onglets : chapitre actif + remplissage proportionnel à l'avancement.
    chapterButtons.forEach(button => {
      const name = button.textContent;
      const members = slides.map((s, i) => [s, i]).filter(([s]) => s.dataset.chapter === name);
      const done = members.filter(([, i]) => i <= index).length;
      button.style.setProperty('--fill', members.length ? done / members.length : 0);
      const active = name === slide.dataset.chapter;
      button.classList.toggle('current', active);
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    document.querySelectorAll('.overview-item').forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
    animateCounter(slide);
    updateTimerPlan();
    document.dispatchEvent(new CustomEvent('deck:slidechange', { detail: { index, slide, previous: old || null } }));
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

  /* Bas de page : une seule source (attributs data-* de #stage), affiché dans la
     barre de contrôle à l'écran et dans chaque slide à l'impression. */
  const info = stage.dataset;
  const deckInfo = [info.school, info.course, info.students, info.teacher && `Enseignant : ${info.teacher}`].filter(Boolean).join(' · ');
  document.getElementById('deck-info').textContent = deckInfo;
  document.querySelectorAll('[data-fill="students"]').forEach(node => { node.textContent = info.students; });

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositive');
    slide.setAttribute('aria-label', `${index + 1} sur ${slides.length} : ${slide.dataset.title}`);
    slide.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--delay', `${Math.min(90 + i * 70, 420)}ms`));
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
    button.type = 'button';
    button.className = 'overview-item';
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('b');
    title.textContent = slide.dataset.title;
    const label = document.createElement('small');
    label.textContent = slide.dataset.chapter.toUpperCase();
    button.append(number, title, label);
    if (slide.dataset.kind) {
      const kind = document.createElement('i');
      kind.textContent = slide.dataset.kind;
      button.append(kind);
    }
    button.addEventListener('click', () => { overview.close(); show(index); });
    document.getElementById('overview-grid').append(button);
  });
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.go) - 1)));
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => show(current + 1)));
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  document.getElementById('overview-button').addEventListener('click', () => openDialog(overview));
  document.getElementById('sources-button').addEventListener('click', () => openDialog(sources));
  document.querySelectorAll('[data-open-sources]').forEach(b => b.addEventListener('click', () => openDialog(sources)));
  document.getElementById('fullscreen-button').addEventListener('click', toggleFullscreen);
  dialogs.forEach(dialog => {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  /* Clavier. Les composants interactifs (onglets, marqueurs de carte) appellent
     preventDefault() sur les touches qu'ils utilisent : on ne navigue pas alors. */
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || anyDialogOpen() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    // Espace / Entrée gardent leur comportement natif sur les boutons et les zones cliquables.
    if (key === ' ' && event.target.closest('button, a, [role="button"]')) return;
    if (['arrowright', 'arrowdown', 'pagedown', ' '].includes(key)) { event.preventDefault(); show(current + 1); }
    else if (['arrowleft', 'arrowup', 'pageup'].includes(key)) { event.preventDefault(); show(current - 1); }
    else if (key === 'home') { event.preventDefault(); show(0); }
    else if (key === 'end') { event.preventDefault(); show(slides.length - 1); }
    else if (key === 's') { event.preventDefault(); openDialog(overview); }
    else if (key === 'f') { event.preventDefault(); toggleFullscreen(); }
    else if (key === 't') { event.preventDefault(); toggleTimerPanel(); }
  });
  // Molette : ignorée au-dessus des zones interactives (quiz, cartes, simulateur).
  stage.addEventListener('wheel', event => {
    if (anyDialogOpen() || event.ctrlKey) return;
    if (event.target.closest('[data-no-swipe], [data-no-wheel], textarea, input, select')) return;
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
  // Glissement tactile : jamais depuis une carte tactique, un quiz ou un contrôle.
  stage.addEventListener('touchstart', event => {
    const blocked = event.target.closest('button, a, input, textarea, select, [data-no-swipe], [role="button"]');
    if (event.touches.length === 1 && !blocked) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    else touchStart = null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!touchStart || anyDialogOpen()) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('fullscreenchange', () => {
    const on = Boolean(document.fullscreenElement);
    document.getElementById('fullscreen-button').setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Activer le plein écran');
    resize();
  });

  /* ------------------------------------------------------------------ */
  /* Chronomètre facultatif : jamais de changement de slide automatique. */
  /* ------------------------------------------------------------------ */
  const panel = document.getElementById('timer-panel');
  const timerButton = document.getElementById('timer-button');
  const total = (plan ? plan.totalMinutes : 45) * 60;
  let elapsed = 0; let running = false; let tickTimer = 0; let lastTick = 0;
  const fmt = seconds => {
    const s = Math.max(0, Math.round(Math.abs(seconds)));
    return `${seconds < 0 ? '−' : ''}${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  const plannedStart = index => plan ? plan.slides.slice(0, index).reduce((a, s) => a + s.minutes, 0) * 60 : null;
  function updateTimerPlan() {
    if (!panel || !plan || current < 0) return;
    const entry = plan.slides[current];
    const seq = entry && plan.sequences.find(s => s.id === entry.seq);
    const start = plannedStart(current);
    const end = start + (entry ? entry.minutes * 60 : 0);
    const trainer = seq ? (window.CS2_TRAINERS ? window.CS2_TRAINERS.of(seq.id) : seq.trainer) : null;
    panel.querySelector('[data-t="plan"]').textContent = seq ? `${fmt(start)} → ${fmt(end)} · ${plan.trainers[trainer].short}` : '—';
    panel.querySelector('[data-t="seq"]').textContent = seq ? `${seq.id}. ${seq.title}${entry.optional ? ' · facultatif' : ''}` : '';
    renderTimer();
  }
  function renderTimer() {
    if (!panel) return;
    panel.querySelector('[data-t="elapsed"]').textContent = fmt(elapsed);
    const left = total - elapsed;
    const leftNode = panel.querySelector('[data-t="left"]');
    leftNode.textContent = fmt(left);
    leftNode.classList.toggle('over', left < 0);
    const drift = panel.querySelector('[data-t="drift"]');
    if (plan && current >= 0) {
      const start = plannedStart(current);
      const end = start + plan.slides[current].minutes * 60;
      const late = elapsed - end; const early = start - elapsed;
      drift.textContent = elapsed === 0 ? 'Prêt' : late > 30 ? `Retard ${fmt(late)}` : early > 30 ? `Avance ${fmt(early)}` : 'Dans le rythme';
      drift.className = late > 30 ? 'late' : early > 30 ? 'early' : 'ok';
    }
    panel.querySelector('[data-t="toggle"]').textContent = running ? 'Pause' : elapsed ? 'Reprendre' : 'Démarrer';
    panel.querySelector('.timer-bar i').style.width = `${Math.min(100, (elapsed / total) * 100)}%`;
  }
  function tick() {
    const now = performance.now();
    elapsed += (now - lastTick) / 1000; lastTick = now;
    renderTimer();
  }
  function toggleTimerPanel() {
    if (!panel) return;
    panel.hidden = !panel.hidden;
    stage.classList.toggle('timer-on', !panel.hidden);
    timerButton.setAttribute('aria-pressed', String(!panel.hidden));
    if (!panel.hidden) updateTimerPlan();
  }
  if (panel) {
    timerButton.addEventListener('click', toggleTimerPanel);
    panel.querySelector('[data-t="toggle"]').addEventListener('click', () => {
      running = !running;
      if (running) { lastTick = performance.now(); tickTimer = setInterval(tick, 500); }
      else { tick(); clearInterval(tickTimer); }
      renderTimer();
    });
    panel.querySelector('[data-t="reset"]').addEventListener('click', () => { running = false; clearInterval(tickTimer); elapsed = 0; renderTimer(); });
    panel.querySelector('[data-t="close"]').addEventListener('click', toggleTimerPanel);
  }

  resize();
  fromHash();
})();
