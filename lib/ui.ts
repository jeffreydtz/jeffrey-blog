import type { PostLang } from "@/types/post";

/**
 * TODOS los strings de UI del sitio viven acá (spec: decisión "bilingüe").
 * Diccionario español; lib/i18n/en.ts mantiene las mismas claves en inglés.
 * SSR y clientes eligen el diccionario a partir de la URL pública.
 */
export const ui = {
  translationUnavailable:
    "Todavía no hay una traducción actualizada. Esta es la versión original en inglés.",
  siteTitle: "Jeffrey's blog",
  siteDescription:
    "Ensayos personales sobre atención, oficio y tecnología. Papel, tinta y espacio en blanco.",
  nav: {
    label: "Principal",
    home: "Inicio",
    archive: "Archivo",
    cabinet: "Gabinete",
    vinyl: "Vinilo",
    perfumes: "Perfumes",
    about: "Acerca de",
    colophon: "Colofón",
  },
  skipToContent: "Saltar al contenido",
  pages: {
    archiveDescription: "Índice de todos los ensayos, ordenados por año.",
    aboutDescription:
      "Quién escribe estas páginas: atención, oficio y tecnología, desde Argentina.",
    colophonDescription:
      "Cómo está hecho este sitio: tipografía, materiales y las reglas de la casa.",
    cabinetDescription:
      "Curaduría a mano: lo que estoy mirando y lo que recomiendo leer.",
    vinylDescription: "Un tocadiscos y el cajón de canciones que voy sumando.",
    perfumesDescription:
      "Mi estante de perfumes: diez frascos en 3D para recorrer uno por uno.",
  },
  notFound: {
    title: "Esta página no está.",
    body: "Ese enlace no lleva a ninguna página de este sitio.",
    back: "Volver al inicio",
  },
  post: {
    published: "Publicado",
    updated: "Actualizado",
    readingTime: "min de lectura",
    related: "Relacionados",
    previous: "Anterior",
    next: "Siguiente",
    pagination: "Otros ensayos",
    draft: "Borrador",
    tags: "Temas",
  },
  home: {
    latest: "Últimos ensayos",
  },
  search: {
    label: "Buscar",
    shortcutHint: "⌘K",
    placeholder: "Buscar ensayos, temas…",
    empty: "Nada por acá todavía.",
    sectionPosts: "Ensayos",
    sectionPages: "Páginas",
    sectionTags: "Temas",
  },
  now: {
    listening: "Escuchando",
    reading: "Leyendo",
    playPreview: "Reproducir fragmento autorizado",
    pausePreview: "Pausar fragmento",
    noReading: "Sin lectura en curso en Goodreads.",
    previewError:
      "No se pudo reproducir el fragmento. Podés abrir la canción en su sitio oficial.",
    openTrack: "Abrir canción",
  },
  cabinet: {
    channelTitle: "Mi canal",
    channelLink: "Ver mi canal en YouTube",
  },
  library: {
    title: "Mi biblioteca",
    intro:
      "Libros que ya leí: el estante Leído de Goodreads, completo. Sin lista de deseos.",
    select: "Seleccionar libro",
    selected: "Libro seleccionado",
    instructions: "Deslizá el estante o elegí un lomo del índice.",
    collection: "Estante de lecturas",
    volumes: "volúmenes",
    index: "Índice",
    profile: "Mi perfil en Goodreads",
    bookLink: "Ver en Goodreads",
    rating: "Mi valoración",
    averageRating: "Promedio Goodreads",
    published: "Publicado",
    notRated: "Sin nota",
    about: "Acerca",
    aboutBook: "Sobre el libro",
    closeAbout: "Cerrar",
    previousBook: "Libro anterior",
    nextBook: "Libro siguiente",
    browse: "Recorrer el estante",
    choose: "Elegir un libro",
    ofCount: "de",
    outOf: "de 5",
    comment: "Mi comentario",
    verified: "Última consulta",
    fallback: "El estante también se puede recorrer en esta lista.",
    empty: "Las lecturas están disponibles en mi perfil de Goodreads.",
    shelves: {
      "currently-reading": "Leyendo actualmente",
      read: "Leído",
      "to-read": "Por leer",
    },
  },
  vinyl: {
    title: "Vinilo",
    intro:
      "Las canciones que voy escuchando quedan en este cajón. Elegí una, ponela en el plato y escuchá un pequeño fragmento.",
    platter: "En el plato",
    sides: "discos",
    nowPlaying: "Ahora",
    crate: "Cajón",
    index: "El cajón",
    collectionHint: "Cada canción queda acá",
    select: "Poner en el plato",
    selected: "Disco en el plato",
    instructions:
      "Elegí un disco. Arrastrá el brazo al vinilo para escuchar el preview; sacalo para pausar. En el teléfono, un toque en el brazo también sirve. El botón de abajo siempre funciona.",
    fallback: "El tocadiscos también se recorre en esta lista.",
    playPreview: "Escuchar preview",
    pausePreview: "Pausar preview",
    openSpotify: "Abrir en Spotify",
    openApple: "Abrir en Apple Music",
    applePreview: "Preview Apple Music",
    spotifyPreview: "Preview Spotify",
    closeSpotify: "Cerrar Spotify",
    spotifyLoading: "Cargando Spotify…",
    spotifyUnavailable:
      "Spotify no respondió. Podés abrir la canción en su sitio.",
    findSpotify: "Buscar en Spotify",
    appleCredit: "Fragmento cortesía de iTunes.",
    empty: "No hay discos en el cajón todavía.",
  },
  perfumes: {
    title: "Perfumes",
    intro:
      "Los frascos que tengo en el estante, modelados uno por uno. Deslizá para recorrerlos.",
    shelf: "Mi estante",
    bottles: "frascos",
    browse: "Recorrer el estante de perfumes",
    selected: "Perfume seleccionado",
    instructions:
      "Arrastrá o deslizá el estante, usá las flechas del teclado o elegí un frasco del índice.",
    fallback:
      "No se pudo dibujar el estante en 3D. Los perfumes se recorren igual en el índice.",
    house: "Casa",
    concentration: "Concentración",
    year: "Año",
    bottle: "El frasco",
    family: "Familia olfativa",
    accords: "Acordes principales",
    notes: "Pirámide de notas",
    top: "Salida",
    heart: "Corazón",
    base: "Fondo",
    source: "Fuente",
    sourceLabel: "Ver la ficha en Fragrantica (se abre en otra pestaña)",
    index: "Índice",
    choose: "Elegir un perfume",
    previous: "Perfume anterior",
    next: "Perfume siguiente",
  },
  reactions: {
    label: "¿Te quedó algo?",
    thanks: "Gracias.",
    mark: "Dejar una marca",
  },
  theme: {
    toggle: "Cambiar tema",
    light: "Claro",
    dark: "Oscuro",
  },
  sound: {
    toggle: "Sonido de página",
    on: "Sonido activado",
    off: "Sonido desactivado",
  },
  lab: {
    title: "Laboratorio",
    subtitle: "Prototipo del pergamino — solo desarrollo",
    replay: "Repetir animación",
    embedsTitle: "Componentes MDX",
    embedsSubtitle: "Embeds, tipografía y código — solo desarrollo",
  },
  keepGoing: {
    title: "keep going",
    intro: "una colección de imágenes para seguir.",
    credit: "inspirado en",
    creditHost: "jackfriks.com/keep-going",
    imageAlt: "Imagen motivacional",
    videoLabel: "Video motivacional",
  },
  mdx: {
    play: "Reproducir",
    youtubeTitle: "Video de YouTube",
    vimeoTitle: "Video de Vimeo",
    spotifyTitle: "Reproductor de Spotify",
    soundcloudTitle: "Reproductor de SoundCloud",
    bandcampTitle: "Reproductor de Bandcamp",
    tweetFallback: "Ver en X",
    tweetView: "Ver en X",
    anchor: "Enlace a esta sección",
  },
  footer: {
    rights: "Algunos derechos reservados",
  },
} as const;

const LOCALE_BY_LANG: Record<PostLang, string> = {
  es: "es-AR",
  en: "en-US",
};

/** Formatea fechas editoriales en UTC y el idioma de la vista (ES por defecto). */
export function formatDate(iso: string, lang: PostLang = "es"): string {
  return new Intl.DateTimeFormat(LOCALE_BY_LANG[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}
