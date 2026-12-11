/*
 * Moteur de quiz — formation Counter-Strike 2.
 *
 * Deux modes :
 *  - « Animation » (par défaut) : le public répond à main levée, le formateur
 *    sélectionne la réponse du groupe et peut saisir le nombre de votes.
 *  - « Entraînement » : une personne seule répond sur son navigateur.
 * Les résultats restent dans ce navigateur (mémoire + localStorage si disponible).
 * Aucune donnée personnelle, aucune requête réseau, aucune synchronisation entre appareils.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Stockage local                                                      */
  /* ------------------------------------------------------------------ */
  const KEY = 'pika-ppt.counter-strike-2.v1';
  let memory = { mode: 'group', sets: {}, poll: {} };
  let storageOk = true;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) memory = Object.assign(memory, JSON.parse(saved));
  } catch { storageOk = false; }
  const Store = {
    get available() { return storageOk; },
    data: memory,
    save() {
      if (!storageOk) return;
      try { window.localStorage.setItem(KEY, JSON.stringify(memory)); } catch { storageOk = false; }
    },
    set(name) { memory.sets[name] = memory.sets[name] || { index: 0, answers: {} }; return memory.sets[name]; },
    resetSet(name) { delete memory.sets[name]; this.save(); },
    resetAll() {
      memory.sets = {}; memory.poll = {};
      try { window.localStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
      this.save();
    }
  };
  window.CS2Store = Store;

  /* ------------------------------------------------------------------ */
  /* Objectifs pédagogiques et banque de questions                        */
  /* ------------------------------------------------------------------ */
  const OBJECTIVES = {
    O1: 'Expliquer le fonctionnement général d’un round',
    O2: 'Distinguer les objectifs des T et des CT',
    O3: 'Identifier les principales familles d’armes',
    O4: 'Choisir une stratégie d’achat adaptée à l’économie collective',
    O5: 'Associer les grenades à leurs usages',
    O6: 'Identifier les zones principales de Dust II',
    O7: 'Formuler une information exploitable par son équipe',
    O8: 'Proposer une organisation défensive simple',
    O9: 'Proposer une attaque collective cohérente'
  };
  const COMMON = {
    C1: 'Taille d’équipe', C2: 'Objectif des T', C3: 'Grenade qui masque', C4: 'Achats collectifs', C5: 'Une info, pas une rotation totale'
  };
  const G = 'assets/img/grenades/';
  const NADES = [
    { id: 'smoke', label: 'Smoke', img: `${G}smokegrenade.webp` },
    { id: 'flash', label: 'Flashbang', img: `${G}flashbang.webp` },
    { id: 'he', label: 'HE', img: `${G}hegrenade.webp` },
    { id: 'molotov', label: 'Molotov / incendiaire', img: `${G}molotov.webp` },
    { id: 'decoy', label: 'Decoy', img: `${G}decoy.webp` }
  ];

  const BANK = {
    diagnostic: {
      title: 'Quiz diagnostique',
      questions: [
        { id: 'diag-team', common: 'C1', objective: 'O1', duration: 30, kind: 'single', text: 'Combien de joueurs composent une équipe compétitive ?',
          choices: [['a', '3'], ['b', '4'], ['c', '5'], ['d', '6']], correct: ['c'],
          explanation: 'Cinq joueurs par équipe : un match compétitif se joue en 5 contre 5.' },
        { id: 'diag-t-goal', common: 'C2', objective: 'O2', duration: 35, kind: 'single', text: 'Quel est l’objectif principal des Terrorists dans le mode présenté ?',
          choices: [['a', 'Protéger les sites'], ['b', 'Poser et faire exploser la bombe'], ['c', 'Sauver les otages'], ['d', 'Attendre la fin du temps']], correct: ['b'],
          explanation: 'En désamorçage, les T attaquent un site pour y faire exploser la bombe. Les otages relèvent d’un autre mode ; protéger et laisser filer le temps, c’est le rôle des CT.' },
        { id: 'diag-smoke', common: 'C3', objective: 'O5', duration: 30, kind: 'single', text: 'Quelle grenade masque une ligne de vision ?',
          choices: [['a', 'Flashbang'], ['b', 'Smoke'], ['c', 'HE'], ['d', 'Decoy']], correct: ['b'], images: { a: `${G}flashbang.webp`, b: `${G}smokegrenade.webp`, c: `${G}hegrenade.webp`, d: `${G}decoy.webp` },
          explanation: 'La smoke crée un écran de fumée temporaire. Elle cache la vue… mais n’arrête pas les balles.' },
        { id: 'diag-eco', common: 'C4', objective: 'O4', duration: 40, kind: 'single', text: 'Votre équipe manque d’argent. Quelle démarche adopter ?',
          choices: [['a', 'Chacun achète indépendamment'], ['b', 'Toujours dépenser tout son argent'], ['c', 'Coordonner les achats collectivement'], ['d', 'Acheter uniquement des grenades']], correct: ['c'],
          explanation: 'L’argent est individuel, la décision est collective : on achète ensemble, ou on économise ensemble pour le round suivant.' },
        { id: 'diag-rotate', common: 'C5', objective: 'O8', duration: 35, kind: 'single', text: 'Un adversaire est aperçu sur A. Faut-il déplacer immédiatement toute la défense ?',
          choices: [['a', 'Oui'], ['b', 'Non']], correct: ['b'],
          explanation: 'Un adversaire vu ne dit pas où sont les quatre autres. On annonce, on confirme, et on garde les autres accès couverts.' }
      ]
    },
    final: {
      title: 'Quiz final',
      questions: [
        { id: 'final-team', common: 'C1', objective: 'O1', duration: 25, kind: 'single', text: 'Combien de joueurs composent une équipe ?',
          choices: [['a', '6'], ['b', '5'], ['c', '3'], ['d', '4']], correct: ['b'],
          explanation: 'Cinq joueurs par équipe, 5 contre 5.' },
        { id: 'final-t-goal', common: 'C2', objective: 'O2', duration: 30, kind: 'single', text: 'Quel est l’objectif principal des Terrorists ?',
          choices: [['a', 'Attendre la fin du temps'], ['b', 'Sauver les otages'], ['c', 'Poser et faire exploser la bombe'], ['d', 'Protéger les sites']], correct: ['c'],
          explanation: 'Poser la bombe sur un site et la protéger jusqu’à l’explosion.' },
        { id: 'final-smoke', common: 'C3', objective: 'O5', duration: 25, kind: 'single', text: 'Quelle grenade masque une ligne de vision ?',
          choices: [['a', 'HE'], ['b', 'Decoy'], ['c', 'Smoke'], ['d', 'Flashbang']], correct: ['c'], images: { a: `${G}hegrenade.webp`, b: `${G}decoy.webp`, c: `${G}smokegrenade.webp`, d: `${G}flashbang.webp` },
          explanation: 'La smoke masque la vue. La flash aveugle, la HE blesse, la decoy imite des tirs.' },
        { id: 'final-eco', common: 'C4', objective: 'O4', duration: 30, kind: 'single', text: 'Quelle démarche adopter lorsque l’équipe manque d’argent ?',
          choices: [['a', 'Acheter uniquement des grenades'], ['b', 'Coordonner les achats collectivement'], ['c', 'Toujours dépenser tout son argent'], ['d', 'Chacun achète indépendamment']], correct: ['b'],
          explanation: 'On décide ensemble : eco collective ou achat limité, pour acheter complet au bon moment.' },
        { id: 'final-rotate', common: 'C5', objective: 'O8', duration: 25, kind: 'single', text: 'Un seul adversaire est aperçu sur A. Faut-il déplacer toute la défense ?',
          choices: [['a', 'Non'], ['b', 'Oui']], correct: ['a'],
          explanation: 'Annoncer, confirmer, puis tourner si nécessaire. Les autres accès restent couverts.' },
        { id: 'final-map', objective: 'O6', duration: 45, kind: 'map', text: 'Sur Dust II, montrez le site A, le site B et Mid.',
          targets: [['site-a', 'Site A'], ['site-b', 'Site B'], ['mid', 'Mid']],
          explanation: 'A en haut à droite, B en haut à gauche, Mid au centre entre les deux spawns.' },
        { id: 'final-defuse', objective: 'O1', duration: 25, kind: 'single', text: 'La bombe est posée et tous les Terrorists sont éliminés. Que reste-t-il à faire aux CT ?',
          choices: [['a', 'Rien, le round est gagné'], ['b', 'Désamorcer avant l’explosion'], ['c', 'Quitter le site au plus vite'], ['d', 'Attendre la fin du temps']], correct: ['b'],
          explanation: 'Une fois posée, la bombe explose même sans T vivants : il faut la désamorcer à temps.' },
        { id: 'final-attack', objective: 'O9', duration: 45, kind: 'open', text: 'Citez deux actions qui améliorent une attaque collective.',
          expected: ['Communiquer', 'Se synchroniser', 'Utiliser correctement les grenades', 'Avancer ensemble', 'Répartir les rôles', 'Assurer le trade'],
          explanation: 'Toute réponse qui fait agir l’équipe ensemble est valable : on valorise le raisonnement.' }
      ]
    },
    teambuy: {
      title: 'Acheter en équipe', activity: true,
      questions: [
        { id: 'act-teambuy', objective: 'O4', duration: 60, kind: 'single', text: 'Quelle décision collective prenez-vous ?',
          choices: [['a', 'Chacun achète ce qu’il souhaite'], ['b', 'L’équipe coordonne une eco ou un achat limité'], ['c', 'Le plus riche dépense tout sans consulter le groupe'], ['d', 'L’équipe force systématiquement']], correct: ['b'],
          explanation: 'Quatre joueurs sur cinq ne peuvent pas s’équiper complètement. Une eco commune prépare un vrai achat au round suivant ; J4 peut garder son argent ou équiper un coéquipier. Un force buy reste possible dans certains cas : dernier round d’une mi-temps, adversaire lui aussi pauvre, round décisif.' }
      ]
    },
    stuff: {
      title: 'Quel stuff utiliser ?', activity: true,
      questions: [
        { id: 'stuff-1', objective: 'O5', duration: 40, kind: 'nade', text: 'Une ligne de vision dangereuse empêche votre équipe de traverser.', correct: ['smoke'], accepted: [],
          explanation: 'Smoke : elle coupe la vue de l’adversaire le temps de traverser. Elle ne protège pas des balles tirées au hasard.' },
        { id: 'stuff-2', objective: 'O5', duration: 40, kind: 'nade', text: 'Vous devez entrer dans une zone gardée par un adversaire.', correct: ['flash'], accepted: ['smoke'],
          explanation: 'Flashbang : l’adversaire est aveuglé au moment de l’entrée. Une smoke peut aussi aider si elle est justifiée. Attention à ne pas aveugler vos coéquipiers.' },
        { id: 'stuff-3', objective: 'O5', duration: 40, kind: 'nade', text: 'Un adversaire est installé derrière une caisse.', correct: ['molotov'], accepted: ['he'],
          explanation: 'Molotov / incendiaire : le feu l’oblige à bouger ou à subir des dégâts. Une HE se défend aussi si elle est justifiée.' },
        { id: 'stuff-4', objective: 'O5', duration: 40, kind: 'nade', text: 'Plusieurs adversaires sont regroupés au même endroit.', correct: ['he'], accepted: ['molotov'],
          explanation: 'HE : les dégâts touchent tous les joueurs proches de l’explosion. Une Molotov peut aussi les déloger.' }
      ]
    },
    rotation: {
      title: 'Attention, ils arrivent sur A', activity: true,
      questions: [
        { id: 'act-rotation', objective: 'O8', duration: 60, kind: 'single', text: 'Que doit faire l’équipe ?',
          choices: [['a', 'Tous les CT se déplacent vers A'], ['b', 'CT1 annonce, un soutien est organisé, les autres secteurs restent couverts'], ['c', 'CT1 part seul chercher un duel'], ['d', 'Les deux défenseurs B abandonnent leur site']], correct: ['b'],
          explanation: 'On confirme d’abord l’information : la smoke peut cacher une feinte. Une rotation trop tôt ouvre B ; un duel isolé offre un avantage numérique à l’attaque.' }
      ]
    },
    mapread: {
      title: 'Savez-vous lire la carte ?', activity: true,
      questions: [
        { id: 'act-mapread', objective: 'O6', duration: 60, kind: 'map', text: 'Montrez successivement le site A, le site B, Mid, puis Long A.',
          targets: [['site-a', 'Site A'], ['site-b', 'Site B'], ['mid', 'Mid'], ['long-a', 'Long A']],
          explanation: 'Repères : les deux sites en haut, Mid au centre, Long A le long couloir à droite qui mène à A.' }
      ]
    },
    wincase: {
      title: 'Cas particulier', activity: true,
      questions: [
        { id: 'act-wincase', objective: 'O1', duration: 30, kind: 'single', text: 'La bombe est déjà posée et tous les T sont éliminés. Le round est-il terminé ?',
          choices: [['a', 'Oui'], ['b', 'Non']], correct: ['b'],
          explanation: 'Non : les CT doivent encore désamorcer la bombe avant l’explosion.' }
      ]
    }
  };
  for (const set of Object.values(BANK)) for (const q of set.questions) if (q.kind === 'nade') q.choices = NADES.map(n => [n.id, n.label]);

  /* ------------------------------------------------------------------ */
  /* Calcul des scores                                                   */
  /* ------------------------------------------------------------------ */
  function questionScore(q, answer) {
    if (!answer) return null;
    const correct = new Set([...(q.correct || [])]);
    if (q.kind === 'map') {
      const results = Object.values(answer.found || {});
      return results.length ? results.filter(Boolean).length / q.targets.length : null;
    }
    if (q.kind === 'open') {
      const ok = answer.tally ? answer.tally.ok : 0; const ko = answer.tally ? answer.tally.ko : 0;
      if (ok + ko > 0) return ok / (ok + ko);
      if (answer.self === true) return 1;
      if (answer.self === false) return 0;
      return null;
    }
    const votes = answer.votes || {};
    const total = Object.values(votes).reduce((a, b) => a + b, 0);
    if (total > 0) return Object.entries(votes).filter(([k]) => correct.has(k)).reduce((a, [, v]) => a + v, 0) / total;
    if (answer.selected && answer.selected.length) return answer.selected.every(k => correct.has(k) || (q.accepted || []).includes(k)) ? 1 : 0;
    return null;
  }
  function commonScores(setName) {
    const set = memory.sets[setName];
    const result = {};
    for (const q of BANK[setName].questions) {
      if (!q.common) continue;
      result[q.common] = set ? questionScore(q, set.answers[q.id]) : null;
    }
    return result;
  }
  function average(values) {
    const list = values.filter(v => v !== null && v !== undefined);
    return list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
  }
  const pct = value => value === null ? '—' : `${Math.round(value * 100)} %`;

  /* ------------------------------------------------------------------ */
  /* Composant quiz                                                      */
  /* ------------------------------------------------------------------ */
  const h = (name, attrs = {}, text) => {
    const node = document.createElement(name);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'class') node.className = value;
      else if (key === 'hidden') node.hidden = Boolean(value);
      else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? '' : value);
    }
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (text, attrs = {}) => h('button', Object.assign({ type: 'button' }, attrs), text);
  const instances = [];

  class Quiz {
    constructor(root) {
      this.root = root;
      this.name = root.dataset.quiz;
      this.bank = BANK[this.name];
      this.questions = this.bank.questions;
      this.state = Store.set(this.name);
      this.index = Math.min(this.state.index || 0, this.questions.length - 1);
      this.countdown = 0;
      this.compact = this.questions.length === 1;
      root.classList.add('quiz', this.compact ? 'is-compact' : 'is-sequence');
      root.setAttribute('data-no-swipe', '');
      this.build();
      this.printable();
      this.render();
      instances.push(this);
    }
    get mode() { return memory.mode === 'solo' ? 'solo' : 'group'; }
    answer(q) { this.state.answers[q.id] = this.state.answers[q.id] || { selected: [], votes: {}, revealed: false }; return this.state.answers[q.id]; }

    build() {
      const root = this.root;
      this.head = h('div', { class: 'quiz-head' });
      this.counter = h('span', { class: 'q-counter' });
      this.dots = h('ol', { class: 'q-dots', 'aria-label': 'Questions' });
      if (!this.compact) {
        this.questions.forEach((q, i) => {
          const li = h('li');
          const dot = button(String(i + 1), { 'aria-label': `Aller à la question ${i + 1}` });
          dot.addEventListener('click', () => this.go(i));
          li.append(dot); this.dots.append(li);
        });
      }
      this.timerButton = button('', { class: 'q-timer', title: 'Lancer le temps indicatif' });
      this.timerButton.addEventListener('click', () => this.toggleTimer());
      const modes = h('div', { class: 'q-mode', role: 'group', 'aria-label': 'Mode de réponse' });
      this.modeButtons = [['group', 'Animation'], ['solo', 'Entraînement']].map(([value, label]) => {
        const b = button(label, { 'data-mode': value, title: value === 'group' ? 'Le formateur saisit la réponse du groupe et les votes' : 'Une personne répond seule, correction immédiate' });
        b.addEventListener('click', () => { memory.mode = value; Store.save(); instances.forEach(q => q.render()); });
        modes.append(b);
        return b;
      });
      const reset = button('↺', { class: 'q-reset', title: 'Effacer les réponses de cette activité', 'aria-label': 'Effacer les réponses de cette activité' });
      reset.addEventListener('click', () => {
        if (!window.confirm('Effacer les réponses enregistrées pour cette activité ?')) return;
        Store.resetSet(this.name);
        this.state = Store.set(this.name);
        this.index = 0; this.stopTimer(); this.render(); notify();
      });
      this.head.append(this.counter, this.dots, this.timerButton, modes, reset);
      this.body = h('div', { class: 'quiz-body' });
      this.foot = h('div', { class: 'quiz-foot' });
      this.prevButton = button('← Précédente', { class: 'q-prev' });
      this.revealButton = button('Révéler la correction', { class: 'q-reveal' });
      this.nextButton = button('Question suivante →', { class: 'q-next' });
      this.scoreNote = h('span', { class: 'q-score', 'aria-live': 'polite' });
      this.prevButton.addEventListener('click', () => this.go(this.index - 1));
      this.nextButton.addEventListener('click', () => this.go(this.index + 1));
      this.revealButton.addEventListener('click', () => this.reveal());
      if (this.compact) this.foot.append(this.revealButton, this.scoreNote);
      else this.foot.append(this.prevButton, this.revealButton, this.nextButton, this.scoreNote);
      root.replaceChildren(this.head, this.body, this.foot);
    }
    printable() {
      // Version statique pour l'impression : toutes les questions, sans corrections.
      const list = h('ol', { class: 'quiz-print', 'aria-hidden': 'true' });
      for (const q of this.questions) {
        const li = h('li');
        li.append(h('b', {}, q.text));
        if (q.choices) li.append(h('span', {}, q.choices.map(([k, label]) => `${k.length === 1 ? k.toUpperCase() : '•'} ${label}`).join('   ·   ')));
        if (q.kind === 'map') li.append(h('span', {}, 'Identification sur le radar de Dust II.'));
        if (q.kind === 'open') li.append(h('span', {}, 'Réponse libre, corrigée par le formateur.'));
        list.append(li);
      }
      this.root.append(list);
    }
    go(index) {
      index = Math.max(0, Math.min(this.questions.length - 1, index));
      this.stopTimer();
      this.index = index; this.state.index = index; Store.save();
      this.render();
      this.body.querySelector('button, [tabindex="0"]')?.focus({ preventScroll: true });
    }

    render() {
      const q = this.questions[this.index];
      const a = this.answer(q);
      const solo = this.mode === 'solo';
      this.root.classList.toggle('mode-solo', solo);
      this.root.classList.toggle('is-revealed', a.revealed);
      this.root.dataset.kind = q.kind;
      this.modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === this.mode)));
      this.counter.textContent = this.compact ? (this.bank.activity ? 'ACTIVITÉ' : 'QUESTION') : `QUESTION ${this.index + 1} / ${this.questions.length}`;
      [...this.dots.children].forEach((li, i) => {
        const qa = this.state.answers[this.questions[i].id];
        li.className = `${i === this.index ? 'current' : ''} ${qa && qa.revealed ? 'done' : ''}`.trim();
        li.firstChild.setAttribute('aria-current', String(i === this.index));
      });
      this.timerButton.textContent = `⏱ ${q.duration} s`;
      this.timerButton.classList.remove('running', 'over');
      this.prevButton.disabled = this.index === 0;
      this.nextButton.disabled = this.index === this.questions.length - 1;
      this.revealButton.disabled = a.revealed && !solo;
      this.revealButton.textContent = a.revealed ? 'Correction affichée' : (solo && q.kind !== 'open' ? 'Valider ma réponse' : 'Révéler la correction');
      const objective = h('p', { class: 'q-objective' }, `${q.objective} · ${OBJECTIVES[q.objective]}`);
      const text = h('h3', { class: 'q-text' }, q.text);
      const parts = [objective, text];
      if (q.kind === 'map') parts.push(this.renderMap(q, a));
      else if (q.kind === 'open') parts.push(this.renderOpen(q, a));
      else parts.push(this.renderChoices(q, a));
      const feedback = h('div', { class: 'q-feedback', hidden: !a.revealed, role: 'status' });
      if (a.revealed) {
        const score = questionScore(q, a);
        const verdict = h('b', { class: 'q-verdict' });
        if (q.kind === 'single' || q.kind === 'nade') {
          const labels = q.correct.map(k => q.choices.find(c => c[0] === k)[1]);
          verdict.textContent = `Réponse : ${labels.join(', ')}`;
          if (q.accepted && q.accepted.length) verdict.textContent += ` · aussi acceptable si justifiée : ${q.accepted.map(k => q.choices.find(c => c[0] === k)[1]).join(', ')}`;
        } else if (q.kind === 'map') verdict.textContent = `Les ${q.targets.length} zones sont affichées sur la carte.`;
        else verdict.textContent = 'Réponses attendues ci-dessus.';
        feedback.append(verdict, h('p', {}, q.explanation));
        if (score !== null && !this.bank.activity) feedback.append(h('p', { class: 'q-rate' }, `Bonnes réponses : ${pct(score)}`));
      }
      parts.push(feedback);
      this.body.replaceChildren(...parts);
      const score = questionScore(q, a);
      this.scoreNote.textContent = this.mode === 'group' && !a.revealed && q.kind !== 'map' ? 'Sélectionnez la réponse du groupe, saisissez les votes si utile.' : (score !== null && a.revealed && !this.bank.activity ? `Score de la question : ${pct(score)}` : '');
    }

    renderChoices(q, a) {
      const list = h('div', { class: `q-choices${q.kind === 'nade' ? ' nades' : ''}${q.images ? ' with-images' : ''}`, role: 'group', 'aria-label': 'Réponses' });
      const votes = a.votes || {};
      const total = Object.values(votes).reduce((x, y) => x + y, 0);
      for (const [key, label] of q.choices) {
        const isCorrect = q.correct.includes(key); const isAccepted = (q.accepted || []).includes(key);
        const row = h('div', { class: 'choice' });
        if (a.revealed) row.classList.add(isCorrect ? 'correct' : isAccepted ? 'accepted' : 'wrong');
        const main = button('', { class: 'choice-main', 'aria-pressed': String(a.selected.includes(key)) });
        if (q.kind !== 'nade') main.append(h('span', { class: 'letter' }, key.toUpperCase()));
        const image = q.kind === 'nade' ? NADES.find(n => n.id === key).img : q.images && q.images[key];
        if (image) { const img = h('img', { src: image, alt: '', loading: 'lazy' }); main.append(img); }
        main.append(h('span', { class: 'label' }, label));
        if (total > 0) {
          const share = (votes[key] || 0) / total;
          const bar = h('span', { class: 'bar', 'aria-hidden': 'true' }); const fill = h('i'); fill.style.width = `${share * 100}%`;
          bar.append(fill); main.append(bar, h('span', { class: 'pct' }, `${Math.round(share * 100)} %`));
        }
        if (a.revealed && (isCorrect || isAccepted)) main.append(h('span', { class: 'tick', 'aria-label': isCorrect ? 'Bonne réponse' : 'Réponse acceptable' }, isCorrect ? '✓' : '≈'));
        main.addEventListener('click', () => this.select(q, key));
        row.append(main);
        if (this.mode === 'group') {
          const box = h('span', { class: 'votes' });
          const minus = button('−', { 'aria-label': `Retirer un vote pour ${label}` });
          const out = h('output', {}, String(votes[key] || 0));
          const plus = button('+', { 'aria-label': `Ajouter un vote pour ${label}` });
          minus.addEventListener('click', () => this.vote(q, key, -1));
          plus.addEventListener('click', () => this.vote(q, key, 1));
          box.append(minus, out, plus); row.append(box);
        }
        list.append(row);
      }
      return list;
    }
    renderMap(q, a) {
      const wrap = h('div', { class: 'q-map' });
      if (!this.mapRoot) {
        this.mapRoot = h('div', { 'data-map': 'quiz', 'data-labels': 'none', 'data-label': 'Radar de Dust II sans noms de zones, zones numérotées' });
        this.mapRoot.append(h('p', { class: 'tm-status', 'aria-live': 'polite' }));
        this.mapInstance = new window.TacticalMap(this.mapRoot);
        this.mapRoot.addEventListener('tm:pick', event => this.pickZone(q, event.detail.zone));
      }
      a.found = a.found || {};
      const side = h('div', { class: 'q-targets' });
      const pending = q.targets.find(([id]) => a.found[id] === undefined);
      q.targets.forEach(([id, name]) => {
        const status = a.found[id];
        const item = h('div', { class: `target ${status === true ? 'ok' : status === false ? 'ko' : ''} ${pending && pending[0] === id ? 'current' : ''}` });
        item.append(h('b', {}, name), h('span', {}, status === true ? 'Trouvé' : status === false ? 'À revoir' : pending && pending[0] === id ? 'À montrer maintenant' : 'En attente'));
        side.append(item);
      });
      side.append(h('p', { class: 'q-hint' }, pending ? `Cliquez la zone proposée par le groupe pour « ${pending[1]} » (ou Tab puis Entrée).` : 'Toutes les zones ont été montrées.'));
      this.mapInstance.clearFound();
      for (const [id, name] of q.targets) if (a.found[id] !== undefined && (a.revealed || a.found[id])) this.mapInstance.markFound(id, name);
      if (a.revealed) q.targets.forEach(([id, name]) => this.mapInstance.markFound(id, name));
      wrap.append(this.mapRoot, side);
      return wrap;
    }
    pickZone(q, zone) {
      const a = this.answer(q);
      a.found = a.found || {};
      const pending = q.targets.find(([id]) => a.found[id] === undefined);
      if (!pending) return;
      const ok = zone === pending[0];
      a.found[pending[0]] = ok;
      Store.save(); this.render();
      this.mapInstance.flashZone(zone, ok);
      notify();
    }
    renderOpen(q, a) {
      const wrap = h('div', { class: 'q-open' });
      if (this.mode === 'solo') {
        const area = h('textarea', { rows: '3', 'aria-label': 'Votre réponse', placeholder: 'Votre réponse…' });
        area.value = a.text || '';
        area.addEventListener('input', () => { a.text = area.value; Store.save(); });
        wrap.append(area);
        if (a.revealed) {
          const self = h('div', { class: 'q-self' });
          self.append(h('span', {}, 'Ma réponse contient au moins deux actions valides :'));
          for (const [value, label] of [[true, 'Oui'], [false, 'Non']]) {
            const b = button(label, { 'aria-pressed': String(a.self === value) });
            b.addEventListener('click', () => { a.self = value; Store.save(); this.render(); notify(); });
            self.append(b);
          }
          wrap.append(self);
        }
      } else {
        const tally = a.tally || (a.tally = { ok: 0, ko: 0 });
        const box = h('div', { class: 'q-tally' });
        for (const [key, label] of [['ok', 'Réponses valides'], ['ko', 'Réponses à reprendre']]) {
          const line = h('div', { class: `tally ${key}` });
          const minus = button('−', { 'aria-label': `${label} : retirer` });
          const plus = button('+', { 'aria-label': `${label} : ajouter` });
          minus.addEventListener('click', () => { tally[key] = Math.max(0, tally[key] - 1); Store.save(); this.render(); notify(); });
          plus.addEventListener('click', () => { tally[key] += 1; Store.save(); this.render(); notify(); });
          line.append(h('span', {}, label), minus, h('output', {}, String(tally[key])), plus);
          box.append(line);
        }
        wrap.append(box);
      }
      if (a.revealed) {
        const chips = h('ul', { class: 'q-expected' });
        q.expected.forEach(item => chips.append(h('li', {}, item)));
        wrap.append(chips);
      }
      return wrap;
    }
    select(q, key) {
      const a = this.answer(q);
      if (this.mode === 'solo' && a.revealed) return;
      a.selected = a.selected.includes(key) && this.mode === 'group' ? [] : [key];
      Store.save();
      if (this.mode === 'solo') this.reveal();
      else { this.render(); notify(); }
    }
    vote(q, key, delta) {
      const a = this.answer(q);
      a.votes[key] = Math.max(0, (a.votes[key] || 0) + delta);
      Store.save(); this.render(); notify();
      this.body.querySelector(`.choice:nth-child(${q.choices.findIndex(c => c[0] === key) + 1}) .votes button:${delta > 0 ? 'last-child' : 'first-child'}`)?.focus({ preventScroll: true });
    }
    reveal() {
      const q = this.questions[this.index];
      const a = this.answer(q);
      a.revealed = true;
      this.stopTimer();
      Store.save(); this.render(); notify();
      this.root.dispatchEvent(new CustomEvent('quiz:reveal', { bubbles: true, detail: { set: this.name, question: q.id } }));
    }
    toggleTimer() {
      if (this.countdown) { this.stopTimer(); this.render(); return; }
      const q = this.questions[this.index];
      let left = q.duration;
      this.timerButton.classList.add('running');
      this.timerButton.textContent = `⏱ ${left} s`;
      this.countdown = setInterval(() => {
        left -= 1;
        this.timerButton.textContent = left > 0 ? `⏱ ${left} s` : '⏱ Temps écoulé';
        if (left <= 0) { clearInterval(this.countdown); this.countdown = 0; this.timerButton.classList.remove('running'); this.timerButton.classList.add('over'); }
      }, 1000);
    }
    stopTimer() { clearInterval(this.countdown); this.countdown = 0; }
  }

  /* ------------------------------------------------------------------ */
  /* Tableau de bord des résultats                                       */
  /* ------------------------------------------------------------------ */
  function renderResults(root) {
    const before = commonScores('diagnostic');
    const after = commonScores('final');
    const avgBefore = average(Object.values(before));
    const avgAfter = average(Object.values(after));
    const finalSet = memory.sets.final;
    const finalAny = Boolean(finalSet) && BANK.final.questions.some(q => questionScore(q, finalSet.answers[q.id]) !== null);
    const hasAny = avgBefore !== null || avgAfter !== null || finalAny;
    root.querySelector('.results-empty').hidden = Boolean(hasAny);
    root.querySelector('.results-data').hidden = !hasAny;
    if (!hasAny) return;
    root.querySelector('[data-kpi="before"]').textContent = pct(avgBefore);
    root.querySelector('[data-kpi="after"]').textContent = pct(avgAfter);
    // Progression calculée uniquement sur les questions communes renseignées dans les deux quiz.
    const paired = Object.keys(COMMON).filter(k => before[k] !== null && after[k] !== null);
    const delta = paired.length ? average(paired.map(k => after[k])) - average(paired.map(k => before[k])) : null;
    const kpi = root.querySelector('[data-kpi="delta"]');
    kpi.textContent = delta === null ? '—' : `${delta >= 0 ? '+' : '−'}${Math.abs(Math.round(delta * 100))} pts`;
    kpi.classList.toggle('up', delta !== null && delta > 0);
    root.querySelector('[data-kpi="pairs"]').textContent = paired.length ? `calculée sur ${paired.length} question${paired.length > 1 ? 's' : ''} commune${paired.length > 1 ? 's' : ''}` : 'renseigner les deux quiz';
    const chart = root.querySelector('.results-chart');
    chart.replaceChildren();
    for (const [key, label] of Object.entries(COMMON)) {
      const row = h('div', { class: 'bar-row' });
      row.append(h('span', { class: 'bar-label' }, label));
      const bars = h('div', { class: 'bar-pair' });
      for (const [name, value] of [['before', before[key]], ['after', after[key]]]) {
        const line = h('div', { class: `bar ${name}` });
        const fill = h('i'); fill.style.width = `${value === null ? 0 : Math.max(2, value * 100)}%`;
        line.append(fill, h('em', {}, value === null ? 'non renseigné' : pct(value)));
        bars.append(line);
      }
      row.append(bars);
      chart.append(row);
    }
    // Résultats par objectif (quiz final) et repérage des notions à consolider.
    const byObjective = {};
    for (const q of BANK.final.questions) {
      const s = finalSet ? questionScore(q, finalSet.answers[q.id]) : null;
      if (s === null) continue;
      (byObjective[q.objective] = byObjective[q.objective] || []).push(s);
    }
    const ok = root.querySelector('[data-list="ok"]'); const todo = root.querySelector('[data-list="todo"]');
    ok.replaceChildren(); todo.replaceChildren();
    for (const [code, values] of Object.entries(byObjective)) {
      const score = average(values);
      const li = h('li'); li.append(h('b', {}, `${code} · ${pct(score)}`), h('span', {}, OBJECTIVES[code]));
      (score >= .8 ? ok : todo).append(li);
    }
    if (!ok.children.length) ok.append(h('li', { class: 'muted' }, 'Aucune notion au-dessus de 80 % pour l’instant.'));
    if (!todo.children.length) todo.append(h('li', { class: 'muted' }, Object.keys(byObjective).length ? 'Aucune notion sous 80 %.' : 'Quiz final non renseigné.'));
  }
  function notify() {
    document.querySelectorAll('[data-results]').forEach(renderResults);
    document.dispatchEvent(new CustomEvent('quiz:change'));
  }

  function init() {
    document.querySelectorAll('[data-quiz]').forEach(root => { if (!root.quiz) root.quiz = new Quiz(root); });
    document.querySelectorAll('[data-results]').forEach(root => {
      renderResults(root);
      root.querySelector('[data-reset-all]')?.addEventListener('click', () => {
        if (!window.confirm('Effacer toutes les réponses enregistrées dans ce navigateur (quiz, sondage, activités) ?')) return;
        Store.resetAll();
        for (const quiz of instances) { quiz.state = Store.set(quiz.name); quiz.index = 0; quiz.render(); }
        notify();
      });
    });
    document.querySelectorAll('[data-storage-note]').forEach(node => {
      node.textContent = Store.available ? 'Réponses enregistrées uniquement dans ce navigateur.' : 'Stockage local indisponible : les réponses seront perdues au rechargement.';
    });
  }
  document.addEventListener('deck:slidechange', event => {
    for (const quiz of instances) if (!event.detail.slide.contains(quiz.root)) quiz.stopTimer();
    if (event.detail.slide.querySelector('[data-results]')) notify();
  });
  window.CS2Quiz = { BANK, OBJECTIVES, COMMON, questionScore, commonScores, notify };
  init();
})();
