/*
 * Tableau tactique SVG — Counter-Strike 2 · Dust II.
 *
 * Fond : radar officiel de Dust II (ressource du jeu, © Valve), repère 1024 × 1024.
 * Toutes les coordonnées ci-dessous sont exprimées dans ce repère. Les itinéraires
 * et lignes de vision ont été vérifiés contre la transparence du radar (aucun
 * passage à travers un mur). Les points d'impact marqués « lineup Valve » reprennent
 * les lineups officielles du jeu ; les autres positions sont pédagogiques.
 *
 * Aucune synchronisation entre appareils : l'état vit dans la page.
 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------ */
  /* Données Dust II                                                     */
  /* ------------------------------------------------------------------ */
  const DUST2 = {
    image: 'assets/img/maps/dust2-radar.webp',
    viewBox: '13 8 1000 1000',
    // Masque des zones jouables (128 × 128 cellules de 8 unités), extrait du radar.
    grid: [
      '00000000000000000000000000000000','00000000000000000000000000000000','007f8000000000000000000000000000','007f8000000000000000000000000000',
      '007f800000000000000000001ffff000','007f800000000000000000001ffff000','007f800000000000000000001ffff000','007f800000000000000000001ffff000',
      '007f800000000000000000001ffff000','007f800000000000000000001ffff000','007ffff800000000000000001ffff000','007ffffe00000000000000001ffff000',
      '007fffff000000000007fffffffff000','007fffff000000000007fffffffff800','007fffffff0000000007fffffffff800','007fffffff8000000003fffffffff800',
      '007fffffff8000000003fffffffff800','007fffffff8000000003fffffffff800','007ffffffffffff80003fffffffff800','007ffffffffffffc01fffffffffff800',
      '007ffffffffffffc01fffffffffff800','007ffffffffffffc01fffffffffff800','007ffffffffffffc01fffffffffff800','00fffffffffffffc01fffffffffff800',
      '00fffffffffffffc01fffffffffff800','00fffffffffffffc03fffffffffff800','01fffffffffffffffffffffffffff800','01ffffffffffffffffffffffffffff80',
      '01ffffffffffffffffffffffffffff80','01ffffffffffffffffffffffffffffc0','01ffffffffffffffffffffffffffffc0','01ffffffffffffffffffffffffffffc0',
      '01ffffffffffffffffffffffffffffc0','00ffffff1f87c7fffffbffffffffffc0','00ffffff000007ffff83f801ffffffc0','00ffffff000007fffe03f800007fffc0',
      '00ffffff000007fc0003f800007fffc0','00ffffff000007fc0007f800007fffc0','00fffffe000007fc0007f800007fffc0','00fffffc000007fc0007f800007fffc0',
      '00fffff8000007fe0007f800007fff00','000f07f0000007fe0007f80000fffe00','000f07e0000007fe0007f80000fff800','000f07e0000007fc0007f80000fff800',
      '000f07c0000007fc0007f80000fff000','000f07c0000001fc0007f80000fff000','000f0780000001fc3f87f80000fff000','000f0000000001fc3f87f80000fff000',
      '000f00001ffffffffffff800007ff000','000f00001ffffffffffff800007ff000','000f00001ffffffffffff800007ff000','00ff7e001ffffffffffff800007ff000',
      '00ffff001ffffffffffff800007ff000','00ffff001ffffffffffff800007ff000','00ffff000ffffffffffc0000007ff000','00ffffffffc001ffe0000000007ff000',
      '00ffffffffc001ffe0000000007ff000','00ffffffffc001ffe00000fffffff000','00ffffffffc001ffe0000ffffffff000','00ffffffff8001ffe0000ffffffff000',
      '00ffffffff8003ffe0000ffffffff000','00ffffffff0003ffe0000ffffffff000','00fffffffe0003ffe0000fffffffff80','00007fe0000003ffe0000fffffffff80',
      '00007fe0000003ffe0000fffffffff80','00000780000003ffe0000fffffffff80','00000780000003ffe0000fffffffff80','00000780000001ffe0000fffffffff80',
      '00000780000001ffe0000fffffffff80','00000780000001ffe0000fffffffff80','00000780000001ffe00003e0ffffff80','0000fffc00000fffe00007f87fffff80',
      '0001fffe00000fffe00007f87fffff80','0001fffe00000fffe00007f87fffff80','001fffffc0000fffe00007f87fffff80','001fffffc0000fffe00007f87fffff80',
      '001fffffc0000fffe00007f87fffff80','001fffffc0007ffff00007f07fffff80','001fffffc0007ffffffff7f07fffff80','001fffffc0007ffffffff7f07fffff80',
      '001fffffc0007ffffffff7f07fffff80','001fffffe0007ffffffff7f07fffff80','001fffffe0003ffffffff7f07fffff80','001fffffe0003ffffffff3e07fffff80',
      '001fffffe0003ff8007ffff07ffff000','001fffffe0003ff0007ffff07ffff000','001fffffe0001ff0007ffff07fbff000','001fffffe00001f0007ffff0003fe000',
      '000fffffe00001f0007ffff000000000','000fffffe00001f0007ffff000000000','000fffffe00001f0007ffff000000000','000fffff000001f0007ffff000000000',
      '000ffffe000001f0007ffff000000000','000ffffe000001f0007ffff000000000','001ffffe000001f0007ffff000000000','001ffffe000001f0007ffff000000000',
      '001ffffe07f001f0007ffff000000000','001ffffe07f001f0007ffff000000000','001fffff07f001f0007ffff800000000','001ffffffff001f000fffff800000000',
      '001ffffffff001f000fffff800000000','001ffffffff001f000fffff800000000','001ffffffff001f000fffff800000000','001ffffffff001f800ffc7f800000000',
      '001ffffffff001fff8ffc00000000000','001ffffffff001ffffffc00000000000','003ffffffff001ffffffc00000000000','007ffffffff001ffffffc00000000000',
      '00fffffffff001ffffffc00000000000','01ffffffffffffffffffe00000000000','01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000',
      '01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000',
      '01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000','01fffffffffffffffffff00000000000',
      '01fffffffffffffffffff00000000000','01fffffffffffffffff0000000000000','00001ffffffffffffff0000000000000','0000000000000007fff0000000000000',
      '0000000000000007fff0000000000000','0000000000000007fff0000000000000','00000000000000000000000000000000','00000000000000000000000000000000'
    ],
    labels: [
      { id: 't-spawn', text: 'Spawn T', x: 400, y: 918, main: true },
      { id: 'ct-spawn', text: 'Spawn CT', x: 622, y: 150, main: true },
      { id: 'site-a', text: 'Site A', x: 812, y: 172, main: true, site: 'A' },
      { id: 'site-b', text: 'Site B', x: 205, y: 128, main: true, site: 'B' },
      { id: 'mid', text: 'Mid', x: 489, y: 530, main: true },
      { id: 'long-a', text: 'Long A', x: 886, y: 400, main: true, vertical: true },
      { id: 'short-a', text: 'Short A', x: 648, y: 345, main: true, vertical: true },
      { id: 'upper-tunnels', text: 'Upper Tunnels', x: 198, y: 462, main: true },
      { id: 'lower-tunnels', text: 'Lower Tunnels', x: 362, y: 414, main: true },
      { id: 'mid-doors', text: 'Mid Doors', x: 466, y: 318, main: true },
      { id: 'long-doors', text: 'Long Doors', x: 708, y: 622, vertical: true },
      { id: 'b-doors', text: 'B Doors', x: 330, y: 244 },
      { id: 'outside-long', text: 'Outside Long', x: 662, y: 762 },
      { id: 'outside-tunnels', text: 'Outside Tunnels', x: 186, y: 690 },
      { id: 'top-mid', text: 'Top Mid', x: 560, y: 640 }
    ],
    zones: [
      { id: 'site-a', name: 'Site A', poly: [[790, 32], [930, 32], [935, 265], [690, 265], [690, 105], [790, 105]] },
      { id: 'site-b', name: 'Site B', poly: [[72, 12], [140, 12], [140, 84], [262, 84], [262, 335], [58, 335], [58, 180], [72, 180]] },
      { id: 'mid', name: 'Mid', poly: [[440, 440], [538, 440], [538, 612], [440, 612]] },
      { id: 'long-a', name: 'Long A', poly: [[836, 272], [975, 272], [975, 575], [670, 575], [670, 462], [836, 462]] },
      { id: 'short-a', name: 'Short A', poly: [[612, 262], [684, 262], [684, 445], [538, 445], [538, 382], [612, 382]] },
      { id: 'upper-tunnels', name: 'Upper Tunnels', poly: [[60, 412], [336, 412], [336, 508], [205, 508], [205, 590], [164, 590], [164, 508], [60, 508]] },
      { id: 'lower-tunnels', name: 'Lower Tunnels', poly: [[280, 382], [440, 382], [440, 442], [280, 442]] },
      { id: 'mid-doors', name: 'Mid Doors', poly: [[422, 270], [512, 270], [512, 380], [422, 380]] },
      { id: 't-spawn', name: 'Spawn T', poly: [[50, 866], [672, 866], [672, 972], [50, 972]] },
      { id: 'ct-spawn', name: 'Spawn CT', poly: [[565, 105], [690, 105], [690, 262], [550, 262], [550, 200], [565, 200]] },
      { id: 'long-doors', name: 'Long Doors', poly: [[674, 555], [742, 555], [742, 690], [674, 690]] },
      { id: 'outside-long', name: 'Outside Long', poly: [[584, 690], [742, 690], [742, 836], [584, 836]] },
      { id: 'outside-tunnels', name: 'Outside Tunnels', poly: [[88, 590], [282, 590], [282, 790], [88, 790]] },
      { id: 'top-mid', name: 'Top Mid', poly: [[392, 612], [674, 612], [674, 668], [392, 668]] }
    ],
    // Itinéraires principaux (couche « trajectoires » de la découverte et de l'atelier).
    routes: {
      'long': { name: 'Spawn T → Long A → Site A', team: 't', pts: [[400, 912], [610, 880], [650, 800], [705, 700], [708, 600], [722, 540], [880, 500], [885, 380], [885, 292], [840, 222], [812, 180]] },
      'short': { name: 'Spawn T → Mid → Short A → Site A', team: 't', pts: [[400, 912], [462, 890], [462, 860], [462, 700], [490, 620], [500, 450], [540, 412], [640, 412], [648, 330], [650, 272], [720, 230], [790, 190]] },
      'tunnels': { name: 'Spawn T → Tunnels → Site B', team: 't', pts: [[400, 912], [230, 868], [200, 790], [185, 620], [185, 520], [150, 470], [112, 432], [112, 352], [150, 262], [190, 160]] },
      'mid-b': { name: 'Mid → Lower Tunnels → Site B', team: 't', pts: [[490, 620], [490, 470], [445, 412], [300, 412], [300, 455], [200, 460], [112, 432], [112, 352], [150, 262]] },
      'ct-a': { name: 'Spawn CT → Site A', team: 'ct', pts: [[630, 215], [700, 222], [780, 200]] },
      'ct-b': { name: 'Spawn CT → B Doors → Site B', team: 'ct', pts: [[630, 228], [450, 234], [300, 232], [262, 238], [200, 250]] },
      'ct-mid': { name: 'Spawn CT → Mid Doors', team: 'ct', pts: [[620, 230], [520, 242], [467, 290], [467, 322]] }
    },
    // Points d'impact des lineups officielles de Valve (fiches du jeu, via cs2.gs).
    lineups: {
      aCross: { at: [812, 241], from: [768, 493], name: 'A Cross' },
      ct: { at: [714, 241], from: [606, 433], name: 'CT' },
      midCt: { at: [478, 404], from: [529, 469], name: 'Mid CT' },
      bDoors: { at: [288, 218], from: [220, 761], name: 'B Doors' },
      bTunnel: { at: [108, 403], from: [308, 124], name: 'B Tunnel' },
      longDoors: { at: [723, 571], from: [738, 195], name: 'Long A Doors' }
    }
  };

  const CT_POSTS = { CT1: [895, 285], CT2: [770, 215], CT3: [467, 322], CT4: [100, 250], CT5: [215, 242] };
  const T_SPAWN = { T1: [370, 915], T2: [405, 928], T3: [440, 915], T4: [390, 948], T5: [432, 948] };

  /* Scénarios : chaque étape hérite des couches visuelles de la précédente,
     sauf si elle les redéfinit. `moves` donne le chemin complet (départ inclus). */
  const SCENARIOS = {
    explore: {
      players: { CT: { team: 'ct', num: '', pos: [632, 216], label: 'CT' }, T: { team: 't', num: '', pos: [400, 918], label: 'T' } },
      steps: [{ label: 'Vue d’ensemble', text: 'Cliquez une zone de la carte ou de la liste pour la mettre en évidence.' }]
    },
    defense: {
      players: {
        CT1: { team: 'ct', num: 1, pos: [640, 205], sector: 'Long A' }, CT2: { team: 'ct', num: 2, pos: [630, 215], sector: 'A / Short A' },
        CT3: { team: 'ct', num: 3, pos: [620, 225], sector: 'Mid' }, CT4: { team: 'ct', num: 4, pos: [615, 232], sector: 'B / Tunnels' },
        CT5: { team: 'ct', num: 5, pos: [610, 238], sector: 'B / Doors' }
      },
      steps: [
        { label: 'Spawn CT', text: 'Les cinq défenseurs apparaissent ensemble au spawn CT.' },
        {
          label: 'Les cinq défenseurs', text: 'Dispositif 2-1-2 : deux joueurs à A, un à Mid, deux à B.',
          moves: {
            CT1: [[640, 205], [720, 225], [860, 240], [895, 285]], CT2: [[630, 215], [770, 215]],
            CT3: [[620, 225], [520, 242], [467, 290], [467, 322]],
            CT4: [[615, 232], [450, 236], [300, 232], [262, 240], [200, 262], [100, 250]],
            CT5: [[610, 238], [450, 238], [300, 234], [255, 240], [215, 242]]
          }
        },
        {
          label: 'Secteurs surveillés', text: 'Chacun surveille un accès. B est couvert par un tir croisé.',
          sights: [
            { from: [895, 285], to: [888, 470], team: 'ct' }, { from: [770, 215], to: [652, 275], team: 'ct' },
            { from: [467, 322], to: [492, 600], team: 'ct' }, { from: [100, 250], to: [110, 385], team: 'ct' },
            { from: [215, 242], to: [102, 350], team: 'ct' }
          ],
          areas: [{ zone: 'long-a', team: 'ct' }, { zone: 'short-a', team: 'ct' }, { zone: 'mid', team: 'ct' }, { poly: [[60, 280], [262, 280], [262, 335], [130, 335], [130, 410], [92, 410], [92, 335], [60, 335]], team: 'ct' }]
        },
        {
          label: 'Chemins de soutien', text: 'Mid peut soutenir A ou B. Les joueurs d’un même site s’entraident.',
          routes: [
            { pts: [[467, 322], [467, 290], [520, 242], [620, 225], [720, 222], [770, 215]], team: 'ct', label: 'Soutien A' },
            { pts: [[467, 322], [467, 290], [450, 236], [300, 232], [262, 240], [215, 242]], team: 'ct', label: 'Soutien B' },
            { pts: [[770, 215], [860, 240], [895, 285]], team: 'ct' }, { pts: [[215, 242], [160, 250], [100, 250]], team: 'ct' }
          ]
        },
        {
          label: 'Zones de rotation', text: 'Spawn CT et le couloir vers B relient les sites : on y passe pour tourner.',
          areas: [
            { poly: [[266, 160], [490, 160], [490, 208], [553, 208], [553, 112], [690, 112], [690, 262], [512, 262], [512, 380], [422, 380], [422, 262], [266, 262]], team: 'rotate', label: 'Rotations' }
          ]
        }
      ]
    },
    rotation: {
      players: {
        CT1: { team: 'ct', num: 1, pos: CT_POSTS.CT1 }, CT2: { team: 'ct', num: 2, pos: CT_POSTS.CT2 }, CT3: { team: 'ct', num: 3, pos: CT_POSTS.CT3 },
        CT4: { team: 'ct', num: 4, pos: CT_POSTS.CT4 }, CT5: { team: 'ct', num: 5, pos: CT_POSTS.CT5 }
      },
      steps: [
        {
          label: 'La situation', text: 'CT1 voit plusieurs T Long A et une smoke. Le reste de l’équipe adverse : position inconnue.',
          seen: [{ x: 760, y: 512, text: '2+' }], smokes: [{ x: 812, y: 241, label: 'Smoke' }],
          unknown: [{ x: 490, y: 640 }, { x: 186, y: 660 }, { x: 330, y: 905 }],
          sights: [{ from: [895, 285], to: [886, 470], team: 'ct' }]
        },
        {
          label: 'L’information', text: 'CT1 annonce : où, combien, quelle action. Il reste en vie.',
          callout: { x: 895, y: 285, text: '« 2+ Long A, smoke A Cross ! »' }
        },
        {
          label: 'Une solution', text: 'CT3 renforce A par le spawn CT. CT1 recule vers le site. B reste couvert.',
          callout: null,
          moves: {
            CT1: [[895, 285], [870, 240], [840, 205]],
            CT3: [[467, 322], [467, 290], [520, 242], [620, 225], [700, 215]],
            CT5: [[215, 242], [255, 240], [290, 232]]
          },
          routes: [
            { pts: [[467, 322], [467, 290], [520, 242], [620, 225], [700, 215]], team: 'ct', label: 'Rotation' }
          ],
          sights: [{ from: [840, 205], to: [885, 300], team: 'ct' }, { from: [100, 250], to: [110, 385], team: 'ct' }]
        }
      ]
    },
    retake: {
      players: {
        CT3: { team: 'ct', num: 3, pos: CT_POSTS.CT3 }, CT4: { team: 'ct', num: 4, pos: CT_POSTS.CT4 }, CT5: { team: 'ct', num: 5, pos: CT_POSTS.CT5 }
      },
      steps: [
        {
          label: 'Bombe posée sur A', text: 'Trois CT en vie. Positions adverses supposées, non confirmées.',
          bomb: { x: 815, y: 172, planted: true },
          unknown: [{ x: 860, y: 72 }, { x: 892, y: 300 }, { x: 760, y: 140 }]
        },
        {
          label: '1 · Regroupement', text: 'On ne rentre pas un par un : les trois CT se retrouvent au spawn CT.',
          moves: {
            CT3: [[467, 322], [467, 290], [520, 242], [600, 232]],
            CT4: [[100, 250], [200, 262], [262, 240], [300, 232], [450, 236], [585, 245]],
            CT5: [[215, 242], [255, 240], [300, 232], [450, 232], [575, 222]]
          }
        },
        {
          label: '2 · Information', text: 'Un CT regarde le site : un T est confirmé près de la bombe.',
          sights: [{ from: [600, 232], to: [758, 145], team: 'ct' }],
          seen: [{ x: 760, y: 140, text: '1' }], unknown: [{ x: 860, y: 72 }, { x: 892, y: 300 }]
        },
        {
          label: '3 · Grenades', text: 'Smoke pour couper Long, flash sur le site, incendiaire sur Goose.',
          sights: [], smokes: [{ x: 880, y: 262, label: 'Couper Long' }], flashes: [{ x: 790, y: 150 }], molotovs: [{ x: 860, y: 66, label: 'Incendiaire' }],
          throws: [{ from: [600, 232], to: [880, 262] }, { from: [585, 245], to: [790, 150] }, { from: [575, 222], to: [860, 66] }]
        },
        {
          label: '4 · Reprise coordonnée', text: 'Les trois CT entrent en même temps et se couvrent.',
          throws: [],
          moves: {
            CT3: [[600, 232], [700, 222], [770, 205]],
            CT4: [[585, 245], [700, 245], [790, 235]],
            CT5: [[575, 222], [700, 180], [770, 150]]
          },
          seen: [], unknown: [{ x: 892, y: 300 }]
        },
        {
          label: '5 · Désamorçage', text: 'Un CT désamorce, les autres surveillent Long et Short.',
          smokes: [{ x: 880, y: 262, label: 'Couper Long' }], flashes: [], molotovs: [],
          moves: { CT4: [[790, 235], [815, 190]] },
          defuse: 'CT4',
          sights: [{ from: [770, 205], to: [870, 300], team: 'ct' }, { from: [770, 150], to: [655, 270], team: 'ct' }]
        }
      ]
    },
    attackA: {
      players: {
        T1: { team: 't', num: 1, pos: T_SPAWN.T1, role: 'Entry' }, T2: { team: 't', num: 2, pos: T_SPAWN.T2, role: 'C4', bomb: true },
        T3: { team: 't', num: 3, pos: T_SPAWN.T3, role: 'Trade' }, T4: { team: 't', num: 4, pos: T_SPAWN.T4, role: 'Support' },
        T5: { team: 't', num: 5, pos: T_SPAWN.T5, role: 'Entry' }
      },
      steps: [
        { label: 'Spawn T', text: 'Trois joueurs pour Long A, deux pour Short A. T2 porte la bombe.' },
        {
          label: '1 · Prise de position', text: 'Le groupe Long rejoint Long Doors. Le groupe Short contrôle Mid.',
          moves: {
            T1: [[370, 915], [610, 880], [650, 800], [705, 700], [708, 600]],
            T3: [[440, 915], [610, 885], [648, 805], [700, 700], [705, 640]],
            T2: [[405, 928], [605, 892], [640, 810], [690, 730], [700, 690]],
            T5: [[432, 948], [462, 862], [462, 700], [470, 650]],
            T4: [[390, 948], [455, 872], [458, 720]]
          }
        },
        {
          label: '2 · Préparation', text: 'Chacun rejoint sa position de lancer. On attend le signal.',
          moves: {
            T1: [[708, 600], [724, 548]], T3: [[705, 640], [708, 580], [730, 540], [768, 493]], T2: [[700, 690], [708, 612]],
            T4: [[458, 720], [470, 640], [500, 560], [529, 469]]
          },
          routes: [
            { pts: [[724, 548], [880, 500], [885, 380], [885, 292], [840, 222]], team: 't', label: 'Long' },
            { pts: [[470, 650], [490, 620], [500, 450], [540, 412], [606, 433]], team: 't', label: 'Short' }
          ],
          targets: [{ x: 812, y: 241 }, { x: 714, y: 241 }, { x: 478, y: 404 }]
        },
        {
          label: '3 · Utilisation du stuff', text: 'Smokes A Cross, CT et Mid CT : trois lignes de vision coupées. Flash sur Long.',
          targets: [],
          moves: { T5: [[470, 650], [490, 620], [500, 450], [540, 412], [606, 433]] },
          smokes: [{ x: 812, y: 241, label: 'A Cross' }, { x: 714, y: 241, label: 'CT' }, { x: 478, y: 404, label: 'Mid CT' }],
          flashes: [{ x: 872, y: 300 }],
          throws: [{ from: [768, 493], to: [812, 241] }, { from: [606, 433], to: [714, 241] }, { from: [529, 469], to: [478, 404] }, { from: [708, 612], to: [872, 300] }],
          sights: [
            { from: [640, 215], to: [870, 262], team: 'ct', blocked: true },
            { from: [466, 330], to: [492, 600], team: 'ct', blocked: true },
            { from: [680, 160], to: [650, 290], team: 'ct', blocked: true }
          ]
        },
        {
          label: '4 · Progression', text: 'Les deux groupes avancent en même temps. Le trade suit l’entry.',
          throws: [], flashes: [], sights: [], routes: [],
          moves: {
            T1: [[724, 548], [880, 500], [885, 380], [885, 300]], T3: [[768, 493], [880, 500], [885, 420]], T2: [[708, 612], [722, 540], [880, 500], [884, 470]],
            T5: [[606, 433], [640, 412], [648, 330], [650, 285]], T4: [[529, 469], [540, 415], [610, 415], [640, 380]]
          }
        },
        {
          label: '5 · Pose', text: 'L’entry dégage le site. Le porteur pose la bombe à couvert.',
          moves: {
            T1: [[885, 300], [845, 225], [790, 190]], T2: [[884, 470], [885, 380], [885, 292], [845, 225], [815, 182]],
            T3: [[885, 420], [885, 300]], T5: [[650, 285], [700, 245]], T4: [[640, 380], [648, 330], [655, 272]]
          },
          bomb: { x: 815, y: 172, planted: true }
        },
        {
          label: '6 · Protection de la bombe', text: 'Les T se répartissent pour croiser les tirs sur la bombe.',
          moves: { T1: [[790, 190], [830, 112], [860, 70]], T2: [[815, 182], [770, 145]], T5: [[700, 245], [720, 250]] },
          sights: [
            { from: [860, 70], to: [815, 172], team: 't' }, { from: [885, 300], to: [822, 182], team: 't' },
            { from: [655, 272], to: [790, 192], team: 't' }, { from: [720, 250], to: [610, 225], team: 't' }
          ]
        }
      ]
    },
    attackB: {
      players: {
        T1: { team: 't', num: 1, pos: [300, 900] }, T2: { team: 't', num: 2, pos: [335, 915] }, T3: { team: 't', num: 3, pos: [370, 900] },
        T4: { team: 't', num: 4, pos: [320, 940] }, T5: { team: 't', num: 5, pos: [360, 940] }
      },
      steps: [
        { label: 'À vous de jouer', text: 'Placez les joueurs, les rôles, les grenades et les trajets.' },
        {
          label: 'Une solution · le plan', text: 'Tous par Upper Tunnels. Smokes côté CT, flashs avant l’entrée, Molotov sur Back plat.',
          roles: { T1: 'Entry', T2: 'Trade', T3: 'Support', T4: 'C4', T5: 'Support' }, bombCarrier: 'T4',
          moves: {
            T5: [[360, 940], [230, 868], [205, 790], [220, 761]],
            T1: [[300, 900], [230, 868], [200, 790], [185, 620], [185, 520], [150, 470], [112, 432], [112, 410]],
            T2: [[335, 915], [230, 870], [200, 790], [185, 620], [185, 520], [130, 455]],
            T3: [[370, 900], [230, 872], [200, 790], [185, 620], [185, 530], [175, 490]],
            T4: [[320, 940], [230, 875], [200, 790], [185, 620], [185, 560]]
          },
          routes: [{ pts: [[112, 410], [112, 352], [150, 262], [205, 150]], team: 't', label: 'Entrée' }],
          smokes: [{ x: 288, y: 218, label: 'Doors' }, { x: 266, y: 178, label: 'Window' }],
          flashes: [{ x: 140, y: 300 }, { x: 200, y: 220 }], molotovs: [{ x: 106, y: 52, label: 'Back plat' }],
          throws: [{ from: [220, 761], to: [288, 218] }, { from: [175, 490], to: [266, 178] }, { from: [130, 455], to: [140, 300] }, { from: [175, 490], to: [200, 220] }, { from: [130, 455], to: [106, 52] }]
        },
        {
          label: 'Une solution · après la pose', text: 'Bombe posée. Les T se répartissent et surveillent aussi Lower Tunnels.',
          throws: [], flashes: [], routes: [], bomb: { x: 205, y: 135, planted: true },
          moves: {
            T1: [[112, 410], [112, 352], [96, 230], [100, 120], [106, 62]],
            T2: [[130, 455], [112, 432], [112, 352], [112, 300], [180, 262], [238, 292]],
            T3: [[175, 490], [130, 455], [112, 432], [112, 385]],
            T4: [[185, 560], [185, 520], [150, 470], [112, 432], [112, 352], [150, 262], [205, 150], [160, 205]],
            T5: [[220, 761], [200, 790], [185, 620], [185, 520], [240, 470]]
          },
          sights: [
            { from: [106, 62], to: [200, 140], team: 't' }, { from: [238, 292], to: [210, 150], team: 't' },
            { from: [160, 205], to: [205, 140], team: 't' }, { from: [240, 470], to: [312, 470], team: 't' }
          ]
        }
      ]
    }
  };

  /* ------------------------------------------------------------------ */
  /* Outils                                                              */
  /* ------------------------------------------------------------------ */
  let uid = 0;
  const el = (name, attrs = {}, parent) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) if (value !== undefined && value !== null) node.setAttribute(key, value);
    if (parent) parent.append(node);
    return node;
  };
  const html = (name, attrs = {}, text) => {
    const node = document.createElement(name);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'class') node.className = value; else if (value !== undefined && value !== null) node.setAttribute(key, value);
    }
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const pts = list => list.map(p => p.join(',')).join(' ');
  const clone = value => JSON.parse(JSON.stringify(value));
  const zoneById = id => DUST2.zones.find(z => z.id === id);
  const gridRows = (DUST2.grid || []).map(row => row.match(/.{8}/g).map(chunk => parseInt(chunk, 16).toString(2).padStart(32, '0')).join(''));
  function walkable(x, y) {
    if (!gridRows.length) return true;
    const r = Math.floor(y / 8); const c = Math.floor(x / 8);
    return r >= 0 && r < 128 && c >= 0 && c < 128 && gridRows[r][c] === '1';
  }
  // Ramène un point déposé hors de la carte vers la cellule jouable la plus proche.
  function snap(x, y) {
    if (walkable(x, y)) return [x, y];
    for (let radius = 8; radius <= 120; radius += 8) {
      for (let a = 0; a < 360; a += 15) {
        const nx = x + radius * Math.cos(a * Math.PI / 180); const ny = y + radius * Math.sin(a * Math.PI / 180);
        if (walkable(nx, ny)) return [Math.round(nx), Math.round(ny)];
      }
    }
    return [x, y];
  }
  function pathLength(points) {
    let total = 0;
    for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    return total;
  }
  function pointAt(points, t) {
    const total = pathLength(points);
    let target = total * t;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]; const [bx, by] = points[i];
      const len = Math.hypot(bx - ax, by - ay);
      if (target <= len || i === points.length - 1) {
        const r = len ? Math.min(1, target / len) : 1;
        return [ax + (bx - ax) * r, ay + (by - ay) * r];
      }
      target -= len;
    }
    return points[points.length - 1];
  }

  const ROLE_SHORT = { Entry: 'E', Trade: 'TR', Support: 'S', C4: 'C4', Lurk: 'L' };
  const LAYERS = [
    ['zones', 'Zones'], ['areas', 'Zones contrôlées'], ['sights', 'Lignes de vision'], ['routes', 'Trajectoires'],
    ['utility', 'Grenades'], ['labels', 'Noms des zones'], ['markers', 'Joueurs']
  ];

  /* ------------------------------------------------------------------ */
  /* Composant                                                           */
  /* ------------------------------------------------------------------ */
  class TacticalMap {
    constructor(root) {
      this.root = root;
      this.id = `tm${++uid}`;
      this.mode = root.dataset.map || 'explore';
      this.scenarioName = root.dataset.scenario || (SCENARIOS[this.mode] ? this.mode : 'explore');
      this.scenario = SCENARIOS[this.scenarioName];
      this.stepIndex = 0;
      this.playing = false;
      this.timer = 0;
      this.frame = 0;
      this.selected = null;
      this.tool = null;
      this.drawing = null;
      this.hidden = new Set((root.dataset.hide || '').split(/\s+/).filter(Boolean));
      this.labelsShown = root.dataset.labels === 'none' ? new Set() : new Set(DUST2.labels.filter(l => root.dataset.labels === 'main' ? l.main : true).map(l => l.id));
      this.build();
      this.reset();
      TacticalMap.instances.push(this);
    }

    /* Construction ---------------------------------------------------- */
    build() {
      const root = this.root;
      root.classList.add('tactical');
      root.setAttribute('data-no-swipe', '');
      this.svg = el('svg', { class: 'tm-svg', viewBox: DUST2.viewBox, role: 'img', 'aria-label': root.dataset.label || 'Radar de Dust II avec superposition tactique' });
      const defs = el('defs', {}, this.svg);
      const smokeGrad = el('radialGradient', { id: `${this.id}-smoke` }, defs);
      el('stop', { offset: '0', 'stop-color': '#e2e8f0', 'stop-opacity': '.95' }, smokeGrad);
      el('stop', { offset: '.7', 'stop-color': '#cbd5e1', 'stop-opacity': '.85' }, smokeGrad);
      el('stop', { offset: '1', 'stop-color': '#94a3b8', 'stop-opacity': '0' }, smokeGrad);
      const fireGrad = el('radialGradient', { id: `${this.id}-fire` }, defs);
      el('stop', { offset: '0', 'stop-color': '#fde68a', 'stop-opacity': '.95' }, fireGrad);
      el('stop', { offset: '.55', 'stop-color': '#f97316', 'stop-opacity': '.8' }, fireGrad);
      el('stop', { offset: '1', 'stop-color': '#dc2626', 'stop-opacity': '0' }, fireGrad);
      const marker = el('marker', { id: `${this.id}-arrow`, viewBox: '0 0 10 10', refX: '6', refY: '5', markerWidth: '5', markerHeight: '5', orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0 0 10 5 0 10z', class: 'tm-arrowhead' }, marker);
      el('image', { href: DUST2.image, x: 0, y: 0, width: 1024, height: 1024, class: 'tm-radar', preserveAspectRatio: 'xMidYMid meet' }, this.svg);
      this.layers = {};
      for (const name of ['zones', 'areas', 'sights', 'routes', 'throws', 'utility', 'labels', 'bomb', 'markers', 'hits']) {
        this.layers[name] = el('g', { class: `tm-layer tm-${name}` }, this.svg);
      }
      this.board = html('div', { class: 'tm-board' });
      this.board.append(this.svg);
      root.prepend(this.board);
      this.status = root.querySelector('.tm-status');
      this.drawZones();
      this.drawLabels();
      this.bindPointer();
      this.bindControls();
    }

    drawZones() {
      const layer = this.layers.zones;
      const interactive = ['identify', 'explore', 'quiz'].includes(this.mode);
      layer.replaceChildren();
      this.layers.hits.replaceChildren();
      // En identification, seules les dix zones principales sont proposées.
      const main = new Set(DUST2.labels.filter(l => l.main).map(l => l.id));
      const zones = ['identify', 'quiz'].includes(this.mode) ? DUST2.zones.filter(z => main.has(z.id)) : DUST2.zones;
      zones.forEach((zone, index) => {
        const poly = el('polygon', { points: pts(zone.poly), class: 'tm-zone', 'data-zone': zone.id }, layer);
        if (interactive) {
          poly.setAttribute('tabindex', '0');
          poly.setAttribute('role', 'button');
          poly.setAttribute('aria-label', this.mode === 'explore' ? `Mettre en évidence : ${zone.name}` : `Zone ${index + 1}`);
          poly.addEventListener('click', () => this.pickZone(zone.id));
          poly.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); this.pickZone(zone.id); }
          });
        }
      });
      if (['identify', 'quiz'].includes(this.mode)) {
        // Numéros de zone : alternative au clic précis et à la lecture des noms.
        zones.forEach((zone, index) => {
          const [cx, cy] = this.centroid(zone.poly);
          const g = el('g', { class: 'tm-zone-number', 'data-zone': zone.id, transform: `translate(${cx} ${cy})` }, this.layers.hits);
          el('circle', { r: 19 }, g);
          el('text', { 'text-anchor': 'middle', dy: '7' }, g).textContent = String(index + 1);
        });
      }
    }
    centroid(poly) {
      const xs = poly.map(p => p[0]); const ys = poly.map(p => p[1]);
      return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    }
    drawLabels() {
      const layer = this.layers.labels;
      layer.replaceChildren();
      for (const label of DUST2.labels) {
        if (!this.labelsShown.has(label.id)) continue;
        const g = el('g', { class: `tm-label${label.main ? ' main' : ''}${label.site ? ' site' : ''}`, transform: `translate(${label.x} ${label.y})${label.vertical ? ' rotate(-90)' : ''}` }, layer);
        if (label.site) {
          el('text', { class: 'tm-site-letter', 'text-anchor': 'middle', dy: '22' }, g).textContent = label.site;
          el('text', { class: 'tm-label-text', 'text-anchor': 'middle', dy: '58' }, g).textContent = label.text.toUpperCase();
        } else {
          const text = el('text', { class: 'tm-label-text', 'text-anchor': 'middle', dy: '8' }, g);
          text.textContent = label.text.toUpperCase();
        }
      }
    }
    setLabels(ids) {
      this.labelsShown = new Set(ids);
      this.drawLabels();
      this.syncLegend();
    }

    /* État et rendu --------------------------------------------------- */
    reset() {
      this.pause();
      this.players = clone(this.scenario.players);
      for (const p of Object.values(this.players)) { p.x = p.pos[0]; p.y = p.pos[1]; }
      this.visual = { smokes: [], flashes: [], molotovs: [], he: [], routes: [], sights: [], areas: [], throws: [], seen: [], unknown: [], targets: [], bomb: null, callout: null, defuse: null };
      this.custom = { smokes: [], flashes: [], molotovs: [], routes: [] };
      this.highlight = null;
      this.stepIndex = 0;
      this.applyStep(0, false);
      this.render();
      this.syncControls();
    }
    stepState(index) {
      // Accumule les couches visuelles des étapes 0..index.
      const visual = { smokes: [], flashes: [], molotovs: [], he: [], routes: [], sights: [], areas: [], throws: [], seen: [], unknown: [], targets: [], bomb: null, callout: null, defuse: null };
      const positions = {}; const roles = {}; let carrier = null;
      for (const [id, p] of Object.entries(this.scenario.players)) { positions[id] = p.pos; roles[id] = p.role || ''; if (p.bomb) carrier = id; }
      for (let i = 0; i <= index; i++) {
        const step = this.scenario.steps[i];
        for (const key of Object.keys(visual)) if (step[key] !== undefined) visual[key] = clone(step[key]);
        if (step.moves) for (const [id, path] of Object.entries(step.moves)) positions[id] = path[path.length - 1];
        if (step.roles) Object.assign(roles, step.roles);
        if (step.bombCarrier) carrier = step.bombCarrier;
        if (step.bomb && step.bomb.planted) carrier = null;
      }
      return { visual, positions, roles, carrier };
    }
    applyStep(index, animate) {
      const step = this.scenario.steps[index];
      const state = this.stepState(index);
      this.visual = state.visual;
      for (const [id, p] of Object.entries(this.players)) {
        p.role = state.roles[id] || '';
        p.bomb = state.carrier === id;
      }
      cancelAnimationFrame(this.frame);
      const moves = step && step.moves ? step.moves : {};
      const animated = animate && !reduceMotion.matches && Object.keys(moves).length;
      for (const [id, p] of Object.entries(this.players)) {
        const target = state.positions[id];
        if (!target) continue;
        if (!animated || !moves[id]) { p.x = target[0]; p.y = target[1]; }
      }
      if (animated) {
        const started = performance.now();
        const longest = Math.max(...Object.values(moves).map(pathLength));
        const duration = Math.min(2600, Math.max(900, longest * 2.6));
        const frame = now => {
          const ratio = Math.min(1, (now - started) / duration);
          const eased = ratio < .5 ? 2 * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 2) / 2;
          for (const [id, path] of Object.entries(moves)) {
            const p = this.players[id];
            if (!p) continue;
            [p.x, p.y] = pointAt(path, eased);
          }
          this.renderMarkers();
          if (ratio < 1) this.frame = requestAnimationFrame(frame);
          else this.frame = 0;
        };
        this.frame = requestAnimationFrame(frame);
      }
      if (this.status) this.status.textContent = step ? `${step.label}${step.text ? ` — ${step.text}` : ''}` : '';
      this.root.dispatchEvent(new CustomEvent('tm:step', { detail: { index, step } }));
    }
    goTo(index, animate = true) {
      const last = this.scenario.steps.length - 1;
      index = Math.max(0, Math.min(last, index));
      const forward = index === this.stepIndex + 1;
      this.stepIndex = index;
      this.applyStep(index, animate && forward);
      this.render();
      this.syncControls();
    }
    next() { if (this.stepIndex < this.scenario.steps.length - 1) this.goTo(this.stepIndex + 1); else this.pause(); }
    prev() { this.pause(); this.goTo(this.stepIndex - 1, false); }
    play() {
      if (this.playing) return;
      if (this.stepIndex >= this.scenario.steps.length - 1) this.goTo(0, false);
      this.playing = true;
      const tick = () => {
        if (!this.playing) return;
        if (this.stepIndex >= this.scenario.steps.length - 1) { this.pause(); return; }
        this.next();
        this.timer = setTimeout(tick, reduceMotion.matches ? 2200 : 3200);
      };
      this.timer = setTimeout(tick, 400);
      this.syncControls();
    }
    pause() {
      this.playing = false;
      clearTimeout(this.timer);
      this.syncControls();
    }
    // Appelé quand la slide quitte l'écran : on fige l'animation à son état final.
    sleep() {
      this.pause();
      if (this.frame) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.applyStep(this.stepIndex, false);
        this.render();
      }
    }

    render() {
      const v = this.visual;
      // Zones contrôlées
      const areas = this.layers.areas; areas.replaceChildren();
      for (const area of v.areas) {
        const poly = area.zone ? zoneById(area.zone).poly : area.poly;
        el('polygon', { points: pts(poly), class: `tm-area ${area.team}` }, areas);
        if (area.label) {
          const [cx, cy] = this.centroid(poly);
          el('text', { x: cx, y: cy + 60, 'text-anchor': 'middle', class: 'tm-area-label' }, areas).textContent = area.label.toUpperCase();
        }
      }
      if (this.highlight) {
        const zone = zoneById(this.highlight);
        if (zone) el('polygon', { points: pts(zone.poly), class: 'tm-area highlight' }, areas);
      }
      // Lignes de vision
      const sights = this.layers.sights; sights.replaceChildren();
      for (const s of v.sights) {
        const [ax, ay] = s.from; const [bx, by] = s.to;
        const angle = Math.atan2(by - ay, bx - ax); const len = Math.hypot(bx - ax, by - ay); const spread = Math.min(.24, 40 / len);
        const cone = [[ax, ay], [ax + len * Math.cos(angle - spread), ay + len * Math.sin(angle - spread)], [ax + len * Math.cos(angle + spread), ay + len * Math.sin(angle + spread)]];
        el('polygon', { points: pts(cone), class: `tm-cone ${s.team}${s.blocked ? ' blocked' : ''}` }, sights);
        el('line', { x1: ax, y1: ay, x2: bx, y2: by, class: `tm-sight ${s.team}${s.blocked ? ' blocked' : ''}` }, sights);
        if (s.blocked) {
          const mx = ax + (bx - ax) * .62; const my = ay + (by - ay) * .62;
          el('path', { d: `M${mx - 14} ${my - 14}l28 28M${mx + 14} ${my - 14}l-28 28`, class: 'tm-cross' }, sights);
        }
      }
      // Trajectoires
      const routes = this.layers.routes; routes.replaceChildren();
      const routeList = [...v.routes, ...this.custom.routes];
      if (!this.hidden.has('routes-base') && this.mode === 'explore' && this.showBaseRoutes) {
        for (const r of Object.values(DUST2.routes)) routeList.push({ pts: r.pts, team: r.team, label: '' });
      }
      for (const r of routeList) {
        el('polyline', { points: pts(r.pts), class: `tm-route ${r.team || 't'}`, 'marker-end': `url(#${this.id}-arrow)` }, routes);
        if (r.label) {
          const [x, y] = r.pts[Math.floor(r.pts.length / 2)];
          const g = el('g', { class: `tm-route-label ${r.team || 't'}`, transform: `translate(${x} ${y - 26})` }, routes);
          el('text', { 'text-anchor': 'middle' }, g).textContent = r.label.toUpperCase();
        }
      }
      // Lancers de grenades
      const throws = this.layers.throws; throws.replaceChildren();
      for (const t of v.throws) {
        const [ax, ay] = t.from; const [bx, by] = t.to;
        const mx = (ax + bx) / 2; const my = (ay + by) / 2 - Math.min(120, Math.hypot(bx - ax, by - ay) * .18);
        el('path', { d: `M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`, class: 'tm-throw' }, throws);
      }
      // Grenades et cibles
      const utility = this.layers.utility; utility.replaceChildren();
      for (const t of v.targets) {
        const g = el('g', { class: 'tm-target', transform: `translate(${t.x} ${t.y})` }, utility);
        el('circle', { r: 30 }, g); el('path', { d: 'M-40 0h22M18 0h22M0-40v22M0 18v22' }, g);
      }
      const all = (key, extra) => [...v[key], ...(extra || [])];
      for (const s of all('smokes', this.custom.smokes)) this.drawSmoke(utility, s);
      for (const m of all('molotovs', this.custom.molotovs)) this.drawMolotov(utility, m);
      for (const f of all('flashes', this.custom.flashes)) this.drawFlash(utility, f);
      // Bombe
      const bomb = this.layers.bomb; bomb.replaceChildren();
      if (v.bomb) {
        const g = el('g', { class: `tm-bomb${v.bomb.planted ? ' planted' : ''}`, transform: `translate(${v.bomb.x} ${v.bomb.y})` }, bomb);
        el('circle', { r: 30, class: 'tm-bomb-pulse' }, g);
        el('rect', { x: -19, y: -13, width: 38, height: 26, rx: 4 }, g);
        el('text', { 'text-anchor': 'middle', dy: '7' }, g).textContent = 'C4';
      }
      if (v.callout) {
        const g = el('g', { class: 'tm-callout', transform: `translate(${v.callout.x} ${v.callout.y})` }, bomb);
        const width = Math.max(240, v.callout.text.length * 13.5);
        el('rect', { x: -width - 30, y: -118, width, height: 58, rx: 10 }, g);
        el('path', { d: 'M-60 -60 -24 -24 -90 -60Z' }, g);
        el('text', { x: -width / 2 - 30, y: -80, 'text-anchor': 'middle' }, g).textContent = v.callout.text;
      }
      this.renderMarkers();
      this.syncLegend();
    }
    drawSmoke(layer, s) {
      const g = el('g', { class: 'tm-smoke', transform: `translate(${s.x} ${s.y})` }, layer);
      el('circle', { r: 40, fill: `url(#${this.id}-smoke)` }, g);
      el('circle', { r: 34, class: 'tm-smoke-ring' }, g);
      if (s.label) el('text', { 'text-anchor': 'middle', dy: '6' }, g).textContent = s.label.toUpperCase();
    }
    drawFlash(layer, f) {
      const g = el('g', { class: 'tm-flash', transform: `translate(${f.x} ${f.y})` }, layer);
      el('path', { d: 'M0-34 8-10 32-14 14 4 26 28 0 16-26 28-14 4-32-14-8-10Z' }, g);
      el('circle', { r: 7 }, g);
    }
    drawMolotov(layer, m) {
      const g = el('g', { class: 'tm-molotov', transform: `translate(${m.x} ${m.y})` }, layer);
      el('circle', { r: 36, fill: `url(#${this.id}-fire)` }, g);
      el('path', { d: 'M0-20c10 10 14 18 8 28-4 6-12 7-16 2-5-6-2-12 2-16 0 6 4 8 6 5 2-5-4-10 0-19Z' }, g);
      if (m.label) el('text', { 'text-anchor': 'middle', dy: '56' }, g).textContent = m.label.toUpperCase();
    }
    renderMarkers() {
      const layer = this.layers.markers;
      const v = this.visual;
      const existing = new Map([...layer.querySelectorAll('.tm-player')].map(node => [node.dataset.id, node]));
      for (const [id, p] of Object.entries(this.players)) {
        let g = existing.get(id);
        if (!g) {
          g = el('g', { class: `tm-player ${p.team}`, 'data-id': id }, layer);
          el('circle', { r: 24, class: 'tm-halo' }, g);
          el('circle', { r: 19, class: 'tm-dot' }, g);
          el('text', { class: 'tm-num', 'text-anchor': 'middle', dy: '7' }, g).textContent = p.num === '' ? p.label : String(p.num);
          const role = el('g', { class: 'tm-role', transform: 'translate(0 -40)' }, g);
          el('rect', { x: -22, y: -14, width: 44, height: 24, rx: 5 }, role);
          el('text', { 'text-anchor': 'middle', dy: '4' }, role);
          const bombBadge = el('g', { class: 'tm-carrier', transform: 'translate(24 18)' }, g);
          el('rect', { x: -14, y: -10, width: 28, height: 20, rx: 4 }, bombBadge);
          el('text', { 'text-anchor': 'middle', dy: '5' }, bombBadge).textContent = 'C4';
          if (this.mode === 'sandbox' || this.mode === 'rotation') {
            g.setAttribute('tabindex', '0');
            g.setAttribute('role', 'button');
          }
        }
        existing.delete(id);
        g.setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`);
        const roleText = p.role && p.role !== 'C4' ? (ROLE_SHORT[p.role] || '') : '';
        g.querySelector('.tm-role').style.display = roleText ? '' : 'none';
        g.querySelector('.tm-role text').textContent = roleText;
        g.querySelector('.tm-carrier').style.display = p.bomb ? '' : 'none';
        g.classList.toggle('selected', this.selected === id);
        g.classList.toggle('defusing', v.defuse === id);
        if (g.hasAttribute('tabindex')) {
          const team = p.team === 'ct' ? 'Défenseur' : 'Attaquant';
          g.setAttribute('aria-label', `${team} ${p.num}${p.role ? `, rôle ${p.role}` : ''}${p.bomb ? ', porte la bombe' : ''}. Flèches pour déplacer.`);
        }
      }
      for (const node of existing.values()) node.remove();
      // Informations adverses : confirmées (losange) ou supposées (point d'interrogation).
      layer.querySelectorAll('.tm-seen, .tm-unknown').forEach(node => node.remove());
      for (const s of v.seen) {
        const g = el('g', { class: 'tm-seen', transform: `translate(${s.x} ${s.y})` }, layer);
        el('path', { d: 'M0-24 24 0 0 24-24 0Z' }, g);
        el('text', { 'text-anchor': 'middle', dy: '7' }, g).textContent = s.text || '!';
      }
      for (const u of v.unknown) {
        const g = el('g', { class: 'tm-unknown', transform: `translate(${u.x} ${u.y})` }, layer);
        el('circle', { r: 21 }, g);
        el('text', { 'text-anchor': 'middle', dy: '8' }, g).textContent = '?';
      }
    }

    /* Légende ---------------------------------------------------------- */
    syncLegend() {
      const legend = this.root.querySelector('.tm-legend');
      if (!legend) return;
      const v = this.visual;
      const items = [];
      const teams = new Set(Object.values(this.players).map(p => p.team));
      if (teams.has('ct')) items.push(['ct', 'Défenseur (CT)']);
      if (teams.has('t')) items.push(['t', 'Attaquant (T)']);
      if (v.seen.length) items.push(['seen', 'Adversaire vu (information confirmée)']);
      if (v.unknown.length) items.push(['unknown', 'Position adverse inconnue (hypothèse)']);
      if (v.sights.length) items.push(['sight', 'Ligne de vision']);
      if (v.sights.some(s => s.blocked)) items.push(['blocked', 'Ligne de vision coupée']);
      if (v.routes.length || this.custom.routes.length || this.showBaseRoutes) items.push(['route', 'Trajectoire']);
      if (v.smokes.length || this.custom.smokes.length) items.push(['smoke', 'Smoke']);
      if (v.flashes.length || this.custom.flashes.length) items.push(['flash', 'Flashbang']);
      if (v.molotovs.length || this.custom.molotovs.length) items.push(['molotov', 'Molotov / incendiaire']);
      if (v.bomb || Object.values(this.players).some(p => p.bomb)) items.push(['bomb', 'Bombe (C4)']);
      if (Object.values(this.players).some(p => p.role)) items.push(['role', 'E entry · TR trade · S support']);
      legend.replaceChildren(...items.map(([key, text]) => {
        const li = html('li', { class: `lg-${key}` });
        li.append(html('i', { 'aria-hidden': 'true' }), html('span', {}, text));
        return li;
      }));
    }

    /* Interactions ----------------------------------------------------- */
    toSvg(event) {
      const matrix = this.svg.getScreenCTM();
      if (!matrix) return [0, 0];
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      return [point.x, point.y];
    }
    bindPointer() {
      const svg = this.svg;
      let drag = null;
      svg.addEventListener('pointerdown', event => {
        if (event.button !== undefined && event.button > 0) return;
        const marker = event.target.closest('.tm-player');
        const draggable = marker && (this.mode === 'sandbox' || this.mode === 'rotation');
        if (this.tool && this.mode === 'sandbox' && !marker) {
          event.preventDefault();
          this.useTool(this.toSvg(event));
          return;
        }
        if (!draggable) return;
        event.preventDefault();
        const id = marker.dataset.id;
        this.select(id);
        const [x, y] = this.toSvg(event);
        const p = this.players[id];
        drag = { id, dx: p.x - x, dy: p.y - y, pointer: event.pointerId, moved: false };
        svg.setPointerCapture(event.pointerId);
        marker.classList.add('dragging');
      });
      svg.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.pointer) return;
        const [x, y] = this.toSvg(event);
        const p = this.players[drag.id];
        p.x = Math.max(20, Math.min(1004, x + drag.dx));
        p.y = Math.max(20, Math.min(1004, y + drag.dy));
        drag.moved = true;
        this.renderMarkers();
      });
      const end = event => {
        if (!drag || event.pointerId !== drag.pointer) return;
        const p = this.players[drag.id];
        [p.x, p.y] = snap(p.x, p.y);
        this.renderMarkers();
        this.svg.querySelector(`.tm-player[data-id="${drag.id}"]`)?.classList.remove('dragging');
        if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
        drag = null;
      };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
      svg.addEventListener('dblclick', event => { if (this.tool === 'route') { event.preventDefault(); this.finishRoute(); } });
      // Alternative clavier au glisser-déposer.
      svg.addEventListener('keydown', event => {
        const marker = event.target.closest && event.target.closest('.tm-player');
        if (!marker || !marker.hasAttribute('tabindex')) return;
        const step = event.shiftKey ? 32 : 8;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const id = marker.dataset.id;
        if (moves[event.key]) {
          event.preventDefault(); event.stopPropagation();
          const p = this.players[id];
          const nx = Math.max(20, Math.min(1004, p.x + moves[event.key][0])); const ny = Math.max(20, Math.min(1004, p.y + moves[event.key][1]));
          if (walkable(nx, ny)) { p.x = nx; p.y = ny; this.renderMarkers(); }
          this.svg.querySelector(`.tm-player[data-id="${id}"]`)?.focus();
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); event.stopPropagation();
          this.select(this.selected === id ? null : id);
        }
      });
      svg.addEventListener('focusin', event => {
        const marker = event.target.closest && event.target.closest('.tm-player');
        if (marker && this.mode === 'sandbox') this.select(marker.dataset.id, false);
      });
    }
    select(id, rerender = true) {
      this.selected = id;
      if (rerender) this.renderMarkers();
      else this.svg.querySelectorAll('.tm-player').forEach(node => node.classList.toggle('selected', node.dataset.id === id));
      const info = this.root.querySelector('.tm-selection');
      if (info) {
        const p = id && this.players[id];
        info.textContent = p ? `Sélection : T${p.num}${p.role ? ` · ${p.role}` : ''}${p.bomb ? ' · porte la bombe' : ''}` : 'Sélection : aucun joueur';
      }
    }
    pickZone(id) {
      if (this.mode === 'explore') {
        this.highlight = this.highlight === id ? null : id;
        this.render();
        const zone = zoneById(id);
        this.say(this.highlight ? `Zone mise en évidence : ${zone.name}.` : 'Aucune zone mise en évidence.');
        this.root.querySelectorAll('[data-highlight]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.highlight === this.highlight)));
        return;
      }
      this.root.dispatchEvent(new CustomEvent('tm:pick', { detail: { zone: id, name: zoneById(id).name } }));
    }
    flashZone(id, ok) {
      const poly = this.layers.zones.querySelector(`[data-zone="${id}"]`);
      if (!poly) return;
      poly.classList.remove('ok', 'ko');
      void poly.getBBox();
      poly.classList.add(ok ? 'ok' : 'ko');
    }
    markFound(id) {
      const poly = this.layers.zones.querySelector(`[data-zone="${id}"]`);
      if (poly) poly.classList.add('found');
      const label = DUST2.labels.find(l => l.id === id);
      if (label) { this.labelsShown.add(id); this.drawLabels(); }
    }
    clearFound() {
      this.layers.zones.querySelectorAll('.found, .ok, .ko').forEach(n => n.classList.remove('found', 'ok', 'ko'));
      this.labelsShown.clear(); this.drawLabels();
    }
    say(message) { if (this.status) this.status.textContent = message; }

    /* Atelier (mode sandbox) ------------------------------------------- */
    useTool(point) {
      const [x, y] = point;
      const limits = { smokes: 2, flashes: 2, molotovs: 1 };
      const map = { smoke: 'smokes', flash: 'flashes', molotov: 'molotovs' };
      if (this.tool === 'route') {
        if (!this.drawing) this.drawing = { pts: [], team: 't' };
        this.drawing.pts.push([Math.round(x), Math.round(y)]);
        this.custom.routes = this.custom.routes.filter(r => r !== this.drawing);
        this.custom.routes.push(this.drawing);
        this.render();
        this.say(`Itinéraire : ${this.drawing.pts.length} point(s). Double-cliquez ou « Terminer le trajet ».`);
        return;
      }
      const key = map[this.tool];
      if (!key) return;
      if (this.custom[key].length >= limits[key]) { this.say(`Limite atteinte pour cette grenade (${limits[key]}).`); return; }
      this.custom[key].push({ x: Math.round(x), y: Math.round(y) });
      this.render();
      this.say(`${this.tool === 'smoke' ? 'Smoke' : this.tool === 'flash' ? 'Flashbang' : 'Molotov'} placée. Restant : ${limits[key] - this.custom[key].length}.`);
      this.syncInventory();
    }
    finishRoute() {
      if (this.drawing && this.drawing.pts.length < 2) this.custom.routes = this.custom.routes.filter(r => r !== this.drawing);
      this.drawing = null;
      this.render();
      this.say('Trajet terminé.');
    }
    setTool(tool) {
      if (this.tool === 'route' && tool !== 'route') this.finishRoute();
      this.tool = this.tool === tool ? null : tool;
      this.root.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === this.tool)));
      this.svg.classList.toggle('placing', Boolean(this.tool));
      const help = { smoke: 'Cliquez sur la carte pour placer une smoke.', flash: 'Cliquez sur la carte pour placer une flashbang.', molotov: 'Cliquez sur la carte pour placer la Molotov.', route: 'Cliquez point par point, puis double-cliquez pour terminer.' };
      this.say(this.tool ? help[this.tool] : 'Outil désactivé.');
    }
    syncInventory() {
      const counts = { smoke: 2 - this.custom.smokes.length, flash: 2 - this.custom.flashes.length, molotov: 1 - this.custom.molotovs.length };
      this.root.querySelectorAll('[data-tool]').forEach(b => {
        const left = counts[b.dataset.tool];
        const badge = b.querySelector('em');
        if (badge && left !== undefined) badge.textContent = `×${left}`;
      });
    }
    assignRole(role) {
      if (!this.selected) { this.say('Sélectionnez d’abord un joueur (clic ou Tab).'); return; }
      const p = this.players[this.selected];
      if (role === 'C4') {
        for (const q of Object.values(this.players)) q.bomb = false;
        p.bomb = true;
      } else p.role = p.role === role ? '' : role;
      this.renderMarkers(); this.syncLegend(); this.select(this.selected);
    }
    presetRoute(name) {
      const route = DUST2.routes[name];
      if (!route) return;
      this.custom.routes.push({ pts: route.pts, team: route.team, label: '' });
      this.render();
      this.say(`Itinéraire ajouté : ${route.name}.`);
    }
    deleteLast() {
      if (this.selected) {
        const p = this.players[this.selected];
        if (p.role || p.bomb) { p.role = ''; p.bomb = false; this.renderMarkers(); this.select(this.selected); this.say('Rôle retiré.'); return; }
      }
      const order = ['routes', 'molotovs', 'flashes', 'smokes'];
      for (const key of order) if (this.custom[key].length) { this.custom[key].pop(); this.render(); this.syncInventory(); this.say('Dernier élément supprimé.'); return; }
      this.say('Rien à supprimer.');
    }

    /* Commandes HTML ---------------------------------------------------- */
    bindControls() {
      const root = this.root;
      root.querySelectorAll('[data-tm]').forEach(button => {
        if (!button.hasAttribute('type')) button.setAttribute('type', 'button');
        button.addEventListener('click', () => {
          const action = button.dataset.tm;
          if (action === 'next') { this.pause(); this.next(); }
          else if (action === 'prev') this.prev();
          else if (action === 'play') this.playing ? this.pause() : this.play();
          else if (action === 'reset') { this.reset(); this.syncInventory(); this.select(null); this.say('Carte réinitialisée.'); }
          else if (action === 'solution') { this.pause(); this.goTo(Number(button.dataset.step || this.scenario.steps.length - 1)); }
          else if (action === 'reveal-labels') { this.labelStep = (this.labelStep || 0) + 1; this.revealLabels(); }
          else if (action === 'finish-route') this.finishRoute();
          else if (action === 'delete') this.deleteLast();
        });
      });
      root.querySelectorAll('[data-layer]').forEach(input => {
        const name = input.dataset.layer;
        input.checked = !this.hidden.has(name);
        this.applyLayer(name, input.checked);
        input.addEventListener('change', () => {
          // « Noms » coché alors qu'aucun nom n'a encore été révélé : on affiche les zones principales.
          if (name === 'labels' && input.checked && !this.labelsShown.size) this.setLabels(DUST2.labels.filter(l => l.main).map(l => l.id));
          this.applyLayer(name, input.checked);
        });
      });
      root.querySelectorAll('[data-highlight]').forEach(button => {
        button.setAttribute('type', 'button');
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => this.pickZone(button.dataset.highlight));
      });
      root.querySelectorAll('[data-tool]').forEach(button => {
        button.setAttribute('type', 'button');
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => this.setTool(button.dataset.tool));
      });
      root.querySelectorAll('[data-role]').forEach(button => {
        button.setAttribute('type', 'button');
        button.addEventListener('click', () => this.assignRole(button.dataset.role));
      });
      root.querySelectorAll('[data-route]').forEach(button => {
        button.setAttribute('type', 'button');
        button.addEventListener('click', () => this.presetRoute(button.dataset.route));
      });
      root.querySelectorAll('[data-base-routes]').forEach(input => {
        input.addEventListener('change', () => { this.showBaseRoutes = input.checked; this.render(); });
      });
    }
    revealLabels() {
      const order = DUST2.labels.filter(l => l.main).map(l => l.id);
      const extra = DUST2.labels.filter(l => !l.main).map(l => l.id);
      const all = [...order, ...extra];
      const count = this.labelStep;
      if (count > all.length) { this.labelStep = 0; this.setLabels([]); this.say('Noms masqués.'); return; }
      this.setLabels(all.slice(0, count));
      const last = DUST2.labels.find(l => l.id === all[count - 1]);
      this.say(`${count} / ${all.length} — ${last.text}`);
      const toggle = this.root.querySelector('[data-layer="labels"]');
      if (toggle && !toggle.checked) { toggle.checked = true; this.applyLayer('labels', true); }
    }
    applyLayer(name, visible) {
      const groups = { zones: ['zones', 'hits'], areas: ['areas'], sights: ['sights'], routes: ['routes', 'throws'], utility: ['utility'], labels: ['labels'], markers: ['markers', 'bomb'] }[name] || [name];
      groups.forEach(g => this.layers[g] && this.layers[g].classList.toggle('is-hidden', !visible));
    }
    syncControls() {
      const root = this.root;
      const total = this.scenario.steps.length;
      root.querySelectorAll('[data-tm="prev"]').forEach(b => { b.disabled = this.stepIndex === 0; });
      root.querySelectorAll('[data-tm="next"]').forEach(b => { b.disabled = this.stepIndex >= total - 1; });
      root.querySelectorAll('[data-tm="play"]').forEach(b => {
        b.setAttribute('aria-pressed', String(this.playing));
        b.textContent = this.playing ? 'Pause' : 'Lecture';
      });
      const counter = root.querySelector('.tm-step');
      if (counter) {
        const step = this.scenario.steps[this.stepIndex];
        counter.textContent = `${this.stepIndex} / ${total - 1} · ${step.label}`;
      }
      root.querySelectorAll('.tm-steps li').forEach((li, i) => li.classList.toggle('done', i <= this.stepIndex));
    }
  }
  TacticalMap.instances = [];
  TacticalMap.DUST2 = DUST2;
  TacticalMap.SCENARIOS = SCENARIOS;
  TacticalMap.walkable = walkable;
  window.TacticalMap = TacticalMap;

  function init() {
    document.querySelectorAll('[data-map]').forEach(root => { if (!root.tacticalMap) root.tacticalMap = new TacticalMap(root); });
  }
  // Fige les animations des cartes qui ne sont plus à l'écran.
  document.addEventListener('deck:slidechange', event => {
    for (const map of TacticalMap.instances) {
      const slide = map.root.closest('.slide');
      if (slide && slide !== event.detail.slide) map.sleep();
    }
  });
  // Impression : les démonstrations sont figées sur leur dernière étape, la carte
  // d'exploration affiche les noms principaux. Les activités gardent leur état.
  const printState = new Map();
  window.addEventListener('beforeprint', () => {
    for (const map of TacticalMap.instances) {
      map.pause();
      if (map.mode === 'scenario') { printState.set(map, map.stepIndex); map.goTo(map.scenario.steps.length - 1, false); }
      if (map.mode === 'explore' && !map.labelsShown.size) { printState.set(map, 'labels'); map.setLabels(DUST2.labels.filter(l => l.main).map(l => l.id)); map.applyLayer('labels', true); }
    }
  });
  window.addEventListener('afterprint', () => {
    for (const [map, value] of printState) {
      if (value === 'labels') { map.setLabels([]); }
      else map.goTo(value, false);
    }
    printState.clear();
  });
  init();
})();
