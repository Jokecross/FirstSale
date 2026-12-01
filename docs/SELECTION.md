# La sélection FirstShop (chaque semaine)

L'écran 14 (« Choisis ton premier produit ») propose les produits de **la sélection FirstShop de la semaine**.
Elle compte environ 20 produits par univers (mode, sport, maison, beauté, tech), choisis pour la saison.

- Données : `src/lib/selection.ts` (`SEMAINE`, `NOUVEAUX`, `NOUVEAUX_PAR_UNIVERS`).
- Fond de catalogue permanent : `P` dans `src/lib/catalogue.ts`.
- Ordre affiché par univers : `PRODUITS` dans `src/lib/catalogue.ts`. Les 3 premiers sont mis en avant.
- Photos : `public/produits/{id}/clair.jpg`, et en option `scene.jpg`.

## Règles de choix

- Un vrai produit AliExpress, **sans marque déposée** : pas de licence, pas de logo de marque visible.
- Note d'au moins 4,6 et au moins 300 ventes chez le fournisseur. À défaut : note d'au moins 4,4 et au moins 100 ventes.
- Prix de vente conseillé **sous 50 €** : environ 2,8 fois le prix d'achat, plafonné à 49,90 €. Un produit dont l'achat dépasse 27 € est écarté.
- De saison : en décembre, hiver et cadeaux ; en janvier, bonnes résolutions (sport, rangement) ; au printemps, extérieur ; etc.
- La fiche (nom, pourquoi, atouts, 3 bénéfices, option, description) est écrite **uniquement à partir du titre du fournisseur**. Rien d'inventé : ni taille, ni couleur, ni caractéristique qui n'y figure pas. Sans information, l'option est « Modèle : Standard ».
- Pas de chiffre de revenu, pas d'avis inventé.

## Marche à suivre (environ 1 h, environ 200 crédits kie.ai)

1. **Chercher.** Pour chaque idée de saison, ouvrir `https://fr.aliexpress.com/w/wholesale-<terme>.html?SortType=total_tranpro_desc`, puis coller `scripts/selection/choisir.js` dans la console. Le script renvoie le meilleur produit de la page.
   AliExpress affiche une vérification anti-robot au bout d'une soixantaine de recherches à la suite : la valider à la main, puis reprendre.
2. **Noter** chaque produit retenu dans un `choix.json` : `{ "<id>": { "img": "<image>", "sujet": "the single main product from the reference photo: <description en anglais>" } }`.
3. **Photos.** `KIE_API_KEY=… node scripts/selection/photos.mjs sortie choix.json`. La clé est dans `.env.local` : ne jamais l'afficher ni la coller.
   Faire une planche de toutes les photos et écarter celles qui gardent un texte, un logo, plusieurs articles ou un produit déformé. Copier les bonnes dans `public/produits/{id}/clair.jpg`.
4. **Fiches.** Mettre à jour `src/lib/selection.ts` : `SEMAINE` (lundi de la semaine, en long et en court), `IDS_SELECTION`, `NOUVEAUX`, `NOUVEAUX_PAR_UNIVERS`. Ensuite, `PRODUITS` dans `catalogue.ts`, en mettant les plus forts de la saison en premier.
5. **Vérifier.** `npx tsc --noEmit`, `npm run lint`, `npm run build`. Faire le parcours jusqu'à l'écran 14 dans chaque univers, sur téléphone et sur ordinateur.
6. **Retirer** les produits hors saison de la semaine précédente, avec leurs dossiers dans `public/produits/`. Garder ceux qui restent de saison.

## Historique

| Semaine | Thème | Produits ajoutés |
|---|---|---|
| 30 novembre 2026 | Hiver, cadeaux de Noël, bonnes résolutions de janvier | 48 (relevés le 01/12/2026) |
