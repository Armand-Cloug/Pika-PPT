# Notes orales — Gestion des risques des chaînes CI/CD Docker (POS, état de l’art)

ENSAR – Université de Poitiers · 3e année Gestion des risques · Projet SSI · S9 · 2026-2027
Auteur : Armand ZIREG · Tuteur : Marc Parenthoën
Présentation : `index.html` (14 slides : 12 principales + 2 de références hors temps)

> **Fichier de préparation interne.** Le build Pika-PPT ne publie pas les fichiers `.md`. Les mêmes notes sont intégrées à chaque slide et s’affichent dans la **fenêtre orateur** (touche **N**), jamais sur l’écran projeté ni à l’impression.

## Conventions

- **Littérature** (cyan) : résultat publié, toujours suivi de sa référence numérotée.
- **Analyse** (blanc cassé) : analyse critique personnelle du corpus.
- **Hypothèse** (contour pointillé) : hypothèse provisoire, non validée.
- **Envisagé · S10** (gris pointillé) : expérimentation ou livrable prévu, aucun résultat à ce stade.
- **Illustration conceptuelle** (orange pointillé) : schéma explicatif, sans valeur de mesure.
- Rythme visé : environ 110 à 120 mots par minute. Les textes ci-dessous sont un support de répétition, pas un texte à lire.

## Déroulé et minutage

| Slide | Titre | Durée | Intervalle |
| --- | --- | --- | --- |
| 1 | Page de garde | 0:15 | 00:00 – 00:15 |
| 2 | Un outil d’automatisation qui devient un actif critique | 0:45 | 00:15 – 01:00 |
| 3 | Périmètre de l’étude | 0:50 | 01:00 – 01:50 |
| 4 | Constitution du corpus bibliographique | 0:45 | 01:50 – 02:35 |
| 5 | Axe 1 · Évaluer et hiérarchiser les risques | 0:55 | 02:35 – 03:30 |
| 6 | Axe 2 · Les chaînes CI/CD, une surface d’attaque | 1:10 | 03:30 – 04:40 |
| 7 | Axe 3 · Vulnérabilité détectée ≠ risque élevé | 1:05 | 04:40 – 05:45 |
| 8 | Axe 4 · Des protections nécessaires mais partielles | 0:55 | 05:45 – 06:40 |
| 9 | Synthèse critique et verrous | 1:05 | 06:40 – 07:45 |
| 10 | Problématique et hypothèses | 0:50 | 07:45 – 08:35 |
| 11 | Démarche envisagée au S10 | 1:05 | 08:35 – 09:40 |
| 12 | Conclusion et perspectives | 0:20 | 09:40 – 10:00 |
| 13 | Références scientifiques | hors temps | — |
| 14 | Référentiels et guides techniques | hors temps | — |

Total : 600 s pour les douze slides principales. Les 20 minutes d’échanges avec le jury suivent.
Touche **R** : fenêtre prévue et chronomètre sur la scène (pastille orange en cas de retard). Touche **N** : fenêtre orateur. Aucune slide n’avance seule.

## Texte par slide

### 1 · Page de garde — 0:15

Bonjour, je vais vous présenter l’état de l’art de mon projet d’ouverture scientifique consacré à la gestion des risques de cybersécurité des chaînes CI/CD déployant des infrastructures Docker.

### 2 · Un actif critique — 0:45

Dans le cadre de mes activités professionnelles et personnelles, j’utilise régulièrement Docker et des chaînes de déploiement automatisées. Ces mécanismes permettent d’accélérer et de fiabiliser les mises en production.

En contrepartie, ils concentrent des accès particulièrement sensibles. Un pipeline n’est donc pas uniquement un outil de développement : il devient un actif critique du système d’information, capable d’agir directement sur les infrastructures.

### 3 · Périmètre de l’étude — 0:50

Mon périmètre couvre le cheminement du code jusqu’à l’exécution du service conteneurisé. Il comprend les runners, les secrets, les images, les registres et les permissions de déploiement.

L’intérêt est de ne pas considérer chaque composant indépendamment, mais d’étudier les interactions et les chemins de compromission qui peuvent se créer entre eux.

*Les flèches orange sont un exemple conceptuel, pas un résultat expérimental.*

### 4 · Constitution du corpus — 0:45

J’ai constitué un corpus exploratoire de dix références, associant des publications scientifiques et des cadres institutionnels. Le repérage initial a été assisté par une intelligence artificielle, puis les références ont été confrontées aux documents originaux.

J’ai structuré leur analyse en quatre axes complémentaires : l’évaluation des risques, la sécurité des pipelines, la sécurité des conteneurs et les mécanismes de protection.

### 5 · Axe 1 — Évaluer et hiérarchiser les risques — 0:55

Pour aborder le sujet sous l’angle de la gestion des risques, je m’appuie sur EBIOS Risk Manager et sur le NIST SP 800-30. Ces deux références proposent des approches structurées d’évaluation du risque.

EBIOS met notamment l’accent sur les scénarios et les événements redoutés, tandis que le NIST formalise les facteurs de risque et les incertitudes.

Mon objectif n’est pas de remplacer ces méthodes, mais d’en adapter les principes au contexte particulier des chaînes CI/CD.

### 6 · Axe 2 — Les chaînes CI/CD, une surface d’attaque — 1:10

Les travaux de Koishybayev montrent que le problème ne se limite pas aux vulnérabilités du code applicatif. Dans leur corpus, près de 100 % des workflows disposaient de permissions excessives, et presque tous les dépôts utilisaient du code tiers.

Pan et ses coauteurs complètent cette analyse en étudiant les relations entre scripts, secrets et opérations sensibles. Ces résultats illustrent l’importance des privilèges et des dépendances dans la construction des scénarios de compromission.

Il faut toutefois garder à l’esprit que ces observations concernent des échantillons GitHub historiques et ne peuvent pas être généralisées directement à toutes les plateformes actuelles.

### 7 · Axe 3 — Vulnérabilité détectée ≠ risque élevé — 1:05

La sécurité des conteneurs est notamment étudiée par le NIST et par Wong et ses coauteurs, qui proposent une modélisation des menaces fondée sur STRIDE.

L’étude de Mills apporte une dimension quantitative particulièrement intéressante. Sur 380 images étudiées, moins de 1 % des vulnérabilités recensées correspondaient aux critères de risque élevé définis par les auteurs, lorsqu’ils prenaient notamment en compte les conditions d’exploitation.

Ce résultat souligne la nécessité de contextualiser les vulnérabilités. Il ne faut donc pas confondre un résultat de scanner avec une évaluation complète des risques.

### 8 · Axe 4 — Des protections nécessaires mais partielles — 0:55

De nombreuses protections sont documentées, notamment par OWASP et les travaux sur in-toto. Elles couvrent différents objectifs : prévenir les compromissions, détecter les vulnérabilités et garantir l’intégrité de la chaîne logicielle.

Mais l’étude de Zmuda montre aussi les limites des outils évalués : cinq des sept scénarios d’attaque construits par les auteurs n’ont pas été contrés.

Il apparaît donc nécessaire de raisonner en termes de complémentarité et de couverture des protections plutôt qu’en termes d’outil unique.

### 9 · Synthèse critique et verrous — 1:05

En croisant ces quatre axes, je constate que les travaux existants apportent des connaissances complémentaires, mais avec des périmètres et des objectifs différents.

Les méthodes de gestion des risques fournissent un cadre général, les travaux CI/CD décrivent les surfaces d’attaque et les études Docker contextualisent les vulnérabilités. Les protections répondent quant à elles à des scénarios particuliers.

L’enjeu que je retiens est donc de relier ces approches pour établir une priorisation cohérente des mesures à mettre en œuvre.

### 10 · Problématique et hypothèses — 0:50

À partir de ces constats, je conserve ma problématique initiale, centrée sur la hiérarchisation des risques et la priorisation des protections.

Je formule trois hypothèses portant respectivement sur l’intérêt d’une analyse globale de la chaîne, sur la complémentarité des protections et sur la recherche d’un compromis entre sécurité et contraintes opérationnelles.

Ces hypothèses devront être confrontées à des observations et à des expérimentations au semestre suivant.

### 11 · Démarche envisagée au S10 — 1:05

Au semestre 10, je souhaite d’abord modéliser une chaîne de référence et construire une méthode d’évaluation fondée sur les scénarios identifiés.

J’associerai ensuite à ces scénarios des protections techniques, puis j’évaluerai leur mise en œuvre sur des projets dédiés, idéalement sur GitLab et GitHub.

Je comparerai non seulement les bénéfices de sécurité observables, mais aussi les contraintes induites sur l’utilisation et la maintenance des pipelines. Cela doit permettre d’aboutir à des recommandations adaptées aux risques et aux besoins opérationnels.

### 12 · Conclusion et perspectives — 0:20

Pour conclure, mon travail vise à passer d’une accumulation de bonnes pratiques à une démarche argumentée de gestion des risques.

L’objectif du semestre prochain sera de proposer et d’évaluer des recommandations reproductibles conciliant sécurité et efficacité opérationnelle.

## Repères pour les échanges avec le jury

Précisions tirées des publications, à garder en réserve. Ne pas aller au-delà de ce qu’elles disent.

- **« Permissions excessives » [3]** : d’après le résumé de l’article, 99,8 % des workflows disposaient d’un accès en lecture-écriture au dépôt au lieu d’un accès en lecture seule. Le même résumé indique que 97 % des dépôts exécutaient au moins une Action dont l’auteur n’est pas un créateur vérifié.
- **Pan et al. [4]** : 324 672 dépôts exactement, analysés avec l’outil CIAnalyser. Les cinq attaques ont été démontrées dans un environnement isolé. Aucune date de collecte n’a été trouvée dans les parties lues de l’article.
- **Critères de Mills et al. [8]** : le résumé indique que le seuil de moins de 1 % est obtenu en tenant compte du vecteur d’attaque et de la disponibilité d’un exploit public, pour chaque période d’analyse.
- **Zmuda et al. [5]** : la formulation originale du résumé est « fail to mitigate 5 out of the 7 evaluation attacks we created ». Les attaques ont été construites par les auteurs eux-mêmes. Avant de détailler les outils évalués, relire l’article.
- **Wong et al. [7]** : la préprint arXiv 2111.11475 porte un autre titre, *Threat Modeling and Security Analysis of Containers: A Survey*. Citer la version publiée dans *Computers & Security*.
- **Pourquoi pas une revue systématique ?** Au S9, l’objectif est un positionnement argumenté. Le corpus est ciblé et vérifié, sans prétention d’exhaustivité. Les verrous sont présentés comme une synthèse du corpus, pas comme une preuve d’absence de solutions.
- **Usage de l’IA** : elle a servi uniquement au repérage exploratoire. Chaque référence et chaque chiffre a ensuite été contrôlé sur la publication originale.
- **Éthique du S10** : uniquement des projets de test dédiés, sans secret réel ni infrastructure de production.

## Vérification des sources (11/12/2026)

Les PDF originaux n’étaient pas joints à la demande. Les vérifications ont porté sur les pages officielles, les résumés et les versions en accès libre.

| Réf. | Vérifié | Reste à confirmer sur le document original |
| --- | --- | --- |
| [1] | Page ANSSI accessible (« La méthode EBIOS Risk Manager – Le guide ») | **Numéro de version 1.5 et année** : la page ne les affiche pas. À lire sur la couverture du PDF. |
| [2] | Le DOI renvoie bien au PDF du NIST | — |
| [3] | Résumé et BibTeX USENIX : 447 238 workflows, 213 854 dépôts, 99,8 %, 99,7 %, p. 2747–2763 | Section Résultats non relue |
| [4] | Version arXiv : auteurs, revue TDSC 21(1), 324 672 dépôts, cinq études de cas | Pages 403–418 non vues |
| [5] | Résumé : 5 attaques sur 7 non contrées ; SecDev 2025, p. 58–68 | Liste des outils évalués |
| [6] | Le DOI renvoie bien au PDF du NIST | — |
| [7] | Préprint arXiv : auteurs et méthode STRIDE | Métadonnées de la revue (vol. 128, 103140) |
| [8] | Résumé : 380 images, 3 périodes, moins de 1 % à chaque période | **Dates exactes** des périodes (« juillet 2022 – janvier 2023 » vient d’une source secondaire) |
| [9] | Page OWASP en ligne | — |
| [10] | Page USENIX : auteurs, titre, p. 1393–1410 | — |
| [11] | Le DOI renvoie bien au PDF du NIST | — |
