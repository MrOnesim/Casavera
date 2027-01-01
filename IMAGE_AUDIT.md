# Audit visuel des images produits — CASAVERA

Vérification complète des **49 produits publiés** et de leurs galeries, réalisée le 2027-01-01.
Chaque image a été inspectée visuellement (planches contact) et confrontée au nom, à la
description et aux caractéristiques de sa fiche dans `src/data/catalog.ts`.

## Résultat

- **49 / 49 produits** disposent de **3 à 5 images** (32 produits à 5 images, 17 produits à 4 images).
- **228 images WebP** au total, toutes valides, normalisées en **1000 × 1000 px** sur fond blanc.
- **1ère image (`imageUrl`) propre et conforme** pour chaque produit : photo produit seule, sans
  texte promotionnel, sans emballage commercial ni filigrane visible.
- **Variantes de couleurs / finitions** présentes dans les galeries lorsque le produit en propose.

## Anomalies détectées et corrigées — catalogue initial (prod-01 à prod-32)

| Produit | Anomalie constatée | Correction |
|---|---|---|
| `prod-02` Cafetera espresso | **3 cafetières italiennes (moka) au lieu d'une machine expresso à pompe 20 bar** — non-conformité totale | Remplacement par **5 machines expresso** (acier brossé, noir, crème, rouge, noir/chrome) |
| `prod-18` Purificador de aire HEPA | 1ère image noire alors que la fiche indique « diseño cilíndrico en blanco mate » | **5 tours HEPA cylindriques** de la même gamme : blanc (1ère image), noir, argent, bleu marine, bleu clair |
| `prod-06` Sandwichera | Image 4 avec slogan (« No need for oil… ») | Photo produit propre |
| `prod-09` Robot aspirador | 4 images avec badge vert « Roomba » | **5 robots propres**, blancs et noirs, sans badge |
| `prod-07` Hervidor eléctrico | 5 modèles tous en acier | Ajout de variantes **noir mat** et **noir/blanc** |
| `prod-15` Calefactor cerámico | 5 modèles tous noirs | Ajout d'une variante **gris clair** |
| `prod-17` Deshumidificador | 3 images, dont 1 avec logo « 3C UL » | Retrait de l'image siglée et passage à **5 images propres** |
| `prod-20` Ventilador de pie | Image 5 avec bandeau « Proudly made in the USA » | Ventilateur noir mat propre |
| `prod-23` Cortapelos y barba | 3 images de **boîtes de vente avec textes** | **5 photos produit sans emballage** (noir, argent, acier) |
| `prod-24` Plancha de vapor vertical | 2 images avec textes promotionnels | Vues produit propres (rose) + 1ère image studio |
| `prod-28` Organizadores bajo la cama | Badge bleu « 95 L » et bandeau de nuanciers | Boîtes propres (gris, beige, crème) |
| `prod-30` Tendedero eléctrico plegable | 3 images, dont 1 **sans câble** (sèche-linge non électrique) | **5 modèles électriques avec câble** (argent, gris, blanc) |

## Anomalies détectées et corrigées — catalogue étendu (prod-33 à prod-49)

| Produit | Anomalie constatée | Correction |
|---|---|---|
| `prod-33` Trottinette électrique Xiaomi | 4 photos lifestyle quasi identiques (homme sur trottinette) | **4 vues studio propres** de trottinettes Xiaomi noires/bleues |
| `prod-34` Trottinette électrique Segway Ninebot | 4 photos lifestyle quasi identiques | **4 vues studio propres** de trottinettes Segway Ninebot noires |
| `prod-35` PlayStation 5 Slim | 3 vues quasi identiques + photo d'événement Sony | **4 vues studio propres** PS5 Slim + manette |
| `prod-36` PlayStation 5 Slim Edition digitale | **4 photos de voiture blanche** — non-conformité totale | **4 vues PS5 Slim Digital** (console sans lecteur + boîte « Digital Edition ») |
| `prod-37` Manette Sony DualSense | 4 gros plans quasi identiques | **4 coloris** : blanc/bleu, Cosmic Red, noir/Cosmic Red, dos blanc |
| `prod-38` Spider-Man 2 PS5 | 3 recadrages du titre coupés | Jaquette rouge + jaquette noire + boîtier + disque |
| `prod-39` EA SPORTS FC 26 PS5 | **4 photos de console PS5** — non-conformité totale | **4 jaquettes PS5** du jeu |
| `prod-40` Grand Theft Auto V PS5 | 3 recadrages + boîtiers **PS4** | **4 visuels PS5** du jeu (jaquette + boîtier + vue d'ensemble) |
| `prod-41` Assassin's Creed Mirage PS5 | 3 recadrages de la jaquette | Jaquette standard + Deluxe + Collector's Case |
| `prod-42` Assassin's Creed Valhalla PS5 | 3 recadrages de la jaquette | Jaquette + boîtiers recto/verso PS5 |
| `prod-43` Assassin's Creed Shadows PS5 | 3 recadrages de la jaquette | Jaquette + boîtier PS5 + recto/verso + Limited Edition |
| `prod-44` Gran Turismo 7 PS5 | **4 photos de console PS5** — non-conformité totale | **4 jaquettes PS5** du jeu |
| `prod-45` God of War Ragnarök PS5 | Bandeau horizontal + 3 recadrages du logo | **4 boîtiers / jaquettes PS5** du jeu |
| `prod-46` Astro Bot PS5 | **4 photos de console PS5** — non-conformité totale | **4 jaquettes / boîtiers PS5** du jeu |
| `prod-47` The Last of Us Part I PS5 | 3 recadrages de la jaquette | **4 boîtiers / visuels PS5** du jeu |
| `prod-48` PlayStation Portal | **4 photos de console PS5** — non-conformité totale | **4 vues du PlayStation Portal** (face, dos, avec PS5) |
| `prod-49` Grand Theft Auto: The Trilogy | **4 photos de console PS5** — non-conformité totale | **4 jaquettes** de GTA: The Trilogy – Definitive Edition |

## Détail par produit

| ID | Produit | Images | 1ère image | Couleurs / finitions | Action |
|---|---|---:|---|---|---|
| prod-01 | Freidora de aire digital | 5 | Conforme | Argent, noir, blanc | Conservé |
| prod-02 | Cafetera espresso | 5 | Corrigée | Acier, noir, crème, rouge | Remplacé (moka → expresso) |
| prod-03 | Cafetera superautomática | 5 | Conforme | Noir, argent | Conservé |
| prod-04 | Robot de cocina multifunción | 5 | Conforme | Noir, inox, gris | Conservé |
| prod-05 | Batidora de vaso | 5 | Conforme | Noir/rose, rouge, blanc | Conservé |
| prod-06 | Sandwichera eléctrica | 5 | Conforme | Noir, inox | Image 4 remplacée |
| prod-07 | Hervidor eléctrico | 5 | Conforme | Inox, noir mat, blanc | Variantes ajoutées |
| prod-08 | Batidora amasadora | 5 | Conforme | Rouge, argent, blanc | Conservé |
| prod-09 | Robot aspirador | 5 | Corrigée | Blanc, noir, rouge | Galerie remplacée (badges) |
| prod-10 | Aspiradora escoba sin cable | 5 | Conforme | Bleu, blanc, turquoise, rouge | Conservé |
| prod-11 | Aspiradora de mano | 5 | Conforme | Blanc, violet, noir, bleu | Conservé |
| prod-12 | Limpiador a vapor | 5 | Conforme | Vert, orange, blanc | Conservé |
| prod-13 | Robot limpiacristales | 5 | Conforme | Blanc, bleu | Conservé |
| prod-14 | Limpiador de tapicerías | 5 | Conforme | Blanc/turquoise, rouge, bleu, noir, vert | Conservé |
| prod-15 | Calefactor cerámico | 5 | Conforme | Noir, gris clair | Variante ajoutée |
| prod-16 | Radiador de aceite | 5 | Conforme | Orange, blanc, noir | Conservé |
| prod-17 | Deshumidificador | 5 | Conforme | Blanc, gris | 3 photos remplacées / ajoutées |
| prod-18 | Purificador de aire HEPA | 5 | Corrigée | Blanc, noir, argent, bleu marine, bleu clair | Galerie remplacée |
| prod-19 | Humidificador ultrasónico | 5 | Conforme | Blanc, bleu | Conservé |
| prod-20 | Ventilador de pie | 5 | Conforme | Noir, blanc, argent | Image 5 remplacée |
| prod-21 | Secador de pelo iónico | 5 | Conforme | Rose, violet, noir, argent | Conservé |
| prod-22 | Plancha de pelo cerámica | 5 | Conforme | Noir/or, rose gold, rose | Conservé |
| prod-23 | Cortapelos y barba | 5 | Corrigée | Noir, argent, acier | 3 emballages remplacés |
| prod-24 | Plancha de vapor vertical | 5 | Corrigée | Rose | 2 images siglées remplacées |
| prod-25 | Cajas organizadoras de zapatos | 5 | Conforme | Transparent, blanc, noir | Conservé |
| prod-26 | Zapatero moderno | 5 | Conforme | Blanc, bois, noir | Conservé |
| prod-27 | Cajas de almacenamiento plegables | 5 | Conforme | Multicolore, gris | Conservé |
| prod-28 | Organizadores bajo la cama | 5 | Corrigée | Gris, beige, crème | 2 images siglées remplacées |
| prod-29 | Máquina de coser doméstica | 5 | Conforme | Blanc, gris | Conservé |
| prod-30 | Tendedero eléctrico plegable | 5 | Conforme | Argent, gris, blanc | 3 photos complétées (électriques) |
| prod-31 | Báscula de cocina digital | 5 | Conforme | Gris, blanc, noir, inox | Conservé |
| prod-32 | Procesador de alimentos | 5 | Conforme | Noir, blanc, inox | Conservé |
| prod-33 | Trottinette électrique Xiaomi | 4 | Corrigée | Noir, bleu | 4 vues studio remplacées |
| prod-34 | Trottinette électrique Segway Ninebot | 4 | Corrigée | Noir, gris | 4 vues studio remplacées |
| prod-35 | PlayStation 5 Slim | 4 | Corrigée | Blanc, noir | 4 vues propres |
| prod-36 | PlayStation 5 Slim Edition digitale | 4 | Corrigée | Blanc, noir | Remplacé (voiture → PS5 Digital) |
| prod-37 | Manette Sony DualSense | 4 | Corrigée | Blanc/bleu, Cosmic Red, noir | 4 coloris |
| prod-38 | Spider-Man 2 PS5 | 4 | Conforme | Rouge, noir, bleu | 3 recadrages remplacés |
| prod-39 | EA SPORTS FC 26 PS5 | 4 | Corrigée | Rouge, blanc, bleu | Remplacé (PS5 → jaquettes) |
| prod-40 | Grand Theft Auto V PS5 | 4 | Corrigée | Multicolore | Boîtiers PS4 et recadrages remplacés |
| prod-41 | Assassin's Creed Mirage PS5 | 4 | Corrigée | Noir, or | Recadrages remplacés |
| prod-42 | Assassin's Creed Valhalla PS5 | 4 | Conforme | Blanc, bleu | Recadrages remplacés |
| prod-43 | Assassin's Creed Shadows PS5 | 4 | Corrigée | Rouge, or | Recadrages remplacés |
| prod-44 | Gran Turismo 7 PS5 | 4 | Corrigée | Rouge, bleu, noir | Remplacé (PS5 → jaquettes) |
| prod-45 | God of War Ragnarök PS5 | 4 | Corrigée | Bleu, rouge, or | Bandeau et recadrages remplacés |
| prod-46 | Astro Bot PS5 | 4 | Corrigée | Bleu, blanc, orange | Remplacé (PS5 → jaquettes) |
| prod-47 | The Last of Us Part I PS5 | 4 | Corrigée | Orange, noir | Recadrages remplacés |
| prod-48 | PlayStation Portal | 4 | Corrigée | Blanc, noir | Remplacé (PS5 → Portal) |
| prod-49 | Grand Theft Auto: The Trilogy | 4 | Corrigée | Multicolore | Remplacé (PS5 → jaquettes) |

## Vérification reproductible

```bash
npm run audit:images
```

Ce contrôle vérifie que chaque produit du catalogue possède entre 3 et 5 fichiers,
que toutes les références existent, que les fichiers sont des WebP valides d'au moins
400 px et qu'aucun fichier orphelin ne subsiste dans `public/images/products/`.

> **Note juridique** : comme indiqué dans `CREDITS.md`, les droits d'usage commercial
> de ces photographies issues de sites tiers n'ont pas été vérifiés. Avant une mise en
> production, prévoir leur remplacement par des photographies propres ou sous licence.
