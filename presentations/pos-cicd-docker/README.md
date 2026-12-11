# Gestion des risques des chaînes CI/CD Docker — POS, état de l’art

Soutenance de mi-parcours du Projet d’Ouverture Scientifique : ENSAR – Université de Poitiers, 3e année Gestion des risques, S9, 2026-2027. Présentation de 14 slides : 12 slides principales pour 10 minutes et 2 slides de références hors temps. Les 20 minutes d’échanges avec le jury suivent. Elle sert à l’oral blanc de décembre 2026, puis à la soutenance de janvier 2027.

## Ouvrir

- **Hors ligne** : double-cliquer sur `index.html`. Polices, schémas et scripts sont locaux.
- **Dans Pika-PPT** : `/presentations/pos-cicd-docker/`, après build et déploiement.

## Présenter

- `←` `→`, Espace, molette ou glissement : navigation. `Début` / `Fin` : première / dernière slide.
- `N` : **fenêtre orateur** dans une fenêtre séparée. Elle affiche les notes, la fenêtre de temps prévue, un chronomètre sur 10:00 et la slide suivante. Il faut autoriser les fenêtres surgissantes. Placer cette fenêtre sur l’écran portable et la présentation en plein écran sur le projecteur.
- `R` : minutage de répétition sur la scène. `S` : sélecteur de slides avec leurs intervalles. `F` : plein écran.
- **Aucune avance automatique.**
- `index.html#9` ouvre directement la slide 9.
- `Ctrl+P` : export PDF, une slide par page en 1600 × 900. Le bas de page est généré et les notes sont masquées.

## Fichiers

```text
index.html          14 slides ; notes orales dans <aside class="notes">, jamais projetées
style.css           direction artistique (bleu nuit, cyan, vert protections, orange menaces)
script.js           navigation, métadonnées, minutage (600 s), fenêtre orateur, bas de page
metadata.js         SEULE source de l’identité : auteur, tuteur, formation, date
presentation.json   manifeste Pika-PPT (date technique de création, pas la date de soutenance)
notes-orales.md     déroulé minuté, repères pour le jury, état de vérification (non publié)
assets/cover.svg    couverture du catalogue
assets/fonts/       Barlow Condensed et DM Sans + licences OFL
```

## Écarts assumés avec `docs/creer-une-presentation.md`

- **Pas de slide de sommaire ni d’ouverture de partie** : le cahier des charges impose exactement 14 slides. L’orientation passe par les onglets de chapitres de la barre du haut, le chapitre courant en bas à gauche et la barre de progression.
- **Pas de slide « Questions » séparée** : « Merci pour votre attention » figure sur la slide 12.
- **Fond sombre sur toutes les slides** : direction artistique demandée.
- **Bas de page** : « Tuteur » remplace « Enseignant ».

## À faire avant l’oral

1. **Oral blanc** : dans `metadata.js`, passer `date` à « Décembre 2026 ». Remettre « Janvier 2027 » pour la soutenance.
2. **Sources** : confirmer sur les documents originaux les points listés dans `notes-orales.md`, section « Vérification des sources ». Les deux principaux sont la version et l’année d’EBIOS RM [1] et les dates exactes des périodes de Mills et al. [8].
3. **Répétition** : faire un passage chronométré avec `R` ou `N`. L’objectif est 10:00 pile.

## Vérifier

```sh
python3 scripts/build_catalog.py --output /tmp/pika-check-pos-cicd-docker   # dossier vide ou inexistant
```
