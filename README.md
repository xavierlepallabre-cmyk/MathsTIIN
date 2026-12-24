# Maths TIIN v0.9.0

Petite PWA d'entraînement en mathématiques pour les apprentis de Bac Pro TIIN.

## Objectif

Permettre un entraînement court, progressif et autonome sur les outils mathématiques réellement mobilisés en Bac Pro TIIN : calcul numérique, nombres relatifs, fractions, puissances de 10, conversions, proportionnalité, pourcentages, formules, équations, géométrie, Pythagore/trigonométrie et lecture de données.

## Nouveautés v0.9.0

- **Accueil évolutif** (`paliers.js`) : une seule action conseillée, puis quatre paliers repliables. Seul le palier en cours est ouvert.
- Un thème est acquis à 60 % au niveau 1, ou s'il est réussi au dernier test de départ. Un palier est acquis quand tous ses thèmes le sont ; il le reste ensuite.
- Activités affichées peu à peu : séries, puis échauffement (palier 2), calcul mental (palier 3), problèmes complets (palier 4).
- **Rien n'est verrouillé** : les menus Exercices et Cours restent complets, et « Tout afficher » montre tout l'accueil (choix gardé sur l'appareil).
- L'accueil suit la progression enregistrée sur l'appareil.

## Nouveautés v0.8.0

- **Nouveau thème « Statistiques et probabilités »** : moyenne (simple et pondérée), médiane, étendue, fréquence, valeur aberrante, probabilité, événement contraire, événements indépendants. 16 modèles d'énoncés avec leurs erreurs classiques, fiche de cours, schéma à manipuler (valeur extrême, fréquence et probabilité) et 5 formats interactifs.
- Les codes de série créés avec la v0.7.0 restent valables.
- Mesures et probabilités de panne sont fictives.

## Nouveautés v0.7.0

- **Séries** (`series.js`) : l'enseignant choisit thèmes, niveaux, nombre de questions, aide ou non, mêmes valeurs ou valeurs différentes. Un QR code et un code de 10 caractères donnent la série à tout le groupe. Corrigé disponible sur l'appareil qui a préparé la série.
- Le code contient toute la série : aucun serveur, aucun nom, aucun résultat transmis. Fonctionne sans Internet si l'application est déjà installée ou déjà ouverte une fois sur l'appareil.
- Reprise après une coupure (même onglet), bilan à montrer ou à copier.
- **Important** : si les énoncés de `exercises.js` changent, augmenter `GEN` dans `series.js`. Les anciens codes sont alors refusés au lieu de donner d'autres questions.
- QR code : bibliothèque [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4 de Kazuhiko Arase, licence MIT (`qrcode.js`).

## Nouveautés v0.6.0

- **Nouveau thème « Radioprotection »** : dose et temps, loi en 1/d² (source ponctuelle) et en 1/d (source linéaire), écrans (CDA, CDD), période radioactive. 15 modèles d'énoncés avec leurs erreurs classiques, fiche de cours, schéma à manipuler (distance, écran, durée, décroissance) et 5 formats interactifs.
- **Boîte à outils** : trois formules ajoutées (distance, écran, décroissance).
- Débits de dose, épaisseurs de CDA et périodes sont fictifs.

## Nouveautés v0.5.0

- **Explication de l'erreur** : chaque énoncé de calcul connaît ses erreurs classiques (diamètre à la place du rayon, unité oubliée, produit en croix inversé…). À défaut, l'application repère un signe inversé, un facteur 10, 100, 1 000…, un facteur 60 ou un arrondi trop précoce. Dans `exercises.js`, ces pièges sont dans `tr:[[valeur fausse, message]]`.
- **Problèmes complets** (`problemes.js`) : 8 situations professionnelles en 4 questions enchaînées, avec indices, corrections et page de synthèse reliant les maths au métier. Toutes les valeurs, seuils et objectifs sont fictifs. Chaque réponse compte au niveau 3 du thème concerné.

## Corrections v0.4.5

- **Téléphone** : les fiches de cours ne débordent plus de l'écran ; le choix du thème, du niveau et du format est replié pour laisser la place à la question.
- **Maîtrise par niveau** : thème = 40 % niveau 1 + 30 % niveau 2 + 30 % niveau 3. Aucun gain si la correction était affichée. Niveau global calculé sur les 13 thèmes.
- **Niveau conseillé** : « S'entraîner » ouvre le premier niveau non acquis (moins de 60 %).
- **Test de départ** : une saisie illisible n'est plus comptée fausse, bouton « Je ne sais pas », liste complète des thèmes à retravailler.
- **Style impersonnel** : consignes à l'infinitif.
- La progression déjà enregistrée est convertie automatiquement.

## Nouveautés v0.4 — points de difficulté

Ajouts ciblés sur les questions les moins réussies du test de positionnement national de seconde professionnelle (DEPP, 2025) :

- **Nouveau thème « Décimaux et droite graduée »** (placé après Fractions) : fraction ↔ décimal (0,7 = 7/10), comparaison de décimaux (0,8 > 0,75), lecture d’une graduation, zoom entre deux décimaux, lecture de manomètre, radiamètre analogique et jauge de cuve. Fiche de cours, schéma manipulable et exercices interactifs.
- **Nouveau format « Repérer les données utiles »** : énoncé en environnement nucléaire avec des informations parasites ; l’élève sélectionne seulement les données nécessaires au calcul.
- **Exercices ciblés** : règle des signes sur trois facteurs, carré ≠ double (a², 7², E = k × a²), substitution dans la formule du volume d’un cône.
- Signe moins typographique (−) dans tous les énoncés.

## Nouveautés v0.3 — interactivité

- **Schémas à manipuler** dans chaque fiche de cours (`sims.js`) : curseurs et boutons qui recalculent en direct (cuve fractionnée, droite graduée, convertisseur de préfixes, débit de pompe, dose = débit × temps, triangle de la loi d’Ohm, balance d’équation, cuve cylindrique, triangle rectangle déformable, curseurs sur une courbe).
- **Nouveaux formats d’exercices** (`interactifs.js`) : trouver l’erreur, remettre dans l’ordre, toucher le schéma, choisir la bonne réponse. Sélecteur « Format » : mélange, calcul ou interactif.
- **Correction animée** : les étapes de la correction apparaissent une à une.
- **Défis** (`outils.js`) : calcul mental en 60 s avec record sur l’appareil, échauffement de 5 exercices.
- **Boîte à outils** accessible partout : convertisseur (longueur, surface, volume, débit, temps, dose, débit de dose, activité, puissance, pression) et calculatrice de formules.
- **Mode tableau** pour la projection en classe (plein écran, gros caractères).
- Les situations professionnelles sont désormais présentées comme « en environnement nucléaire ».

## Nouveautés v0.2

- Onglet **Cours en images** : une fiche par thème avec schéma, « à retenir », méthode, exemple résolu à dévoiler étape par étape, piège classique et application en environnement nucléaire.
- Boutons « Revoir le cours » depuis un exercice et « Cours » depuis le parcours.
- 2 à 3 types d'énoncés par thème et par niveau (dépression des locaux, dose prévisionnelle, activité en Bq, section de tuyauterie, élingue, diagramme d'interventions…).

## Fonctionnement

- 15 thèmes ;
- 3 niveaux : base, calculs, environnement nucléaire ;
- valeurs aléatoires pour éviter l'apprentissage par cœur ;
- indices progressifs et correction détaillée ;
- test de départ de 15 questions ;
- progression enregistrée uniquement dans `localStorage` ;
- aucun compte, nom d'apprenti ou donnée distante ;
- fonctionnement hors ligne après la première visite grâce au service worker ;
- mode clair/sombre ;
- responsive téléphone / tablette / ordinateur.

## Saisie des réponses

Formats acceptés : `12,5` · `-4.2` · `3/4` · `1e-3` · `2,5×10^-3` · `10^-6`. Les résultats entiers doivent être exacts ; pour les autres, un écart de 1 % ou un arrondi correct (au moins 2 chiffres significatifs) est accepté.

## Tests

```bash
node test-exercises.cjs
```

Génère 7 200 exercices numériques et plus de 4 000 exercices interactifs, et vérifie que chaque bonne réponse est acceptée, qu'une erreur d'une unité ou un « 0 » est refusé, et que les formats de saisie sont bien lus.

## Publication

Le dossier peut être publié tel quel sur GitHub Pages. Aucun build n'est nécessaire.

Pour tester localement :

```bash
python -m http.server 8000
```

puis ouvrir `http://localhost:8000`.

## Identité visuelle

Le système graphique reprend volontairement les codes de Nucléa TIIN : bleu `#1A3C89`, orange `#F18A52`, surfaces claires, cartes et mode sombre. La pile de polices privilégie Lexend si elle est déjà disponible sur l’appareil, avec une police système de repli. Aucun fichier de police externe n’est nécessaire.

## Données de progression

La maîtrise affichée est un indicateur d'entraînement, pas une note scolaire. Une bonne réponse fait progresser le niveau travaillé et les niveaux inférieurs ; une erreur fait légèrement redescendre le niveau travaillé. Le bilan peut être copié en texte pour être transmis volontairement à l'enseignant.

---

**Conception originale : Xavier Le Pallabre**
Ressource pédagogique développée à titre personnel, avec l'assistance d'outils d'intelligence artificielle.
© 2026 Xavier Le Pallabre — Attribution de l'auteur original à conserver lors des réutilisations et adaptations, conformément à la licence applicable ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)).
