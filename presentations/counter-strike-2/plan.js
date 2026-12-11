/*
 * Plan d'animation — SEULE source du minutage et de la répartition.
 * Utilisé par le chronomètre du diaporama (touche T) et par formateurs.html.
 *
 * Pour changer qui anime une séquence : modifier `trainer` dans `sequences`.
 * Pour changer une durée : modifier `minutes` de la slide ; la somme d'une
 * séquence doit rester égale à la durée de la séquence (contrôle affiché dans le guide).
 */
window.CS2_PLAN = Object.freeze({
  totalMinutes: 45,
  trainers: {
    armand: { name: 'Armand ZIREG', short: 'Armand' },
    ethan: { name: 'Ethan SIEGLER', short: 'Ethan' },
    mael: { name: 'Maël BODIN', short: 'Maël' }
  },
  sequences: [
    { id: 1, title: 'Présentation et introduction', minutes: 3, trainer: 'armand', part: 'Découvrir' },
    { id: 2, title: 'Quiz diagnostique', minutes: 4, trainer: 'armand', part: 'Découvrir' },
    { id: 3, title: 'Principes de base', minutes: 5, trainer: 'ethan', part: 'Découvrir' },
    { id: 4, title: 'Armes et économie', minutes: 5, trainer: 'ethan', part: 'S’équiper' },
    { id: 5, title: 'Stuff', minutes: 5, trainer: 'ethan', part: 'S’équiper' },
    { id: 6, title: 'Cartes et communication', minutes: 4, trainer: 'armand', part: 'Jouer ensemble' },
    { id: 7, title: 'Défendre sur Dust II', minutes: 6, trainer: 'armand', part: 'Jouer ensemble' },
    { id: 8, title: 'Attaquer sur Dust II', minutes: 6, trainer: 'mael', part: 'Jouer ensemble' },
    { id: 9, title: 'Quiz final', minutes: 5, trainer: 'mael', part: 'Valider' },
    { id: 10, title: 'Conclusion', minutes: 2, trainer: 'mael', part: 'Valider' }
  ],
  // Une entrée par slide, dans l'ordre du diaporama. `optional` : activité raccourcissable.
  slides: [
    { seq: 1, minutes: 0.5 }, { seq: 1, minutes: 0.5 }, { seq: 1, minutes: 0.25 }, { seq: 1, minutes: 1 }, { seq: 1, minutes: 0.75 },
    { seq: 2, minutes: 1 }, { seq: 2, minutes: 3 },
    { seq: 3, minutes: 1 }, { seq: 3, minutes: 1.5 }, { seq: 3, minutes: 1 }, { seq: 3, minutes: 1.5 },
    { seq: 4, minutes: 0.25 }, { seq: 4, minutes: 1 }, { seq: 4, minutes: 0.75 }, { seq: 4, minutes: 1 }, { seq: 4, minutes: 1, optional: true }, { seq: 4, minutes: 1 },
    { seq: 5, minutes: 0.75 }, { seq: 5, minutes: 1.25 }, { seq: 5, minutes: 1.5 }, { seq: 5, minutes: 1.5 },
    { seq: 6, minutes: 0.25 }, { seq: 6, minutes: 0.75 }, { seq: 6, minutes: 1.25 }, { seq: 6, minutes: 1, optional: true }, { seq: 6, minutes: 0.75 },
    { seq: 7, minutes: 1 }, { seq: 7, minutes: 1.5 }, { seq: 7, minutes: 2 }, { seq: 7, minutes: 1.5 },
    { seq: 8, minutes: 1 }, { seq: 8, minutes: 1.5 }, { seq: 8, minutes: 3 }, { seq: 8, minutes: 0.5 },
    { seq: 9, minutes: 0.25 }, { seq: 9, minutes: 4 }, { seq: 9, minutes: 0.75 },
    { seq: 10, minutes: 1.25 }, { seq: 10, minutes: 0.75 }
  ]
});

/*
 * Réaffectation ponctuelle depuis le guide formateurs (formateurs.html) :
 * enregistrée uniquement dans ce navigateur. Sans réaffectation, `trainer` ci-dessus fait foi.
 */
(() => {
  const KEY = 'pika-ppt.counter-strike-2.trainers';
  let overrides = {};
  try { overrides = JSON.parse(window.localStorage.getItem(KEY) || '{}') || {}; } catch { overrides = {}; }
  const plan = window.CS2_PLAN;
  window.CS2_TRAINERS = {
    of(seqId) {
      const seq = plan.sequences.find(s => s.id === seqId);
      const value = overrides[seqId];
      return value && plan.trainers[value] ? value : seq.trainer;
    },
    set(seqId, trainer) {
      const seq = plan.sequences.find(s => s.id === seqId);
      if (!seq || !plan.trainers[trainer]) return;
      if (trainer === seq.trainer) delete overrides[seqId]; else overrides[seqId] = trainer;
      try { window.localStorage.setItem(KEY, JSON.stringify(overrides)); } catch { /* stockage indisponible */ }
    },
    reset() { overrides = {}; try { window.localStorage.removeItem(KEY); } catch { /* stockage indisponible */ } },
    get changed() { return Object.keys(overrides).length > 0; }
  };
})();
