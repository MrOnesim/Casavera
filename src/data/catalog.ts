import type { Category, Product, Promotion } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO INICIAL — 32 productos, cada uno con 3 a 5 fotografías en public/images/products.
// Las fotos y su origen están documentados en CREDITS.md. Se sirven desde
// public/images/. Cada producto define su imagen principal (imageUrl) y el resto
// en gallery (3 a 5 imágenes en total).
// Se sincroniza en Supabase desde el panel administrativo
// (Productos → «Sincronizar catálogo»), tras lo cual el administrador puede
// editar, publicar/despublicar y subir nuevas imágenes (bucket público
// 'product-images').
// Generado por scripts/generate-catalog.mjs — no editar a mano los importes
// de imagen sin antes regenerar las fotos con scripts/fetch-product-images.mjs.
// ─────────────────────────────────────────────────────────────────────────────

export const HERO_IMAGE_URL = '/images/hero-1.webp';

export const INITIAL_CATEGORIES: Category[] = [
  {
    "id": "cocina",
    "name": "Cocina y pequeños electrodomésticos",
    "slug": "cocina",
    "description": "Preparación diaria, café de precisión y pequeños aparatos para encimeras ordenadas.",
    "imageUrl": "/images/categories/cocina-1.webp",
    "sortOrder": 1,
    "active": true
  },
  {
    "id": "limpieza",
    "name": "Limpieza y mantenimiento",
    "slug": "limpieza",
    "description": "Aspiración inteligente, vapor y cuidado de superficies sin esfuerzo.",
    "imageUrl": "/images/categories/limpieza-1.webp",
    "sortOrder": 2,
    "active": true
  },
  {
    "id": "climatizacion",
    "name": "Climatización y calidad del aire",
    "slug": "climatizacion",
    "description": "Confort térmico y filtración HEPA silenciosa para cada estación en España.",
    "imageUrl": "/images/categories/climatizacion-1.webp",
    "sortOrder": 3,
    "active": true
  },
  {
    "id": "cuidado-personal",
    "name": "Cuidado personal y ropa",
    "slug": "cuidado-personal",
    "description": "Tecnología iónica, cerámica de precisión y vapor vertical para el día a día.",
    "imageUrl": "/images/categories/cuidado-personal-1.webp",
    "sortOrder": 4,
    "active": true
  },
  {
    "id": "almacenamiento",
    "name": "Organización y almacenamiento",
    "slug": "almacenamiento",
    "description": "Mobiliario auxiliar compacto y cajas modulares para interiores despejados.",
    "imageUrl": "/images/categories/almacenamiento-1.webp",
    "sortOrder": 5,
    "active": true
  },
  {
    "id": "otros-hogar",
    "name": "Otros productos para el hogar",
    "slug": "otros-hogar",
    "description": "Soluciones prácticas de costura doméstica y secado eficiente.",
    "imageUrl": "/images/categories/otros-hogar-1.webp",
    "sortOrder": 6,
    "active": true
  },
  {
    "id": "mobilidad",
    "name": "Movilidad eléctrica",
    "slug": "movilidad",
    "description": "Trottinettes électriques, scooters urbains et déplacements écologiques.",
    "imageUrl": "/images/products/prod-33-1.webp",
    "sortOrder": 7,
    "active": true
  },
  {
    "id": "gaming",
    "name": "Consolas y videojuegos",
    "slug": "gaming",
    "description": "Consolas PlayStation, accessoires, jeux physiques, CD et éditions tendance.",
    "imageUrl": "/images/products/prod-35-1.webp",
    "sortOrder": 8,
    "active": true
  }
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    "id": "CASAVERA10",
    "code": "CASAVERA10",
    "description": "10% de descuento en pedidos superiores a 150 € (campaña Enero – Abril 2027).",
    "discountType": "percent",
    "discountValue": 10,
    "minSubtotal": 150,
    "active": true,
    "expiresAt": "2027-04-30"
  },
  {
    "id": "HOGAR25",
    "code": "HOGAR25",
    "description": "25 € de descuento directo en compras desde 300 €.",
    "discountType": "fixed",
    "discountValue": 25,
    "minSubtotal": 300,
    "active": true,
    "expiresAt": "2027-04-30"
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    "id": "prod-01",
    "sku": "CV-COC-001",
    "name": "Freidora de aire digital",
    "brand": "Casavera Atelier",
    "model": "CV-AF55D",
    "categoryId": "cocina",
    "shortDescription": "Capacidad de 5,5 L con control táctil preciso y 8 programas de cocción sin aceite.",
    "longDescription": "Diseñada para cocinas modernas, nuestra freidora de aire digital combina circulación de aire caliente a 360° con cesta antiadherente extraíble apta para lavavajillas. Ajuste exacto de temperatura entre 80 °C y 200 °C y temporizador de 60 minutos.",
    "price": 119,
    "previousPrice": 149,
    "stock": 18,
    "weightKg": 4.8,
    "dimensions": "31 × 31 × 34 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-01-1.webp",
    "rating": 4.7,
    "reviewCount": 124,
    "specs": [
      {
        "label": "Capacidad",
        "value": "5,5 litros"
      },
      {
        "label": "Potencia",
        "value": "1.700 W"
      },
      {
        "label": "Temperatura",
        "value": "80 – 200 °C"
      },
      {
        "label": "Garantía",
        "value": "3 años en España"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Plástico ABS libre de BPA, cesta antiadherente PTFE/PFOA-free, base acero inoxidable",
    "relatedIds": [
      "prod-02",
      "prod-04",
      "prod-07"
    ],
    "gallery": [
      "/images/products/prod-01-2.webp",
      "/images/products/prod-01-3.webp",
      "/images/products/prod-01-4.webp",
      "/images/products/prod-01-5.webp"
    ]
  },
  {
    "id": "prod-02",
    "sku": "CV-COC-002",
    "name": "Cafetera espresso",
    "brand": "Casavera Atelier",
    "model": "CV-ES20B",
    "categoryId": "cocina",
    "shortDescription": "Bomba italiana de 20 bares con vaporizador orientable y cuerpo de acero cepillado.",
    "longDescription": "Extrae espresso con crema densa gracias a su sistema Thermoblock de calentamiento rápido y portafiltro profesional de 58 mm. Incluye vaporizador de acero inoxidable para microespuma sedosa.",
    "price": 229,
    "previousPrice": 269,
    "stock": 12,
    "weightKg": 6.2,
    "dimensions": "24 × 30 × 31 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-02-1.webp",
    "rating": 4.8,
    "reviewCount": 89,
    "specs": [
      {
        "label": "Presión",
        "value": "20 bares"
      },
      {
        "label": "Depósito",
        "value": "1,8 L extraíble"
      },
      {
        "label": "Potencia",
        "value": "1.350 W"
      },
      {
        "label": "Material",
        "value": "Acero cepillado y negro mate"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Acero inoxidable cepillado, aluminio, plásticos resistentes al calor",
    "relatedIds": [
      "prod-03",
      "prod-07",
      "prod-01"
    ],
    "gallery": [
      "/images/products/prod-02-2.webp",
      "/images/products/prod-02-3.webp",
      "/images/products/prod-02-4.webp",
      "/images/products/prod-02-5.webp"
    ]
  },
  {
    "id": "prod-03",
    "sku": "CV-COC-003",
    "name": "Cafetera superautomática",
    "brand": "Casavera Atelier",
    "model": "CV-SA15G",
    "categoryId": "cocina",
    "shortDescription": "Molinillo cónico integrado de 13 niveles y preparación de café en un solo toque.",
    "longDescription": "Disfruta de café recién molido cada mañana. Permite personalizar intensidad, volumen y temperatura con sistema de autolimpieza tras cada ciclo y depósito hermético para 250 g de grano.",
    "price": 499,
    "stock": 5,
    "weightKg": 9.4,
    "dimensions": "25 × 41 × 35 cm",
    "availability": "pocas_unidades",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-03-1.webp",
    "rating": 4.6,
    "reviewCount": 42,
    "specs": [
      {
        "label": "Molinillo",
        "value": "Acero cónico (13 ajustes)"
      },
      {
        "label": "Presión",
        "value": "15 bares"
      },
      {
        "label": "Depósito de agua",
        "value": "1,9 L"
      },
      {
        "label": "Potencia",
        "value": "1.450 W"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Acero inoxidable, aluminio fundido, plásticos técnicos de alta resistencia",
    "relatedIds": [
      "prod-02",
      "prod-07",
      "prod-08"
    ],
    "gallery": [
      "/images/products/prod-03-2.webp",
      "/images/products/prod-03-3.webp",
      "/images/products/prod-03-4.webp",
      "/images/products/prod-03-5.webp"
    ]
  },
  {
    "id": "prod-04",
    "sku": "CV-COC-004",
    "name": "Robot de cocina multifunción",
    "brand": "Casavera Atelier",
    "model": "CV-RC35",
    "categoryId": "cocina",
    "shortDescription": "Jarra de acero de 3,5 L, báscula integrada y 12 funciones desde picar hasta cocinar al vapor.",
    "longDescription": "Sustituye múltiples aparatos en un solo equipo compacto. Incluye vaporera de dos niveles, mariposa emulsionadora, espátula de silicona y pantalla intuitiva en español.",
    "price": 389,
    "previousPrice": 449,
    "stock": 9,
    "weightKg": 7.1,
    "dimensions": "35 × 29 × 33 cm",
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-04-1.webp",
    "rating": 4.5,
    "reviewCount": 67,
    "specs": [
      {
        "label": "Capacidad jarra",
        "value": "3,5 L acero inoxidable"
      },
      {
        "label": "Potencia motor",
        "value": "1.200 W (calentamiento 1.000 W)"
      },
      {
        "label": "Temperatura",
        "value": "37 – 120 °C"
      },
      {
        "label": "Báscula",
        "value": "Integrada hasta 5 kg"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Jarra acero inoxidable 18/10, cuerpo plástico ABS reforzado, accesorios silicona alimentaria",
    "relatedIds": [
      "prod-01",
      "prod-05",
      "prod-08"
    ],
    "gallery": [
      "/images/products/prod-04-2.webp",
      "/images/products/prod-04-3.webp",
      "/images/products/prod-04-4.webp",
      "/images/products/prod-04-5.webp"
    ]
  },
  {
    "id": "prod-05",
    "sku": "CV-COC-005",
    "name": "Batidora de vaso",
    "brand": "Casavera",
    "model": "CV-BV1500",
    "categoryId": "cocina",
    "shortDescription": "Jarra de cristal borosilicato de 1,75 L y cuchillas de 6 hojas en titanio.",
    "longDescription": "Ideal para cremas calientes, batidos y picado de hielo con total estabilidad gracias a su base antideslizante en acabado mate.",
    "price": 79,
    "stock": 22,
    "weightKg": 3.9,
    "dimensions": "19 × 21 × 42 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-05-1.webp",
    "rating": 4.4,
    "reviewCount": 53,
    "specs": [
      {
        "label": "Potencia",
        "value": "1.500 W"
      },
      {
        "label": "Capacidad",
        "value": "1,75 L cristal térmico"
      },
      {
        "label": "Velocidades",
        "value": "5 + función Pulse"
      },
      {
        "label": "Cuchillas",
        "value": "6 hojas de acero recubierto"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Cristal borosilicato, acero inoxidable, base ABS con acabado soft-touch",
    "relatedIds": [
      "prod-08",
      "prod-04",
      "prod-01"
    ],
    "gallery": [
      "/images/products/prod-05-2.webp",
      "/images/products/prod-05-3.webp",
      "/images/products/prod-05-4.webp",
      "/images/products/prod-05-5.webp"
    ]
  },
  {
    "id": "prod-06",
    "sku": "CV-COC-006",
    "name": "Sandwichera eléctrica",
    "brand": "Casavera",
    "model": "CV-SW900",
    "categoryId": "cocina",
    "shortDescription": "Placas grill antiadherentes flotantes y apertura 180° para tostados uniformes.",
    "longDescription": "Acabado compacto en acero y negro mate, calentamiento rápido con termostato automático y bandeja recogegrasas extraíble.",
    "price": 44.9,
    "stock": 30,
    "weightKg": 2.1,
    "dimensions": "29 × 24 × 10 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-06-1.webp",
    "rating": 4.2,
    "reviewCount": 38,
    "specs": [
      {
        "label": "Potencia",
        "value": "900 W"
      },
      {
        "label": "Placas",
        "value": "Antiadherentes sin PFOA"
      },
      {
        "label": "Almacenaje",
        "value": "Vertical compacto"
      },
      {
        "label": "Indicadores",
        "value": "Piloto de temperatura"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Acero inoxidable, revestimiento cerámico antiadherente libre de PFOA/PFAS, asa tacto frío",
    "relatedIds": [
      "prod-07",
      "prod-02",
      "prod-01"
    ],
    "gallery": [
      "/images/products/prod-06-2.webp",
      "/images/products/prod-06-3.webp",
      "/images/products/prod-06-4.webp",
      "/images/products/prod-06-5.webp"
    ]
  },
  {
    "id": "prod-07",
    "sku": "CV-COC-007",
    "name": "Hervidor eléctrico",
    "brand": "Casavera Atelier",
    "model": "CV-HE17C",
    "categoryId": "cocina",
    "shortDescription": "Cuerpo de doble pared de 1,7 L con selector de temperatura para tés e infusiones.",
    "longDescription": "Mantiene el calor exterior frío al tacto mientras hierve rápidamente gracias a su resistencia oculta de 2.200 W. Boquilla de precisión antigoteo.",
    "price": 59,
    "stock": 25,
    "weightKg": 1.3,
    "dimensions": "21 × 16 × 25 cm",
    "availability": "en_stock",
    "published": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-07-1.webp",
    "rating": 4.8,
    "reviewCount": 91,
    "specs": [
      {
        "label": "Capacidad",
        "value": "1,7 L"
      },
      {
        "label": "Potencia",
        "value": "2.200 W"
      },
      {
        "label": "Base",
        "value": "Giratoria 360°"
      },
      {
        "label": "Seguridad",
        "value": "Apagado automático"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Acero inoxidable 304 de doble pared, base PP resistente al calor, filtro antical integrado",
    "relatedIds": [
      "prod-02",
      "prod-03",
      "prod-06"
    ],
    "gallery": [
      "/images/products/prod-07-2.webp",
      "/images/products/prod-07-3.webp",
      "/images/products/prod-07-4.webp",
      "/images/products/prod-07-5.webp"
    ]
  },
  {
    "id": "prod-08",
    "sku": "CV-COC-008",
    "name": "Batidora amasadora",
    "brand": "Casavera Atelier",
    "model": "CV-BA55",
    "categoryId": "cocina",
    "shortDescription": "Bol de acero inoxidable de 5,5 L con movimiento planetario y 3 accesorios metálicos.",
    "longDescription": "Preparada para masas densas de panadería, bizcochos y merengues gracias a sus 6 velocidades más pulso y motor de transmisión directa.",
    "price": 169,
    "stock": 11,
    "weightKg": 5.8,
    "dimensions": "38 × 24 × 32 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-08-1.webp",
    "rating": 4.6,
    "reviewCount": 58,
    "specs": [
      {
        "label": "Capacidad bol",
        "value": "5,5 L acero inox"
      },
      {
        "label": "Potencia",
        "value": "1.300 W"
      },
      {
        "label": "Accesorios",
        "value": "Gancho, pala y varillas"
      },
      {
        "label": "Velocidades",
        "value": "6 + pulso"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Cuerpo fundido aluminio, bol acero inoxidable 18/10, accesorios aluminio fundido cromado",
    "relatedIds": [
      "prod-04",
      "prod-05",
      "prod-01"
    ],
    "gallery": [
      "/images/products/prod-08-2.webp",
      "/images/products/prod-08-3.webp",
      "/images/products/prod-08-4.webp",
      "/images/products/prod-08-5.webp"
    ]
  },
  {
    "id": "prod-09",
    "sku": "CV-LIM-009",
    "name": "Robot aspirador",
    "brand": "Casavera Home",
    "model": "CV-RB5000",
    "categoryId": "limpieza",
    "shortDescription": "Navegación láser LiDAR, succión de 5.000 Pa y función de fregado controlado.",
    "longDescription": "Mapea varias plantas del hogar, evita obstáculos con precisión y regresa automáticamente a su base de carga discreta. Ideal para suelos de parqué y alfombras.",
    "price": 349,
    "previousPrice": 419,
    "stock": 8,
    "weightKg": 3.4,
    "dimensions": "35 × 35 × 9,6 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-09-1.webp",
    "rating": 4.7,
    "reviewCount": 156,
    "specs": [
      {
        "label": "Succión",
        "value": "5.000 Pa"
      },
      {
        "label": "Autonomía",
        "value": "Hasta 160 min"
      },
      {
        "label": "Navegación",
        "value": "Láser LiDAR 360°"
      },
      {
        "label": "Depósito polvo",
        "value": "450 ml + agua 250 ml"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Policarbonato ABS reforzado, ruedas goma silenciosa, cepillos silicona anti-enredos",
    "relatedIds": [
      "prod-10",
      "prod-11",
      "prod-13"
    ],
    "gallery": [
      "/images/products/prod-09-2.webp",
      "/images/products/prod-09-3.webp",
      "/images/products/prod-09-4.webp",
      "/images/products/prod-09-5.webp"
    ]
  },
  {
    "id": "prod-10",
    "sku": "CV-LIM-010",
    "name": "Aspiradora escoba sin cable",
    "brand": "Casavera Home",
    "model": "CV-AE420",
    "categoryId": "limpieza",
    "shortDescription": "Motor digital sin escobillas, batería extraíble de 60 min y cepillo antienredos.",
    "longDescription": "Ligera y equilibrada para limpiezas rápidas en suelos duros, alfombras y techos. Filtración ciclónica en 5 etapas con filtro HEPA lavable.",
    "price": 239,
    "stock": 14,
    "weightKg": 2.6,
    "dimensions": "25 × 22 × 118 cm",
    "availability": "en_stock",
    "published": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-10-1.webp",
    "rating": 4.5,
    "reviewCount": 87,
    "specs": [
      {
        "label": "Potencia",
        "value": "420 W motor digital"
      },
      {
        "label": "Autonomía",
        "value": "Hasta 60 min en modo Eco"
      },
      {
        "label": "Filtración",
        "value": "HEPA H13 lavable"
      },
      {
        "label": "Nivel sonoro",
        "value": "68 dB"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Aluminio anodizado, policarbonato transparente, filtro HEPA H13, batería Li-ion 2500 mAh",
    "relatedIds": [
      "prod-09",
      "prod-11",
      "prod-14"
    ],
    "gallery": [
      "/images/products/prod-10-2.webp",
      "/images/products/prod-10-3.webp",
      "/images/products/prod-10-4.webp",
      "/images/products/prod-10-5.webp"
    ]
  },
  {
    "id": "prod-11",
    "sku": "CV-LIM-011",
    "name": "Aspiradora de mano",
    "brand": "Casavera Home",
    "model": "CV-AM18",
    "categoryId": "limpieza",
    "shortDescription": "Compacta de carga USB-C para coche, encimeras y tapicerías delicadas.",
    "longDescription": "Equipada con boquilla estrecha para rincones y cepillo suave para textiles. Diseño minimalista pensado para tenerla siempre a mano.",
    "price": 54,
    "stock": 27,
    "weightKg": 0.72,
    "dimensions": "31 × 7 × 7 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-11-1.webp",
    "rating": 4.3,
    "reviewCount": 42,
    "specs": [
      {
        "label": "Succión",
        "value": "12.000 Pa"
      },
      {
        "label": "Autonomía",
        "value": "30 min"
      },
      {
        "label": "Carga",
        "value": "USB-C (3,5 h)"
      },
      {
        "label": "Peso",
        "value": "720 g"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "ABS reforzado, filtro lavable, boquillas PP, batería Li-ion 2000 mAh",
    "relatedIds": [
      "prod-10",
      "prod-14",
      "prod-09"
    ],
    "gallery": [
      "/images/products/prod-11-2.webp",
      "/images/products/prod-11-3.webp",
      "/images/products/prod-11-4.webp",
      "/images/products/prod-11-5.webp"
    ]
  },
  {
    "id": "prod-12",
    "sku": "CV-LIM-012",
    "name": "Limpiador a vapor",
    "brand": "Casavera Home",
    "model": "CV-LV1500",
    "categoryId": "limpieza",
    "shortDescription": "Higienización sin químicos a 105 °C con kit de 9 boquillas para baños y cocinas.",
    "longDescription": "Desincrusta grasa y suciedad difícil únicamente con agua a presión. Calentamiento listo en 35 segundos y bloqueo de seguridad infantil.",
    "price": 94,
    "stock": 13,
    "weightKg": 3.1,
    "dimensions": "28 × 19 × 24 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-12-1.webp",
    "rating": 4.4,
    "reviewCount": 35,
    "specs": [
      {
        "label": "Potencia",
        "value": "1.500 W"
      },
      {
        "label": "Presión vapor",
        "value": "3,5 bares"
      },
      {
        "label": "Calentamiento",
        "value": "35 segundos"
      },
      {
        "label": "Depósito",
        "value": "450 ml"
      }
    ],
    "energyClass": "A+",
    "warrantyYears": 3,
    "materials": "Caldera acero inoxidable, cuerpo ABS resistente al calor, accesorios latón cromado",
    "relatedIds": [
      "prod-14",
      "prod-13",
      "prod-09"
    ],
    "gallery": [
      "/images/products/prod-12-2.webp",
      "/images/products/prod-12-3.webp",
      "/images/products/prod-12-4.webp",
      "/images/products/prod-12-5.webp"
    ]
  },
  {
    "id": "prod-13",
    "sku": "CV-LIM-013",
    "name": "Robot limpiacristales",
    "brand": "Casavera Home",
    "model": "CV-LC280",
    "categoryId": "limpieza",
    "shortDescription": "Doble pulverizador ultrasónico, detección de bordes y cuerda de seguridad de 4 m.",
    "longDescription": "Limpia ventanales, mamparas y espejos con trayectorias inteligentes en Z/N. Incluye batería SAI de respaldo ante cortes eléctricos.",
    "price": 199,
    "stock": 4,
    "weightKg": 1.4,
    "dimensions": "24 × 24 × 8 cm",
    "availability": "pocas_unidades",
    "published": true,
    "imageUrl": "/images/products/prod-13-1.webp",
    "rating": 4.2,
    "reviewCount": 28,
    "specs": [
      {
        "label": "Adherencia",
        "value": "2.800 Pa"
      },
      {
        "label": "Seguridad",
        "value": "Batería respaldo 20 min"
      },
      {
        "label": "Cuerda",
        "value": "4 metros alta resistencia"
      },
      {
        "label": "Paños",
        "value": "6 microfibras lavables"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "ABS policarbonato, motor brushless, paños microfibra 80% poliéster / 20% poliamida",
    "relatedIds": [
      "prod-09",
      "prod-12",
      "prod-10"
    ],
    "gallery": [
      "/images/products/prod-13-2.webp",
      "/images/products/prod-13-3.webp",
      "/images/products/prod-13-4.webp",
      "/images/products/prod-13-5.webp"
    ]
  },
  {
    "id": "prod-14",
    "sku": "CV-LIM-014",
    "name": "Limpiador de tapicerías",
    "brand": "Casavera Home",
    "model": "CV-LT650",
    "categoryId": "limpieza",
    "shortDescription": "Inyección y extracción de agua para sofás, colchones, alfombras y asientos.",
    "longDescription": "Dos depósitos independientes (agua limpia y sucia) para una limpieza profunda de manchas rebeldes y alérgenos textiles.",
    "price": 139,
    "previousPrice": 169,
    "stock": 10,
    "weightKg": 4.3,
    "dimensions": "33 × 22 × 31 cm",
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-14-1.webp",
    "rating": 4.5,
    "reviewCount": 52,
    "specs": [
      {
        "label": "Potencia",
        "value": "650 W"
      },
      {
        "label": "Succión",
        "value": "14 kPa"
      },
      {
        "label": "Depósitos",
        "value": "1,4 L limpia / 1,0 L sucia"
      },
      {
        "label": "Manguera",
        "value": "1,8 m flexible"
      }
    ],
    "energyClass": "A+",
    "warrantyYears": 3,
    "materials": "Tanques polipropileno alimentario, manguera PVC reforzado, boquillas ABS, motor universal",
    "relatedIds": [
      "prod-12",
      "prod-10",
      "prod-11"
    ],
    "gallery": [
      "/images/products/prod-14-2.webp",
      "/images/products/prod-14-3.webp",
      "/images/products/prod-14-4.webp",
      "/images/products/prod-14-5.webp"
    ]
  },
  {
    "id": "prod-15",
    "sku": "CV-CLI-015",
    "name": "Calefactor cerámico",
    "brand": "Casavera Clima",
    "model": "CV-CC2000",
    "categoryId": "climatizacion",
    "shortDescription": "Calor inmediato PTC de 2.000 W, oscilación silenciosa y termostato digital.",
    "longDescription": "Ideal para despachos y dormitorios de hasta 22 m². Incorpora protección antivuelco, temporizador de 12 horas y modo ventilador.",
    "price": 69,
    "stock": 19,
    "weightKg": 2.2,
    "dimensions": "18 × 18 × 41 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-15-1.webp",
    "rating": 4.3,
    "reviewCount": 44,
    "specs": [
      {
        "label": "Potencia",
        "value": "1.200 / 2.000 W"
      },
      {
        "label": "Superficie",
        "value": "Hasta 22 m²"
      },
      {
        "label": "Seguridad",
        "value": "Antivuelco + sobrecalentamiento"
      },
      {
        "label": "Control",
        "value": "Panel táctil y mando"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Cerámica PTC, carcasa ABS ignífugo V0, rejilla acero inoxidable, base antivuelco",
    "relatedIds": [
      "prod-16",
      "prod-18",
      "prod-17"
    ],
    "gallery": [
      "/images/products/prod-15-2.webp",
      "/images/products/prod-15-3.webp",
      "/images/products/prod-15-4.webp",
      "/images/products/prod-15-5.webp"
    ]
  },
  {
    "id": "prod-16",
    "sku": "CV-CLI-016",
    "name": "Radiador de aceite",
    "brand": "Casavera Clima",
    "model": "CV-RO9E",
    "categoryId": "climatizacion",
    "shortDescription": "9 elementos de inercia térmica con 3 niveles de potencia y ruedas ocultas.",
    "longDescription": "Calefacción uniforme y totalmente silenciosa sin resecar el ambiente, perfecta para estancias prolongadas durante el invierno.",
    "price": 109,
    "stock": 15,
    "weightKg": 9.8,
    "dimensions": "42 × 24 × 64 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-16-1.webp",
    "rating": 4.6,
    "reviewCount": 78,
    "specs": [
      {
        "label": "Potencia",
        "value": "800 / 1.200 / 2.000 W"
      },
      {
        "label": "Elementos",
        "value": "9 aletas de acero"
      },
      {
        "label": "Superficie",
        "value": "Hasta 25 m²"
      },
      {
        "label": "Temporizador",
        "value": "24 horas programable"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Acero al carbono con acabado epoxi, aceite mineral térmico, ruedas nylon con freno",
    "relatedIds": [
      "prod-15",
      "prod-17",
      "prod-19"
    ],
    "gallery": [
      "/images/products/prod-16-2.webp",
      "/images/products/prod-16-3.webp",
      "/images/products/prod-16-4.webp",
      "/images/products/prod-16-5.webp"
    ]
  },
  {
    "id": "prod-17",
    "sku": "CV-CLI-017",
    "name": "Deshumidificador",
    "brand": "Casavera Clima",
    "model": "CV-DH20L",
    "categoryId": "climatizacion",
    "shortDescription": "Extracción de hasta 20 L/día con modo secado de ropa y drenaje continuo.",
    "longDescription": "Ayuda a prevenir condensación, moho y olores de humedad en zonas costeras o interiores húmedos. Funcionamiento discreto de solo 39 dB.",
    "price": 219,
    "stock": 7,
    "weightKg": 12.6,
    "dimensions": "34 × 23 × 51 cm",
    "availability": "en_stock",
    "published": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-17-1.webp",
    "rating": 4.4,
    "reviewCount": 61,
    "specs": [
      {
        "label": "Capacidad extracción",
        "value": "20 L / 24 h"
      },
      {
        "label": "Depósito",
        "value": "4,2 L con parada auto"
      },
      {
        "label": "Ruido",
        "value": "39 dB"
      },
      {
        "label": "Área recomendada",
        "value": "Hasta 45 m²"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Carcasa ABS, compresor rotativo, intercambiador aluminio-cobre, filtro lavable",
    "relatedIds": [
      "prod-18",
      "prod-30",
      "prod-19"
    ],
    "gallery": [
      "/images/products/prod-17-2.webp",
      "/images/products/prod-17-3.webp",
      "/images/products/prod-17-4.webp",
      "/images/products/prod-17-5.webp"
    ]
  },
  {
    "id": "prod-18",
    "sku": "CV-CLI-018",
    "name": "Purificador de aire HEPA",
    "brand": "Casavera Clima",
    "model": "CV-PA320",
    "categoryId": "climatizacion",
    "shortDescription": "Filtración verdadera HEPA H13 y carbón activo para polen, polvo y olores.",
    "longDescription": "Diseño cilíndrico en blanco mate con sensor láser PM2.5 que ajusta automáticamente la velocidad y modo noche ultra silencioso (22 dB).",
    "price": 179,
    "previousPrice": 209,
    "stock": 16,
    "weightKg": 4.5,
    "dimensions": "24 × 24 × 46 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-18-1.webp",
    "rating": 4.7,
    "reviewCount": 93,
    "specs": [
      {
        "label": "CADR",
        "value": "320 m³/h"
      },
      {
        "label": "Filtro",
        "value": "3 etapas (Prefiltro, HEPA H13, Carbón)"
      },
      {
        "label": "Modo noche",
        "value": "22 dB"
      },
      {
        "label": "Superficie",
        "value": "Hasta 40 m²"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "ABS policarbonato, filtro HEPA H13 (fibra vidrio), carbón activado coco, motor DC brushless",
    "relatedIds": [
      "prod-19",
      "prod-17",
      "prod-20"
    ],
    "gallery": [
      "/images/products/prod-18-2.webp",
      "/images/products/prod-18-3.webp",
      "/images/products/prod-18-4.webp",
      "/images/products/prod-18-5.webp"
    ]
  },
  {
    "id": "prod-19",
    "sku": "CV-CLI-019",
    "name": "Humidificador ultrasónico",
    "brand": "Casavera Clima",
    "model": "CV-HU4L",
    "categoryId": "climatizacion",
    "shortDescription": "Depósito superior de 4 L de fácil llenado con niebla fría regulable e higróstato.",
    "longDescription": "Mantiene niveles óptimos de humedad en dormitorios infantiles o estancias con calefacción, con apagado automático sin agua.",
    "price": 59,
    "stock": 20,
    "weightKg": 1.6,
    "dimensions": "19 × 19 × 31 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-19-1.webp",
    "rating": 4.5,
    "reviewCount": 57,
    "specs": [
      {
        "label": "Depósito",
        "value": "4 litros"
      },
      {
        "label": "Autonomía",
        "value": "Hasta 36 h"
      },
      {
        "label": "Nivel sonoro",
        "value": "26 dB"
      },
      {
        "label": "Cobertura",
        "value": "30 m²"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Tanque PP alimentario, transductor cerámico, boquilla ABS, base antideslizante TPE",
    "relatedIds": [
      "prod-18",
      "prod-16",
      "prod-15"
    ],
    "gallery": [
      "/images/products/prod-19-2.webp",
      "/images/products/prod-19-3.webp",
      "/images/products/prod-19-4.webp",
      "/images/products/prod-19-5.webp"
    ]
  },
  {
    "id": "prod-20",
    "sku": "CV-CLI-020",
    "name": "Ventilador de pie",
    "brand": "Casavera Clima",
    "model": "CV-VPDC",
    "categoryId": "climatizacion",
    "shortDescription": "Motor DC silencioso de bajo consumo con 12 velocidades y oscilación 3D.",
    "longDescription": "Altura regulable y estética arquitectónica para refrescar salones durante los meses cálidos gastando una fracción de energía.",
    "price": 99,
    "stock": 14,
    "weightKg": 5.2,
    "dimensions": "35 × 35 × 125 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-20-1.webp",
    "rating": 4.4,
    "reviewCount": 49,
    "specs": [
      {
        "label": "Motor",
        "value": "DC brushless 28 W"
      },
      {
        "label": "Velocidades",
        "value": "12 + modo brisa"
      },
      {
        "label": "Ruido mínimo",
        "value": "24 dB"
      },
      {
        "label": "Temporizador",
        "value": "12 horas"
      }
    ],
    "energyClass": "A+++",
    "warrantyYears": 3,
    "materials": "Aluminio anodizado, aspas ABS reforzado, base acero pintado, motor DC sin escobillas",
    "relatedIds": [
      "prod-18",
      "prod-17",
      "prod-15"
    ],
    "gallery": [
      "/images/products/prod-20-2.webp",
      "/images/products/prod-20-3.webp",
      "/images/products/prod-20-4.webp",
      "/images/products/prod-20-5.webp"
    ]
  },
  {
    "id": "prod-21",
    "sku": "CV-CUI-021",
    "name": "Secador de pelo iónico",
    "brand": "Casavera Care",
    "model": "CV-SP1800",
    "categoryId": "cuidado-personal",
    "shortDescription": "Motor de alta velocidad sin escobillas, control térmico inteligente y boquilla magnética.",
    "longDescription": "Reduce el encrespamiento mediante emisión continua de iones negativos mientras protege el brillo natural del cabello. Acabado antracita con anillo dorado satinado.",
    "price": 129,
    "previousPrice": 159,
    "stock": 16,
    "weightKg": 0.58,
    "dimensions": "26 × 9 × 7 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-21-1.webp",
    "rating": 4.8,
    "reviewCount": 112,
    "specs": [
      {
        "label": "Potencia",
        "value": "1.800 W (110.000 rpm)"
      },
      {
        "label": "Accesorios",
        "value": "Concentrador + difusor magnético"
      },
      {
        "label": "Temperaturas",
        "value": "4 niveles + golpe frío"
      },
      {
        "label": "Cable",
        "value": "2,5 m profesional"
      }
    ],
    "energyClass": "A+",
    "warrantyYears": 3,
    "materials": "Policarbonato resistente al calor, motor brushless, rejilla cerámica turmalina, cable goma profesional",
    "relatedIds": [
      "prod-22",
      "prod-23",
      "prod-24"
    ],
    "gallery": [
      "/images/products/prod-21-2.webp",
      "/images/products/prod-21-3.webp",
      "/images/products/prod-21-4.webp",
      "/images/products/prod-21-5.webp"
    ]
  },
  {
    "id": "prod-22",
    "sku": "CV-CUI-022",
    "name": "Plancha de pelo cerámica",
    "brand": "Casavera Care",
    "model": "CV-PP230",
    "categoryId": "cuidado-personal",
    "shortDescription": "Placas flotantes de cerámica con turmalina y calentamiento uniforme en 20 segundos.",
    "longDescription": "Deslizamiento suave sin tirones con rango térmico de 140 °C a 230 °C apto para todo tipo de cabello y apagado automático de seguridad.",
    "price": 74,
    "stock": 19,
    "weightKg": 0.44,
    "dimensions": "29 × 3,2 × 3,5 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-22-1.webp",
    "rating": 4.6,
    "reviewCount": 73,
    "specs": [
      {
        "label": "Temperatura",
        "value": "140 – 230 °C digital"
      },
      {
        "label": "Placas",
        "value": "Cerámica y turmalina"
      },
      {
        "label": "Seguridad",
        "value": "Apagado a los 60 min"
      },
      {
        "label": "Voltaje",
        "value": "Universal 100–240 V"
      }
    ],
    "energyClass": "A+",
    "warrantyYears": 3,
    "materials": "Placas cerámica-turmalina flotantes, carcasa policarbonato, cable giratorio 360°",
    "relatedIds": [
      "prod-21",
      "prod-23",
      "prod-24"
    ],
    "gallery": [
      "/images/products/prod-22-2.webp",
      "/images/products/prod-22-3.webp",
      "/images/products/prod-22-4.webp",
      "/images/products/prod-22-5.webp"
    ]
  },
  {
    "id": "prod-23",
    "sku": "CV-CUI-023",
    "name": "Cortapelos y barba",
    "brand": "Casavera Care",
    "model": "CV-CB12",
    "categoryId": "cuidado-personal",
    "shortDescription": "Cuchillas de acero autoafilables, resistente al agua IPX6 y 120 min de autonomía.",
    "longDescription": "Kit completo de precisión con dial de longitud en pasos de 0,5 mm y base de carga minimalista para baño.",
    "price": 62,
    "stock": 23,
    "weightKg": 0.38,
    "dimensions": "16 × 4,5 × 4,2 cm",
    "availability": "en_stock",
    "published": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-23-1.webp",
    "rating": 4.5,
    "reviewCount": 64,
    "specs": [
      {
        "label": "Autonomía",
        "value": "120 min litio"
      },
      {
        "label": "Resistencia",
        "value": "IPX6 lavable"
      },
      {
        "label": "Cuchillas",
        "value": "Acero inoxidable autoafilable"
      },
      {
        "label": "Peines guía",
        "value": "4 peines (1 – 18 mm)"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Cuchillas acero inoxidable 440C, cuerpo ABS goma soft-touch, batería Li-ion, peines PP",
    "relatedIds": [
      "prod-21",
      "prod-22",
      "prod-24"
    ],
    "gallery": [
      "/images/products/prod-23-2.webp",
      "/images/products/prod-23-3.webp",
      "/images/products/prod-23-4.webp",
      "/images/products/prod-23-5.webp"
    ]
  },
  {
    "id": "prod-24",
    "sku": "CV-CUI-024",
    "name": "Plancha de vapor vertical",
    "brand": "Casavera Care",
    "model": "CV-PV1600",
    "categoryId": "cuidado-personal",
    "shortDescription": "Lista en 25 segundos para camisas, americanas y cortinas sin tabla de planchar.",
    "longDescription": "Flujo de vapor constante de 28 g/min que elimina arrugas y refresca tejidos delicados de forma rápida y segura.",
    "price": 68,
    "stock": 15,
    "weightKg": 1.05,
    "dimensions": "16 × 12 × 28 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-24-1.webp",
    "rating": 4.3,
    "reviewCount": 41,
    "specs": [
      {
        "label": "Potencia",
        "value": "1.600 W"
      },
      {
        "label": "Vapor continuo",
        "value": "28 g/min"
      },
      {
        "label": "Depósito",
        "value": "280 ml extraíble"
      },
      {
        "label": "Calentamiento",
        "value": "25 segundos"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Caldera aluminio, placa cerámica, depósito PP, manguera silicona, gancho acero",
    "relatedIds": [
      "prod-30",
      "prod-21",
      "prod-22"
    ],
    "gallery": [
      "/images/products/prod-24-2.webp",
      "/images/products/prod-24-3.webp",
      "/images/products/prod-24-4.webp",
      "/images/products/prod-24-5.webp"
    ]
  },
  {
    "id": "prod-25",
    "sku": "CV-ALM-025",
    "name": "Cajas organizadoras de zapatos",
    "brand": "Casavera Living",
    "model": "CV-CZ6",
    "categoryId": "almacenamiento",
    "shortDescription": "Set de 6 cajas apilables en lino reforzado con puerta frontal transparente.",
    "longDescription": "Protegen el calzado del polvo y permiten identificar cada par al instante. Estructura rígida plegable para optimizar armarios y recibidores.",
    "price": 49,
    "stock": 28,
    "weightKg": 2.9,
    "dimensions": "34 × 24 × 18 cm (unidad)",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-25-1.webp",
    "rating": 4.4,
    "reviewCount": 58,
    "specs": [
      {
        "label": "Contenido",
        "value": "Pack de 6 unidades"
      },
      {
        "label": "Material",
        "value": "Lino sintético y estructura PP"
      },
      {
        "label": "Capacidad",
        "value": "Hasta talla 46 EU"
      },
      {
        "label": "Ventilación",
        "value": "Orificios traseros transpirables"
      }
    ],
    "energyClass": "N/A",
    "warrantyYears": 2,
    "materials": "Lino sintético 100% poliéster, estructura polipropileno reforzado, ventana PET transparente",
    "relatedIds": [
      "prod-26",
      "prod-27",
      "prod-28"
    ],
    "gallery": [
      "/images/products/prod-25-2.webp",
      "/images/products/prod-25-3.webp",
      "/images/products/prod-25-4.webp",
      "/images/products/prod-25-5.webp"
    ]
  },
  {
    "id": "prod-26",
    "sku": "CV-ALM-026",
    "name": "Zapatero moderno",
    "brand": "Casavera Living",
    "model": "CV-ZM24",
    "categoryId": "almacenamiento",
    "shortDescription": "Mueble estrecho de solo 24 cm de fondo en roble claro y acero negro mate.",
    "longDescription": "Dos trampillas abatibles con doble altura interior para alojar hasta 16 pares con estética arquitectónica pensada para recibidores españoles.",
    "price": 159,
    "stock": 9,
    "weightKg": 19.5,
    "dimensions": "80 × 24 × 98 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "imageUrl": "/images/products/prod-26-1.webp",
    "rating": 4.7,
    "reviewCount": 84,
    "specs": [
      {
        "label": "Capacidad",
        "value": "Hasta 16 pares"
      },
      {
        "label": "Material",
        "value": "Tablero roble y acero pintado"
      },
      {
        "label": "Fondo",
        "value": "24 cm extrafino"
      },
      {
        "label": "Montaje",
        "value": "Incluye anclaje a pared"
      }
    ],
    "energyClass": "N/A",
    "warrantyYears": 3,
    "materials": "Tablero DM roble natural, estructura acero pintado epoxi negro mate, bisagras amortiguadas",
    "relatedIds": [
      "prod-25",
      "prod-27",
      "prod-28"
    ],
    "gallery": [
      "/images/products/prod-26-2.webp",
      "/images/products/prod-26-3.webp",
      "/images/products/prod-26-4.webp",
      "/images/products/prod-26-5.webp"
    ]
  },
  {
    "id": "prod-27",
    "sku": "CV-ALM-027",
    "name": "Cajas de almacenamiento plegables",
    "brand": "Casavera Living",
    "model": "CV-CP4",
    "categoryId": "almacenamiento",
    "shortDescription": "Pack de 4 cestas textiles de gran capacidad con tapa y asas reforzadas.",
    "longDescription": "Solución versátil para ropa de temporada, mantas o juguetes. Se pliegan completamente cuando no se utilizan.",
    "price": 42,
    "stock": 32,
    "weightKg": 2.3,
    "dimensions": "42 × 32 × 25 cm (unidad)",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-27-1.webp",
    "rating": 4.5,
    "reviewCount": 52,
    "specs": [
      {
        "label": "Contenido",
        "value": "Pack de 4 unidades"
      },
      {
        "label": "Capacidad",
        "value": "33 L por caja"
      },
      {
        "label": "Acabado",
        "value": "Tejido neutro lavable"
      },
      {
        "label": "Asas",
        "value": "Reforzadas con costura doble"
      }
    ],
    "energyClass": "N/A",
    "warrantyYears": 2,
    "materials": "Poliéster 600D recubierto PE, estructura cartón rígido reciclado, asas nylon reforzado",
    "relatedIds": [
      "prod-28",
      "prod-25",
      "prod-26"
    ],
    "gallery": [
      "/images/products/prod-27-2.webp",
      "/images/products/prod-27-3.webp",
      "/images/products/prod-27-4.webp",
      "/images/products/prod-27-5.webp"
    ]
  },
  {
    "id": "prod-28",
    "sku": "CV-ALM-028",
    "name": "Organizadores bajo la cama",
    "brand": "Casavera Living",
    "model": "CV-OB2",
    "categoryId": "almacenamiento",
    "shortDescription": "Par de bolsas rígidas extraplanas con doble cremallera y ventana identificadora.",
    "longDescription": "Aprovecha el espacio bajo camas de 16 cm o más manteniendo edredones, sábanas y abrigos libres de polvo.",
    "price": 34,
    "stock": 26,
    "weightKg": 1.5,
    "dimensions": "80 × 45 × 15 cm (unidad)",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-28-1.webp",
    "rating": 4.4,
    "reviewCount": 37,
    "specs": [
      {
        "label": "Contenido",
        "value": "Pack de 2 unidades"
      },
      {
        "label": "Altura",
        "value": "15 cm perfil bajo"
      },
      {
        "label": "Cremallera",
        "value": "Acero bidireccional"
      },
      {
        "label": "Asas",
        "value": "3 asas de extracción"
      }
    ],
    "energyClass": "N/A",
    "warrantyYears": 2,
    "materials": "Poliéster 600D laminado PE, base cartón rígido 3 mm, cremalleras YKK, ventana PVC transparente",
    "relatedIds": [
      "prod-27",
      "prod-25",
      "prod-26"
    ],
    "gallery": [
      "/images/products/prod-28-2.webp",
      "/images/products/prod-28-3.webp",
      "/images/products/prod-28-4.webp",
      "/images/products/prod-28-5.webp"
    ]
  },
  {
    "id": "prod-29",
    "sku": "CV-HOG-029",
    "name": "Máquina de coser doméstica",
    "brand": "Casavera Home",
    "model": "CV-MC24",
    "categoryId": "otros-hogar",
    "shortDescription": "24 puntadas integradas, brazo libre, luz LED fría y ojal automático en 4 pasos.",
    "longDescription": "Ideal tanto para arreglos cotidianos como para proyectos creativos en tejidos ligeros y vaqueros. Incluye prensatelas y kit de accesorios.",
    "price": 149,
    "stock": 6,
    "weightKg": 6.1,
    "dimensions": "39 × 17 × 29 cm",
    "availability": "en_stock",
    "published": true,
    "imageUrl": "/images/products/prod-29-1.webp",
    "rating": 4.2,
    "reviewCount": 29,
    "specs": [
      {
        "label": "Puntadas",
        "value": "24 programas"
      },
      {
        "label": "Motor",
        "value": "70 W con pedal electrónico"
      },
      {
        "label": "Iluminación",
        "value": "LED integrada"
      },
      {
        "label": "Estructura",
        "value": "Chasis metálico interior"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Chasis aluminio fundido, carcasa ABS, componentes internos acero/cromo, luz LED 0,5W",
    "relatedIds": [
      "prod-30",
      "prod-24",
      "prod-27"
    ],
    "gallery": [
      "/images/products/prod-29-2.webp",
      "/images/products/prod-29-3.webp",
      "/images/products/prod-29-4.webp",
      "/images/products/prod-29-5.webp"
    ]
  },
  {
    "id": "prod-30",
    "sku": "CV-HOG-030",
    "name": "Tendedero eléctrico plegable",
    "brand": "Casavera Home",
    "model": "CV-TE230",
    "categoryId": "otros-hogar",
    "shortDescription": "Aluminio anodizado de 230 W con alas plegables para secado rápido en interiores.",
    "longDescription": "Perfecto para días de lluvia o invierno en España. Alcanza una temperatura suave y segura para prendas delicadas ocupando mínimo espacio al guardarlo.",
    "price": 84,
    "previousPrice": 99,
    "stock": 11,
    "weightKg": 3.3,
    "dimensions": "147 × 54 × 94 cm (abierto)",
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-30-1.webp",
    "rating": 4.6,
    "reviewCount": 71,
    "specs": [
      {
        "label": "Potencia",
        "value": "230 W bajo consumo"
      },
      {
        "label": "Varillas",
        "value": "18 barras calefactables"
      },
      {
        "label": "Temperatura",
        "value": "45 – 55 °C"
      },
      {
        "label": "Carga máxima",
        "value": "15 kg"
      }
    ],
    "energyClass": "A++",
    "warrantyYears": 3,
    "materials": "Aluminio anodizado 6063-T5, varillas calefactoras aluminio, patas ABS reforzado, cable 1,8m",
    "relatedIds": [
      "prod-17",
      "prod-24",
      "prod-29"
    ],
    "gallery": [
      "/images/products/prod-30-2.webp",
      "/images/products/prod-30-3.webp",
      "/images/products/prod-30-4.webp",
      "/images/products/prod-30-5.webp"
    ]
  },
  {
    "id": "prod-31",
    "sku": "CV-HOG-031",
    "name": "Báscula de cocina digital de precisión",
    "brand": "Casavera",
    "model": "CV-KS05",
    "categoryId": "otros-hogar",
    "shortDescription": "Báscula digital de 5 kg con precisión de 1 g, pantalla LCD retroiluminada y función de tara.",
    "longDescription": "Plataforma de vidrio templado de 23 × 17 cm fácil de limpiar, con conversión de unidades g/ml/lb:oz y apagado automático. Ideal para repostería precisa y control diario de porciones.",
    "price": 24.9,
    "previousPrice": 34.9,
    "stock": 22,
    "weightKg": 0.4,
    "dimensions": "23 × 17 × 2 cm",
    "availability": "en_stock",
    "published": true,
    "featured": false,
    "isNew": true,
    "isOffer": true,
    "specs": [
      {
        "label": "Capacidad máxima",
        "value": "5 kg"
      },
      {
        "label": "Precisión",
        "value": "1 g"
      },
      {
        "label": "Unidades",
        "value": "g / ml / lb:oz"
      },
      {
        "label": "Alimentación",
        "value": "2 pilas AAA (incluidas)"
      }
    ],
    "energyClass": "N/A",
    "warrantyYears": 2,
    "materials": "Vidrio templado 5 mm, base ABS, sensor alta precisión, pantalla LCD con retroiluminación",
    "relatedIds": [
      "prod-01",
      "prod-09",
      "prod-32"
    ],
    "imageUrl": "/images/products/prod-31-1.webp",
    "rating": 4.8,
    "reviewCount": 96,
    "gallery": [
      "/images/products/prod-31-2.webp",
      "/images/products/prod-31-3.webp",
      "/images/products/prod-31-4.webp",
      "/images/products/prod-31-5.webp"
    ]
  },
  {
    "id": "prod-32",
    "sku": "CV-HOG-032",
    "name": "Procesador de alimentos multifunción",
    "brand": "Casavera",
    "model": "CV-FP12",
    "categoryId": "cocina",
    "shortDescription": "Robot de cocina 850 W con bol de 2,1 L, cuchilla picadora, disco rallador y batidor para masas ligeras.",
    "longDescription": "Pica, ralla, rebana, amasa y bate con dos velocidades y función pulso. Bol graduado de 2,1 litros con tapa de seguridad y compartimento para guardar accesorios. Base antideslizante y piezas aptas para lavavajillas.",
    "price": 89,
    "previousPrice": 119,
    "stock": 14,
    "weightKg": 3.8,
    "dimensions": "22 × 21 × 38 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "isOffer": true,
    "specs": [
      {
        "label": "Potencia",
        "value": "850 W"
      },
      {
        "label": "Capacidad del bol",
        "value": "2,1 litros"
      },
      {
        "label": "Velocidades",
        "value": "2 + pulso"
      },
      {
        "label": "Accesorios",
        "value": "Cuchilla, disco rallador, batidor"
      }
    ],
    "energyClass": "A",
    "warrantyYears": 3,
    "materials": "Bol policarbonato libre BPA, base ABS, cuchillas acero inoxidable, discos acero, tapa seguridad",
    "relatedIds": [
      "prod-05",
      "prod-09",
      "prod-01"
    ],
    "imageUrl": "/images/products/prod-32-1.webp",
    "rating": 4.7,
    "reviewCount": 83,
    "gallery": [
      "/images/products/prod-32-2.webp",
      "/images/products/prod-32-3.webp",
      "/images/products/prod-32-4.webp",
      "/images/products/prod-32-5.webp"
    ]
  },
  {
    "id": "prod-33",
    "sku": "CV-MOV-033",
    "name": "Trottinette électrique Xiaomi",
    "brand": "Xiaomi",
    "model": "Mi Electric Scooter 4",
    "categoryId": "mobilidad",
    "shortDescription": "Trottinette pliable avec moteur silencieux et autonomie jusqu’à 35 km.",
    "longDescription": "Trottinette urbaine équipée d’un moteur électrique, d’un écran intégré, d’une batterie longue durée et d’un éclairage avant/arrière.",
    "price": 499,
    "previousPrice": 549,
    "stock": 12,
    "weightKg": 17,
    "dimensions": "116 × 43 × 121 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-33-1.webp",
    "rating": 4.6,
    "reviewCount": 71,
    "specs": [
      {"label": "Autonomie", "value": "35 km"},
      {"label": "Moteur", "value": "300 W"},
      {"label": "Pliage", "value": "Rapide"},
      {"label": "Garantie", "value": "3 ans"}
    ],
    "warrantyYears": 3,
    "gallery": ["/images/products/prod-33-2.webp", "/images/products/prod-33-3.webp", "/images/products/prod-33-4.webp"]
  },
  {
    "id": "prod-34",
    "sku": "CV-MOV-034",
    "name": "Trottinette électrique Segway Ninebot",
    "brand": "Segway",
    "model": "Ninebot MAX G2",
    "categoryId": "mobilidad",
    "shortDescription": "Grande autonomie, suspension et pneus tubeless pour les trajets urbains.",
    "longDescription": "Modèle longue distance avec suspension avant/arrière, freinage puissant, moteur 900 W et pneus tubeless 10 pouces.",
    "price": 699,
    "previousPrice": 749,
    "stock": 8,
    "weightKg": 24,
    "dimensions": "120 × 50 × 130 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-34-1.webp",
    "rating": 4.8,
    "reviewCount": 54,
    "specs": [
      {"label": "Autonomie", "value": "70 km"},
      {"label": "Moteur", "value": "900 W"},
      {"label": "Pneus", "value": "Tubeless 10 pouces"},
      {"label": "Suspension", "value": "Avant et arrière"}
    ],
    "warrantyYears": 3,
    "gallery": ["/images/products/prod-34-2.webp", "/images/products/prod-34-3.webp", "/images/products/prod-34-4.webp"]
  },
  {
    "id": "prod-35",
    "sku": "CV-GAM-035",
    "name": "PlayStation 5 Slim",
    "brand": "Sony",
    "model": "CFI-2000 Lecteur UHD",
    "categoryId": "gaming",
    "shortDescription": "Console PS5 Slim avec lecteur Blu-ray, 1 To de stockage et manette DualSense.",
    "longDescription": "La PS5 Slim offre graphismes 4K, SSD ultra rapide et vibrations haptiques DualSense. Version avec lecteur UHD.",
    "price": 549,
    "previousPrice": 579,
    "stock": 15,
    "weightKg": 3.2,
    "dimensions": "35.6 × 21.6 × 9.6 cm",
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-35-1.webp",
    "rating": 4.9,
    "reviewCount": 218,
    "specs": [
      {"label": "Stockage", "value": "SSD 1 To"},
      {"label": "Sortie", "value": "4K UHD"},
      {"label": "Lecteur", "value": "Blu-ray Ultra HD"},
      {"label": "Manette", "value": "DualSense"}
    ],
    "warrantyYears": 2,
    "gallery": ["/images/products/prod-35-2.webp", "/images/products/prod-35-3.webp", "/images/products/prod-35-4.webp"]
  },
  {
    "id": "prod-36",
    "sku": "CV-GAM-036",
    "name": "PlayStation 5 Slim Edition digitale",
    "brand": "Sony",
    "model": "CFI-2000 Digital",
    "categoryId": "gaming",
    "shortDescription": "PS5 Slim entièrement numérique avec SSD 1 To et manette DualSense.",
    "longDescription": "PS5 Slim conçue pour les jeux numériques du PlayStation Store, avec design compact et stockage 1 To.",
    "price": 449,
    "previousPrice": 479,
    "stock": 10,
    "weightKg": 2.6,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-36-1.webp",
    "rating": 4.8,
    "reviewCount": 176,
    "specs": [
      {"label": "Stockage", "value": "SSD 1 To"},
      {"label": "Lecteur", "value": "Aucun"},
      {"label": "Téléchargements", "value": "PlayStation Store"},
      {"label": "Manette", "value": "DualSense"}
    ],
    "gallery": ["/images/products/prod-36-2.webp", "/images/products/prod-36-3.webp", "/images/products/prod-36-4.webp"]
  },
  {
    "id": "prod-37",
    "sku": "CV-GAM-037",
    "name": "Manette Sony DualSense",
    "brand": "Sony",
    "model": "DualSense",
    "categoryId": "gaming",
    "shortDescription": "Manette PS5 avec retour haptique, gâchettes adaptatives et microphone intégré.",
    "longDescription": "Manette officielle PS5 sans fil avec détection de mouvement, haut-parleur, port USB-C et batterie rechargeable.",
    "price": 74,
    "stock": 25,
    "weightKg": 0.28,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "imageUrl": "/images/products/prod-37-1.webp",
    "rating": 4.8,
    "reviewCount": 342,
    "specs": [
      {"label": "Connexion", "value": "Bluetooth / USB-C"},
      {"label": "Retour", "value": "Haptique"},
      {"label": "Gâchettes", "value": "Adaptatives"},
      {"label": "Compatibilité", "value": "PS5 et PC"}
    ],
    "gallery": ["/images/products/prod-37-2.webp", "/images/products/prod-37-3.webp", "/images/products/prod-37-4.webp"]
  },
  {
    "id": "prod-38",
    "sku": "CV-GAM-038",
    "name": "Spider-Man 2 PS5",
    "brand": "Sony Interactive",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Aventure PS5 sur disque avec Peter Parker et Miles Morales.",
    "longDescription": "Affrontez Venom dans une New York plus vaste avec les ailes Web Wings et les nouveaux pouvoirs symbiotes.",
    "price": 69,
    "stock": 20,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-38-1.webp",
    "rating": 4.7,
    "reviewCount": 289,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-aventure"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Langues", "value": "ES/FR/EN"}
    ],
    "gallery": ["/images/products/prod-38-2.webp", "/images/products/prod-38-3.webp", "/images/products/prod-38-4.webp"]
  },
  {
    "id": "prod-39",
    "sku": "CV-GAM-039",
    "name": "EA SPORTS FC 26 PS5",
    "brand": "EA Sports",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Jeu de football PS5 sur disque avec clubs et joueurs officiels.",
    "longDescription": "Football nouvelle génération avec modes de jeu en réseau, amélioration de l’IA et licences officielles.",
    "price": 69,
    "stock": 18,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-39-1.webp",
    "rating": 4.5,
    "reviewCount": 96,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Sport"},
      {"label": "Joueurs", "value": "1–4"},
      {"label": "En ligne", "value": "Oui"}
    ],
    "gallery": ["/images/products/prod-39-2.webp", "/images/products/prod-39-3.webp", "/images/products/prod-39-4.webp"]
  },
  {
    "id": "prod-40",
    "sku": "CV-GAM-040",
    "name": "Grand Theft Auto V PS5",
    "brand": "Rockstar Games",
    "model": "Édition PS5",
    "categoryId": "gaming",
    "shortDescription": "GTA V sur disque PS5 avec graphismes améliorés et GTA Online.",
    "longDescription": "Retrouvez Los Santos en 4K, avec chargements rapides, 60 FPS et commandes DualSense.",
    "price": 39,
    "previousPrice": 49,
    "stock": 22,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-40-1.webp",
    "rating": 4.8,
    "reviewCount": 612,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-aventure"},
      {"label": "Graphismes", "value": "4K / 60 FPS"},
      {"label": "En ligne", "value": "GTA Online"}
    ],
    "gallery": ["/images/products/prod-40-2.webp", "/images/products/prod-40-3.webp", "/images/products/prod-40-4.webp"]
  },
  {
    "id": "prod-41",
    "sku": "CV-GAM-041",
    "name": "Assassin’s Creed Mirage PS5",
    "brand": "Ubisoft",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Retour aux origines avec un jeu d’infiltration dans Bagdad.",
    "longDescription": "Incarnez Basim dans une aventure centrée sur l’infiltration, les assassins et les ruelles historiques de Bagdad.",
    "price": 39,
    "previousPrice": 49,
    "stock": 14,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-41-1.webp",
    "rating": 4.4,
    "reviewCount": 188,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-infiltration"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Langues", "value": "ES/FR/EN"}
    ],
    "gallery": ["/images/products/prod-41-2.webp", "/images/products/prod-41-3.webp", "/images/products/prod-41-4.webp"]
  },
  {
    "id": "prod-42",
    "sku": "CV-GAM-042",
    "name": "Assassin’s Creed Valhalla PS5",
    "brand": "Ubisoft",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Aventure viking dans l’Angleterre médiévale.",
    "longDescription": "Explorez les royaumes saxons, construisez votre colonie et devenez un guerrier Viking légendaire.",
    "price": 29,
    "previousPrice": 39,
    "stock": 16,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-42-1.webp",
    "rating": 4.6,
    "reviewCount": 304,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-RPG"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Mode", "value": "Monde ouvert"}
    ],
    "gallery": ["/images/products/prod-42-2.webp", "/images/products/prod-42-3.webp", "/images/products/prod-42-4.webp"]
  },
  {
    "id": "prod-43",
    "sku": "CV-GAM-043",
    "name": "Assassin’s Creed Shadows PS5",
    "brand": "Ubisoft",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Aventure au Japon féodal avec deux héros complémentaires.",
    "longDescription": "Jouez avec Naoe et Yasuke dans un monde ouvert du Japon féodal où furtivité, combat et saisons changent chaque mission.",
    "price": 69,
    "stock": 11,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-43-1.webp",
    "rating": 4.7,
    "reviewCount": 143,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-RPG"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Langues", "value": "ES/FR/EN"}
    ],
    "gallery": ["/images/products/prod-43-2.webp", "/images/products/prod-43-3.webp", "/images/products/prod-43-4.webp"]
  },
  {
    "id": "prod-44",
    "sku": "CV-GAM-044",
    "name": "Gran Turismo 7 PS5",
    "brand": "Sony Interactive",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Simulation automobile réaliste avec voitures, circuits et personnalisations.",
    "longDescription": "Découvrez des centaines de voitures et de circuits conçus pour tirer parti du retour haptique PS5.",
    "price": 49,
    "previousPrice": 69,
    "stock": 13,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-44-1.webp",
    "rating": 4.7,
    "reviewCount": 275,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Simulation"},
      {"label": "Joueurs", "value": "1–2"},
      {"label": "En ligne", "value": "Oui"}
    ],
    "gallery": ["/images/products/prod-44-2.webp", "/images/products/prod-44-3.webp", "/images/products/prod-44-4.webp"]
  },
  {
    "id": "prod-45",
    "sku": "CV-GAM-045",
    "name": "God of War Ragnarök PS5",
    "brand": "Sony Interactive",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "L’épopée mythologique de Kratos et Atreus sur PS5.",
    "longDescription": "Voyagez dans les neuf royaumes dans une aventure mêlant combats spectaculaires, exploration et histoire nordique.",
    "price": 59,
    "stock": 17,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "imageUrl": "/images/products/prod-45-1.webp",
    "rating": 4.9,
    "reviewCount": 421,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-aventure"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Langues", "value": "ES/FR/EN"}
    ],
    "gallery": ["/images/products/prod-45-2.webp", "/images/products/prod-45-3.webp", "/images/products/prod-45-4.webp"]
  },
  {
    "id": "prod-46",
    "sku": "CV-GAM-046",
    "name": "Astro Bot PS5",
    "brand": "Sony Interactive",
    "model": "Édition standard",
    "categoryId": "gaming",
    "shortDescription": "Aventure de plateforme familiale conçue pour la manette DualSense.",
    "longDescription": "Explorez plus de 50 mondes colorés, résolvez des défis créatifs et retrouvez les robots perdus.",
    "price": 49,
    "stock": 19,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-46-1.webp",
    "rating": 4.8,
    "reviewCount": 267,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Plateforme"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Public", "value": "Tous publics"}
    ],
    "gallery": ["/images/products/prod-46-2.webp", "/images/products/prod-46-3.webp", "/images/products/prod-46-4.webp"]
  },
  {
    "id": "prod-47",
    "sku": "CV-GAM-047",
    "name": "The Last of Us Part I PS5",
    "brand": "Naughty Dog",
    "model": "Édition PS5",
    "categoryId": "gaming",
    "shortDescription": "Remake complet du chef-d’œuvre post-apocalyptique sur disque PS5.",
    "longDescription": "Retrouvez Joel et Ellie avec graphismes remaniés, animations améliorées et ressenti DualSense.",
    "price": 59,
    "previousPrice": 69,
    "stock": 9,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "isOffer": true,
    "imageUrl": "/images/products/prod-47-1.webp",
    "rating": 4.8,
    "reviewCount": 355,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS5"},
      {"label": "Genre", "value": "Action-drama"},
      {"label": "Joueurs", "value": "1"},
      {"label": "Langues", "value": "ES/FR/EN"}
    ],
    "gallery": ["/images/products/prod-47-2.webp", "/images/products/prod-47-3.webp", "/images/products/prod-47-4.webp"]
  },
  {
    "id": "prod-48",
    "sku": "CV-GAM-048",
    "name": "PlayStation Portal",
    "brand": "Sony",
    "model": "Remote Player",
    "categoryId": "gaming",
    "shortDescription": "Lecteur portable pour jouer à sa PS5 via Remote Play.",
    "longDescription": "Écran LCD 8 pouces, commandes DualSense intégrées et sortie audio pour jouer aux jeux installés sur votre PS5.",
    "price": 199,
    "stock": 7,
    "weightKg": 0.53,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "isNew": true,
    "imageUrl": "/images/products/prod-48-1.webp",
    "rating": 4.5,
    "reviewCount": 124,
    "specs": [
      {"label": "Écran", "value": "LCD 8 pouces"},
      {"label": "Résolution", "value": "1080p"},
      {"label": "Connexion", "value": "Wi-Fi"},
      {"label": "Compatible", "value": "PS5"}
    ],
    "gallery": ["/images/products/prod-48-2.webp", "/images/products/prod-48-3.webp", "/images/products/prod-48-4.webp"]
  },
  {
    "id": "prod-49",
    "sku": "CV-GAM-049",
    "name": "Grand Theft Auto: The Trilogy",
    "brand": "Rockstar Games",
    "model": "Definitive Edition PS4",
    "categoryId": "gaming",
    "shortDescription": "GTA III, Vice City et San Andreas sur disque PS4.",
    "longDescription": "Compilation remasterisée des trois classiques GTA avec améliorations graphiques et contrôles modernisés.",
    "price": 34,
    "stock": 12,
    "weightKg": 0.1,
    "availability": "en_stock",
    "published": true,
    "featured": true,
    "imageUrl": "/images/products/prod-49-1.webp",
    "rating": 4.5,
    "reviewCount": 179,
    "specs": [
      {"label": "Support", "value": "Blu-ray PS4"},
      {"label": "Jeux", "value": "3"},
      {"label": "Genre", "value": "Action-aventure"},
      {"label": "Joueurs", "value": "1"}
    ],
    "gallery": ["/images/products/prod-49-2.webp", "/images/products/prod-49-3.webp", "/images/products/prod-49-4.webp"]
  }
];
