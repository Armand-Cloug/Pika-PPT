/*
 * Activités de la formation : sondage de niveau, simulateur d'achat,
 * explorateur de grenades, démonstrateur « créer une ouverture », visée.
 *
 * ECONOMY est la SEULE source des prix affichés dans la présentation.
 * Prix relevés dans les scripts du jeu (base cs2.gs, version du 7 décembre 2026).
 * Simulation pédagogique inspirée de CS2, pas une copie du menu d'achat.
 */
(() => {
  'use strict';
  const W = 'assets/img/weapons/'; const G = 'assets/img/grenades/'; const E = 'assets/img/equipment/';
  const ECONOMY = {
    verified: '7 décembre 2026',
    budgets: [800, 2400, 5000],
    maxBudget: 16000,
    primaries: [
      { id: 'none', name: 'Pistolet de départ', note: 'Glock-18 (T) · USP-S ou P2000 (CT)', side: 'both', price: 0, family: 'Pistolet' },
      { id: 'deagle', name: 'Desert Eagle', side: 'both', price: 700, family: 'Pistolet', img: `${W}deagle.webp` },
      { id: 'mac10', name: 'MAC-10', side: 't', price: 1050, family: 'Pistolet-mitrailleur', img: `${W}mac10.webp` },
      { id: 'mp9', name: 'MP9', side: 'ct', price: 1250, family: 'Pistolet-mitrailleur', img: `${W}mp9.webp` },
      { id: 'galil', name: 'Galil AR', side: 't', price: 1800, family: 'Fusil d’assaut', img: `${W}galilar.webp` },
      { id: 'famas', name: 'FAMAS', side: 'ct', price: 1950, family: 'Fusil d’assaut', img: `${W}famas.webp` },
      { id: 'ak47', name: 'AK-47', side: 't', price: 2700, family: 'Fusil d’assaut', img: `${W}ak47.webp` },
      { id: 'm4a4', name: 'M4A4', side: 'ct', price: 2900, family: 'Fusil d’assaut', img: `${W}m4a1.webp` },
      { id: 'm4a1s', name: 'M4A1-S', side: 'ct', price: 2900, family: 'Fusil d’assaut', img: `${W}m4a1-silencer.webp` },
      { id: 'awp', name: 'AWP', side: 'both', price: 4750, family: 'Fusil de précision', img: `${W}awp.webp` }
    ],
    // Autres prix affichés sur les slides (familles d'armes).
    reference: { glock: 200, usp: 200, p90: 2350, nova: 1050, negev: 1700 },
    armor: [
      { id: 'none', name: 'Aucune', price: 0 },
      { id: 'kevlar', name: 'Kevlar', price: 650, img: `${E}kevlar.svg` },
      { id: 'helmet', name: 'Kevlar + casque', price: 1000, img: `${E}kevlar-helmet.svg` }
    ],
    grenades: [
      { id: 'smoke', name: 'Smoke', side: 'both', price: 300, max: 1, img: `${G}smokegrenade.webp` },
      { id: 'flash', name: 'Flashbang', side: 'both', price: 200, max: 2, img: `${G}flashbang.webp` },
      { id: 'he', name: 'HE', side: 'both', price: 300, max: 1, img: `${G}hegrenade.webp` },
      { id: 'molotov', name: 'Molotov', side: 't', price: 400, max: 1, img: `${G}molotov.webp` },
      { id: 'incendiary', name: 'Incendiaire', side: 'ct', price: 500, max: 1, img: `${G}incgrenade.webp` },
      { id: 'decoy', name: 'Decoy', side: 'both', price: 50, max: 1, img: `${G}decoy.webp` }
    ],
    maxGrenades: 4,
    kit: { id: 'kit', name: 'Kit de désamorçage', side: 'ct', price: 400, img: `${E}defuser.svg` }
  };
  window.CS2_ECONOMY = ECONOMY;
  const money = value => `${Math.round(value).toLocaleString('fr-FR').replace(/ | /g, ' ')} $`;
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
  const findPrice = id => {
    const all = [...ECONOMY.primaries, ...ECONOMY.armor, ...ECONOMY.grenades, ECONOMY.kit];
    const item = all.find(i => i.id === id);
    return item ? item.price : ECONOMY.reference[id];
  };
  const fullBuy = { t: ['ak47', 'helmet', 'smoke', 'flash'], ct: ['m4a4', 'helmet', 'kit', 'smoke', 'flash'] };

  // Prix injectés dans le texte des slides : une seule source de vérité.
  document.querySelectorAll('[data-price]').forEach(node => { const p = findPrice(node.dataset.price); if (p !== undefined) node.textContent = money(p); });
  document.querySelectorAll('[data-fullbuy]').forEach(node => { node.textContent = money(fullBuy[node.dataset.fullbuy].reduce((s, id) => s + findPrice(id), 0)); });
  document.querySelectorAll('[data-economy-date]').forEach(node => { node.textContent = ECONOMY.verified; });

  /* ------------------------------------------------------------------ */
  /* Sondage de niveau (main levée, saisie locale)                       */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[data-poll]').forEach(root => {
    const store = window.CS2Store;
    const options = [...root.querySelectorAll('[data-option]')];
    const total = root.querySelector('[data-poll-total]');
    const hint = root.querySelector('[data-poll-hint]');
    const hints = {
      never: 'Majorité de débutants : définir chaque terme, ralentir sur les règles.',
      few: 'Quelques parties : insister sur l’économie et le jeu collectif.',
      sometimes: 'Joueurs occasionnels : s’appuyer sur leur expérience pendant les activités.',
      often: 'Joueurs réguliers : leur confier des exemples, sans laisser le jargon dominer.'
    };
    const poll = () => (store.data.poll = store.data.poll || {});
    function render() {
      const data = poll();
      const sum = options.reduce((s, o) => s + (data[o.dataset.option] || 0), 0);
      let top = null;
      for (const option of options) {
        const value = data[option.dataset.option] || 0;
        option.querySelector('output').textContent = String(value);
        option.querySelector('.poll-bar i').style.width = sum ? `${(value / sum) * 100}%` : '0';
        option.querySelector('.poll-pct').textContent = sum ? `${Math.round((value / sum) * 100)} %` : '';
        if (value && (!top || value > (data[top] || 0))) top = option.dataset.option;
      }
      total.textContent = sum ? `${sum} réponse${sum > 1 ? 's' : ''}` : 'Aucune réponse saisie';
      hint.textContent = top ? hints[top] : 'Comptez les mains levées, puis saisissez les nombres.';
    }
    for (const option of options) {
      const key = option.dataset.option;
      option.querySelector('[data-step="-1"]').addEventListener('click', () => { poll()[key] = Math.max(0, (poll()[key] || 0) - 1); store.save(); render(); });
      option.querySelector('[data-step="1"]').addEventListener('click', () => { poll()[key] = (poll()[key] || 0) + 1; store.save(); render(); });
    }
    root.querySelector('[data-poll-reset]')?.addEventListener('click', () => { store.data.poll = {}; store.save(); render(); });
    document.addEventListener('quiz:change', render);
    render();
  });

  /* ------------------------------------------------------------------ */
  /* Simulateur d'achat                                                  */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[data-buy]').forEach(root => {
    const state = { side: 't', budget: 5000, primary: 'none', armor: 'none', grenades: {}, kit: false };
    const status = root.querySelector('[data-buy-status]');
    const sideButtons = [...root.querySelectorAll('[data-side]')];
    const budgetButtons = root.querySelector('[data-budgets]');
    const custom = root.querySelector('[data-budget-custom]');
    const weapons = root.querySelector('[data-weapons]');
    const armor = root.querySelector('[data-armor]');
    const nades = root.querySelector('[data-nades-buy]');
    const kit = root.querySelector('[data-kit]');
    const receipt = root.querySelector('[data-receipt]');
    const say = message => { status.textContent = message; };
    const allowed = item => item.side === 'both' || item.side === state.side;
    const nadeCount = () => Object.values(state.grenades).reduce((a, b) => a + b, 0);
    function total() {
      let sum = ECONOMY.primaries.find(p => p.id === state.primary).price + ECONOMY.armor.find(a => a.id === state.armor).price;
      for (const [id, n] of Object.entries(state.grenades)) sum += ECONOMY.grenades.find(g => g.id === id).price * n;
      if (state.kit) sum += ECONOMY.kit.price;
      return sum;
    }
    const remaining = () => state.budget - total();

    ECONOMY.budgets.forEach(value => {
      const b = button(money(value), { 'data-budget': value });
      b.addEventListener('click', () => setBudget(value));
      budgetButtons.append(b);
    });
    custom.max = String(ECONOMY.maxBudget);
    custom.addEventListener('change', () => {
      const value = Math.max(0, Math.min(ECONOMY.maxBudget, Math.round(Number(custom.value) || 0)));
      custom.value = String(value);
      setBudget(value);
    });
    function setBudget(value) {
      state.budget = value;
      // Si le nouveau budget ne suffit plus, on retire les achats en partant des grenades.
      const order = ['nades', 'kit', 'armor', 'primary'];
      let removed = false;
      for (const step of order) {
        if (remaining() >= 0) break;
        removed = true;
        if (step === 'nades') state.grenades = {};
        if (step === 'kit') state.kit = false;
        if (step === 'armor') state.armor = 'none';
        if (step === 'primary') state.primary = 'none';
      }
      render();
      say(removed ? `Budget ${money(value)} : certains achats ont été retirés pour ne pas dépasser le budget.` : `Budget fixé à ${money(value)}.`);
    }
    sideButtons.forEach(b => b.addEventListener('click', () => {
      state.side = b.dataset.side;
      const dropped = [];
      const primary = ECONOMY.primaries.find(p => p.id === state.primary);
      if (!allowed(primary)) { dropped.push(primary.name); state.primary = 'none'; }
      for (const id of Object.keys(state.grenades)) {
        const g = ECONOMY.grenades.find(x => x.id === id);
        if (!allowed(g)) { dropped.push(g.name); delete state.grenades[id]; }
      }
      if (state.kit && state.side !== 'ct') { dropped.push('kit'); state.kit = false; }
      render();
      say(`Camp : ${state.side === 't' ? 'Terrorists' : 'Counter-Terrorists'}.${dropped.length ? ` Retiré car réservé à l’autre camp : ${dropped.join(', ')}.` : ''}`);
    }));
    function choose(kind, id) {
      const list = kind === 'primary' ? ECONOMY.primaries : ECONOMY.armor;
      const item = list.find(i => i.id === id);
      const current = list.find(i => i.id === state[kind]);
      if (item.price - current.price > remaining()) { say(`${item.name} : ${money(item.price)}. Pas assez d’argent (reste ${money(remaining())}).`); return; }
      state[kind] = id; render();
      say(`${item.name} sélectionné. Reste ${money(remaining())}.`);
    }
    function nade(id, delta) {
      const g = ECONOMY.grenades.find(x => x.id === id);
      const n = state.grenades[id] || 0;
      if (delta > 0) {
        if (!allowed(g)) { say(`${g.name} : réservé à l’autre camp.`); return; }
        if (n >= g.max) { say(`${g.name} : maximum ${g.max} par joueur.`); return; }
        if (nadeCount() >= ECONOMY.maxGrenades) { say(`Maximum ${ECONOMY.maxGrenades} grenades par joueur.`); return; }
        if (g.price > remaining()) { say(`${g.name} : ${money(g.price)}. Pas assez d’argent.`); return; }
      }
      const next = Math.max(0, n + delta);
      if (next) state.grenades[id] = next; else delete state.grenades[id];
      render();
      say(`${g.name} : ${next}. Reste ${money(remaining())}.`);
    }
    function card(kind, item) {
      const b = button('', { class: `buy-card${item.img ? '' : ' no-img'}`, 'data-id': item.id });
      if (item.img) b.append(h('img', { src: item.img, alt: '', loading: 'lazy' }));
      b.append(h('b', {}, item.name), h('span', {}, item.price ? money(item.price) : 'Gratuit'));
      b.addEventListener('click', () => choose(kind, item.id));
      return b;
    }
    function render() {
      sideButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.side === state.side)));
      root.dataset.side = state.side;
      budgetButtons.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.budget) === state.budget)));
      custom.value = String(state.budget);
      const left = remaining();
      weapons.replaceChildren(...ECONOMY.primaries.filter(allowed).map(item => {
        const c = card('primary', item);
        const selected = state.primary === item.id;
        c.setAttribute('aria-pressed', String(selected));
        const delta = item.price - ECONOMY.primaries.find(p => p.id === state.primary).price;
        c.disabled = !selected && delta > left;
        c.title = c.disabled ? 'Budget insuffisant' : item.family;
        return c;
      }));
      armor.replaceChildren(...ECONOMY.armor.map(item => {
        const c = card('armor', item);
        c.setAttribute('aria-pressed', String(state.armor === item.id));
        const delta = item.price - ECONOMY.armor.find(a => a.id === state.armor).price;
        c.disabled = state.armor !== item.id && delta > left;
        return c;
      }));
      nades.replaceChildren(...ECONOMY.grenades.filter(allowed).map(g => {
        const n = state.grenades[g.id] || 0;
        const row = h('div', { class: 'nade-row' });
        row.append(h('img', { src: g.img, alt: '' }), h('b', {}, g.name), h('span', { class: 'price' }, money(g.price)));
        const minus = button('−', { 'aria-label': `Retirer : ${g.name}` }); const plus = button('+', { 'aria-label': `Ajouter : ${g.name}` });
        minus.disabled = n === 0;
        plus.disabled = n >= g.max || nadeCount() >= ECONOMY.maxGrenades || g.price > left;
        minus.addEventListener('click', () => nade(g.id, -1)); plus.addEventListener('click', () => nade(g.id, 1));
        row.append(minus, h('output', {}, String(n)), plus);
        return row;
      }));
      kit.hidden = state.side !== 'ct';
      const kitButton = kit.querySelector('button');
      kitButton.setAttribute('aria-pressed', String(state.kit));
      kitButton.disabled = !state.kit && ECONOMY.kit.price > left;
      // Ticket de caisse
      const lines = [];
      const primary = ECONOMY.primaries.find(p => p.id === state.primary);
      lines.push([primary.name, primary.price]);
      if (state.armor !== 'none') { const a = ECONOMY.armor.find(x => x.id === state.armor); lines.push([a.name, a.price]); }
      for (const [id, n] of Object.entries(state.grenades)) { const g = ECONOMY.grenades.find(x => x.id === id); lines.push([`${g.name}${n > 1 ? ` ×${n}` : ''}`, g.price * n]); }
      if (state.kit) lines.push([ECONOMY.kit.name, ECONOMY.kit.price]);
      receipt.querySelector('[data-r="budget"]').textContent = money(state.budget);
      receipt.querySelector('[data-r="total"]').textContent = money(total());
      const rest = receipt.querySelector('[data-r="left"]');
      rest.textContent = money(left);
      rest.classList.toggle('low', left < 1000);
      const list = receipt.querySelector('[data-r="items"]');
      list.replaceChildren(...lines.map(([name, price]) => { const li = h('li'); li.append(h('span', {}, name), h('b', {}, price ? money(price) : '—')); return li; }));
      receipt.querySelector('[data-r="nades"]').textContent = `${nadeCount()} / ${ECONOMY.maxGrenades} grenades`;
    }
    kit.querySelector('button').addEventListener('click', () => {
      if (!state.kit && ECONOMY.kit.price > remaining()) { say('Kit : pas assez d’argent.'); return; }
      state.kit = !state.kit; render();
      say(state.kit ? `Kit acheté. Reste ${money(remaining())}.` : 'Kit retiré.');
    });
    root.querySelector('[data-buy-reset]').addEventListener('click', () => {
      Object.assign(state, { primary: 'none', armor: 'none', grenades: {}, kit: false });
      render(); say('Achats remis à zéro.');
    });
    render();
  });

  /* ------------------------------------------------------------------ */
  /* Onglets (grenades) : flèches gérées localement                      */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', event => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (keys[event.key]) {
          event.preventDefault(); event.stopPropagation();
          select(tabs[(i + keys[event.key] + tabs.length) % tabs.length], true);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault(); event.stopPropagation();
          select(tabs[event.key === 'Home' ? 0 : tabs.length - 1], true);
        }
      });
    });
    select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0], false);
  });

  /* ------------------------------------------------------------------ */
  /* Démonstrateurs pas à pas (créer une ouverture)                     */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[data-demo]').forEach(root => {
    const steps = [...root.querySelectorAll('[data-demo-steps] li')];
    const max = steps.length - 1;
    const caption = root.querySelector('[data-demo-caption]');
    let step = 0;
    function render() {
      root.dataset.step = String(step);
      steps.forEach((li, i) => { li.classList.toggle('done', i < step); li.classList.toggle('current', i === step); });
      caption.textContent = steps[step].dataset.caption || '';
      root.querySelector('[data-demo-action="prev"]').disabled = step === 0;
      root.querySelector('[data-demo-action="next"]').disabled = step === max;
    }
    // Impression : le schéma est imprimé complet (dernière étape).
    let saved = null;
    window.addEventListener('beforeprint', () => { saved = step; step = max; render(); });
    window.addEventListener('afterprint', () => { if (saved !== null) { step = saved; saved = null; render(); } });
    root.querySelectorAll('[data-demo-action]').forEach(b => b.addEventListener('click', () => {
      const action = b.dataset.demoAction;
      if (action === 'next') step = Math.min(max, step + 1);
      if (action === 'prev') step = Math.max(0, step - 1);
      if (action === 'replay') { step = 0; root.classList.add('rewind'); requestAnimationFrame(() => root.classList.remove('rewind')); }
      render();
    }));
    render();
  });

  /* ------------------------------------------------------------------ */
  /* Bascules simples : visée, révélations                              */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('[data-aim-toggle]').forEach(group => {
    const target = group.closest('.slide').querySelector('[data-aim]');
    group.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      target.dataset.aim = b.dataset.value;
      group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
  });
  document.querySelectorAll('[data-reveal]').forEach(b => {
    const target = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      const open = target.hidden;
      target.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
      if (b.dataset.revealLabel) { const label = b.textContent; b.textContent = b.dataset.revealLabel; b.dataset.revealLabel = label; }
    });
  });
  // Révéler la solution sur la carte quand la correction de l'activité « rotation » est affichée.
  document.addEventListener('quiz:reveal', event => {
    if (event.detail.set !== 'rotation') return;
    const map = document.querySelector('[data-scenario="rotation"]');
    if (map && map.tacticalMap) map.tacticalMap.goTo(map.tacticalMap.scenario.steps.length - 1);
  });
})();
