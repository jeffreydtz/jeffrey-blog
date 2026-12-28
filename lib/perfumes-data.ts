import type { Locale } from "@/lib/i18n/routing";

/**
 * /perfumes — el estante de frascos. El orden de esta lista ES el orden del
 * carrusel. Cada `id` tiene su frasco procedural en
 * components/perfumes/bottles.ts (mismo id); agregar un perfume implica
 * modelar su frasco ahí.
 */
export type PerfumeId =
  | "stronger-with-you-powerfully"
  | "odyssey-mandarin-sky"
  | "khamrah"
  | "bharara-king"
  | "eros"
  | "armani-code"
  | "wanted-by-night"
  | "kenzo-homme-intense"
  | "spicebomb-night-vision"
  | "invictus-victory";

export type Perfume = {
  id: PerfumeId;
  name: string;
  brand: string;
  concentration: string;
  year: number | null;
  /** Una línea sobre el frasco, por idioma. */
  bottle: Record<Locale, string>;
};

export const perfumes: readonly Perfume[] = [
  {
    id: "stronger-with-you-powerfully",
    name: "Stronger With You Powerfully",
    brand: "Emporio Armani",
    concentration: "Eau de Parfum",
    year: 2026,
    bottle: {
      es: "Vidrio grueso y transparente, jugo rojo oscuro, anillos entrelazados y tapa esférica gris plomo.",
      en: "Thick clear glass, dark red juice, intertwined rings and a gunmetal sphere cap.",
    },
  },
  {
    id: "odyssey-mandarin-sky",
    name: "Odyssey Mandarin Sky Limited Edition",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    year: null,
    bottle: {
      es: "Funda de cuero celeste con costuras y tapa naranja con asa, como una cantimplora.",
      en: "Sky-blue stitched leather sleeve and an orange cap with a handle, like a canteen.",
    },
  },
  {
    id: "khamrah",
    name: "Khamrah",
    brand: "Lattafa",
    concentration: "Eau de Parfum",
    year: 2022,
    bottle: {
      es: "Bloque de vidrio tallado en hojas diagonales, jugo ámbar, tapa de cristal y placa dorada.",
      en: "A glass block cut with diagonal leaves, amber juice, a crystal cap and a gold plaque.",
    },
  },
  {
    id: "bharara-king",
    name: "King",
    brand: "Bharara",
    concentration: "Parfum",
    year: null,
    bottle: {
      es: "Cilindro de vidrio ahumado envuelto en una celosía geométrica cobriza, con tapa de cobre.",
      en: "A smoked glass cylinder wrapped in a copper geometric lattice, with a copper cap.",
    },
  },
  {
    id: "eros",
    name: "Eros",
    brand: "Versace",
    concentration: "Eau de Toilette",
    year: 2012,
    bottle: {
      es: "Bloque turquesa con greca en relieve, la Medusa al centro y tapa azul con oro.",
      en: "A turquoise block with a Greek key in relief, Medusa at the centre and a blue and gold cap.",
    },
  },
  {
    id: "armani-code",
    name: "Armani Code",
    brand: "Giorgio Armani",
    concentration: "Eau de Toilette",
    year: 2004,
    bottle: {
      es: "Columna negra y brillante, aro plateado en el hombro y tapa negra.",
      en: "A glossy black column, a silver ring at the shoulder and a black cap.",
    },
  },
  {
    id: "wanted-by-night",
    name: "Wanted by Night",
    brand: "Azzaro",
    concentration: "Eau de Parfum",
    year: 2018,
    bottle: {
      es: "Tambor de revólver en metal oscuro, banda moleteada y jugo ámbar en la base.",
      en: "A revolver cylinder in dark metal, a knurled band and amber juice at the base.",
    },
  },
  {
    id: "kenzo-homme-intense",
    name: "Kenzo Homme Eau de Toilette Intense",
    brand: "Kenzo",
    concentration: "Eau de Toilette Intense",
    year: 2021,
    bottle: {
      es: "Una caña de bambú en vidrio azul profundo: tres tramos apilados y corte al sesgo.",
      en: "A bamboo cane in deep blue glass: three stacked segments and a slanted cut.",
    },
  },
  {
    id: "spicebomb-night-vision",
    name: "Spicebomb Night Vision",
    brand: "Viktor & Rolf",
    concentration: "Eau de Parfum",
    year: 2020,
    bottle: {
      es: "Granada de vidrio negro con banda verde y la anilla con el sello V&R.",
      en: "A black glass grenade with a green band and the pin ring with the V&R seal.",
    },
  },
  {
    id: "invictus-victory",
    name: "Invictus Victory",
    brand: "Rabanne",
    concentration: "Eau de Parfum",
    year: 2021,
    bottle: {
      es: "Trofeo negro facetado sobre base de vidrio transparente, con la V dorada.",
      en: "A faceted black trophy on a clear glass base, with the gold V.",
    },
  },
];
