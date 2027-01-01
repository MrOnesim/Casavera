# Audit visuel des images produits — CASAVERA

Vérification complète des **32 produits publiés** et de leurs galeries, réalisée le 2027-01-01.
Chaque image a été inspectée visuellement (planches contact) et confrontée au nom, à la
description et aux caractéristiques de sa fiche dans `src/data/catalog.ts`.

## Résultat

- **32 / 32 produits** disposent de **5 images** (minimum demandé : 2, maximum : 5).
- **160 images WebP** au total, toutes valides, normalisées en **1000 × 1000 px** sur fond blanc.
- **1ère image (`imageUrl`) propre et conforme** pour chaque produit : photo produit seule, sans
  texte promotionnel, sans emballage commercial ni filigrane visible.
- **Variantes de couleurs** présentes dans chaque galerie lorsque le produit existe en plusieurs
  finitions (voir colonne « Couleurs / finitions »).

## Anomalies détectées et corrigées

| Produit | Anomalie constatée | Correction |
|---|---|---|
| `prod-02` Cafetera espresso | **3 cafetières italiennes (moka) au lieu d'une machine expresso à pompe 20 bar** — non-conformité totale avec la fiche | Remplacement des 3 photos par **5 machines expresso** (acier brossé, noir, crème, rouge, noir/chrome) |
| `prod-18` Purificador de aire HEPA | 1ère image noire alors que la fiche indique « diseño cilíndrico en blanco mate » | Remplacement par **5 tours HEPA cylindriques** de la même gamme : blanc (1ère image), noir, argent, bleu marine, bleu clair |
| `prod-06` Sandwichera | Image 4 avec slogan promotionnel incrusté (« No need for oil… ») | Remplacement par une photo produit propre |
| `prod-09` Robot aspirador | 4 images avec badge vert « Roomba » incrusté | Remplacement par **5 robot aspirateurs propres**, blancs et noirs, sans badge |
| `prod-07` Hervidor eléctrico | 5 modèles tous en acier inoxydable | Ajout de variantes **noir mat** et **noir/blanc** |
| `prod-15` Calefactor cerámico | 5 modèles tous noirs | Ajout d'une variante **gris clair** |
| `prod-17` Deshumidificador | 3 images (dont 1 avec logo de certification « 3C UL ») | Retrait de l'image siglée et passage à **5 images propres** |
| `prod-20` Ventilador de pie | Image 5 avec bandeau « Proudly made in the USA » | Remplacement par un ventilateur sur piédestal noir mat propre |
| `prod-23` Cortapelos y barba | 3 images montrant des **boîtes de vente avec textes marketing** | Remplacement par **5 photos produit sans emballage** (noir, argent, acier) |
| `prod-24` Plancha de vapor vertical | 2 images avec textes promotionnels incrustés | Remplacement par des vues produit propres (rose) + 1ère image studio |
| `prod-28` Organizadores bajo la cama | Badge bleu « 95 L » et bandeau de nuanciers | Remplacement par des boîtes propres (gris, beige, crème) |
| `prod-30` Tendedero eléctrico plegable | 3 images, dont une **sans câble** (sèche-linge non électrique) | Passage à **5 modèles électriques avec câble** (argent, gris, blanc) |

## Détail par produit

| ID | Produit | SKU | Images | 1ère image | Couleurs / finitions | Action |
|---|---|---|---:|---|---|---|
| prod-01 | Freidora de aire digital | CV-COC-001 | 5 | Conforme | Argent, noir, blanc | Conservé |
| prod-02 | Cafetera espresso | CV-COC-002 | 5 | Corrigée | Acier, noir, crème, rouge | Remplacé (moka → expresso) |
| prod-03 | Cafetera superautomática | CV-COC-003 | 5 | Conforme | Noir, argent | Conservé |
| prod-04 | Robot de cocina multifunción | CV-COC-004 | 5 | Conforme | Noir, inox, gris | Conservé |
| prod-05 | Batidora de vaso | CV-COC-005 | 5 | Conforme | Noir/rose, rouge, blanc | Conservé |
| prod-06 | Sandwichera eléctrica | CV-COC-006 | 5 | Conforme | Noir, inox | Image 4 remplacée |
| prod-07 | Hervidor eléctrico | CV-COC-007 | 5 | Conforme | Inox, noir mat, blanc | Variantes ajoutées |
| prod-08 | Batidora amasadora | CV-COC-008 | 5 | Conforme | Rouge, argent, blanc | Conservé |
| prod-09 | Robot aspirador | CV-LIM-009 | 5 | Corrigée | Blanc, noir, rouge | Galerie remplacée (badges) |
| prod-10 | Aspiradora escoba sin cable | CV-LIM-010 | 5 | Conforme | Bleu, blanc, turquoise, rouge | Conservé |
| prod-11 | Aspiradora de mano | CV-LIM-011 | 5 | Conforme | Blanc, violet, noir, bleu | Conservé |
| prod-12 | Limpiador a vapor | CV-LIM-012 | 5 | Conforme | Vert, orange, blanc | Conservé |
| prod-13 | Robot limpiacristales | CV-LIM-013 | 5 | Conforme | Blanc, bleu | Conservé |
| prod-14 | Limpiador de tapicerías | CV-LIM-014 | 5 | Conforme | Blanc/turquoise, rouge, bleu, noir, vert | Conservé |
| prod-15 | Calefactor cerámico | CV-CLI-015 | 5 | Conforme | Noir, gris clair | Variante ajoutée |
| prod-16 | Radiador de aceite | CV-CLI-016 | 5 | Conforme | Orange, blanc, noir | Conservé |
| prod-17 | Deshumidificador | CV-CLI-017 | 5 | Conforme | Blanc, gris | 3 photos remplacées / ajoutées |
| prod-18 | Purificador de aire HEPA | CV-CLI-018 | 5 | Corrigée | Blanc, noir, argent, bleu marine, bleu clair | Galerie remplacée |
| prod-19 | Humidificador ultrasónico | CV-CLI-019 | 5 | Conforme | Blanc, bleu | Conservé |
| prod-20 | Ventilador de pie | CV-CLI-020 | 5 | Conforme | Noir, blanc, argent | Image 5 remplacée |
| prod-21 | Secador de pelo iónico | CV-CUI-021 | 5 | Conforme | Rose, violet, noir, argent | Conservé |
| prod-22 | Plancha de pelo cerámica | CV-CUI-022 | 5 | Conforme | Noir/or, rose gold, rose | Conservé |
| prod-23 | Cortapelos y barba | CV-CUI-023 | 5 | Corrigée | Noir, argent, acier | 3 emballages remplacés |
| prod-24 | Plancha de vapor vertical | CV-CUI-024 | 5 | Corrigée | Rose | 2 images siglées remplacées |
| prod-25 | Cajas organizadoras de zapatos | CV-ALM-025 | 5 | Conforme | Transparent, blanc, noir | Conservé |
| prod-26 | Zapatero moderno | CV-ALM-026 | 5 | Conforme | Blanc, bois, noir | Conservé |
| prod-27 | Cajas de almacenamiento plegables | CV-ALM-027 | 5 | Conforme | Multicolore, gris | Conservé |
| prod-28 | Organizadores bajo la cama | CV-ALM-028 | 5 | Corrigée | Gris, beige, crème | 2 images siglées remplacées |
| prod-29 | Máquina de coser doméstica | CV-HOG-029 | 5 | Conforme | Blanc, gris | Conservé |
| prod-30 | Tendedero eléctrico plegable | CV-HOG-030 | 5 | Conforme | Argent, gris, blanc | 3 photos complétées (électriques) |
| prod-31 | Báscula de cocina digital de precisión | CV-HOG-031 | 5 | Conforme | Gris, blanc, noir, inox | Conservé |
| prod-32 | Procesador de alimentos multifunción | CV-HOG-032 | 5 | Conforme | Noir, blanc, inox | Conservé |

## Vérification reproductible

```bash
npm run audit:images
```

Ce contrôle vérifie que chaque produit du catalogue possède entre 3 et 5 fichiers (règle de la boutique),
que toutes les références existent, que les fichiers sont des WebP valides d'au moins
400 px et qu'aucun fichier orphelin ne subsiste dans `public/images/products/`.

> **Note juridique** : comme indiqué dans `CREDITS.md`, les droits d'usage commercial
> de ces photographies issues de sites tiers n'ont pas été vérifiés. Avant une mise en
> production, prévoir leur remplacement par des photographies propres ou sous licence.
