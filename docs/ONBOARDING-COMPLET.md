# Le parcours complet, de la page d'accueil au paiement

Ce document remplace la section « Après la question 5 » de `PARCOURS.md`. Les cinq premières questions ne changent pas.

Les éléments entre crochets, comme [PRIX], sont à fixer par le fondateur. Ne les invente pas.

## Mise à jour du 01/12/2026 : ses visuels et sa première pub avant le paiement (demandée par Martin)

- Dès l'écran « compte » (son produit, son style et sa couleur sont choisis), FirstShop génère **pour lui** 3 visuels à partir de la photo studio de son produit (kie.ai, Nano Banana Edit, environ 0,06 $ par boutique) :
  - son produit **mis en scène** dans l'ambiance de sa boutique ;
  - un **gros plan** ;
  - une image **au format story** (9:16).
  En même temps, les textes de la boutique incluent **le texte de sa première pub** (titre, texte, bouton) et **le script de sa première vidéo** (accroche et 3 plans).
- **Écran 16, « FirstShop crée ta boutique »** : 6 étapes réelles (mise en page, nom et couleurs, textes, fiche produit, **photos produit**, **première pub** ou **première vidéo**). Les 3 visuels apparaissent au fur et à mesure. L'écran attend la fin, 40 s au plus. Mesuré : environ 20 s du compte à la révélation.
- **Écran 17** : la boutique avec **ses** photos (mise en scène et gros plan dans la fiche produit), puis « Ta première pub est prête » ou « Ta première vidéo est prête ».
  - Avec budget : la story est visible en entier ; la publication du fil est floutée et cadenassée.
  - Sans budget : la miniature est visible avec l'accroche ; dans le script, le plan 1 est visible et les plans 2 et 3 sont cadenassés.
  - Le texte cadenassé n'est pas dans la page.
- **Après le paiement, « Ma boutique »** : la pub ou la vidéo est débloquée, avec « Copier le texte » et le téléchargement de chaque visuel.
- Le texte de la pub est posé en HTML sur l'image, jamais écrit par l'IA dans l'image. Aucune promesse de résultat, aucun avis, aucune réduction.

## Mise à jour du 30/11/2026 (validée par Martin)

Le parcours doit donner tellement de valeur avant le prix que l'utilisateur veut aller plus loin : c'est déjà **sa** boutique, il voit ce qui manque, il veut la voir vivre. Sans fausse pression (pas de compte à rebours, pas de faux stock).

- **Phase 3** : un écran de plus après le style, « Donne-lui ta couleur » (6 couleurs adaptées au style, 3 polices : Moderne, Élégante, Douce), avec l'aperçu qui change en direct.
- **Phase 5** : plus d'écran « On construit ta boutique » avant le paiement. L'écran 17 devient « Voici {nom}, {prénom} » : l'aperçu avec un bouton **Téléphone / Ordinateur**, puis « Dès que tu la mets en ligne, on génère » (photos du produit, textes de vente, boutique sur Shopify, étape du jour 1), visibles mais cadenassés.
- **Phase 8** (après le paiement), remplace « C'est en ligne » :
  1. **Génération** : le vrai réglage de sa boutique s'écrit comme du code (son nom, ses couleurs, sa police, son produit), les étapes se cochent, la boutique se monte à côté. La durée suivra la vraie génération (photos IA, textes, envoi sur Shopify).
  2. **Sa boutique** : Téléphone / Ordinateur et un bouton **Publier** qui propose un **lien privé** (tout de suite, pour la montrer, sans paiement possible) ou une **boutique publique** sur Shopify (pour vendre ; les 24 h de la garantie partent de la connexion).
  3. Lien privé → « Montre ta boutique » (story). Boutique publique → l'espace, dont la première étape est « Ouvrir ta boutique sur Shopify ».

## L'idée qui fait payer

Les concurrents font répondre à des questions, affichent un score, puis demandent de payer pour « débloquer un plan ». L'utilisateur paie pour une promesse.

FirstShop fait l'inverse : **l'utilisateur construit sa boutique pendant le parcours** (son style, son nom, son premier produit) et la voit, à son nom, avant l'écran de prix. Il ne paie pas pour une promesse, il paie pour mettre en ligne quelque chose qui existe déjà et qu'il a choisi lui-même.

Cinq principes à respecter sur tous les écrans :

1. **Une question par écran**, une réponse en un geste.
2. **Chaque réponse sert** : elle est reprise plus loin (prénom, niche, budget) ou change ce qui s'affiche.
3. **Un petit retour après certaines réponses**, qui rassure.
4. **La valeur avant le prix** : la boutique est montrée avant de parler d'argent.
5. **La franchise** : pas de revenus estimés, pas de score inventé, pas de compte à rebours. On annonce ce qu'il faudra (du temps, et un budget pub pour le parcours publicité). Dans un marché plein de promesses, c'est ce qui donne confiance.

## Vue d'ensemble

| Phase | Écrans | But |
|---|---|---|
| 0. Accueil | 1 | Faire écrire une première chose |
| 1. Toi | 8 | Engager, récolter de quoi personnaliser |
| 2. Ton point de départ | 3 | Montrer qu'on a compris, annoncer le parcours |
| 3. Ta boutique | 3 | Faire construire : style, nom, produit |
| 4. Ton compte | 1 | Récupérer l'email, « pour sauvegarder ta boutique » |
| 5. La révélation | 2 | Montrer la boutique prête |
| 6. La suite | 2 | Lever les doutes, dire franchement ce qu'il faudra |
| 7. L'offre | 1 | Payer pour mettre en ligne |
| 8. Après le paiement | 2 | Un résultat dans les dix minutes |

Environ 23 écrans. Barre de progression visible du début à la fin, découpée par phase.

---

## Phase 0 — Accueil

Voir `PARCOURS.md`. Ce que le visiteur écrit ou choisit est repris à la question 1.

## Phase 0 bis — Ce qu'il colle sur l'accueil (ajouté le 30/11/2026)

La zone de l'accueil accepte : une idée, une description ou un script, un **lien fournisseur** (AliExpress, Temu, Amazon…) ou une **capture d'écran** de page produit (bouton « Capture », coller, glisser-déposer). C'est le geste des vidéos UGC : « j'ai fait une capture du produit, je l'ai collée dans FirstShop, il m'a fait ma boutique ».

Écran « analyse » (premier écran, seulement s'il a collé quelque chose) : FirstShop lit l'entrée (`/api/analyse`, modèle léger qui sait lire les images) et en tire l'univers, et le produit s'il y en a un (nom, description, 3 points forts, variantes, prix fournisseur s'il est lisible, photo). Aucun chiffre inventé : avis, notes et nombre de ventes de la capture sont ignorés.
- Produit trouvé : « On a trouvé ton produit », prix fournisseur et prix de vente conseillé (environ 2,8 fois le prix d'achat, arrondi à ,90). Son produit passe en premier à l'écran 14 (« Ton produit »), avec 2 alternatives du catalogue, et sa boutique est construite avec (photo, textes).
- Idée : « Ton univers : … ». Rien d'exploitable ou lien illisible : on le guide avec les questions.
- Les liens ne sont ouverts que sur une liste de sites marchands connus (sécurité).

À venir : photo studio propre générée à partir de sa capture (Nano Banana) et enregistrement de l'entrée dans Supabase au moment du compte.

## Phase 1 — Toi

Questions 1 à 5 : voir `PARCOURS.md` (ce que tu veux vendre, déjà vendu en ligne, budget pub, temps par semaine, prénom).

### 6. {Prénom}, qu'est-ce que tu veux avoir dans 30 jours ?

Aide : « Choisis un objectif. On construit ton parcours pour l'atteindre. »

| Réponse | Message affiché |
|---|---|
| Ma boutique en ligne | C'est fait dès aujourd'hui. On visera ta première vente ensuite. |
| Ma première vente | C'est exactement ce pour quoi FirstShop existe. |
| Mes 10 premières ventes | Ambitieux et faisable : on commence par la première. |
| Je veux surtout apprendre | Tu apprendras en faisant, une étape à la fois. |

### 6 bis. À terme, tu aimerais gagner combien par mois ? (ajoutée le 30/11/2026)

Aide : « Juste pour savoir où tu veux aller. On ne promet aucun montant : tout commence par ta première vente. »
Réponses : quelques centaines d'euros · entre 500 et 1 500 € · entre 1 500 et 3 000 € · plus de 3 000 € · je veux surtout essayer.
Usage : son cap, rappelé à l'écran 10 (« Ton cap à terme : … On y va une vente à la fois ») et transmis au coach, qui ne doit jamais le promettre ni l'estimer. Aucun écran ne calcule ni n'annonce de revenu.

### 7. Pourquoi tu veux te lancer ?

Aide : « Il n'y a pas de bonne réponse, c'est pour te parler de ce qui compte pour toi. »

Réponses : Un revenu en plus · Ne plus dépendre d'un patron · Être libre de mon temps · Me prouver que j'en suis capable · Autre

La réponse est reprise dans l'écran de profil et dans les emails de relance.

### 8. Qu'est-ce qui t'a retenu jusqu'ici ?

Aide : « Plusieurs réponses possibles. »

| Réponse | Ce qu'on affichera dans son profil |
|---|---|
| Je ne sais pas par où commencer | Un parcours qui te dit quoi faire chaque jour |
| J'ai peur de perdre de l'argent | On te dit avant de commencer ce qu'il faut prévoir, et rien de plus |
| Je n'ai pas le temps | Des étapes courtes, adaptées à tes {heures} par semaine |
| J'ai essayé seul et j'ai abandonné | Un coach qui te débloque dès que tu coinces |
| Je n'ai pas d'idée de produit | Des produits proposés pour toi, tu choisis |

## Phase 2 — Ton point de départ

### 9. Écran d'attente court

Titre : « On prépare ton parcours, {Prénom}. » Trois lignes qui se cochent : « Ce que tu veux vendre », « Ton point de départ », « Ton parcours ». Trois à quatre secondes au maximum. Pas de pourcentage inventé.

### 10. Ton point de départ

Sous-titre : « {Prénom} · {niche} · {heures} par semaine »

- **Ce que tu as déjà** : trois lignes tirées de ses réponses. Exemples : « Tu sais ce que tu veux vendre », « Tu as {heures} par semaine », « Tu veux une première vente, pas un rêve ».
- **Ce qu'on règle pour toi** : les lignes de la question 8, chacune avec la solution de FirstShop.

Pas de score sur 100. Bouton : « Voir mon parcours ».

### 11. Ton parcours

Titre selon la question 3 : « Ton parcours : la publicité » ou « Ton parcours : le contenu gratuit ».

Quatre étapes en liste verticale :

1. Ta boutique en ligne — aujourd'hui
2. Ton produit et sa page de vente
3. Parcours publicité : « Ta première campagne, prête à lancer » / Parcours contenu : « Ta première vidéo, avec le script »
4. Ta première vente

Phrase sous la liste : « On commence tout de suite par l'étape 1. » Bouton : « Créer ma boutique ».

## Phase 3 — Ta boutique

C'est le cœur du parcours. L'utilisateur fabrique quelque chose.

### 12. Choisis le style de ta boutique

Trois aperçus visuels cliquables de vraies mises en page (par exemple : Épuré, Coloré, Haut de gamme), montrés avec des produits de sa niche. Un clic sélectionne.

### 13. Comment s'appelle ta boutique ?

Trois noms proposés à partir de sa niche, en pastilles cliquables, plus un champ libre. Lien « Proposer d'autres noms ». Le nom choisi s'affiche en direct sur l'aperçu du style retenu.

### 14. Choisis ton premier produit

Trois produits proposés pour sa niche, chacun avec une image, un prix de vente conseillé et une phrase « pourquoi celui-ci ». Mention : « Tu pourras en changer ensuite. »

Les propositions doivent être de vrais produits disponibles, pas des exemples décoratifs. La source dépend de la décision sur la création des boutiques (voir `PRODUIT.md`).

## Phase 4 — Ton compte

### 15. Sauvegarde ta boutique

Titre : « Sauvegarde {nom de la boutique}. » Email, ou connexion Google ou Apple. Phrase : « Pour retrouver ta boutique sur tous tes appareils. »

Le compte est demandé ici, pas avant : à ce stade, l'utilisateur a quelque chose à perdre.

## Phase 5 — La révélation

### 16. On construit ta boutique

Liste d'étapes qui se cochent, correspondant à ce qui est réellement fait : « Mise en page {style} », « Nom et logo de {nom} », « Page de ton produit », « Paiement et livraison ». L'animation dure le temps de la vraie génération, pas plus.

### 17. Ta boutique est prête, {Prénom}

Un grand aperçu de sa boutique : son nom, son style, son produit avec le prix. Il peut la faire défiler. C'est le moment fort du parcours, à soigner plus que tout autre écran : apparition animée, sobre mais marquante.

Sous l'aperçu : « Elle n'est pas encore en ligne. » Bouton : « Mettre ma boutique en ligne ».

## Phase 6 — La suite

### 18. Ce qui se passe après

Le parcours jour par jour, selon sa voie :

- Aujourd'hui : ta boutique est en ligne, avec son adresse
- Jours 2 et 3 : ta page produit, tes textes, tes photos
- À partir du jour 4 : ta première campagne (publicité) ou ta première vidéo (contenu), avec ce qu'il faut faire chaque jour
- Ensuite : on ajuste jusqu'à ta première vente

### 19. Ce qu'il te faut vraiment

Titre : « On te dit tout avant de commencer. »

- Du temps : {heures} par semaine, c'est suffisant pour ton parcours.
- Parcours publicité uniquement : « Un budget pub d'environ [MONTANT] pour tester ton premier produit, en plus de l'abonnement. »
- Parcours contenu uniquement : « Publier régulièrement. On te donne le script et le format, tu filmes. »
- « On ne te promet pas un revenu. On te promet que tu ne resteras jamais bloqué. »

Bouton : « Je suis prêt ».

## Phase 7 — L'offre

### 20. Mets {nom de la boutique} en ligne

En haut : la miniature de sa boutique, avec son nom.

**Ce qui est inclus**, en quatre lignes : ta boutique en ligne aujourd'hui · ton parcours jusqu'à la première vente · ton coach, dès que tu coinces · les scripts ou les campagnes selon ta voie.

**Trois formules**, celle du milieu mise en avant, prix affiché par jour avec le total à côté :

| Formule | Prix (fixés le 30/11/2026) | En plus du socle commun |
|---|---|---|
| 1 mois | 24,90 € (0,83 €/jour) | 1 produit lancé, les photos de ton produit, 3 visuels de pub au départ (ou les scripts du jour) |
| 3 mois, mise en avant | 49,90 € (0,55 €/jour, 16,63 €/mois) | 2 produits (on en teste un autre si le premier ne prend pas), les photos de chaque produit, 3 nouveaux visuels de pub chaque mois |
| 12 mois | 119 € (0,33 €/jour, 9,92 €/mois) | Jusqu'à 4 produits (un nouveau par trimestre), les photos de chaque produit, 3 nouveaux visuels de pub chaque mois |

Toutes les formules ont le même produit (boutique, parcours, coach, scripts ou campagnes). Elles se distinguent par le nombre de produits testés et le renouvellement des visuels, pour que la formule du milieu soit le choix évident. Sur l'écran, le détail n'est déplié que sur la formule recommandée et sur celle qu'on choisit. Le bouton affiche le total de la formule choisie.

**Garantie**, en clair et en taille normale : « Ta boutique en ligne en 24 h, ou remboursé. » Dessous : « Les 24 h partent du moment où tu connectes ton compte Shopify. » (choisie par Martin le 30/11/2026, à faire valider par un juriste). Elle est affichée partout : accueil, tarifs, écrans 17, 19 et 20.

**Questions fréquentes**, repliées : Pourquoi pas juste ChatGPT ou YouTube ? · Je peux arrêter quand je veux ? · Et si je n'ai aucun budget pub ? · Et si je veux changer de produit ?

Paiement : carte, Apple Pay, Google Pay. Mentions légales et case de consentement selon la formulation validée par un juriste.

Si une offre de lancement est proposée, elle doit être réelle : une vraie date de fin, la même pour tout le monde.

## Phase 8 — Après le paiement

### 21. C'est en ligne

Titre : « {nom de la boutique} est en ligne. » L'adresse de la boutique, un bouton pour la copier et un bouton pour l'ouvrir. Une animation de réussite, une seule fois.

### 22. Montre-la

Titre : « Montre ta boutique. » Une image prête à partager en story (nom de la boutique et adresse) et des boutons de partage. Puis : « Voir mon étape du jour ».

C'est aussi un levier d'acquisition : chaque boutique partagée fait connaître FirstShop.

---

## Pour ceux qui ne paient pas

Le compte est créé avant le prix, donc on peut relancer. Trois emails, avec l'aperçu de leur boutique en image :

| Quand | Objet | Contenu |
|---|---|---|
| 1 heure après | {nom de la boutique} t'attend | L'aperçu, un bouton pour reprendre où il s'est arrêté |
| Le lendemain | Ce qui se passe le premier jour | Le parcours jour par jour, selon sa voie |
| 3 jours après | Une question, {Prénom} | Rappel de sa réponse à « pourquoi tu veux te lancer », réponse aux doutes les plus fréquents |

Pas de fausse urgence. Si les boutiques non activées sont réellement supprimées après un délai, on peut l'annoncer ; sinon on ne le dit pas.

## Ce qu'il faut mesurer

Pour chaque écran : combien arrivent, combien continuent. Les chiffres à suivre en priorité :

- Accueil → question 1
- Question 8 → style de boutique (entrée dans la construction)
- Produit choisi → compte créé
- Boutique révélée → écran d'offre
- Écran d'offre → paiement
- Paiement → boutique partagée
- Paiement → toujours abonné le mois suivant

## Ce qu'il faudra tester

1. Le compte demandé avant ou après la révélation de la boutique.
2. Un essai à petit prix sur quelques jours, contre le paiement direct.
3. Huit questions contre cinq avant la construction.
4. La formule mise en avant : 3 mois ou 12 mois.

## Mise à jour du 01/12/2026 (2) : ses réponses reviennent avant le paiement

Le parcours reste long volontairement. Ses réponses sont reprises pour qu'il sente qu'on l'a écouté (`src/lib/echos.ts`) :

- **Révélation** : sous « Voici {boutique}, {prénom} », une phrase tirée de « Pourquoi tu veux te lancer ? » (rien pour « Autre »).
- **La suite** : titre « Ton plan pour {son objectif à 30 jours} », avec sa voie et ses heures par semaine.
- **Franchise** : « Tu as prévu : {son budget} » sous le budget pub ; « Ce que tu nous as dit » sous le temps.
- **Offre** : bloc « {Prénom}, tu nous as dit » (3 au plus ; sur mobile sous la garantie pour que les prix restent en haut, sur ordinateur à gauche) : sa motivation, ses freins, ou « J'ai essayé, sans résultat », chacun avec la réponse de FirstShop. « Ton parcours vers {son objectif} » dans ce qui est inclus.
- Aucune promesse : l'objectif est présenté comme son plan, jamais comme un résultat garanti.

## Mise à jour du 01/12/2026 (3) : sauvegarde Supabase

- Projet Supabase « FirstShop » (`wysnsfxddvfwewzbdnba`, Paris). Schéma : `supabase/migrations/20261201_dossiers.sql`.
- **Quand** : dès qu'il passe l'écran « compte » avec un e-mail valide, son dossier est créé. Ensuite, chaque changement est envoyé (regroupé toutes les 1,2 s) et chaque visuel une seule fois (`src/lib/sauvegarde.ts`).
- **Reprise** : s'il revient dans un nouvel onglet (parcours ou espace), « On retrouve ta boutique… » puis il repart à l'écran où il était, avec ses visuels.
- **Sécurité** : tables fermées (RLS sans règle, aucun droit direct). Accès uniquement par 4 fonctions (`creer_dossier`, `sauver_dossier`, `sauver_visuel`, `lire_dossier`) qui exigent un jeton secret de 64 caractères ; la base n'en garde que l'empreinte SHA-256. Le jeton reste dans le navigateur (localStorage) et ne passe jamais dans une adresse. Route `/api/dossier` : même origine + limites par IP. Clé publique Supabase côté serveur seulement (variables sensibles Vercel).
- Écran compte : Google et Apple masqués (`CONNEXION_SOCIALE`) tant que la connexion n'est pas branchée ; mention « Ton e-mail sert à sauvegarder ta boutique et à te la renvoyer » (à faire valider par le juriste).
- Reste : retrouver sa boutique sur un autre appareil (lien par e-mail, page `/reprendre` à faire), e-mail de relance, statut « payée » au paiement.
