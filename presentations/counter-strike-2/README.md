# Counter-Strike 2 — De débutant à coéquipier

Formation interactive de 45 minutes (ENSAR — Ingénierie de formation, A3, 2026-2027).
HTML, CSS, JavaScript et SVG uniquement : aucune dépendance, aucun réseau, fonctionne aussi en `file://`.

> Ce fichier `.md` n'est pas publié par `scripts/build_catalog.py` (extension non autorisée) : il sert aux mainteneurs.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Diaporama (39 slides, 4 parties) |
| `style.css` | Direction artistique, mises en page paysage 1600 × 900, portrait 760 × 1180, impression |
| `script.js` | Navigation (reprise de Golden Days), bas de page, chronomètre (touche T), événement `deck:slidechange` |
| `plan.js` | **Seule source** du minutage et de la répartition des formateurs |
| `quiz.js` | Moteur de quiz, banque de questions, stockage local, tableau de bord avant / après |
| `tactical-map.js` | Tableau tactique SVG de Dust II : zones, couches, scénarios animés, marqueurs déplaçables |
| `activities.js` | Sondage, simulateur d'achat, onglets des grenades, démonstrateur, bascule de visée. Objet `ECONOMY` : **seule source des prix** |
| `formateurs.html` | Guide d'animation slide par slide (lien dans « Sources & infos ») |
| `dossier-pedagogique.html` | Fiche pédagogique, scénario 45 min, justification, grille d'évaluation, questionnaires |
| `docs.css` | Style commun des deux documents |
| `assets/` | Images (WebP), radar, icônes, polices locales (OFL), couverture, favicon |

## Modifier

- **Informations académiques** : attributs `data-*` de `<main id="stage">` dans `index.html` (bas de page généré automatiquement), page de garde (slide 1), slide 39, pieds de page des deux documents.
- **Formateurs ou durées** : `plan.js` (`trainer` d'une séquence, `minutes` d'une slide). Le guide vérifie que le total fait 45 minutes et que chaque séquence est cohérente.
- **Prix** : `ECONOMY` dans `activities.js`. Les textes des slides utilisent `data-price` et `data-fullbuy`.
- **Questions** : `BANK` dans `quiz.js`. Les questions communes au diagnostic et au final portent le même code `common` (C1 à C5).
- **Positions sur Dust II** : `DUST2` et `SCENARIOS` dans `tactical-map.js`, coordonnées du radar 1024 × 1024. Chaque trajet doit rester dans les zones praticables (`DUST2.grid`, extrait du canal alpha du radar) : vérifier avec `TacticalMap.walkable(x, y)`.

## Prévisualiser

```sh
# Ouverture directe (hors ligne)
xdg-open presentations/counter-strike-2/index.html

# Serveur statique local
python3 -m http.server 8000 --directory presentations/counter-strike-2

# Catalogue complet (validation des manifestes)
python3 scripts/build_catalog.py --output /tmp/pika-check-counter-strike-2
```

## Données enregistrées

Clés `localStorage` : `pika-ppt.counter-strike-2.v1` (quiz, sondage, mode) et `pika-ppt.counter-strike-2.trainers` (réaffectation ponctuelle des formateurs). Aucune donnée personnelle, aucune requête réseau.

## Droits

Captures, radar, rendus d'armes et icônes : contenus du jeu © Valve Corporation, sans licence ouverte, utilisés à des fins pédagogiques non commerciales sur une plateforme privée authentifiée. Détail des sources dans le panneau « Sources & infos ».
