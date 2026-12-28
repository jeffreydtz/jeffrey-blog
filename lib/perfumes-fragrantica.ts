import type { Locale } from "@/lib/i18n/routing";
import type { PerfumeId } from "@/lib/perfumes-data";

/**
 * Datos olfativos de cada perfume, tomados de su ficha en Fragrantica
 * (www.fragrantica.com; nombres de notas en español de www.fragrantica.es),
 * consultados el 2026-12-28. `summary` es la línea de ocasión de la ficha.
 *
 * Un perfume sin ficha propia en Fragrantica NO lleva entrada: el detalle
 * no muestra nada antes que atribuirle las notas de otra edición. Es el caso
 * de "odyssey-mandarin-sky" (la Limited Edition no tiene página; la del
 * Odyssey Mandarin Sky regular es otro listado).
 */
export type PerfumeNotes = {
  top: Record<Locale, readonly string[]>;
  heart: Record<Locale, readonly string[]>;
  base: Record<Locale, readonly string[]>;
};

export type PerfumeFragrantica = {
  /** Ficha del perfume en Fragrantica. */
  url: string;
  family: Record<Locale, string>;
  /** Acordes principales, del más al menos marcado. */
  accords: Record<Locale, readonly string[]>;
  notes: PerfumeNotes;
  /** Resumen corto: carácter + ocasión ideal. */
  summary: Record<Locale, string>;
};

export const perfumeFragrantica: Partial<
  Record<PerfumeId, PerfumeFragrantica>
> = {
  "stronger-with-you-powerfully": {
    url: "https://www.fragrantica.com/perfume/Giorgio-Armani/Emporio-Armani-Stronger-With-You-Powerfully-123070.html",
    family: {
      es: "Oriental Vainilla",
      en: "Oriental Vanilla",
    },
    accords: {
      es: [
        "cálido especiado",
        "acereza",
        "avainillado",
        "ámbar",
        "dulce",
        "nuez",
        "balsámico",
        "amaderado",
        "lavanda",
        "atalcado",
      ],
      en: [
        "warm spicy",
        "cherry",
        "vanilla",
        "amber",
        "sweet",
        "nutty",
        "balsamic",
        "woody",
        "lavender",
        "powdery",
      ],
    },
    notes: {
      top: {
        es: ["cereza", "mandarina"],
        en: ["Cherry", "Mandarin Orange"],
      },
      heart: {
        es: ["especias", "lavanda"],
        en: ["Spices", "Lavender"],
      },
      base: {
        es: ["vainilla", "castaña", "Amberwood"],
        en: ["Vanilla", "Chestnut", "Amberwood"],
      },
    },
    summary: {
      es: "Oriental vainilla, cálido y dulce, con cereza y mandarina sobre un fondo de vainilla, castaña y Amberwood; perfecto para una noche de clima fresco.",
      en: "Oriental vanilla, warm and sweet, with cherry and mandarin over a base of vanilla, chestnut and amberwood; perfect for a cool-weather evening.",
    },
  },
  khamrah: {
    url: "https://www.fragrantica.com/perfume/Lattafa-Perfumes/Khamrah-75805.html",
    family: {
      es: "Oriental Especiada",
      en: "Oriental Spicy",
    },
    accords: {
      es: [
        "dulce",
        "cálido especiado",
        "avainillado",
        "ámbar",
        "canela",
        "amaderado",
        "fresco especiado",
        "afrutado",
      ],
      en: [
        "sweet",
        "warm spicy",
        "vanilla",
        "amber",
        "cinnamon",
        "woody",
        "fresh spicy",
        "fruity",
      ],
    },
    notes: {
      top: {
        es: ["canela", "nuez moscada", "bergamota"],
        en: ["Cinnamon", "Nutmeg", "Bergamot"],
      },
      heart: {
        es: ["dátiles", "praliné", "nardos", "Mahonial"],
        en: ["Dates", "Praline", "Tuberose", "Mahonial"],
      },
      base: {
        es: [
          "vainilla",
          "haba tonka",
          "Amberwood",
          "mirra",
          "benjuí",
          "Akigalawood",
        ],
        en: [
          "Vanilla",
          "Tonka Bean",
          "Amberwood",
          "Myrrh",
          "Benzoin",
          "Akigalawood",
        ],
      },
    },
    summary: {
      es: "Oriental especiado, dulce y cálido, con canela, dátiles y praliné sobre vainilla, mirra y benjuí; perfecto para una noche de invierno.",
      en: "Oriental spicy, sweet and warm, with cinnamon, dates and praline over vanilla, myrrh and benzoin; perfect for a winter night.",
    },
  },
  "bharara-king": {
    url: "https://www.fragrantica.com/perfume/Bharara/King-74184.html",
    family: {
      es: "Aromática",
      en: "Aromatic",
    },
    accords: {
      es: [
        "cítrico",
        "afrutado",
        "dulce",
        "avainillado",
        "atalcado",
        "almizclado",
        "ámbar",
        "fresco especiado",
      ],
      en: [
        "citrus",
        "fruity",
        "sweet",
        "vanilla",
        "powdery",
        "musky",
        "amber",
        "fresh spicy",
      ],
    },
    notes: {
      top: {
        es: ["naranja", "bergamota", "limón"],
        en: ["Orange", "Bergamot", "Lemon"],
      },
      heart: {
        es: ["notas afrutadas"],
        en: ["Fruity Notes"],
      },
      base: {
        es: ["vainilla", "almizcle blanco", "ámbar"],
        en: ["Vanilla", "White Musk", "Amber"],
      },
    },
    summary: {
      es: "Aromático, cítrico y afrutado, que abre con naranja, bergamota y limón y baja a vainilla, almizcle blanco y ámbar; ideal para salir de noche.",
      en: "Aromatic, citrusy and fruity, opening with orange, bergamot and lemon and drying down to vanilla, white musk and amber; ideal for a night out.",
    },
  },
  eros: {
    url: "https://www.fragrantica.com/perfume/Versace/Eros-16657.html",
    family: {
      es: "Aromática Fougère",
      en: "Aromatic Fougere",
    },
    accords: {
      es: [
        "avainillado",
        "aromático",
        "verde",
        "fresco especiado",
        "ámbar",
        "cítrico",
        "afrutado",
        "amaderado",
        "dulce",
        "fresco",
      ],
      en: [
        "vanilla",
        "aromatic",
        "green",
        "fresh spicy",
        "amber",
        "citrus",
        "fruity",
        "woody",
        "sweet",
        "fresh",
      ],
    },
    notes: {
      top: {
        es: ["menta", "manzana verde", "limón"],
        en: ["Mint", "Green Apple", "Lemon"],
      },
      heart: {
        es: ["haba tonka", "ambroxan", "geranio"],
        en: ["Tonka Bean", "Ambroxan", "Geranium"],
      },
      base: {
        es: [
          "vainilla de Madagascar",
          "cedro de Virginia",
          "cedro del Atlas",
          "vetiver",
          "musgo de roble",
        ],
        en: [
          "Madagascar Vanilla",
          "Virginian Cedar",
          "Atlas Cedar",
          "Vetiver",
          "Oakmoss",
        ],
      },
    },
    summary: {
      es: "Aromático fougère, fresco y dulce, con menta, manzana verde y limón sobre vainilla de Madagascar, cedro y musgo de roble; ideal para una salida de noche.",
      en: "Aromatic fougère, fresh and sweet, with mint, green apple and lemon over Madagascar vanilla, cedar and oakmoss; ideal for a night out.",
    },
  },
  "armani-code": {
    url: "https://www.fragrantica.com/perfume/Giorgio-Armani/Armani-Code-412.html",
    family: {
      es: "Oriental Especiada",
      en: "Oriental Spicy",
    },
    accords: {
      es: [
        "cítrico",
        "cuero",
        "anís",
        "especiado suave",
        "floral",
        "tabaco",
        "dulce",
        "aromático",
        "avainillado",
        "animálico",
      ],
      en: [
        "citrus",
        "leather",
        "anis",
        "soft spicy",
        "floral",
        "tobacco",
        "sweet",
        "aromatic",
        "vanilla",
        "animalic",
      ],
    },
    notes: {
      top: {
        es: ["limón", "bergamota"],
        en: ["Lemon", "Bergamot"],
      },
      heart: {
        es: ["anís estrellado", "flor del olivo", "madera de gaiac"],
        en: ["Star Anise", "Olive Blossom", "Guaiac Wood"],
      },
      base: {
        es: ["cuero", "haba tonka", "tabaco"],
        en: ["Leather", "Tonka Bean", "Tobacco"],
      },
    },
    summary: {
      es: "Oriental especiado, con cuero, tabaco y madera de gaiac, anís estrellado y un toque de limón y bergamota; perfecto para una noche elegante.",
      en: "Oriental spicy, with leather, tobacco and guaiac wood, star anise and a touch of lemon and bergamot; perfect for an elegant evening.",
    },
  },
  "wanted-by-night": {
    url: "https://www.fragrantica.com/perfume/Azzaro/Wanted-by-Night-49144.html",
    family: {
      es: "Amaderada Especiada",
      en: "Woody Spicy",
    },
    accords: {
      es: [
        "cálido especiado",
        "canela",
        "afrutado",
        "amaderado",
        "dulce",
        "cítrico",
        "ámbar",
        "tabaco",
        "avainillado",
        "aromático",
      ],
      en: [
        "warm spicy",
        "cinnamon",
        "fruity",
        "woody",
        "citrus",
        "sweet",
        "amber",
        "tobacco",
        "vanilla",
        "aromatic",
      ],
    },
    notes: {
      top: {
        es: ["canela", "mandarina", "lavanda", "limón"],
        en: ["Cinnamon", "Mandarin Orange", "Lavender", "Lemon"],
      },
      heart: {
        es: ["notas afrutadas", "incienso", "comino", "cedro rojo"],
        en: ["Fruity Notes", "Incense", "Cumin", "Red Cedar"],
      },
      base: {
        es: [
          "tabaco",
          "vainilla",
          "cedro",
          "cuero",
          "benjuí",
          "Iso E Super",
          "ciprés",
          "pachulí",
        ],
        en: [
          "Tobacco",
          "Vanilla",
          "Cedar",
          "Leather",
          "Benzoin",
          "Iso E Super",
          "Cypress",
          "Patchouli",
        ],
      },
    },
    summary: {
      es: "Amaderado especiado y cálido, con canela, tabaco, cedro y cuero; perfecto para una noche de salida.",
      en: "Woody spicy and warm, with cinnamon, tobacco, cedar and leather; perfect for a night out.",
    },
  },
  "kenzo-homme-intense": {
    url: "https://www.fragrantica.com/perfume/Kenzo/Kenzo-Homme-Eau-de-Toilette-Intense-67899.html",
    family: {
      es: "Amaderada Aromática",
      en: "Woody Aromatic",
    },
    accords: {
      es: [
        "amaderado",
        "marino",
        "acuático",
        "cálido especiado",
        "aromático",
        "afrutado",
        "dulce",
        "oud",
      ],
      en: [
        "woody",
        "marine",
        "aquatic",
        "warm spicy",
        "aromatic",
        "fruity",
        "sweet",
        "oud",
      ],
    },
    notes: {
      top: {
        es: ["notas marinas", "Calipsone", "pimienta rosa", "especias"],
        en: ["Sea Notes", "Calypsone", "Pink Pepper", "Spices"],
      },
      heart: {
        es: ["higo", "árbol de la higuera", "vetiver"],
        en: ["Fig", "Fig Tree", "Vetiver"],
      },
      base: {
        es: ["sándalo", "Akigalawood", "pachulí"],
        en: ["Sandalwood", "Akigalawood", "Patchouli"],
      },
    },
    summary: {
      es: "Amaderado aromático, marino y acuático, con pimienta rosa, higo, vetiver y sándalo; ideal para un día de verano.",
      en: "Woody aromatic, marine and aquatic, with pink pepper, fig, vetiver and sandalwood; ideal for a summer day.",
    },
  },
  "spicebomb-night-vision": {
    url: "https://www.fragrantica.com/perfume/Viktor-Rolf/Spicebomb-Night-Vision-Eau-de-Parfum-62253.html",
    family: {
      es: "Oriental Fougère",
      en: "Oriental Fougere",
    },
    accords: {
      es: [
        "fresco especiado",
        "aromático",
        "cálido especiado",
        "amaderado",
        "verde",
        "ámbar",
        "fresco",
        "afrutado",
        "nuez",
        "balsámico",
      ],
      en: [
        "fresh spicy",
        "aromatic",
        "warm spicy",
        "woody",
        "green",
        "amber",
        "fresh",
        "fruity",
        "nutty",
        "balsamic",
      ],
    },
    notes: {
      top: {
        es: [
          "manzana verde",
          "cardamomo",
          "pimienta negra",
          "nuez moscada",
          "chile",
          "clavos de olor",
          "limón",
          "pomelo",
        ],
        en: [
          "Green Apple",
          "Cardamom",
          "Black Pepper",
          "Nutmeg",
          "Chili Pepper",
          "Cloves",
          "Lemon",
          "Grapefruit",
        ],
      },
      heart: {
        es: [
          "lavanda",
          "menta",
          "esclarea",
          "romero",
          "resina de lentisco",
          "cilantro",
        ],
        en: [
          "Lavender",
          "Mint",
          "Clary Sage",
          "Rosemary",
          "Mastic or Lentisque",
          "Coriander",
        ],
      },
      base: {
        es: [
          "pistacho",
          "notas de frutos secos",
          "cedro",
          "abeto balsámico",
          "benjuí",
          "bálsamo del Perú",
          "incienso de olíbano",
          "pachulí",
          "ládano",
        ],
        en: [
          "Pistachio",
          "Nutty Notes",
          "Cedar",
          "Balsam Fir",
          "Benzoin",
          "Peru Balsam",
          "Olibanum",
          "Patchouli",
          "Labdanum",
        ],
      },
    },
    summary: {
      es: "Oriental fougère, fresco y cálido a la vez, con especias, manzana verde, menta y un fondo de pistacho, cedro e incienso; ideal para una noche fresca.",
      en: "Oriental fougère, fresh and warm at once, with spices, green apple, mint and a base of pistachio, cedar and incense; ideal for a cool evening.",
    },
  },
  "invictus-victory": {
    url: "https://www.fragrantica.com/perfume/Rabanne/Invictus-Victory-65177.html",
    family: {
      es: "Oriental",
      en: "Oriental",
    },
    accords: {
      es: [
        "avainillado",
        "ámbar",
        "dulce",
        "aromático",
        "especiado suave",
        "lavanda",
        "atalcado",
        "fresco especiado",
        "cítrico",
        "balsámico",
      ],
      en: [
        "vanilla",
        "amber",
        "sweet",
        "aromatic",
        "soft spicy",
        "lavender",
        "powdery",
        "fresh spicy",
        "citrus",
        "balsamic",
      ],
    },
    notes: {
      top: {
        es: ["pimienta rosa", "limón"],
        en: ["Pink Pepper", "Lemon"],
      },
      heart: {
        es: ["incienso de olíbano", "lavanda"],
        en: ["Olibanum", "Lavender"],
      },
      base: {
        es: ["vainilla", "haba tonka", "ámbar"],
        en: ["Vanilla", "Tonka Bean", "Amber"],
      },
    },
    summary: {
      es: "Oriental, dulce y avainillado, con pimienta rosa, olíbano y lavanda sobre vainilla, haba tonka y ámbar; perfecto para una noche de otoño o invierno.",
      en: "Oriental, sweet and vanilla-led, with pink pepper, olibanum and lavender over vanilla, tonka bean and amber; perfect for an autumn or winter night.",
    },
  },
};
