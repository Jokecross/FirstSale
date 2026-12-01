# FirstSale

SaaS grand public, marché français d'abord. Promesse : **« Crée ta première boutique. Obtiens tes premières ventes. »**

Cible : des débutants (18-30 ans, souvent étudiants ou salariés) qui veulent lancer une boutique en ligne et n'ont jamais vendu. Ils arrivent depuis TikTok et Instagram, donc **sur téléphone** dans la grande majorité des cas.

Lis `docs/PRODUIT.md` avant d'écrire du code, puis `docs/PARCOURS.md` et `docs/CHARTE.md`.

## Ce que le produit fait

1. Le visiteur dit ce qu'il veut vendre (zone de saisie de la page d'accueil).
2. Il répond à des questions courtes (parcours d'entrée).
3. Sa boutique est mise en ligne le jour même.
4. Le produit à vendre est choisi avec lui.
5. Il est accompagné jusqu'à sa première vente, sur l'un des **deux parcours** :
   - **Avec budget pub** : première campagne payante prête à lancer.
   - **Sans budget pub** : ventes par le contenu gratuit (TikTok, Instagram), avec le script du jour et le format à copier.

La question du budget pub oriente vers l'un ou l'autre. Personne n'est refusé.

## Pile technique

Objectif : le meilleur rendu, la meilleure fluidité, un design très propre.

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** pour le style, avec les variables de `design/tokens.css`
- **Motion** (ex Framer Motion) pour les animations et les transitions entre écrans
- **Supabase** : comptes, base de données, stockage
- **Vercel** : hébergement
- Paiement : **à décider** (Whop ou Stripe), voir « Décisions ouvertes »

Installe les dernières versions stables et vérifie la documentation officielle au lieu de te fier à ta mémoire : ces outils changent vite.

## Règles de design

- Mobile d'abord. Chaque écran doit être parfait à 390 px de large, puis s'élargir.
- Fond `#06070C`, texte blanc. Accueil : trois halos colorés flous en bas d'écran (le cercle d'horizon a été retiré le 29/11/2026). Parcours : fond uni. Pas d'autres dégradés décoratifs.
- Un écran = une action. Peu de texte : un titre sur deux lignes maximum, une phrase dessous.
- Une seule police sur tout le site : **Plus Jakarta Sans** (titres, textes, boutons), choisie le 29/11/2026.
- Animations courtes et discrètes (apparition en montant, 0,5 à 0,9 s). Respecter `prefers-reduced-motion`.
- Zones cliquables d'au moins 44 px. Contraste du texte d'au moins 4,5:1.
- Pas d'émojis dans l'interface. Icônes en trait (SVG).
- Les maquettes de `reference/` sont la référence visuelle : reproduis-les fidèlement avant d'inventer.

## Règles de contenu

- Français, tutoiement, phrases courtes, mots simples. Pas de jargon (« SaaS », « ROAS », « funnel ») sans explication.
- **Aucun revenu promis ou estimé** (« tu peux gagner X € par mois »), aucun faux témoignage, aucun faux chiffre d'utilisateurs. Toute illustration de vente est signalée comme un exemple.
- **Pas de faux compte à rebours** ni de fausse réduction.
- Le budget pub nécessaire est annoncé clairement avant le paiement pour le parcours avec publicité.
- Conditions de remboursement et de garantie visibles et lisibles, jamais en petits caractères. La formulation légale (droit de rétractation, case de renoncement pour l'accès immédiat) est à faire valider par un juriste avant la mise en ligne.

## Organisation du dossier

- `docs/PRODUIT.md` : le produit, les deux parcours, les décisions ouvertes
- `docs/PARCOURS.md` : les écrans du parcours d'entrée, avec les textes exacts
- `docs/CHARTE.md` : couleurs, typographie, composants, animations, logo
- `docs/CONCURRENTS.md` : ce que font TrendSaaS, FirstMRR et Slayte
- `design/tokens.css` : variables de couleur, de typo et d'animation
- `brand/` : logo (SVG) et composant `Logo.tsx`
- `reference/landing.html`, `reference/onboarding.html` : maquettes cliquables à ouvrir dans un navigateur
- `PREMIER_PROMPT.md` : le premier message à donner à l'agent

## Première étape de construction

1. Créer le projet Next.js dans ce dossier (sans écraser `docs/`, `brand/`, `design/`, `reference/`).
2. Brancher les polices, `design/tokens.css` et le composant `Logo`.
3. Reproduire la page d'accueil (`reference/landing.html`).
4. Reproduire les cinq premières questions (`reference/onboarding.html`), avec les réponses gardées en mémoire entre les écrans et ce que le visiteur a tapé sur la page d'accueil repris dans la première question.
5. S'arrêter et montrer le résultat avant d'aller plus loin.

Ne branche ni base de données ni paiement avant que les écrans soient validés.
