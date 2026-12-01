# Charte graphique

Esprit : très simple, très propre, avec un seul effet visuel fort. Références d'ambiance : Lovable, Bolt. Un écran, une action.

Les valeurs ci-dessous sont dans `design/tokens.css`.

## Logo

Le signe est un **F massif aux barres coupées en biais**, comme lancé vers l'avant. Fichiers dans `brand/` :

| Fichier | Usage |
|---|---|
| `logo-signe-blanc.svg` | Signe seul, sur fond sombre |
| `logo-signe-noir.svg` | Signe seul, sur fond clair |
| `icone-app-sombre.svg` | Icône d'application, photo de profil |
| `icone-app-blanche.svg` | Variante sur fond blanc |
| `icone-app-orange.svg` | Variante sur fond orange |
| `favicon.svg` | Onglet du navigateur |
| `Logo.tsx` | Composant : signe seul (`LogoMark`) ou signe + nom (`Logo`) |

Dans la barre du haut : le signe noir dans un carré blanc de 30 px (coins arrondis à 9 px), suivi de « FirstShop » en Plus Jakarta Sans gras, 22 px.

Règles : ne pas déformer le signe, ne pas le recolorer en dégradé, garder autour de lui une marge égale à la moitié de sa largeur.

## Couleurs

| Nom | Valeur | Usage |
|---|---|---|
| Nuit | `#06070C` | Fond de toutes les pages |
| Surface | `#12131D` | Cartes et icône d'application |
| Blanc | `#FFFFFF` | Texte principal, boutons principaux |
| Brume | `#C9CDDD` | Texte secondaire |
| Trait | `rgba(255,255,255,.16)` | Bordures |
| Crème | `#FFE9CF` | Début du dégradé chaud, texte des encadrés |
| Orange | `#FF9A4D` | Milieu du dégradé chaud |
| Rose | `#FF5FA8` | Fin du dégradé chaud |
| Orange plein | `#FF8140` | Aplat (icône d'application) |
| Bleu lueur | `#2450FF` | Lueur de fond uniquement |
| Violet lueur | `#6E46FF` | Lueur de fond uniquement |

Le **dégradé chaud** (crème, orange, rose, de gauche à droite) sert à trois endroits seulement : la seconde ligne du titre, la barre de progression, la bordure de la zone de saisie quand on écrit. Jamais sur un bouton ni sur le logo.

## Typographie

| Rôle | Police | Graisse | Taille |
|---|---|---|---|
| Grand titre (accueil) | Plus Jakarta Sans | 700 | de 26 à 64 px selon l'écran (toujours sur 2 lignes), interligne 1,08, approche -0,035em |
| Titre de question | Plus Jakarta Sans | 700 | de 25 à 40 px selon la largeur (toujours sur 2 lignes), interligne 1,12, approche -0,03em |
| Texte | Plus Jakarta Sans | 400 à 500 | 17 à 19 px, interligne 1,5 |
| Bouton | Plus Jakarta Sans | 600 | 17 px |
| Petit texte | Plus Jakarta Sans | 500 | 14 px minimum |

Exception (30/11/2026) : les **aperçus de la boutique de l'utilisateur** (`src/components/boutique/ApercuBoutique.tsx`) ne sont pas l'interface FirstShop. Le style « Haut de gamme » y utilise une police à empattements du système (`ui-serif`, New York sur iPhone, Georgia ailleurs), sans fichier à charger. Leurs textes, réduits dans les cadres de téléphone, ne suivent pas la règle des 14 px.

## Le fond

Sur la page d'accueil : trois halos colorés flous (bleu, rose, orange) en bas de l'écran, qui dérivent lentement. Dans le parcours : fond nuit uni, les halos s'éteignent en douceur au passage.

Le grand cercle sombre de la « ligne d'horizon » des maquettes de `reference/` a été retiré le 29/11/2026, à la demande du fondateur, sur l'accueil puis dans le parcours.

## Composants

- **Bouton principal** : fond blanc, texte nuit, entièrement arrondi, 60 px de haut dans le parcours. Grisé à 35 % quand il est inactif.
- **Case de réponse** : 68 px de haut minimum, coins à 18 px, fond blanc à 4 %, bordure trait. Choisie : bordure blanche, fond blanc à 12 %, rond plein à droite.
- **Zone de saisie de l'accueil** : coins à 28 px, fond sombre translucide avec flou d'arrière-plan, bordure qui s'éclaircit quand on écrit.
- **Raccourci** : pastille de 44 px de haut, fond blanc à 6 %.
- **Encadré d'encouragement** : fond orange à 12 %, bordure orange à 40 %, texte crème.
- **Champ de texte** : même gabarit que les cases de réponse.

## Animations

- Apparition d'un écran ou d'un bloc : monte de 16 à 20 px en devenant visible, 0,55 à 0,9 s, courbe `cubic-bezier(.2,.7,.2,1)`. Les blocs d'une même page arrivent avec 0,08 à 0,1 s d'écart.
- Barre de progression : la largeur glisse en 0,45 s.
- Survol : léger soulèvement (1 à 2 px) ou agrandissement de 6 % pour le bouton rond.
- Halos du fond : dérive lente, 18 à 23 s, en aller-retour.
- Tout s'arrête si l'utilisateur a demandé moins d'animations (`prefers-reduced-motion`).

Idées à explorer plus tard, avec mesure : une petite animation quand la boutique est créée, une autre à la première vente. Peu, mais marquantes.
