# Le produit

## En une phrase

FirstShop aide un débutant à ouvrir sa première boutique en ligne et à obtenir sa première vente, en le guidant une étape à la fois.

## Le problème qu'on règle

Les outils du même genre donnent une idée et un texte à coller dans une IA, puis laissent le débutant seul. Il se retrouve bloqué tout de suite : il ne sait pas mettre en ligne, ni choisir un produit, ni trouver des clients.

FirstShop ne s'arrête pas à l'idée. Il livre la boutique, puis accompagne jusqu'à la première vente.

## Le parcours complet

| Étape | Ce que voit l'utilisateur | État |
|---|---|---|
| 1. Page d'accueil | Il écrit ce qu'il veut vendre | Maquette faite |
| 2. Questions d'entrée | 5 premières questions (voir `PARCOURS.md`) | Maquette faite |
| 3. Suite des questions | Objectif, blocages, motivation | À concevoir |
| 4. Profil et parcours | Ses points forts, ce qu'on va régler, son parcours (avec ou sans pub) | À concevoir |
| 5. Création du compte | Email ou connexion Google / Apple, avant le prix | À concevoir |
| 6. Offre et paiement | Formules, prix affiché par jour, garantie claire | À concevoir |
| 7. Boutique | Sa boutique créée à partir de ses réponses | À concevoir |
| 8. Produit | Produits proposés, il en choisit un | À concevoir |
| 9. Première vente | Parcours pub ou parcours contenu, étape du jour | À concevoir |

## Les deux parcours vers la première vente

**Avec budget pub.** Annonces, ciblage et budget prêts à lancer, une étape à la fois. Suivi : quoi changer si ça ne vend pas au bout de quelques jours. Le montant à prévoir est annoncé avant le paiement.

**Sans budget pub.** Ventes par le contenu gratuit. Le risque est que l'utilisateur ne poste pas : l'outil doit lui donner chaque jour le script, le format à copier et quoi filmer avec son produit. Sans ça, ce parcours devient une liste de conseils et il décroche.

## Ce qui décide du succès

- **Un résultat le jour même** : la boutique en ligne dans l'heure qui suit le paiement.
- **La première vente** : c'est là que les utilisateurs jugeront le produit.
- **Le renouvellement** : à environ 30 € par client sur le marché, le revenu vient de ceux qui restent et de ceux qui prennent une formule supérieure. Seuls ceux qui avancent restent.

## Repères de prix du marché

FirstMRR, le concurrent le plus proche, vend 17,99 € le mois, 29,99 € les trois mois (la formule la plus choisie) et 69,99 € l'année. Les prix de FirstShop ne sont pas fixés.

## Acquisition prévue

- Vidéos de créateurs (UGC) sur TikTok et Instagram, sur plusieurs comptes.
- Relance par email des inscrits qui n'ont pas payé (d'où le compte créé avant le prix).
- Audience de partenaires e-commerce.

Objectif du fondateur : 30 à 50 nouveaux clients par jour.

## Périmètre (validé par Martin le 30/11/2026)

Promesse : « Crée ta première boutique. Obtiens ta première vente. » FirstShop n'est pas un accompagnement e-commerce complet. On fait cinq choses, pas plus :

1. **On crée sa boutique**, déjà faite et propre (style, couleur, police, nom, produit, textes, photos).
2. **On lui explique comment connecter Shopify.**
3. **On lui trouve un bon produit** (lien fournisseur, par exemple AliExpress) et on lui explique comment reconnaître un bon produit.
4. **On lui explique comment configurer son produit** sur Shopify : l'importer (par exemple avec DSers), régler le prix et son vrai délai de livraison.
5. **On lui explique comment le vendre** : une campagne pub, ou du contenu organique s'il n'a pas de budget.

Les fournisseurs et les commandes restent de son côté, sur Shopify. Pas d'API fournisseur chez FirstShop. Le catalogue de produits proposés est une liste tenue à jour par nous, par univers et selon la saison, avec nos photos (générées une fois par produit avec Nano Banana via kie.ai, à partir des photos du fournisseur, sans changer le produit).

## Les réponses du parcours pilotent tout

Les réponses sont gardées (aujourd'hui dans le navigateur, puis dans Supabase dès la création du compte à l'écran 15) et servent à toute la suite :

| Réponse | Ce qu'elle change |
|---|---|
| Ce qu'il veut vendre | L'univers : produits proposés, textes et photos de la boutique, ciblage et hashtags. « Pas encore d'idée » : un écran d'aide recommande un univers selon la saison et sa voie. |
| Budget pub | La voie : pub (campagne prête, budget annoncé avant le paiement) ou contenu organique (scripts vidéo du jour). |
| Temps par semaine | La durée des étapes du jour (20 min maximum s'il a moins de 5 h). |
| Expérience, objectif, motivation, blocages | Son point de départ, ce qu'on règle pour lui, et ce que le coach sait de lui. |
| Style, couleur, police, nom, produit | Sa boutique, avant et après le paiement. |

## Décisions ouvertes

1. ~~Comment la boutique est créée~~ : **décidé, Shopify** (on prépare la boutique, l'utilisateur connecte son compte, notre application l'y envoie).
2. **Prestataire de paiement** : Whop envisagé par Martin (à confirmer).
3. ~~Prix et formules~~ : **décidé**, 24,90 € / 49,90 € (mise en avant) / 119 €, voir `src/lib/a-fixer.ts`.
4. ~~Le nom~~ : **décidé le 30/11/2026, FirstShop** (FirstSale abandonné : nom et domaines déjà pris, et une application Shopify s'appelle déjà « firstsale »). firstshop.com et firstshop.fr sont réservés mais sans site : rachat à tenter. Libres au 30/11 : firstshop.app, firstshop.io, firstshop.co, firstshop.eu, getfirstshop.com/.fr, gofirstshop.com/.fr. À vérifier : INPI, comptes TikTok et Instagram, boutique d'applications Shopify.
5. **Le nom de domaine** : à acheter (voir ci-dessus).
