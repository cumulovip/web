const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["nombre", "correo", "telefono"];
const EVENT_SHEET_NAME = "hoja_de_vida";
const EVENT_HEADERS = ["nombre", "fecha", "lugar", "descripcion", "categorias", "imagen", "fotos", "carpetaDrive"];
const UPCOMING_EVENT_SHEET_NAME = "eventos";
const UPCOMING_EVENT_HEADERS = ["idEvento", "titulo", "fecha", "hora", "horaFin", "lugar", "categorias", "descripcion", "cupos", "imagen"];
const INSCRIPTION_SHEET_NAME = "inscripciones";
const INSCRIPTION_HEADERS = ["nombre", "correo", "telefono", "actividad", "fecha", "terminos"];
const ATTENDANCE_SHEET_NAME = "asistencias";
const ATTENDANCE_HEADERS = ["correo", "fecha", "actividad", "palabraClave"];
const POINTS_SHEET_NAME = "puntos";
const POINTS_HEADERS = ["fecha", "correo", "usuario", "accion", "puntos", "referencia", "detalle"];
const POINTS_ACHIEVEMENTS = {
  asistencia: [
    { meta: 5, puntos: 500 },
    { meta: 10, puntos: 1000 }
  ],
  videos: [
    { meta: 5, puntos: 50 },
    { meta: 10, puntos: 100 },
    { meta: 20, puntos: 200 },
    { meta: 50, puntos: 500 },
    { meta: 100, puntos: 1000 }
  ],
  racha: [
    { meta: 5, puntos: 50 },
    { meta: 10, puntos: 100 },
    { meta: 20, puntos: 200 },
    { meta: 50, puntos: 500 },
    { meta: 100, puntos: 1000 },
    { meta: 200, puntos: 2000 },
    { meta: 300, puntos: 3000 }
  ]
};
const POINTS_VALUES = {
  dailyLogin: 10,
  firstLogin: 1000,
  phone: 50,
  attendance: 100,
  registration: 100,
  video: 10,
  book: 100,
  cartPurchase: 10,
  navigation: 10
};
const NAVIGATION_POINT_ACTIONS = {
  portafolio_visitar: "Visitó el portafolio",
  portafolio_final: "Llegó al final del portafolio",
  hoja_vida_visitar: "Visitó la hoja de vida",
  hoja_vida_buscar: "Usó el buscador de la hoja de vida",
  hoja_vida_ficha: "Abrió una ficha de la hoja de vida",
  hoja_vida_semillero: "Cambió al filtro Actividades del semillero",
  hoja_vida_semillero_girar: "Giró una carta de actividades del semillero",
  hoja_vida_ciudad: "Cambió el filtro de ciudades",
  hoja_vida_anio: "Cambió el filtro de años",
  eventos_visitar: "Visitó los próximos eventos",
  eventos_girar: "Giró una carta de próximo evento",
  grabaciones_visitar: "Visitó el catálogo de grabaciones",
  grabaciones_buscar: "Usó el buscador de grabaciones",
  grabaciones_layout: "Cambió la forma de listado o cuadrícula",
  grabaciones_playlist_astrolecturas: "Cambió a la playlist de Astrolecturas",
  productos_visitar: "Visitó el catálogo de productos",
  productos_buscar: "Usó el buscador de productos",
  productos_agregar: "Agregó un producto al carrito",
  productos_carrito: "Abrió el carrito",
  productos_ordenar: "Ordenó los productos de otra forma",
  productos_abrir: "Abrió un producto",
  libreria_visitar: "Visitó la librería virtual",
  libreria_pagina: "Pasó la primera página del libro",
  perfil_abrir: "Abrió el perfil",
  pasaporte_abrir: "Abrió el pasaporte",
  puntos_abrir: "Abrió el puntaje",
  ranking_abrir: "Abrió el ranking",
  whatsapp_abrir: "Abrió el botón de WhatsApp"
};
const NAVIGATION_NOTIFICATION_REASONS = {
  portafolio_visitar: "visitar el portafolio de servicios",
  portafolio_final: "llegar al final del portafolio",
  hoja_vida_visitar: "visitar la Hoja de vida",
  hoja_vida_buscar: "usar el buscador de la Hoja de vida",
  hoja_vida_ficha: "abrir una ficha de la Hoja de vida",
  hoja_vida_semillero: "cambiar al filtro Actividades del semillero",
  hoja_vida_semillero_girar: "girar una carta de actividades del semillero",
  hoja_vida_ciudad: "cambiar el filtro de ciudades",
  hoja_vida_anio: "cambiar el filtro de años",
  eventos_visitar: "visitar los próximos eventos",
  eventos_girar: "girar una carta de próximo evento",
  grabaciones_visitar: "visitar el catálogo de grabaciones",
  grabaciones_buscar: "usar el buscador de grabaciones",
  grabaciones_layout: "cambiar la vista de listado o cuadrícula",
  grabaciones_playlist_astrolecturas: "abrir la playlist de Astrolecturas",
  productos_visitar: "visitar el catálogo de productos",
  productos_buscar: "usar el buscador de productos",
  productos_agregar: "agregar un producto al carrito",
  productos_carrito: "abrir el carrito",
  productos_ordenar: "ordenar los productos",
  productos_abrir: "abrir un producto",
  libreria_visitar: "visitar la librería virtual",
  libreria_pagina: "pasar la primera página del libro",
  perfil_abrir: "abrir tu perfil",
  pasaporte_abrir: "abrir tu pasaporte",
  puntos_abrir: "abrir tu puntaje",
  ranking_abrir: "abrir el ranking",
  whatsapp_abrir: "abrir el botón de WhatsApp"
};
const NAVIGATION_CATEGORY_LABELS = {
  festival: "Festival",
  conferencias: "Conferencias",
  talleres: "Talleres",
  "eventos-astronomicos": "Eventos astronómicos",
  "observacion-por-telescopio": "Observación por telescopio",
  "visitas-colegios": "Visitas a colegios",
  "visitas-universidades": "Visitas a universidades",
  "visitas-a-observatorios": "Visitas a observatorios",
  "domo-planetario": "Domo planetario",
  astrolecturas: "Astrolecturas",
  capacitaciones: "Capacitaciones",
  astrocine: "Astrocine"
};
const NAVIGATION_SOCIAL_LABELS = {
  instagram: "Instagram",
  x: "X / Twitter",
  threads: "Threads",
  youtube: "YouTube",
  canal: "Canal de Cúmulo",
  email: "Correo",
  whatsapp: "WhatsApp"
};
const NAVIGATION_ACHIEVEMENT_NAMES = {
  portafolio_visitar: "Visitar el portafolio de servicios",
  portafolio_final: "Llegar al final del portafolio",
  hoja_vida_visitar: "Entrar a la hoja de vida",
  hoja_vida_buscar: "Usar el buscador de la hoja de vida",
  hoja_vida_ficha: "Abrir una ficha de la hoja de vida",
  hoja_vida_semillero: "Cambiar al filtro Actividades del semillero",
  hoja_vida_semillero_girar: "Girar una carta de actividades del semillero",
  hoja_vida_ciudad: "Cambiar el filtro de ciudad",
  hoja_vida_anio: "Cambiar el filtro de año",
  eventos_visitar: "Entrar a próximos eventos",
  eventos_girar: "Girar una carta de próximo evento",
  grabaciones_visitar: "Entrar al catálogo de grabaciones",
  grabaciones_buscar: "Usar el buscador de grabaciones",
  grabaciones_layout: "Cambiar la presentación de lista o cuadrícula",
  grabaciones_playlist_astrolecturas: "Abrir la playlist de Astrolecturas",
  productos_visitar: "Entrar al catálogo de productos",
  productos_buscar: "Usar el buscador de productos",
  productos_agregar: "Agregar un producto al carrito",
  productos_carrito: "Abrir el carrito",
  productos_ordenar: "Cambiar el orden de los productos",
  productos_abrir: "Abrir la ficha de un producto",
  libreria_visitar: "Entrar a la librería virtual",
  libreria_pagina: "Pasar de la primera página del libro",
  perfil_abrir: "Abrir tu perfil",
  pasaporte_abrir: "Abrir tu pasaporte virtual",
  puntos_abrir: "Abrir tu puntaje",
  ranking_abrir: "Abrir el ranking",
  whatsapp_abrir: "Abrir el botón de WhatsApp"
};
const NAVIGATION_ACHIEVEMENT_SOCIAL_KEYS = ["instagram", "x", "threads", "youtube", "canal", "email"];
const PASSPORT_YEAR = 2027;
const PASSPORT_SEMILLERO_CATEGORY = "Actividades del semillero";
const PASSPORT_EXTERNAL_CATEGORY = "Eventos externos";
const GOOGLE_CALENDAR_ID = "f4e0d91fbde37ba431e1047bd5c11622d14f30bf63445a940e85b68e19a44e4c@group.calendar.google.com";
const DRIVE_IMAGE_FOLDERS = {
  calendario: "1ax6xarVC9Idry1KmhEOBxK1sDcgXnars",
  actividades: "1tSS_jnYAZf8_ElgcQlmdWvP5FPYhClbv",
  astrochaza: "1s4dK7RD_hjwAS6otnvXgfTrTigjFh9Xg",
  eventos: "1g7Y8Q_l5djyPIgRQI2XYQZwdekjR6RhT"
};
const AFICHES_FOLDER_ID = "1ax6xarVC9Idry1KmhEOBxK1sDcgXnars";
const CONTENT_SHEETS = {
  actividades: "portafolio",
  youtube: "grabaciones",
  astrochaza: "productos",
  admins: "admins"
};
const YOUTUBE_SHEET_NAME = "grabaciones";
const LEGACY_SHEET_RENAMES = [
  ["eventos", "hoja_de_vida"],
  ["actividades", "portafolio"],
  ["astrochaza", "productos"],
  ["youtube", "grabaciones"],
  ["calendario", "eventos"]
];
let legacySheetNamesChecked = false;
const YOUTUBE_HEADERS = ["id", "titulo", "descripcion", "fecha", "categoria", "coleccion", "visualizaciones", "miniatura", "enlace", "duracion", "fecha_subida"];
const YOUTUBE_CATEGORIES = ["Conferencias", "Astrolecturas", "Domo", "VIP"];
const YOUTUBE_PLAYLISTS = [
  { categoria: "Conferencias", id: "PLZjIIckpV_cr1EC7rW2wH-6rA80LyMjA9" },
  { categoria: "Astrolecturas", id: "PLZjIIckpV_coFdRuz6HKXMyHWaMFwFc78" },
  { categoria: "Domo", id: "PLBM3_dFxXpoI", optional: true },
  { categoria: "VIP", id: "PLZX4-DA63WeI", optional: true }
];
const YOUTUBE_COLLECTIONS = ["Astronomía para dummies", "Terror y astronomía", "Navidad y astronomía", "Otras lecturas"];
const YOUTUBE_CHANNEL_ID = "UCJqcsfZ0hc9-4fkVA_ezvQQ";
const YOUTUBE_CHANNEL_HANDLE = "@C%C3%BAmuloBogot%C3%A1";
const YOUTUBE_FETCH_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "es-CO,es;q=0.9,en;q=0.8"
};
const YOUTUBE_KNOWN_DATES = {
  "WGwD4E967DY": "2025-09-29",
  "A92kIqVXlx0": "2025-10-02",
  "qFNDRCTRfd0": "2025-10-06",
  "IAwl5sPSLF4": "2025-10-09",
  "-Nk-2AtHE7k": "2025-10-16",
  "tHkfnXbLfUw": "2025-10-19",
  "gWMlDHTgsmw": "2025-10-23",
  "qfikCYvgTzM": "2025-10-30",
  "E7ErQH8ZllE": "2025-11-06",
  "IlEn6XO8PnM": "2025-11-06",
  "LRO3vsx3YVU": "2025-11-06",
  "LxMU7R2TgJA": "2025-11-06",
  "HGFgXq9SEeg": "2025-11-07",
  "EMEHAdiJqzQ": "2025-11-13",
  "oygoQJII3Vo": "2025-11-14",
  "hgG7rc2_E9w": "2025-11-20",
  "biA960THHdI": "2025-11-27",
  "cFPWaHuqGu0": "2025-11-28",
  "TJ6N5yNpsDU": "2025-12-04",
  "AmJqhpHVy40": "2025-12-05",
  "00xxTUNRtrg": "2025-12-11",
  "D2Eura4uS_4": "2025-12-16",
  "BYLy8XRbLYw": "2025-12-24",
  "VzLI5fVFsyE": "2026-01-03",
  "zu3oiposF8E": "2026-02-12",
  "p1y_kdusBgM": "2026-02-13",
  "Juu7TBFpvCo": "2026-02-19",
  "P-19WQ8fotk": "2026-02-19",
  "5NXXSiINcSw": "2026-02-20",
  "dXkuXPUi1W4": "2026-02-20",
  "BHQJ__HygMc": "2026-03-03",
  "RxNiGBoCOZ4": "2026-03-05",
  "98l8q6juONw": "2026-03-12",
  "iD5y3UM__MI": "2026-03-19",
  "rw_wx1B6XR8": "2026-03-26",
  "AsnFKU56E_w": "2026-04-06",
  "IyWK7R4GtdU": "2026-04-09",
  "y82ZwcWblwk": "2026-04-16",
  "AO4Whg-nC9M": "2026-04-23",
  "QKeNscBYRrE": "2026-04-24",
  "dvTEa78_C8I": "2026-04-27",
  "36KzbUQkxiE": "2026-04-30",
  "E1ojxambsco": "2026-05-02",
  "yyjWxnq33K8": "2026-05-08",
  "e47HuqYNE5w": "2026-05-14",
  "BTxR2z_pYL8": "2026-05-15",
  "Z21Emmu4KZo": "2026-05-28",
  "1EBC7_RVq0c": "2026-05-29",
  "kY2u9rqpS7M": "2026-06-04",
  "Z96cStQn5ho": "2026-06-11",
  "1LyWoWdTNGQ": "2026-06-18",
  "DcIXneID4xg": "2026-06-22",
  "_QMi_RZEZ14": "2026-12-24",
  "gwqUk_32Enw": "2026-12-24",
  "--TC8eDnbZo": "2026-12-24",
  "-K4zdki3yOE": "2026-12-24",
  "xRskDrTZ5gU": "2026-12-24",
  "Xy7cPDudtnc": "2026-12-24",
  "c7Rp7iK-ALU": "2026-12-24",
  "3U8CDk0tfe0": "2026-12-24"
};
const YOUTUBE_SEED_VIDEOS = [
  {"id":"gwqUk_32Enw","titulo":"Presentación Taller   Señales de vida en otros mundos"},
  {"id":"-K4zdki3yOE","titulo":"Volcanes"},
  {"id":"--TC8eDnbZo","titulo":"Buscando nuestra herencia química - Mariana Echeverri, ingeniera química AUDIO CON PROBLEMAS"},
  {"id":"_QMi_RZEZ14","titulo":"Charla Andrés Molina"},
  {"id":"Xy7cPDudtnc","titulo":"La Física del Universo - Juan Camilo Buitrago"},
  {"id":"c7Rp7iK-ALU","titulo":"Telescopios espaciales y terrestres"},
  {"id":"xRskDrTZ5gU","titulo":"Eclipses Segunda Parte"},
  {"id":"3U8CDk0tfe0","titulo":"¿Conoces todos los festivales de astronomía en Colombia?"},
  {"id":"DcIXneID4xg","titulo":"Un viaje por el Sistema Solar ☀️ #sistemasolar  #astronomia #mercurio"},
  {"id":"1LyWoWdTNGQ","titulo":"Ultimo dia de astrolecturas"},
  {"id":"Z96cStQn5ho","titulo":"Rocas errantes, una amenaza?"},
  {"id":"kY2u9rqpS7M","titulo":"Los NEO y el cintur[on de asteroides"},
  {"id":"1EBC7_RVq0c","titulo":"charla"},
  {"id":"Z21Emmu4KZo","titulo":"Astrolecturas Jueves 28 de mayo de 2026"},
  {"id":"BTxR2z_pYL8","titulo":"Fabricando radiotelescopios para estudiar en universo - Laura Palacino"},
  {"id":"e47HuqYNE5w","titulo":"Observa Marte en el firmamento"},
  {"id":"yyjWxnq33K8","titulo":"¿Cómo le enseñamos a las maquinas a entender el universo? - Dra. Ingrid Vanessa Daza Perilla"},
  {"id":"E1ojxambsco","titulo":"💥 Parte 2: ¿Cómo se forma una supernova? El destino final de una estrella masiva puede ser extremo🚀✨"},
  {"id":"36KzbUQkxiE","titulo":"Marte y su órbita"},
  {"id":"dvTEa78_C8I","titulo":"Nuevo domo planetario OAN"},
  {"id":"QKeNscBYRrE","titulo":"Viajando por el mundo con Javi"},
  {"id":"AO4Whg-nC9M","titulo":"Conjunciones"},
  {"id":"y82ZwcWblwk","titulo":"¿Qué es la mecánica celeste?"},
  {"id":"IyWK7R4GtdU","titulo":"Diferenciación de la tierra a través de la planetología comparada"},
  {"id":"AsnFKU56E_w","titulo":"🚀 #artemisii ¿Cómo está construido el cohete que llevó a los astronautas alrededor de la Luna?"},
  {"id":"rw_wx1B6XR8","titulo":"Descubre losmisterios de Marte"},
  {"id":"iD5y3UM__MI","titulo":"Explorando Venus y Marte"},
  {"id":"98l8q6juONw","titulo":"El sistema solar interior"},
  {"id":"RxNiGBoCOZ4","titulo":"El origen de la luna"},
  {"id":"BHQJ__HygMc","titulo":"Transmisión Eclipse Total de Luna"},
  {"id":"5NXXSiINcSw","titulo":"✨¿Cómo se forma una super Nova?✨@astronomiaOAN  #astronomia #supernova"},
  {"id":"dXkuXPUi1W4","titulo":"Sistema Solar - Un viaje con copérnico, Kepler y Galileo - Juan Pablo  Garavito"},
  {"id":"Juu7TBFpvCo","titulo":"¿De qué esta compuesta la luna?"},
  {"id":"P-19WQ8fotk","titulo":"¿De qué esta compuesta la luna?"},
  {"id":"p1y_kdusBgM","titulo":"El universo: Todo lo que debes saber - Juan Diego Rodriguez"},
  {"id":"zu3oiposF8E","titulo":"¿Por qué siempre vemos la misma cara de la Luna?"},
  {"id":"VzLI5fVFsyE","titulo":"Catástrofes cósmicas"},
  {"id":"BYLy8XRbLYw","titulo":"Newton y la gravedad"},
  {"id":"D2Eura4uS_4","titulo":"Óptica activa y adaptativa en la astronomía"},
  {"id":"00xxTUNRtrg","titulo":"LA ESTRELLA"},
  {"id":"AmJqhpHVy40","titulo":"Astrofotografía Urbana en Bogotá"},
  {"id":"TJ6N5yNpsDU","titulo":"LLEGÓ LA ASTRONAVIDAD!!!"},
  {"id":"cFPWaHuqGu0","titulo":"Caracterización de las galaxias"},
  {"id":"biA960THHdI","titulo":"¡¡¿QUÉ ES UN SOLSTICIO Y UN EQUINOCCIO?!!"},
  {"id":"hgG7rc2_E9w","titulo":"A que no sabías esto del PLANETA TIERRA"},
  {"id":"oygoQJII3Vo","titulo":"Charla Entre Estrellas y Planetas, la pieza faltante"},
  {"id":"EMEHAdiJqzQ","titulo":"¿QUÉ PASARÍA SI LA TIERRA Y LA LUNA SE SEPARARÁN?"},
  {"id":"HGFgXq9SEeg","titulo":"🌎El equinoccio nos recuerda el equilibrio perfecto entre el día y la noche🌞🌛 #astronomía #equinoccio"},
  {"id":"E7ErQH8ZllE","titulo":"El 22 de septiembre ocurre un equilibrio perfecto entre el día y la noche durante el equinoccio 🤗✨"},
  {"id":"IlEn6XO8PnM","titulo":"Un día como hoy nació una mujer que no solo miró las estrellas, las entendió. ✨🔭#astronomía #ciencia"},
  {"id":"LRO3vsx3YVU","titulo":"✨️Descubrió los primeros púlsares, pero su humildad brilló más que el premio✨️ #astronomía #ciencia"},
  {"id":"LxMU7R2TgJA","titulo":"astronomia"},
  {"id":"qfikCYvgTzM","titulo":"Astrolecturas - La Estrella y Polaris"},
  {"id":"gWMlDHTgsmw","titulo":"Ray Bradbury - Los desterrados, La ciudad - Club de astrolectura"},
  {"id":"tHkfnXbLfUw","titulo":"Astronomía al viento - Cúmulo"},
  {"id":"-Nk-2AtHE7k","titulo":"El hombre ilustrado - Ray Bradbury - Cuentos de terror y astronomía"},
  {"id":"IAwl5sPSLF4","titulo":"El hombre ilustrado - Ray Bradbury - Cuentos de terror y astronomía"},
  {"id":"qFNDRCTRfd0","titulo":"¿Qué es una galaxia activa? ¿Vivimos en una? | Sebastián Rueda Blanco | 26 de septiembre del 2025"},
  {"id":"A92kIqVXlx0","titulo":"El color que cayó del cielo -  H.P Lovecraft"},
  {"id":"WGwD4E967DY","titulo":"Matemáticas y astronomía | Camilo Arana | 19 de septiembre"}
];
const YOUTUBE_SEED_CATEGORIES = {
  "--TC8eDnbZo": "Conferencias",
  "_QMi_RZEZ14": "Conferencias",
  "Xy7cPDudtnc": "Conferencias",
  "c7Rp7iK-ALU": "Conferencias",
  "xRskDrTZ5gU": "Conferencias",
  "1LyWoWdTNGQ": "Astrolecturas",
  "Z96cStQn5ho": "Astrolecturas",
  "kY2u9rqpS7M": "Astrolecturas",
  "1EBC7_RVq0c": "Conferencias",
  "Z21Emmu4KZo": "Astrolecturas",
  "BTxR2z_pYL8": "Conferencias",
  "e47HuqYNE5w": "Astrolecturas",
  "yyjWxnq33K8": "Conferencias",
  "36KzbUQkxiE": "Astrolecturas",
  "dvTEa78_C8I": "Conferencias",
  "QKeNscBYRrE": "Conferencias",
  "AO4Whg-nC9M": "Astrolecturas",
  "y82ZwcWblwk": "Astrolecturas",
  "IyWK7R4GtdU": "Astrolecturas",
  "rw_wx1B6XR8": "Astrolecturas",
  "iD5y3UM__MI": "Astrolecturas",
  "98l8q6juONw": "Astrolecturas",
  "RxNiGBoCOZ4": "Astrolecturas",
  "dXkuXPUi1W4": "Conferencias",
  "Juu7TBFpvCo": "Astrolecturas",
  "P-19WQ8fotk": "Astrolecturas",
  "p1y_kdusBgM": "Conferencias",
  "zu3oiposF8E": "Astrolecturas",
  "D2Eura4uS_4": "Conferencias",
  "00xxTUNRtrg": "Astrolecturas",
  "AmJqhpHVy40": "Conferencias",
  "TJ6N5yNpsDU": "Astrolecturas",
  "cFPWaHuqGu0": "Conferencias",
  "biA960THHdI": "Astrolecturas",
  "hgG7rc2_E9w": "Astrolecturas",
  "oygoQJII3Vo": "Conferencias",
  "EMEHAdiJqzQ": "Astrolecturas",
  "LxMU7R2TgJA": "Astrolecturas",
  "qfikCYvgTzM": "Astrolecturas",
  "gWMlDHTgsmw": "Astrolecturas",
  "tHkfnXbLfUw": "Astrolecturas",
  "-Nk-2AtHE7k": "Astrolecturas",
  "IAwl5sPSLF4": "Astrolecturas",
  "qFNDRCTRfd0": "Conferencias",
  "A92kIqVXlx0": "Astrolecturas",
  "WGwD4E967DY": "Conferencias"
};
const ADMIN_SESSION_TTL_SECONDS = 21600;
const EVENT_MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];
const EVENT_CATEGORIES = [
  "Festival",
  "Conferencias",
  "Talleres",
  "Eventos astronómicos",
  "Observación por telescopio",
  "Visitas a colegios",
  "Visitas a universidades",
  "Visitas a observatorios",
  "Domo planetario",
  "Actividades del semillero",
  "Astrolecturas",
  "Capacitaciones",
  "Astrocine"
];
const EVENT_CATEGORY_ALIASES = {
  "festival": "Festival",
  "conferencia": "Conferencias",
  "conferencias": "Conferencias",
  "charla": "Conferencias",
  "taller": "Talleres",
  "talleres": "Talleres",
  "evento astronomico": "Eventos astronómicos",
  "eventos astronomicos": "Eventos astronómicos",
  "observacion": "Eventos astronómicos",
  "observatorio": "Eventos astronómicos",
  "encuentro": "Eventos astronómicos",
  "feria": "Eventos astronómicos",
  "comunidad": "Eventos astronómicos",
  "medio": "Eventos astronómicos",
  "observacion por telescopio": "Observación por telescopio",
  "observaciones por telescopio": "Observación por telescopio",
  "observacion con telescopio": "Observación por telescopio",
  "observaciones con telescopio": "Observación por telescopio",
  "telescopio": "Observación por telescopio",
  "visita a colegio": "Visitas a colegios",
  "visitas a colegio": "Visitas a colegios",
  "visitas a colegios": "Visitas a colegios",
  "colegio": "Visitas a colegios",
  "visita a universidad": "Visitas a universidades",
  "visitas a universidad": "Visitas a universidades",
  "visitas a universidades": "Visitas a universidades",
  "visita": "Visitas a universidades",
  "visita a observatorio": "Visitas a observatorios",
  "visitas a observatorio": "Visitas a observatorios",
  "visitas a observatorios": "Visitas a observatorios",
  "domo": "Domo planetario",
  "domo planetario": "Domo planetario",
  "actividades del semillero": "Actividades del semillero",
  "astrolecturas": "Astrolecturas",
  "capacitaciones": "Capacitaciones",
  "astrocine": "Astrocine"
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Cúmulo")
    .addItem("Renombrar pestañas a los nombres nuevos", "renombrarHojasNuevas")
    .addItem("Sincronizar videos de YouTube", "sincronizarYouTube")
    .addItem("Configurar actualización desde la hoja", "configurarActualizacionYouTube")
    .addItem("Configurar sincronización de eventos", "configurarSincronizacionCalendarioHoja")
    .addItem("Sincronizar eventos de Calendar a la hoja", "sincronizarEventosCalendario")
    .addItem("Configurar copia automática de eventos finalizados", "configurarTrasladoEventosFinalizados")
    .addItem("Copiar eventos finalizados a la hoja de vida ahora", "archivarEventosFinalizados")
    .addSeparator()
    .addItem("Convertir afiches y crear fichas de eventos", "convertirAfichesYCrearFichas")
    .addSeparator()
    .addItem("Activar actualización automática de YouTube", "programarSincronizacionYouTube")
    .addItem("Desactivar actualización automática de YouTube", "detenerSincronizacionYouTube")
    .addToUi();
}

function migrateLegacySheetNames_() {
  if (legacySheetNamesChecked) return [];
  legacySheetNamesChecked = true;
  const spreadsheet = getSpreadsheet_();
  const renamed = [];
  LEGACY_SHEET_RENAMES.forEach(([legacyName, currentName]) => {
    const source = spreadsheet.getSheetByName(legacyName);
    if (!source || spreadsheet.getSheetByName(currentName)) return;
    source.setName(currentName);
    renamed.push(`${legacyName} → ${currentName}`);
  });
  if (renamed.length) console.log(`Pestañas renombradas: ${renamed.join(", ")}`);
  return renamed;
}

function renombrarHojasNuevas() {
  legacySheetNamesChecked = false;
  const renamed = migrateLegacySheetNames_();
  const message = renamed.length
    ? `Pestañas renombradas: ${renamed.join(", ")}.`
    : "Las pestañas ya tienen los nombres nuevos o no se encontraron las antiguas.";
  SpreadsheetApp.getUi().alert(message);
  return { ok: true, renamed };
}

function configurarSincronizacionCalendarioHoja() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  getUpcomingEventPosterSheet_();
  authorizeCalendarAccess();
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === "sincronizarCalendarioAlEditar") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("sincronizarCalendarioAlEditar").forSpreadsheet(spreadsheet).onEdit().create();
  configureEventArchiveTrigger_(true);
  spreadsheet.toast("Los cambios de la hoja eventos se sincronizarán con Google Calendar y los eventos finalizados se copiarán automáticamente a la hoja de vida.", "Cúmulo", 8);
}

function sincronizarCalendarioAlEditar(event) {
  if (!event || !event.range) return;
  migrateLegacySheetNames_();
  const sheet = event.range.getSheet();
  if (normalizeHeader_(sheet.getName()) !== normalizeHeader_(UPCOMING_EVENT_SHEET_NAME)) return;

  const layout = getUpcomingEventPosterSheet_();
  const columnMap = [
    ["titulo", "title"],
    ["fecha", "date"],
    ["hora", "startTime"],
    ["horafin", "endTime"],
    ["lugar", "location"],
    ["categorias", "categories"],
    ["descripcion", "description"],
    ["cupos", "cupos"]
  ];
  const firstColumn = event.range.getColumn();
  const lastColumn = firstColumn + event.range.getNumColumns() - 1;
  const changedFields = columnMap.filter(([header]) => {
    const column = layout.columns[header] + 1;
    return column >= firstColumn && column <= lastColumn;
  });
  const imageColumn = layout.columns.imagen + 1;
  const imageChanged = imageColumn >= firstColumn && imageColumn <= lastColumn;
  const idColumn = layout.columns.idevento + 1;
  const idChanged = idColumn >= firstColumn && idColumn <= lastColumn;
  if (!changedFields.length && !imageChanged) {
    if (idChanged) sheet.getParent().toast("La columna idEvento se administra automáticamente.", "Cúmulo", 6);
    return;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let syncedRows = 0;
  const failures = [];
  try {
    const timeZone = sheet.getParent().getSpreadsheetTimeZone();
    const firstRow = Math.max(event.range.getRow(), 2);
    const lastRow = event.range.getRow() + event.range.getNumRows() - 1;
    for (let rowNumber = firstRow; rowNumber <= lastRow; rowNumber += 1) {
      const range = sheet.getRange(rowNumber, 1, 1, layout.headers.length);
      const values = range.getValues()[0];
      const displayValues = range.getDisplayValues()[0];
      const eventId = cellText_(displayValues, layout.columns.idevento);
      const readText = (header) => cellText_(displayValues, layout.columns[header]);
      const title = readText("titulo");
      const rawDate = values[layout.columns.fecha];
      const description = readText("descripcion");
      const categories = parseEventCategories_(readText("categorias"));
      const capacity = readText("cupos");

      try {
        if (eventId) {
          if (!changedFields.length) continue;
          const payload = { eventId };
          changedFields.forEach(([header, field]) => {
            if (field === "date") {
              payload[field] = normalizeCalendarSheetDate_(rawDate, readText(header), timeZone);
            } else if (field === "startTime" || field === "endTime") {
              payload[field] = normalizeCalendarSheetTime_(values[layout.columns[header]], timeZone);
            } else if (field === "categories") {
              payload[field] = readText(header);
            } else {
              payload[field] = readText(header);
            }
          });
          updateCalendarEventInternal_(payload, lock, true, true);
          syncedRows += 1;
          continue;
        }

        const rowHasData = values.some((value) => String(value == null ? "" : value).trim());
        if (!rowHasData || !title || !rawDate || !description || !capacity || !categories.length) continue;
        const payload = {
          title,
          date: normalizeCalendarSheetDate_(rawDate, readText("fecha"), timeZone),
          startTime: normalizeCalendarSheetTime_(values[layout.columns.hora], timeZone),
          endTime: normalizeCalendarSheetTime_(values[layout.columns.horafin], timeZone),
          location: readText("lugar"),
          categories: readText("categorias"),
          description,
          cupos: capacity
        };
        const result = createCalendarEventInternal_(payload, lock, true);
        sheet.getRange(rowNumber, idColumn).setNumberFormat("@").setValue(result.eventId);
        syncedRows += 1;
      } catch (error) {
        const message = error.message || String(error);
        failures.push(`Fila ${rowNumber}: ${message}`);
        console.error(`No se pudo sincronizar la fila ${rowNumber} de eventos:`, error);
      }
    }
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }

  if (failures.length) {
    sheet.getParent().toast(failures.slice(0, 2).join(" | "), "Error de sincronización", 10);
  } else if (syncedRows) {
    sheet.getParent().toast(`${syncedRows} fila(s) sincronizada(s) con Google Calendar.`, "Cúmulo", 5);
  }
}

function configurarActualizacionYouTube() {
  const spreadsheet = getSpreadsheet_();
  getYouTubeLayout_(getYouTubeSheet_());
  authorizeYouTubeApi_();
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === "actualizarYouTubeAlEditar") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("actualizarYouTubeAlEditar").forSpreadsheet(spreadsheet).onEdit().create();
  spreadsheet.toast("Los cambios en título y descripción se enviarán a YouTube.", "Cúmulo", 8);
}

function actualizarYouTubeAlEditar(event) {
  if (!event || !event.range) return;
  migrateLegacySheetNames_();
  const sheet = event.range.getSheet();
  if (normalizeHeader_(sheet.getName()) !== normalizeHeader_(YOUTUBE_SHEET_NAME)) return;
  const layout = getYouTubeLayout_(sheet);
  const firstColumn = event.range.getColumn();
  const lastColumn = firstColumn + event.range.getNumColumns() - 1;
  const titleColumn = layout.headers.indexOf("titulo") + 1;
  const descriptionColumn = layout.headers.indexOf("descripcion") + 1;
  const titleChanged = titleColumn >= firstColumn && titleColumn <= lastColumn;
  const descriptionChanged = descriptionColumn >= firstColumn && descriptionColumn <= lastColumn;
  if (!titleChanged && !descriptionChanged) return;

  const firstRow = Math.max(event.range.getRow(), 2);
  const lastRow = event.range.getRow() + event.range.getNumRows() - 1;
  let updated = 0;
  const failures = [];
  for (let rowNumber = firstRow; rowNumber <= lastRow; rowNumber += 1) {
    const rowValues = sheet.getRange(rowNumber, 1, 1, layout.headers.length).getDisplayValues()[0];
    const row = {};
    layout.headers.forEach((header, index) => {
      if (header) row[header] = String(rowValues[index] == null ? "" : rowValues[index]).trim();
    });
    if (!/^[\w-]{11}$/.test(row.id || "")) continue;
    const changes = {};
    if (titleChanged) changes.titulo = row.titulo;
    if (descriptionChanged) changes.descripcion = row.descripcion || "";
    try {
      updateYouTubeVideoMetadata_(row.id, changes);
      updated += 1;
    } catch (error) {
      failures.push(`${row.id}: ${error.message || error}`);
      console.error(`No se pudo actualizar el video ${row.id} en YouTube:`, error);
    }
  }
  if (failures.length) {
    sheet.getParent().toast(`No se actualizaron ${failures.length} video(s) en YouTube. Revisa el registro de ejecuciones.`, "Error de sincronización", 10);
  } else if (updated) {
    sheet.getParent().toast(`${updated} video(s) actualizado(s) en YouTube.`, "Cúmulo", 5);
  }
}

function programarSincronizacionYouTube() {
  detenerSincronizacionYouTube();
  ScriptApp.newTrigger("sincronizarYouTube").timeBased().everyHours(6).create();
}

function detenerSincronizacionYouTube() {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === "sincronizarYouTube") ScriptApp.deleteTrigger(trigger);
  });
}

function doGet(e) {
  const callback = String(e && e.parameter && e.parameter.callback || "");
  try {
    const action = String(e && e.parameter && e.parameter.action || "get").trim().toLowerCase();
    if (action === "events" || action === "eventos") {
      return jsonOutput_({ ok: true, eventos: getEvents_() }, callback);
    }
    if (action === "upcomingevents") {
      return jsonOutput_({ ok: true, eventos: getUpcomingCalendarEvents_() }, callback);
    }
    if (action === "content") {
      const sheetName = normalizeKey_(e.parameter.sheet);
      return jsonOutput_({ ok: true, data: getContentSheetData_(sheetName) }, callback);
    }
    if (action === "passport" || action === "pasaporte") {
      const email = normalizeEmail_(e.parameter.email);
      const year = normalizePassportYear_(e.parameter.year);
      return jsonOutput_({ ok: true, pasaporte: getPassportData_(email, year) }, callback);
    }
    if (action === "points" || action === "puntos") {
      const email = normalizeEmail_(e.parameter.email);
      if (!email || !isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
      return jsonOutput_({ ok: true, puntos: getPointsSummary_(email) }, callback);
    }
    if (action === "admincodestatus") {
      const email = normalizeEmail_(e.parameter.email);
      return jsonOutput_({
        ok: true,
        codeSent: Boolean(CacheService.getScriptCache().get(adminCodeCacheKey_(email)))
      }, callback);
    }
    if (action === "operationstatus") {
      const operationId = String(e.parameter.id || "");
      const result = CacheService.getScriptCache().get(`cumulo_operation_${operationId}`);
      return jsonOutput_(result ? JSON.parse(result) : { ok: false, error: "No se encontró la confirmación del guardado." }, callback);
    }
    if (action !== "get") throw new Error("Acción GET no válida.");

    const email = normalizeEmail_(e && e.parameter && e.parameter.email);
    if (!isValidEmail_(email)) throw new Error("Ingresa un correo válido.");

    const sheet = getProfileSheet_();
    const firstDataRow = getFirstDataRow_(sheet);
    const lastRow = sheet.getLastRow();
    if (lastRow < firstDataRow) return jsonOutput_({ ok: true, profile: null }, callback);

    const rows = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, PROFILE_HEADERS.length).getDisplayValues();
    const row = rows.find((values) => normalizeEmail_(values[1]) === email);
    if (!row) return jsonOutput_({ ok: true, profile: null }, callback);

    return jsonOutput_({
      ok: true,
      profile: {
        nombre: row[0],
        correo: normalizeEmail_(row[1]),
        telefono: String(row[2] || "").trim()
      }
    }, callback);
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || "No se pudo consultar el perfil." }, callback);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let payload = {};
  try {
    payload = JSON.parse(e && e.postData && e.postData.contents || "{}");
    const action = String(payload.action || "").trim().toLowerCase();
    if (action === "upsert") return jsonOutput_(upsertProfile_(payload, lock));
    if (action === "submitregistration") {
      const result = submitRegistration_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "submitattendance") {
      const result = submitAttendance_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "registrarpunto" || action === "registerpoint") {
      const result = registerPointAction_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "addevent" || action === "add_event") return jsonOutput_(addEvent_(payload, lock));
    if (action === "createcalendarevent") {
      const result = createCalendarEvent_(payload, lock);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "updatecalendarevent") {
      const result = updateCalendarEvent_(payload, lock);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "requestadmincode") {
      const result = requestAdminCode_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "verifyadmincode") {
      const result = { ok: true, token: verifyAdminCode_(payload.email, payload.code) };
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "uploadcontentimage") {
      const result = uploadContentImage_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "uploadyoutubethumbnail") {
      const result = uploadYouTubeThumbnail_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "updatecontent") {
      const result = updateContent_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "createcontent") {
      const result = createContent_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    throw new Error("Acción POST no válida.");
  } catch (error) {
    if (payload.operationId) {
      storeOperationStatus_(payload.operationId, { ok: false, error: error.message || "No se pudo guardar el contenido." });
    }
    return jsonOutput_({ ok: false, error: error.message || "No se pudo guardar la información." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function authorizeMailApp() {
  return MailApp.getRemainingDailyQuota();
}

function upsertProfile_(payload, lock) {
  const username = normalizeText_(payload.nombre, 80, "nombre");
  const email = normalizeEmail_(payload.correo);
  if (!isValidEmail_(email)) throw new Error("Ingresa un correo válido.");

  lock.waitLock(10000);
  const sheet = getProfileSheet_();
  const firstDataRow = getFirstDataRow_(sheet);
  const lastRow = sheet.getLastRow();
  const rows = lastRow >= firstDataRow
    ? sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, PROFILE_HEADERS.length).getDisplayValues()
    : [];
  const existingIndex = rows.findIndex((values) => normalizeEmail_(values[1]) === email);
  const rowNumber = existingIndex >= 0 ? firstDataRow + existingIndex : Math.max(lastRow + 1, firstDataRow);
  const existingPhone = existingIndex >= 0 ? String(rows[existingIndex][2] || "").trim() : "";
  const rawPhone = payload.telefono != null ? payload.telefono : payload.phone;
  const telefono = rawPhone != null && String(rawPhone).trim()
    ? normalizePhone_(rawPhone)
    : existingPhone;

  const profileRange = sheet.getRange(rowNumber, 1, 1, PROFILE_HEADERS.length);
  profileRange.setNumberFormat("@");
  profileRange.setValues([[username, email, telefono]]);

  return {
    ok: true,
    profile: {
      nombre: username,
      correo: email,
      telefono
    }
  };
}

function submitRegistration_(payload) {
  const nombre = normalizeText_(payload.nombre, 120, "nombre");
  const email = normalizeEmail_(payload.correo);
  if (!email || email.length > 254 || !isValidEmail_(email)) {
    throw new Error("Ingresa un correo válido.");
  }
  const telefono = normalizePhone_(payload.telefono);
  if (!isAcceptedTerms_(payload.terminos)) {
    throw new Error("Debes aceptar los términos y condiciones.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const linkedEvent = getLinkedCalendarEvent_(payload);
    const { actividad, fecha } = assertLinkedEventFields_(payload, linkedEvent);
    assertRegistrationOpen_(linkedEvent);
    const inscriptionCounts = getInscriptionCountsByEvent_();
    const capacity = parseCalendarEventDescription_(linkedEvent.event.getDescription()).cupos;
    const availableSpots = getAvailableEventSpots_(linkedEvent.event, capacity, inscriptionCounts);
    if (availableSpots === 0) {
      throw new Error("No quedan cupos disponibles para este evento.");
    }
    const row = appendFormRow_(INSCRIPTION_SHEET_NAME, INSCRIPTION_HEADERS, {
      nombre,
      correo: email,
      telefono,
      actividad,
      fecha,
      terminos: "Sí"
    });
    let awarded = 0;
    const awards = [];
    try {
      awarded = awardEventActivityPoint_(email, nombre, "inscripcion", payload.eventId, actividad, fecha, awards) || 0;
    } catch (error) {
      awards.length = 0;
      console.error("No se pudieron registrar los puntos de la inscripción:", error);
    }
    return {
      ok: true,
      message: "Inscripción registrada.",
      row,
      awarded,
      awards,
      cuposDisponibles: availableSpots == null ? null : availableSpots - 1
    };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function submitAttendance_(payload) {
  const linkedEvent = getLinkedCalendarEvent_(payload);
  const { actividad, fecha } = assertLinkedEventFields_(payload, linkedEvent);
  assertAttendanceOpen_(linkedEvent);

  const email = normalizeEmail_(payload.correo);
  if (!email || email.length > 254 || !isValidEmail_(email)) {
    throw new Error("Ingresa un correo válido.");
  }
  const palabraClave = normalizeText_(payload.palabraClave, 120, "palabra clave");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const row = appendFormRow_(ATTENDANCE_SHEET_NAME, ATTENDANCE_HEADERS, {
      correo: email,
      fecha,
      actividad,
      palabraClave
    });
    let awarded = 0;
    const awards = [];
    try {
      awarded = awardEventActivityPoint_(email, "", "asistencia", payload.eventId, actividad, fecha, awards) || 0;
    } catch (error) {
      awards.length = 0;
      console.error("No se pudieron registrar los puntos de la asistencia:", error);
    }
    return { ok: true, message: "Asistencia registrada.", row, awarded, awards };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function registerPointAction_(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const email = normalizeEmail_(payload.correo || payload.email);
    if (!email || !isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
    const type = normalizeKey_(payload.tipo || payload.type || "perfil");
    const fallbackName = String(payload.usuario || payload.nombre || "").trim().slice(0, 80);
    let awarded = 0;
    let firstLogin = false;
    const awards = [];

    if (["perfil", "sincronizar perfil", "sincronizar_perfil", "sincronizacion perfil"].indexOf(type) >= 0) {
      const syncResult = syncProfilePoints_(email, fallbackName, awards);
      awarded = syncResult.awarded;
      firstLogin = syncResult.firstLogin;
    } else if (type === "navegacion") {
      const navigation = resolveNavigationReward_(payload.clave || payload.key || "");
      if (!navigation) throw new Error("Acción de navegación no válida.");
      const username = resolvePointUsername_(email, fallbackName);
      const result = recordPoint_(
        email,
        "navegacion",
        POINTS_VALUES.navigation,
        `nav:${navigation.clave}`,
        navigation.detalle,
        { username }
      );
      if (collectPointAward_(awards, result, navigation.motivo)) awarded += result.points;
    } else if (type === "video") {
      const videoId = String(payload.videoId || payload.id || "").trim();
      if (!videoId || videoId.length > 100 || !/^[\w-]+$/.test(videoId)) {
        throw new Error("El video no es válido.");
      }
      const title = String(payload.titulo || "").trim().slice(0, 180);
      const username = resolvePointUsername_(email, fallbackName);
      const result = recordPoint_(
        email,
        "video",
        POINTS_VALUES.video,
        `video:${videoId}`,
        title ? `Abrió por primera vez la grabación: ${title}` : "Abrió por primera vez una grabación",
        { username }
      );
      if (collectPointAward_(awards, result, "abrir por primera vez una grabación")) awarded += result.points;
      awarded += evaluateVideoAchievements_(email, username, awards);
    } else if (["canje", "canjear", "redimir"].indexOf(type) >= 0) {
      const pointsToRedeem = Math.floor(Number(payload.puntos != null ? payload.puntos : payload.points));
      if (!Number.isFinite(pointsToRedeem) || pointsToRedeem <= 0) {
        throw new Error("La cantidad de puntos a canjear no es válida.");
      }
      const rows = getPointRows_();
      const available = rows
        .filter((row) => row.correo === email)
        .reduce((sum, row) => sum + row.puntos, 0);
      if (pointsToRedeem > available) {
        throw new Error("No tienes puntos suficientes para este canje.");
      }
      const username = resolvePointUsername_(email, fallbackName);
      const detail = String(payload.detalle || "").trim().slice(0, 240) || "Canje de puntos en Astrochaza";
      const reference = `canje:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
      const result = recordPoint_(
        email,
        "canje",
        -pointsToRedeem,
        reference,
        detail,
        { username, allowNegative: true }
      );
      return {
        ok: true,
        puntos: getPointsSummary_(email),
        awarded: 0,
        awards: [],
        firstLogin: false,
        redeemed: result.points
      };
    } else if (type === "libro") {
      const username = resolvePointUsername_(email, fallbackName);
      const result = recordPoint_(
        email,
        "libro",
        POINTS_VALUES.book,
        "libro:astronomia_al_viento",
        "Descargó el libro Astronomía al viento",
        { username }
      );
      if (collectPointAward_(awards, result, "descargar el libro Astronomía al viento")) awarded += result.points;
    } else if (["compra whatsapp", "compra_whatsapp", "compra"].indexOf(type) >= 0) {
      const username = resolvePointUsername_(email, fallbackName);
      const reference = `compra_whatsapp:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
      const result = recordPoint_(
        email,
        "compra_whatsapp",
        POINTS_VALUES.cartPurchase,
        reference,
        "Compró productos por WhatsApp",
        { username }
      );
      if (collectPointAward_(awards, result, "comprar productos por WhatsApp")) awarded += result.points;
    } else {
      throw new Error("Tipo de punto no válido.");
    }

    return { ok: true, puntos: getPointsSummary_(email), awarded, awards, firstLogin };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function resolveNavigationReward_(rawKey) {
  const key = String(rawKey == null ? "" : rawKey).trim().toLowerCase().slice(0, 120);
  if (!key) return null;
  if (Object.prototype.hasOwnProperty.call(NAVIGATION_POINT_ACTIONS, key)) {
    return {
      clave: key,
      detalle: NAVIGATION_POINT_ACTIONS[key],
      motivo: NAVIGATION_NOTIFICATION_REASONS[key] || "navegar por la página"
    };
  }
  let match = /^hoja_vida_categoria:([a-z0-9-]+)$/.exec(key);
  if (match && Object.prototype.hasOwnProperty.call(NAVIGATION_CATEGORY_LABELS, match[1])) {
    const label = NAVIGATION_CATEGORY_LABELS[match[1]];
    return {
      clave: key,
      detalle: `Cambió el filtro de categoría: ${label}`,
      motivo: `cambiar al filtro de categoría: ${label}`
    };
  }
  match = /^hoja_vida_categoria_final:([a-z0-9-]+)$/.exec(key);
  if (match && Object.prototype.hasOwnProperty.call(NAVIGATION_CATEGORY_LABELS, match[1])) {
    const label = NAVIGATION_CATEGORY_LABELS[match[1]];
    return {
      clave: key,
      detalle: `Llegó al final de la categoría: ${label}`,
      motivo: `llegar al final de la categoría: ${label}`
    };
  }
  match = /^social:([a-z0-9_-]+)$/.exec(key);
  if (match) {
    const label = Object.prototype.hasOwnProperty.call(NAVIGATION_SOCIAL_LABELS, match[1])
      ? NAVIGATION_SOCIAL_LABELS[match[1]]
      : match[1];
    return {
      clave: key,
      detalle: `Abrió la red social: ${label}`,
      motivo: `abrir ${label}`
    };
  }
  return null;
}

function collectPointAward_(awards, result, reason) {
  if (!result || !result.added) return false;
  if (Array.isArray(awards)) {
    awards.push({ puntos: result.points, motivo: String(reason || "").trim() });
  }
  return true;
}

function awardEventActivityPoint_(email, fallbackName, action, eventId, actividad, fecha, awards) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) return 0;
  const safeEventId = String(eventId == null ? "" : eventId).trim();
  const safeActivity = String(actividad == null ? "" : actividad).trim();
  const safeDate = String(fecha == null ? "" : fecha).trim();
  const eventKey = safeEventId || `${normalizeKey_(safeActivity)}|${safeDate}`;
  const isAttendance = action === "asistencia";
  const points = isAttendance ? POINTS_VALUES.attendance : POINTS_VALUES.registration;
  const label = isAttendance ? "Asistencia" : "Inscripción";
  const reason = isAttendance
    ? `asistir a ${safeActivity || "un evento"}`
    : `inscribirte a ${safeActivity || "un evento"}`;
  const username = resolvePointUsername_(normalizedEmail, fallbackName);
  const result = recordPoint_(
    normalizedEmail,
    action,
    points,
    `${action}:${eventKey}`,
    `${label}: ${safeActivity} (${safeDate})`,
    { username }
  );
  let awarded = collectPointAward_(awards, result, reason) ? result.points : 0;
  if (isAttendance) awarded += evaluateAttendanceAchievements_(normalizedEmail, username, awards);
  return awarded;
}

function syncProfilePoints_(email, fallbackName, awards) {
  const normalizedEmail = normalizeEmail_(email);
  const profile = findProfileByEmail_(normalizedEmail);
  const username = (profile && profile.nombre) || resolvePointUsername_(normalizedEmail, fallbackName);
  const today = getPointDateKey_();
  let awarded = 0;
  let firstLogin = false;
  const addPoint = (action, points, reference, detail, reason) => {
    const result = recordPoint_(normalizedEmail, action, points, reference, detail, { username });
    if (!collectPointAward_(awards, result, reason)) return false;
    awarded += result.points;
    return true;
  };

  addPoint(
    "inicio_sesion",
    POINTS_VALUES.dailyLogin,
    `inicio_sesion:${today}`,
    "Inicio de sesión diario",
    "iniciar sesión hoy"
  );

  const rows = getPointRows_();
  const hasFirstLogin = rows.some((row) => (
    row.correo === normalizedEmail &&
    (row.accion === "primer_inicio_sesion" || row.referencia === "primer_inicio_sesion")
  ));
  if (!hasFirstLogin) {
    firstLogin = addPoint(
      "primer_inicio_sesion",
      POINTS_VALUES.firstLogin,
      "primer_inicio_sesion",
      "Primer inicio de sesión",
      "iniciar sesión por primera vez"
    );
  }

  const phone = profile ? String(profile.telefono || "").trim() : "";
  if (phone) {
    addPoint(
      "telefono",
      POINTS_VALUES.phone,
      "telefono_registrado",
      "Teléfono agregado al perfil",
      "agregar tu teléfono al perfil"
    );
  }

  awarded += evaluateStreakAchievements_(normalizedEmail, username, awards);
  return { awarded, firstLogin };
}

function evaluateAttendanceAchievements_(email, username, awards) {
  const normalizedEmail = normalizeEmail_(email);
  const rows = getPointRows_();
  const count = countUniquePointReferences_(rows, normalizedEmail, "asistencia");
  const existing = new Set(rows.filter((row) => row.correo === normalizedEmail).map((row) => row.referencia));
  let awarded = 0;
  POINTS_ACHIEVEMENTS.asistencia.forEach(({ meta, puntos }) => {
    if (count < meta) return;
    const reference = `logro_asistencia_${meta}`;
    if (existing.has(reference)) return;
    const result = recordPoint_(
      normalizedEmail,
      "logro",
      puntos,
      reference,
      `Logro: ${meta} eventos asistidos`,
      { username }
    );
    if (collectPointAward_(awards, result, `desbloquear el logro: ${meta} eventos asistidos`)) awarded += result.points;
    existing.add(reference);
  });
  return awarded;
}

function evaluateVideoAchievements_(email, username, awards) {
  const normalizedEmail = normalizeEmail_(email);
  const rows = getPointRows_();
  const count = countUniquePointReferences_(rows, normalizedEmail, "video");
  const existing = new Set(rows.filter((row) => row.correo === normalizedEmail).map((row) => row.referencia));
  let awarded = 0;
  POINTS_ACHIEVEMENTS.videos.forEach(({ meta, puntos }) => {
    if (count < meta) return;
    const reference = `logro_video_${meta}`;
    if (existing.has(reference)) return;
    const result = recordPoint_(
      normalizedEmail,
      "logro",
      puntos,
      reference,
      `Logro: ${meta} grabaciones abiertas`,
      { username }
    );
    if (collectPointAward_(awards, result, `desbloquear el logro: ${meta} grabaciones abiertas`)) awarded += result.points;
    existing.add(reference);
  });
  return awarded;
}

function evaluateStreakAchievements_(email, username, awards) {
  const normalizedEmail = normalizeEmail_(email);
  const rows = getPointRows_();
  const longest = getLongestLoginStreak_(getLoginDayKeys_(rows, normalizedEmail));
  const existing = new Set(rows.filter((row) => row.correo === normalizedEmail).map((row) => row.referencia));
  let awarded = 0;
  POINTS_ACHIEVEMENTS.racha.forEach(({ meta, puntos }) => {
    if (longest < meta) return;
    const reference = `logro_racha_${meta}`;
    if (existing.has(reference)) return;
    const result = recordPoint_(
      normalizedEmail,
      "logro",
      puntos,
      reference,
      `Logro: racha de ${meta} días seguidos`,
      { username }
    );
    if (collectPointAward_(awards, result, `desbloquear el logro: racha de ${meta} días seguidos`)) awarded += result.points;
    existing.add(reference);
  });
  return awarded;
}

function recordPoint_(email, action, points, reference, detail, options) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) {
    throw new Error("Correo no válido para registrar puntos.");
  }
  const safeAction = String(action == null ? "" : action).trim();
  const safePoints = Number(points) || 0;
  const safeReference = String(reference == null ? "" : reference).trim();
  if (!safeAction) throw new Error("Acción de puntos no válida.");
  const allowNegative = Boolean(options && options.allowNegative);
  if (safePoints === 0 || (!allowNegative && safePoints < 0)) {
    throw new Error("Los puntos deben ser mayores que cero.");
  }

  const rows = getPointRows_();
  if (safeReference && rows.some((row) => row.correo === normalizedEmail && row.referencia === safeReference)) {
    return { added: false, row: null, points: 0 };
  }

  const username = (options && options.username) || resolvePointUsername_(normalizedEmail, "");
  const timeZone = Session.getScriptTimeZone() || "America/Bogota";
  const fecha = Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd HH:mm:ss");
  const row = appendFormRow_(POINTS_SHEET_NAME, POINTS_HEADERS, {
    fecha,
    correo: normalizedEmail,
    usuario: username,
    accion: safeAction,
    puntos: safePoints,
    referencia: safeReference,
    detalle: String(detail == null ? "" : detail).trim().slice(0, 240)
  });
  return { added: true, row, points: safePoints };
}

function getPointRows_() {
  const layout = getFormLayout_(POINTS_SHEET_NAME, POINTS_HEADERS);
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const width = Math.max(sheet.getLastColumn(), POINTS_HEADERS.length);
  const values = sheet.getRange(2, 1, lastRow - 1, width).getDisplayValues();
  const columns = layout.columns;
  return values
    .map((row, index) => ({
      row: index + 2,
      fecha: cellText_(row, columns.fecha),
      correo: normalizeEmail_(cellText_(row, columns.correo)),
      usuario: cellText_(row, columns.usuario),
      accion: cellText_(row, columns.accion),
      puntos: Number(String(cellText_(row, columns.puntos)).replace(",", ".")) || 0,
      referencia: cellText_(row, columns.referencia),
      detalle: cellText_(row, columns.detalle)
    }))
    .filter((row) => row.correo || row.accion || row.puntos);
}

function getPointsSummary_(email) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) {
    throw new Error("Ingresa un correo válido.");
  }
  const rows = getPointRows_();
  const profileNames = getProfileNamesLookup_();
  const userRows = rows.filter((row) => row.correo === normalizedEmail);
  const total = userRows.reduce((sum, row) => sum + row.puntos, 0);

  const historyRows = userRows
    .slice()
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || b.row - a.row);
  const historial = historyRows.slice(0, 100).map((row) => ({
    fecha: row.fecha,
    accion: row.accion,
    puntos: row.puntos,
    detalle: row.detalle,
    categoria: getPointCategory_(row)
  }));

  const totals = {};
  const names = {};
  Object.keys(profileNames).forEach((profileEmail) => {
    names[profileEmail] = profileNames[profileEmail];
  });
  rows.forEach((row) => {
    if (!row.correo || !isValidEmail_(row.correo)) return;
    totals[row.correo] = (totals[row.correo] || 0) + row.puntos;
    if (!names[row.correo] && row.usuario) names[row.correo] = row.usuario;
  });
  Object.keys(profileNames).forEach((profileEmail) => {
    if (totals[profileEmail] === undefined) totals[profileEmail] = 0;
  });
  if (totals[normalizedEmail] === undefined) totals[normalizedEmail] = 0;
  if (!names[normalizedEmail]) {
    const currentRow = userRows.find((row) => row.usuario);
    names[normalizedEmail] = (currentRow && currentRow.usuario) || normalizedEmail.split("@")[0] || normalizedEmail;
  }

  const rankingEntries = Object.keys(totals)
    .map((entryEmail) => ({
      correo: entryEmail,
      usuario: names[entryEmail] || entryEmail.split("@")[0] || entryEmail,
      puntos: totals[entryEmail]
    }))
    .sort((a, b) => (
      b.puntos - a.puntos ||
      a.usuario.localeCompare(b.usuario) ||
      a.correo.localeCompare(b.correo)
    ));
  const ranked = rankingEntries.map((entry, index) => ({
    posicion: index + 1,
    correo: entry.correo,
    usuario: entry.usuario,
    puntos: entry.puntos
  }));
  const currentRank = ranked.find((entry) => entry.correo === normalizedEmail) || null;

  const top = ranked.slice(0, 5).map((entry) => ({
    posicion: entry.posicion,
    usuario: entry.usuario,
    puntos: entry.puntos,
    esActual: entry.correo === normalizedEmail
  }));
  const navegacion = [];
  const seenNavigation = {};
  userRows.forEach((row) => {
    if (row.accion !== "navegacion") return;
    const reference = String(row.referencia || "");
    if (reference.indexOf("nav:") !== 0) return;
    const key = reference.slice(4);
    if (!key || seenNavigation[key]) return;
    seenNavigation[key] = true;
    navegacion.push(key);
  });

  return {
    usuario: names[normalizedEmail],
    total,
    historial,
    historialTotal: userRows.length,
    navegacion,
    logros: buildPointsAchievements_(rows, normalizedEmail),
    ranking: {
      top,
      usuario: currentRank ? {
        posicion: currentRank.posicion,
        usuario: currentRank.usuario,
        puntos: currentRank.puntos
      } : null
    }
  };
}

function getPointCategory_(row) {
  const action = String(row && row.accion || "").trim().toLowerCase();
  if (action === "video" || action.indexOf("cuestionario") >= 0 || action.indexOf("quiz") >= 0) return "retos";
  if (action === "logro") {
    const reference = String(row.referencia || "");
    if (reference.indexOf("logro_video_") === 0) return "retos";
    if (reference.indexOf("logro_asistencia_") === 0) return "participacion";
    return "navegacion";
  }
  if (action === "navegacion" || action === "inicio_sesion" || action === "primer_inicio_sesion") {
    return "navegacion";
  }
  return "participacion";
}

function buildPointsAchievements_(rows, email) {
  const attended = countUniquePointReferences_(rows, email, "asistencia");
  const videos = countUniquePointReferences_(rows, email, "video");
  const streak = getLongestLoginStreak_(getLoginDayKeys_(rows, email));
  const logros = [];

  POINTS_ACHIEVEMENTS.asistencia.forEach(({ meta, puntos }) => {
    logros.push({
      id: `asistencia_${meta}`,
      grupo: "Participación",
      categoria: "participacion",
      nombre: `${meta} eventos asistidos`,
      meta,
      puntos,
      progreso: Math.min(attended, meta),
      unidad: "eventos",
      desbloqueado: attended >= meta
    });
  });
  POINTS_ACHIEVEMENTS.videos.forEach(({ meta, puntos }) => {
    logros.push({
      id: `video_${meta}`,
      grupo: "Retos",
      categoria: "retos",
      nombre: `${meta} grabaciones abiertas`,
      meta,
      puntos,
      progreso: Math.min(videos, meta),
      unidad: "grabaciones",
      desbloqueado: videos >= meta
    });
  });
  POINTS_ACHIEVEMENTS.racha.forEach(({ meta, puntos }) => {
    logros.push({
      id: `racha_${meta}`,
      grupo: "Navegación",
      categoria: "navegacion",
      nombre: `${meta} días seguidos`,
      meta,
      puntos,
      progreso: Math.min(streak, meta),
      unidad: "días",
      desbloqueado: streak >= meta
    });
  });
  buildNavigationAchievements_(rows, email).forEach((achievement) => logros.push(achievement));

  return logros;
}

function buildNavigationAchievements_(rows, email) {
  const claimed = {};
  rows.forEach((row) => {
    if (row.correo !== email || row.accion !== "navegacion") return;
    const reference = String(row.referencia || "");
    if (reference.indexOf("nav:") === 0) claimed[reference.slice(4)] = true;
  });
  const definitions = [];
  Object.keys(NAVIGATION_POINT_ACTIONS).forEach((key) => {
    const name = Object.prototype.hasOwnProperty.call(NAVIGATION_ACHIEVEMENT_NAMES, key)
      ? NAVIGATION_ACHIEVEMENT_NAMES[key]
      : NAVIGATION_POINT_ACTIONS[key];
    definitions.push({ key, name });
  });
  Object.keys(NAVIGATION_CATEGORY_LABELS).forEach((category) => {
    const label = NAVIGATION_CATEGORY_LABELS[category];
    definitions.push({
      key: `hoja_vida_categoria:${category}`,
      name: `Filtrar la categoría: ${label}`
    });
    definitions.push({
      key: `hoja_vida_categoria_final:${category}`,
      name: `Llegar al final de la categoría: ${label}`
    });
  });
  NAVIGATION_ACHIEVEMENT_SOCIAL_KEYS.forEach((key) => {
    const label = Object.prototype.hasOwnProperty.call(NAVIGATION_SOCIAL_LABELS, key)
      ? NAVIGATION_SOCIAL_LABELS[key]
      : key;
    definitions.push({
      key: `social:${key}`,
      name: `Abrir la red social: ${label}`
    });
  });
  return definitions.map(({ key, name }) => {
    const unlocked = Boolean(claimed[key]);
    return {
      id: `navegacion_${key.replace(/[^a-z0-9]+/g, "_")}`,
      grupo: "Navegación",
      categoria: "navegacion",
      nombre: name,
      meta: 1,
      puntos: POINTS_VALUES.navigation,
      progreso: unlocked ? 1 : 0,
      unidad: "vez",
      desbloqueado: unlocked
    };
  });
}

function countUniquePointReferences_(rows, email, action) {
  const references = {};
  rows.forEach((row) => {
    if (row.correo !== email || row.accion !== action) return;
    const key = row.referencia || `${row.detalle}|${row.fecha}`;
    references[key] = true;
  });
  return Object.keys(references).length;
}

function getLoginDayKeys_(rows, email) {
  const days = {};
  rows.forEach((row) => {
    if (row.correo !== email) return;
    if (row.accion !== "inicio_sesion" && row.accion !== "primer_inicio_sesion") return;
    const day = String(row.fecha || "").slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) days[day] = true;
  });
  return Object.keys(days).sort();
}

function getLongestLoginStreak_(days) {
  let longest = 0;
  let current = 0;
  let previous = null;
  days.forEach((day) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    if (!match) return;
    const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (previous !== null && time - previous === 86400000) current += 1;
    else current = 1;
    longest = Math.max(longest, current);
    previous = time;
  });
  return longest;
}

function getPointDateKey_() {
  const timeZone = Session.getScriptTimeZone() || "America/Bogota";
  return Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd");
}

function resolvePointUsername_(email, fallbackName) {
  const profile = findProfileByEmail_(email);
  if (profile && profile.nombre) return profile.nombre.slice(0, 80);
  const fallback = String(fallbackName == null ? "" : fallbackName).trim();
  if (fallback) return fallback.slice(0, 80);
  const localPart = String(email || "").split("@")[0] || String(email || "");
  return localPart.slice(0, 80);
}

function findProfileByEmail_(email) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail) return null;
  const sheet = getProfileSheet_();
  const firstDataRow = getFirstDataRow_(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < firstDataRow) return null;
  const rows = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, PROFILE_HEADERS.length).getDisplayValues();
  const row = rows.find((values) => normalizeEmail_(values[1]) === normalizedEmail);
  if (!row) return null;
  return {
    nombre: String(row[0] || "").trim(),
    correo: normalizedEmail,
    telefono: String(row[2] || "").trim()
  };
}

function getProfileNamesLookup_() {
  const lookup = {};
  const sheet = getProfileSheet_();
  const firstDataRow = getFirstDataRow_(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < firstDataRow) return lookup;
  const rows = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, PROFILE_HEADERS.length).getDisplayValues();
  rows.forEach((values) => {
    const email = normalizeEmail_(values[1]);
    if (!email || !isValidEmail_(email)) return;
    const name = String(values[0] || "").trim();
    if (name) lookup[email] = name;
  });
  return lookup;
}

function assertAttendanceOpen_(linkedEvent) {
  const now = Date.now();
  if (now < linkedEvent.startAt) {
    throw new Error("El evento aún no ha comenzado. El registro de asistencia estará disponible desde la hora de inicio.");
  }
  const endOfDay = new Date(linkedEvent.startAt);
  endOfDay.setHours(23, 59, 59, 999);
  if (now > endOfDay.getTime()) {
    throw new Error("El día del evento terminó. El formulario de asistencia ya no está disponible.");
  }
}

function assertRegistrationOpen_(linkedEvent) {
  if (Number.isFinite(linkedEvent.endAt) && Date.now() >= linkedEvent.endAt) {
    throw new Error("El evento ya finalizó. Las inscripciones están cerradas.");
  }
}

function getLinkedCalendarEvent_(payload) {
  const eventId = String(payload.eventId == null ? "" : payload.eventId).trim();
  if (!eventId) throw new Error("Falta el identificador del evento.");
  if (eventId.length > 500) throw new Error("El identificador del evento no es válido.");
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");
  let event = null;
  try {
    event = calendar.getEventById(eventId);
  } catch (error) {
    event = null;
  }
  if (!event) throw new Error("El evento ya no está disponible.");
  const startTime = event.getStartTime();
  const endTime = event.getEndTime();
  return {
    event,
    title: String(event.getTitle() || "").trim(),
    eventDate: Utilities.formatDate(startTime, Session.getScriptTimeZone(), "yyyy-MM-dd"),
    startAt: startTime.getTime(),
    endAt: endTime.getTime()
  };
}

function assertLinkedEventFields_(payload, linkedEvent) {
  const actividad = normalizeText_(payload.actividad, 180, "actividad");
  const fecha = String(payload.fecha == null ? "" : payload.fecha).trim();
  if (!linkedEvent.title || normalizeKey_(actividad) !== normalizeKey_(linkedEvent.title)) {
    throw new Error("La actividad no coincide con la ficha del evento.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha !== linkedEvent.eventDate) {
    throw new Error("La fecha no coincide con la ficha del evento.");
  }
  return {
    actividad: linkedEvent.title,
    fecha: linkedEvent.eventDate
  };
}

function normalizePhone_(value) {
  const text = normalizeText_(value, 30, "teléfono");
  const digits = text.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(text) || digits.length < 7 || digits.length > 15) {
    throw new Error("Ingresa un teléfono válido.");
  }
  return text;
}

function isAcceptedTerms_(value) {
  if (value === true) return true;
  if (value === false || value == null) return false;
  return ["true", "on", "1", "si", "acepto", "yes"].indexOf(normalizeKey_(value)) >= 0;
}

function appendFormRow_(sheetName, requiredHeaders, values) {
  const layout = getFormLayout_(sheetName, requiredHeaders);
  const row = new Array(layout.headers.length).fill("");
  Object.keys(values).forEach((field) => {
    const column = layout.columns[normalizeHeader_(field)];
    if (column === undefined) throw new Error(`Falta la columna ${field} en la hoja ${sheetName}.`);
    row[column] = values[field];
  });
  const rowNumber = Math.max(layout.sheet.getLastRow() + 1, 2);
  const range = layout.sheet.getRange(rowNumber, 1, 1, row.length);
  range.setNumberFormat("@");
  range.setValues([row]);
  return rowNumber;
}

function getFormLayout_(sheetName, requiredHeaders) {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    const key = normalizeHeader_(sheetName);
    sheet = spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === key);
  }
  if (!sheet) sheet = spreadsheet.insertSheet(sheetName);
  const lastColumn = sheet.getLastColumn();
  const hasHeaderRow = sheet.getLastRow() > 0 && lastColumn > 0;
  let headers = hasHeaderRow
    ? sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_)
    : [];
  if (headers.length === 1 && !headers[0]) headers = [];
  requiredHeaders.forEach((header) => {
    const key = normalizeHeader_(header);
    if (headers.indexOf(key) >= 0) return;
    const column = headers.length + 1;
    sheet.getRange(1, column).setNumberFormat("@").setValue(header);
    headers.push(key);
  });
  return {
    sheet,
    headers,
    columns: Object.fromEntries(headers.map((header, index) => [header, index]))
  };
}

function addEvent_(payload, lock) {
  requireAdminSession_(payload.token);
  const nombre = normalizeText_(payload.nombre, 180, "nombre");
  const fechaTexto = formatEventDate_(payload.fecha);
  const categorias = parseEventCategories_(payload.categorias != null ? payload.categorias : payload.categoria);
  if (!categorias.length) throw new Error("Selecciona al menos una categoría.");
  const invalidCategories = categorias.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
  if (invalidCategories.length) {
    throw new Error(`Categorías no válidas: ${invalidCategories.join(", ")}.`);
  }
  const lugar = normalizeText_(payload.lugar, 200, "lugar");
  const descripcion = normalizeText_(payload.descripcion, 2000, "descripción");

  lock.waitLock(10000);
  const layout = getEventLayout_(getEventSheet_());
  if (layout.columns.imagen < 0) {
    layout.columns.imagen = layout.lastColumn;
    layout.lastColumn += 1;
    layout.sheet.getRange(layout.headerRow, layout.lastColumn).setValue("imagen");
  }
  const existingEvents = getEventsFromLayout_(layout);
  if (existingEvents.some((event) => normalizeKey_(event.nombre) === normalizeKey_(nombre))) {
    throw new Error("Ya existe un evento con ese nombre.");
  }

  const row = new Array(layout.lastColumn).fill("");
  row[layout.columns.nombre] = nombre;
  row[layout.columns.fecha] = fechaTexto;
  row[layout.columns.lugar] = lugar;
  row[layout.columns.descripcion] = descripcion;
  row[layout.columns.categoria] = categorias.join(", ");
  row[layout.columns.imagen] = "";

  const rowNumber = Math.max(layout.sheet.getLastRow() + 1, layout.firstDataRow);
  const range = layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn);
  range.setNumberFormat("@");
  range.setValues([row]);

  return {
    ok: true,
    event: {
      nombre,
      fechaTexto,
      lugar,
      categorias,
      imagen: "",
      descripcion
    }
  };
}

function getDefaultProductCharacteristics_(text) {
  const normalized = normalizeKey_(text);
  if (/(libro|revista|guia|cuaderno|cuadernillo|libreta|edicion|lectura)/.test(normalized)) {
    return "Tamaño: 14 × 21 cm\nMaterial: papel\nPáginas: según edición";
  }
  if (/(camiseta|playera|buzo|sudadera|ropa|tela)/.test(normalized)) {
    return "Tamaño: S, M, L, XL\nMaterial: algodón";
  }
  if (/(taza|mug)/.test(normalized)) {
    return "Capacidad: 330 ml\nMaterial: cerámica";
  }
  if (/(sticker|calcoman|pegatina)/.test(normalized)) {
    return "Tamaño: 8 × 8 cm\nMaterial: vinilo";
  }
  if (/(poster|afiche|lamina)/.test(normalized)) {
    return "Tamaño: 30 × 45 cm\nMaterial: papel";
  }
  return "Tamaño: estándar\nMaterial: según diseño\nAcabado: alta calidad";
}

function ensureProductCharacteristicsColumn_(table) {
  if (!table || !table.sheet) return;
  let column = table.headers.indexOf("caracteristicas");
  const lastRow = table.sheet.getLastRow();
  if (column < 0) {
    column = table.headers.length;
    table.headers.push("caracteristicas");
    table.sheet.getRange(1, column + 1).setNumberFormat("@").setValue("características");
    if (lastRow > 1) table.sheet.getRange(2, column + 1, lastRow - 1, 1).setNumberFormat("@");
  }
  table.rows.forEach((row) => {
    const name = String(row.nombre || "").trim();
    const price = String(row.precio == null ? "" : row.precio).trim();
    if (!name || !price) return;
    const current = String(row.caracteristicas || "").trim();
    if (current) return;
    const characteristics = getDefaultProductCharacteristics_(`${name} ${row.descripcion || ""}`);
    row.caracteristicas = characteristics;
    table.sheet.getRange(row._row, column + 1).setNumberFormat("@").setValue(characteristics);
  });
  return { sheetName: "productos", column: column + 1 };
}

function getContentSheetData_(sheetName) {
  if (sheetName === "admins") {
    return { admins: getAdminEmails_() };
  }
  const table = getContentTable_(sheetName);
  if (sheetName === "actividades") {
    const actividades = table.rows
      .filter((row) => row.titulo)
      .map((row) => ({
        id: String(row._row),
        titulo: String(row.titulo),
        descripcion: String(row.descripcion || ""),
        imagen: normalizeDriveImageUrl_(String(row.imagen || "")),
        duracion: String(row.duracion || ""),
        _row: row._row
      }));
    return { actividades };
  }
  if (sheetName === "youtube") {
    const videos = table.rows
      .filter((row) => row.id && row.titulo)
      .map((row) => ({
        id: String(row.id),
        titulo: String(row.titulo),
        descripcion: String(row.descripcion || ""),
        fecha: String(row.fecha || ""),
        fecha_subida: String(row.fecha_subida || ""),
        categoria: String(row.categoria || "Conferencias"),
        coleccion: String(row.coleccion || ""),
        visualizaciones: String(row.visualizaciones || ""),
        miniatura: String(row.miniatura || ""),
        enlace: String(row.enlace || youtubeVideoUrl_(row.id)),
        duracion: String(row.duracion || ""),
        _row: row._row
      }));
    return { videos };
  }
  if (sheetName === "astrochaza") {
    const folderImages = listDriveFolderImages_(DRIVE_IMAGE_FOLDERS.astrochaza);
    const Astrochaza = table.rows
      .filter((row) => row.nombre && row.precio !== "")
      .map((row) => ({
        id: String(row._row),
        nombre: String(row.nombre),
        precio: parsePrice_(row.precio),
        imagen: normalizeDriveImageUrl_(String(row.imagen || "")),
        descripcion: String(row.descripcion || ""),
        caracteristicas: String(row.caracteristicas || ""),
        fotos: findAstrochazaExtraPhotos_(row, folderImages),
        visible: parseVisibleValue_(row.visible),
        _row: row._row
      }));
    return { Astrochaza };
  }
  throw new Error("La hoja solicitada no es una hoja de contenido permitida.");
}

function getContentTable_(sheetName) {
  migrateLegacySheetNames_();
  const actualName = CONTENT_SHEETS[sheetName];
  if (!actualName) throw new Error("La hoja solicitada no es una hoja de contenido permitida.");
  const sheet = sheetName === "youtube"
    ? getYouTubeSheet_()
    : SpreadsheetApp.getActiveSpreadsheet().getSheetByName(actualName);
  if (!sheet) throw new Error(`No existe la pestaña "${actualName}".`);
  if (sheetName !== "youtube" && sheet.getLastColumn() < 1) {
    throw new Error(`La pestaña "${actualName}" no tiene encabezados.`);
  }
  const headers = sheetName === "youtube"
    ? getYouTubeLayout_(sheet).headers
    : sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
  const lastColumn = headers.length;
  if (lastColumn < 1) throw new Error(`La pestaña "${actualName}" no tiene encabezados.`);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    const emptyTable = { sheet, headers, rows: [], firstDataRow: 2 };
    if (sheetName === "astrochaza") ensureProductCharacteristicsColumn_(emptyTable);
    return emptyTable;
  }
  const values = sheet.getRange(2, 1, lastRow - 1, lastColumn).getDisplayValues();
  const rows = values.map((cells, rowIndex) => {
    const row = { _row: rowIndex + 2 };
    headers.forEach((header, index) => {
      if (header) row[header] = cells[index];
    });
    return row;
  }).filter((row) => Object.keys(row).some((key) => key !== "_row" && String(row[key] || "").trim()));
  const table = { sheet, headers, rows, firstDataRow: 2 };
  if (sheetName === "astrochaza") ensureProductCharacteristicsColumn_(table);
  return table;
}

function getAdminEmails_() {
  const table = getContentTable_("admins");
  const emailColumn = table.headers.indexOf("correo") >= 0 ? "correo" : "email";
  return table.rows
    .map((row) => normalizeEmail_(row[emailColumn]))
    .filter((email) => isValidEmail_(email));
}

function isAdminEmail_(email) {
  return getAdminEmails_().includes(normalizeEmail_(email));
}

function adminCodeCacheKey_(email) {
  return `cumulo_admin_code_${normalizeEmail_(email)}`;
}

function requestAdminCode_(payload) {
  const email = normalizeEmail_(payload.email);
  if (!isValidEmail_(email) || !isAdminEmail_(email)) {
    throw new Error("Ese correo no está autorizado en la hoja admins.");
  }
  const cache = CacheService.getScriptCache();
  const cooldownKey = `cumulo_admin_cooldown_${email}`;
  if (cache.get(cooldownKey)) throw new Error("Espera un minuto antes de solicitar otro código.");
  const code = String(Math.floor(100000 + Math.random() * 900000));
  MailApp.sendEmail({
    to: email,
    subject: "Código para activar el modo de edición de Cúmulo",
    body: `Tu código de verificación es ${code}. Expira en 10 minutos. Si no solicitaste este código, ignora este correo.`
  });
  cache.put(adminCodeCacheKey_(email), code, 600);
  cache.put(`cumulo_admin_attempts_${email}`, "0", 600);
  cache.put(cooldownKey, "1", 60);
  return { ok: true };
}

function verifyAdminCode_(rawEmail, rawCode) {
  const email = normalizeEmail_(rawEmail);
  const code = String(rawCode || "").trim();
  if (!isValidEmail_(email) || !isAdminEmail_(email) || !/^\d{6}$/.test(code)) {
    throw new Error("El código o correo no es válido.");
  }
  const cache = CacheService.getScriptCache();
  const codeKey = adminCodeCacheKey_(email);
  const storedCode = cache.get(codeKey);
  const attemptsKey = `cumulo_admin_attempts_${email}`;
  const attempts = Number(cache.get(attemptsKey) || 0);
  if (!storedCode || attempts >= 5) {
    cache.remove(codeKey);
    throw new Error("El código expiró o se agotaron los intentos. Solicita uno nuevo.");
  }
  if (code !== storedCode) {
    cache.put(attemptsKey, String(attempts + 1), 600);
    throw new Error("El código no coincide.");
  }
  cache.remove(codeKey);
  cache.remove(attemptsKey);
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  cache.put(`cumulo_admin_session_${token}`, email, ADMIN_SESSION_TTL_SECONDS);
  return token;
}

function requireAdminSession_(rawToken) {
  const token = String(rawToken || "").trim();
  const email = token ? CacheService.getScriptCache().get(`cumulo_admin_session_${token}`) : "";
  if (!email || !isAdminEmail_(email)) {
    throw new Error("Activa el modo de edición con un código enviado al correo de un administrador.");
  }
  return email;
}

function updateContent_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  const updates = payload.updates;
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    throw new Error("No se recibieron cambios válidos.");
  }
  if (Number(payload.row) < 2 && sheetName === "youtube") {
    return appendVideoFromFeed_(payload.identity, updates, payload.preservedValues);
  }
  const editableFields = {
    actividades: { titulo: "titulo", descripcion: "descripcion", duracion: "duracion" },
    youtube: { titulo: "titulo", fecha: "fecha", descripcion: "descripcion", categoria: "categoria", coleccion: "coleccion", miniatura: "miniatura" },
    astrochaza: { nombre: "nombre", precio: "precio", descripcion: "descripcion", caracteristicas: "caracteristicas", visible: "visible" },
    eventos: { nombre: "nombre", fecha: "fecha", categorias: "categoria", lugar: "lugar", descripcion: "descripcion" }
  };
  const fields = editableFields[sheetName];
  if (!fields) throw new Error("No se permite editar esta pestaña.");
  const requestedFields = Object.keys(updates);
  if (!requestedFields.length || requestedFields.some((field) => !Object.prototype.hasOwnProperty.call(fields, field))) {
    throw new Error("Se intentó editar un campo no permitido.");
  }
  const rowNumber = Number(payload.row);
  if (!Number.isInteger(rowNumber) || rowNumber < 2) throw new Error("La fila a editar no es válida.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let sheet;
    let columns;
    let lastRow;
    let columnsLength = 0;
    let table = null;
    if (sheetName === "eventos") {
      const layout = getEventLayout_(getEventSheet_());
      sheet = layout.sheet;
      columns = layout.columns;
      lastRow = sheet.getLastRow();
    } else {
      table = getContentTable_(sheetName);
      sheet = table.sheet;
      columns = Object.fromEntries(table.headers.map((header, index) => [header, index]));
      columnsLength = table.headers.length;
      lastRow = sheet.getLastRow();
    }
    if (rowNumber > lastRow) throw new Error("La ficha ya no existe en la hoja.");
    const autoColumns = sheetName === "astrochaza"
      ? { visible: "visible", caracteristicas: "características" }
      : {};
    Object.keys(autoColumns).forEach((field) => {
      if (requestedFields.indexOf(field) < 0) return;
      const headerKey = fields[field];
      if (columns[headerKey] !== undefined) return;
      sheet.getRange(1, columnsLength + 1).setNumberFormat("@").setValue(autoColumns[field]);
      columns[headerKey] = columnsLength;
      columnsLength += 1;
    });
    const normalizedUpdates = {};
    requestedFields.forEach((field) => {
      const column = columns[fields[field]];
      if (column === undefined || column < 0) throw new Error(`Falta la columna ${fields[field]} en la hoja ${sheetName}.`);
      normalizedUpdates[field] = validateContentField_(sheetName, field, updates[field]);
    });
    if (sheetName === "youtube" && requestedFields.some((field) => ["titulo", "descripcion", "miniatura"].indexOf(field) >= 0)) {
      const current = sheet.getRange(rowNumber, 1, 1, table.headers.length).getDisplayValues()[0];
      const currentRow = {};
      table.headers.forEach((header, index) => {
        if (header) currentRow[header] = String(current[index] == null ? "" : current[index]).trim();
      });
      if (!/^[\w-]{11}$/.test(currentRow.id || "")) throw new Error("La grabación no tiene un identificador de YouTube válido.");
      const metadataUpdates = {};
      if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "titulo")) metadataUpdates.titulo = normalizedUpdates.titulo;
      if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "descripcion")) metadataUpdates.descripcion = normalizedUpdates.descripcion;
      if (Object.keys(metadataUpdates).length) updateYouTubeVideoMetadata_(currentRow.id, metadataUpdates);
      if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "miniatura")) {
        normalizedUpdates.miniatura = normalizedUpdates.miniatura || youtubeThumbnailUrl_(currentRow.id);
        updateYouTubeVideoThumbnail_(currentRow.id, normalizedUpdates.miniatura);
      }
    }
    requestedFields.forEach((field) => {
      const cell = sheet.getRange(rowNumber, columns[fields[field]] + 1);
      if (typeof normalizedUpdates[field] === "string") cell.setNumberFormat("@");
      cell.setValue(normalizedUpdates[field]);
    });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
  return { ok: true };
}

function createContent_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  const values = payload.values;
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    throw new Error("No se recibieron datos válidos para crear la ficha.");
  }
  const schemas = {
    actividades: {
      fields: { titulo: "titulo", descripcion: "descripcion", duracion: "duracion" },
      required: ["titulo", "descripcion"],
      image: ""
    },
    astrochaza: {
      fields: { nombre: "nombre", precio: "precio", descripcion: "descripcion", caracteristicas: "caracteristicas" },
      required: ["nombre", "precio", "descripcion"],
      image: ""
    }
  };
  const schema = schemas[sheetName];
  if (!schema) throw new Error("No se permite crear fichas en esta pestaña.");
  const requestedFields = Object.keys(values);
  if (!requestedFields.length || requestedFields.some((field) => !Object.prototype.hasOwnProperty.call(schema.fields, field))) {
    throw new Error("Se intentó crear una ficha con campos no permitidos.");
  }
  const missingFields = schema.required.filter((field) => !Object.prototype.hasOwnProperty.call(values, field));
  if (missingFields.length) throw new Error(`Faltan campos obligatorios: ${missingFields.join(", ")}.`);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table = getContentTable_(sheetName);
    if (sheetName === "astrochaza" && table.headers.indexOf("caracteristicas") < 0) {
      const newColumn = table.headers.length;
      table.sheet.getRange(1, newColumn + 1).setNumberFormat("@").setValue("características");
      table.headers.push("caracteristicas");
    }
    const requiredHeaders = Object.keys(schema.fields).map((field) => schema.fields[field]).concat("imagen");
    const missingHeaders = requiredHeaders.filter((header) => table.headers.indexOf(header) < 0);
    if (missingHeaders.length) throw new Error(`Faltan columnas en la pestaña ${sheetName}: ${missingHeaders.join(", ")}.`);
    const row = new Array(table.headers.length).fill("");
    requestedFields.forEach((field) => {
      const column = table.headers.indexOf(schema.fields[field]);
      row[column] = validateContentField_(sheetName, field, values[field]);
    });
    row[table.headers.indexOf("imagen")] = schema.image;
    const visibleColumn = table.headers.indexOf("visible");
    if (sheetName === "astrochaza" && visibleColumn >= 0) row[visibleColumn] = "Sí";
    const rowNumber = Math.max(table.sheet.getLastRow() + 1, 2);
    const range = table.sheet.getRange(rowNumber, 1, 1, row.length);
    range.setNumberFormat("@");
    if (sheetName === "astrochaza") {
      range.getCell(1, table.headers.indexOf("precio") + 1).setNumberFormat("0");
    }
    range.setValues([row]);
    return { ok: true, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function uploadContentImage_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  if (!Object.prototype.hasOwnProperty.call(DRIVE_IMAGE_FOLDERS, sheetName)) {
    throw new Error("No se permite subir imágenes a esa sección.");
  }
  if (String(payload.mimeType || "") !== "image/webp") {
    throw new Error("La imagen debe ser un archivo WebP.");
  }
  const encoded = String(payload.imageBase64 || "");
  if (!encoded || encoded.length > 14 * 1024 * 1024) {
    throw new Error("La imagen está vacía o supera el límite de 10 MB.");
  }
  const bytes = Utilities.base64Decode(encoded);
  if (bytes.length < 12 || bytes.length > 10 * 1024 * 1024) {
    throw new Error("La imagen está vacía o supera el límite de 10 MB.");
  }
  const header = bytes.slice(0, 4).concat(bytes.slice(8, 12))
    .map((byte) => String.fromCharCode((byte + 256) % 256))
    .join("");
  if (header !== "RIFFWEBP") throw new Error("El archivo seleccionado no contiene una imagen WebP válida.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const target = getDriveImageUploadTarget_(sheetName, payload);
    const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS[sheetName]);
    const blob = Utilities.newBlob(bytes, "image/webp", target.fileName);
    const file = folder.createFile(blob);
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const imageUrl = driveImageUrl_(file);
      writeDriveImageUrl_(target, imageUrl);
      return { ok: true, imageUrl, fileName: target.fileName, additional: Boolean(target.skipSheetWrite) };
    } catch (error) {
      file.setTrashed(true);
      throw error;
    }
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function uploadYouTubeThumbnail_(payload) {
  requireAdminSession_(payload.token);
  const id = String(payload.id || payload.videoId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("La grabación no tiene un identificador de YouTube válido.");
  const mimeType = String(payload.mimeType || "").trim().toLowerCase().split(";")[0];
  if (mimeType !== "image/jpeg" && mimeType !== "image/png") {
    throw new Error("La miniatura debe ser una imagen JPEG o PNG.");
  }
  const encoded = String(payload.imageBase64 || "");
  if (!encoded || encoded.length > 4 * 1024 * 1024) {
    throw new Error("La miniatura está vacía o supera el límite de 2 MB.");
  }
  const bytes = Utilities.base64Decode(encoded);
  if (bytes.length < 4 || bytes.length > 2 * 1024 * 1024) {
    throw new Error("La miniatura debe pesar entre 4 bytes y 2 MB.");
  }
  const header = bytes.slice(0, 4).map((byte) => (byte + 256) % 256);
  const isJpeg = mimeType === "image/jpeg" && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng = mimeType === "image/png" && header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  if (!isJpeg && !isPng) throw new Error("El archivo no contiene una imagen JPEG o PNG válida.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const response = UrlFetchApp.fetch(
      `https://youtube.googleapis.com/upload/youtube/v3/thumbnails/set?uploadType=media&videoId=${encodeURIComponent(id)}`,
      {
        method: "post",
        contentType: mimeType,
        muteHttpExceptions: true,
        headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
        payload: bytes
      }
    );
    const result = parseYouTubeApiResponse_(response, "No se pudo actualizar la miniatura en YouTube.");
    if (!result.items || !result.items.length) throw new Error("YouTube no confirmó el cambio de miniatura.");
    const details = result.items[0] || {};
    const thumbnail = details.maxres || details.standard || details.high || details.medium || details.default || {};
    const miniatura = String(thumbnail.url || "").trim() || `${youtubeThumbnailUrl_(id)}?v=${Date.now()}`;

    const table = getContentTable_("youtube");
    const miniaturaColumn = table.headers.indexOf("miniatura");
    if (miniaturaColumn < 0) throw new Error("Falta la columna miniatura en la hoja youtube.");
    const row = table.rows.find((item) => String(item.id || "").trim() === id);
    if (row) {
      table.sheet.getRange(row._row, miniaturaColumn + 1).setNumberFormat("@").setValue(miniatura);
    }
    return { ok: true, miniatura };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getDriveImageUploadTarget_(sheetName, payload) {
  if (sheetName === "calendario") {
    const eventId = String(payload.eventId || "").trim();
    if (!eventId) throw new Error("Falta el identificador del evento de Calendar.");
    const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
    if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");
    const event = calendar.getEventById(eventId);
    if (!event || event.getEndTime().getTime() < Date.now()) {
      throw new Error("El evento ya no existe o no es un próximo evento.");
    }
    const layout = getUpcomingEventPosterSheet_();
    const idColumn = layout.columns.idevento;
    const lastRow = layout.sheet.getLastRow();
    const rows = lastRow >= 2
      ? layout.sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues()
      : [];
    const existingIndex = rows.findIndex((row) => cellText_(row, idColumn) === eventId);
    const rowNumber = existingIndex >= 0 ? existingIndex + 2 : Math.max(lastRow + 1, 2);
    const timeZone = Session.getScriptTimeZone();
    const allDay = event.isAllDayEvent();
    const metadata = parseCalendarEventDescription_(event.getDescription());
    const row = new Array(layout.headers.length).fill("");
    row[layout.columns.idevento] = eventId;
    row[layout.columns.titulo] = String(event.getTitle() || "").trim();
    row[layout.columns.fecha] = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
    row[layout.columns.hora] = allDay ? "" : Utilities.formatDate(event.getStartTime(), timeZone, "HH:mm");
    row[layout.columns.horafin] = allDay ? "" : Utilities.formatDate(event.getEndTime(), timeZone, "HH:mm");
    row[layout.columns.lugar] = String(event.getLocation() || "").trim();
    row[layout.columns.categorias] = metadata.categories.join(", ");
    row[layout.columns.descripcion] = metadata.description;
    row[layout.columns.cupos] = metadata.cupos == null ? "" : metadata.cupos;
    return {
      sheetName,
      sheet: layout.sheet,
      headers: layout.headers,
      columns: layout.columns,
      rowNumber,
      existing: existingIndex >= 0,
      row,
      eventId,
      title: row[layout.columns.titulo],
      date: row[layout.columns.fecha],
      fileName: driveImageFileName_(sheetName, event.getTitle(), Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd"))
    };
  }

  if (sheetName === "eventos") {
    const layout = getEventLayout_(getEventSheet_());
    const rowNumber = Number(payload.row);
    if (!Number.isInteger(rowNumber) || rowNumber < layout.firstDataRow || rowNumber > layout.sheet.getLastRow()) {
      throw new Error("La fila del evento no es válida.");
    }
    if (layout.columns.imagen < 0) {
      layout.columns.imagen = layout.lastColumn;
      layout.sheet.getRange(layout.headerRow, layout.lastColumn + 1).setNumberFormat("@").setValue("imagen");
    }
    const values = layout.sheet.getRange(rowNumber, 1, 1, layout.sheet.getLastColumn()).getDisplayValues()[0];
    const title = cellText_(values, layout.columns.nombre);
    const date = cellText_(values, layout.columns.fecha);
    if (!title || !date) throw new Error("El evento no tiene título o fecha para nombrar la imagen.");
    if (payload.identity && normalizeKey_(payload.identity) !== normalizeKey_(title)) {
      throw new Error("El evento cambió; recarga la página antes de subir la imagen.");
    }
    return {
      sheetName,
      sheet: layout.sheet,
      rowNumber,
      imageColumn: layout.columns.imagen,
      title,
      date,
      fileName: driveImageFileName_(sheetName, title, date)
    };
  }

  if (sheetName === "actividades" || sheetName === "astrochaza") {
    const table = getContentTable_(sheetName);
    const rowNumber = Number(payload.row);
    const row = table.rows.find((item) => item._row === rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2 || !row) {
      throw new Error("La ficha ya no existe en la hoja.");
    }
    const title = String(sheetName === "actividades" ? row.titulo || "" : row.nombre || "").trim();
    if (!title) throw new Error("La ficha no tiene título para nombrar la imagen.");
    if (payload.identity && String(payload.identity) !== String(rowNumber)) {
      throw new Error("La ficha cambió; recarga la página antes de subir la imagen.");
    }
    const additional = sheetName === "astrochaza" &&
      (payload.additional === true || String(payload.additional).toLowerCase() === "true");
    if (additional) {
      const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS.astrochaza);
      const folderImages = listDriveFolderImages_(DRIVE_IMAGE_FOLDERS.astrochaza);
      const primaryId = driveImageIdFromUrl_(row.imagen);
      const primaryFile = folderImages.find((file) => file.id === primaryId);
      const baseName = primaryFile
        ? primaryFile.name.replace(/\.[^.]+$/, "")
        : driveImageSlug_(title);
      const suffix = getNextDriveImageSuffix_(folder, baseName);
      return {
        sheetName,
        sheet: table.sheet,
        rowNumber,
        title,
        fileName: `${baseName}${suffix}.webp`,
        skipSheetWrite: true
      };
    }
    let imageColumn = table.headers.indexOf("imagen");
    if (imageColumn < 0) {
      imageColumn = table.headers.length;
      table.sheet.getRange(1, imageColumn + 1).setNumberFormat("@").setValue("imagen");
    }
    return {
      sheetName,
      sheet: table.sheet,
      rowNumber,
      imageColumn,
      title,
      fileName: driveImageFileName_(sheetName, title, "")
    };
  }
  throw new Error("No se permite subir imágenes a esa sección.");
}

function renameCalendarEventPoster_(eventId, title, date, descriptionPosterUrl) {
  let posterUrl = "";
  try {
    const savedPosters = getUpcomingEventPosterMap_();
    posterUrl = savedPosters[eventId] || descriptionPosterUrl || "";
  } catch (error) {
    posterUrl = descriptionPosterUrl || "";
  }
  const fileId = driveImageIdFromUrl_(posterUrl);
  if (!fileId) return;
  const targetName = driveImageFileName_("calendario", title, date);
  let file;
  try {
    file = DriveApp.getFileById(fileId);
    if (file.isTrashed()) return;
    if (file.getName() !== targetName) file.setName(targetName);
  } catch (error) {
    console.error("No se pudo renombrar la imagen del evento en Drive:", error);
    return;
  }
  try {
    const layout = getUpcomingEventPosterSheet_();
    const lastRow = layout.sheet.getLastRow();
    if (lastRow < 2) return;
    const rows = layout.sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
    const index = rows.findIndex((row) => cellText_(row, layout.columns.idevento) === eventId);
    if (index < 0) return;
    const cell = layout.sheet.getRange(index + 2, layout.columns.imagen + 1);
    cell.setNumberFormat("@");
    cell.setValue(driveImageUrl_(file));
  } catch (error) {
    console.error("No se pudo actualizar la imagen del evento en la hoja eventos:", error);
  }
}

function writeDriveImageUrl_(target, imageUrl) {
  if (target.skipSheetWrite) return;
  if (target.sheetName === "calendario") {
    if (target.existing) {
      const cell = target.sheet.getRange(target.rowNumber, target.columns.imagen + 1);
      cell.setNumberFormat("@");
      cell.setValue(imageUrl);
      return;
    }
    const row = target.row.slice();
    row[target.columns.imagen] = imageUrl;
    const range = target.sheet.getRange(target.rowNumber, 1, 1, row.length);
    range.setNumberFormat("@");
    range.setValues([row]);
    return;
  }
  const cell = target.sheet.getRange(target.rowNumber, target.imageColumn + 1);
  cell.setNumberFormat("@");
  cell.setValue(imageUrl);
}

function driveImageSlug_(title) {
  return normalizeKey_(title)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "imagen";
}

function driveImageFileName_(sheetName, title, date) {
  const slug = driveImageSlug_(title);
  if (sheetName === "actividades" || sheetName === "astrochaza") return `${slug}.webp`;
  return `${formatImageDate_(date)}_${slug}.webp`;
}

function escapeRegExp_(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function productPhotoPattern_(baseName) {
  return new RegExp(`^${escapeRegExp_(baseName)}[\\s_-]*(\\d+)\\.(?:webp|jpe?g|png|gif|avif)$`, "i");
}

function listDriveFolderImages_(folderId) {
  const images = [];
  try {
    const folder = DriveApp.getFolderById(folderId);
    const files = folder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;
      const name = String(file.getName() || "");
      const mimeType = String(file.getMimeType() || "");
      if (!/\.(?:webp|jpe?g|png|gif|avif)$/i.test(name) || (mimeType && !/^image\//i.test(mimeType))) continue;
      images.push({ id: file.getId(), name, url: driveImageUrl_(file) });
    }
  } catch (error) {
    console.error("No se pudieron consultar las imágenes de la carpeta de Drive:", error);
  }
  return images;
}

function findAstrochazaExtraPhotos_(row, folderImages) {
  if (!folderImages || !folderImages.length) return [];
  const primaryId = driveImageIdFromUrl_(row.imagen);
  const primaryFile = folderImages.find((file) => file.id === primaryId);
  const baseName = primaryFile
    ? primaryFile.name.replace(/\.[^.]+$/, "")
    : driveImageSlug_(row.nombre);
  if (!baseName) return [];
  const pattern = productPhotoPattern_(baseName);
  const matches = [];
  folderImages.forEach((file) => {
    if (file.id === primaryId) return;
    const match = pattern.exec(file.name);
    if (!match) return;
    const suffix = Number(match[1]);
    if (!Number.isInteger(suffix) || suffix < 2) return;
    matches.push({ suffix, name: file.name, url: file.url });
  });
  matches.sort((a, b) => a.suffix - b.suffix || a.name.localeCompare(b.name));
  const seen = {};
  return matches.map((item) => item.url).filter((url) => {
    if (!url || seen[url]) return false;
    seen[url] = true;
    return true;
  });
}

function getNextDriveImageSuffix_(folder, baseName) {
  const pattern = productPhotoPattern_(baseName);
  let maxSuffix = 1;
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.isTrashed()) continue;
    const match = pattern.exec(String(file.getName() || ""));
    if (!match) continue;
    const suffix = Number(match[1]);
    if (Number.isInteger(suffix) && suffix > maxSuffix) maxSuffix = suffix;
  }
  return maxSuffix + 1;
}

function formatImageDate_(value) {
  const text = String(value || "").trim();
  let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) {
    const yearFirst = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(text);
    if (yearFirst) {
      match = [text, yearFirst[1], String(yearFirst[2]).padStart(2, "0"), String(yearFirst[3]).padStart(2, "0")];
    }
  }
  if (!match) {
    const dayFirst = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text);
    if (dayFirst) {
      match = [text, dayFirst[3], String(dayFirst[2]).padStart(2, "0"), String(dayFirst[1]).padStart(2, "0")];
    }
  }
  if (!match) {
    const spanishDate = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
    if (spanishDate) {
      const month = EVENT_MONTHS.indexOf(normalizeKey_(spanishDate[2]));
      if (month >= 0) match = [text, spanishDate[3], String(month + 1).padStart(2, "0"), String(spanishDate[1]).padStart(2, "0")];
    }
  }
  if (!match) throw new Error("La fecha del evento no permite crear el nombre de la imagen.");
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    throw new Error("La fecha del evento no es válida para el nombre de la imagen.");
  }
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function migrarImagenesDriveExistentes() {
  const results = {
    eventos: migrateEventDriveImages_(),
    actividades: migrateContentDriveImages_("actividades"),
    astrochaza: migrateContentDriveImages_("astrochaza")
  };
  Logger.log(JSON.stringify(results));
  return { ok: true, results };
}

function migrateEventDriveImages_() {
  const layout = getEventLayout_(getEventSheet_());
  if (layout.columns.imagen < 0) {
    layout.columns.imagen = layout.lastColumn;
    layout.sheet.getRange(layout.headerRow, layout.lastColumn + 1).setNumberFormat("@").setValue("imagen");
  }
  const lastRow = layout.sheet.getLastRow();
  const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS.eventos);
  const report = { renamed: 0, linked: 0, copied: 0, missing: [], errors: [] };
  if (lastRow < layout.firstDataRow) return report;
  const rows = layout.sheet.getRange(
    layout.firstDataRow,
    1,
    lastRow - layout.firstDataRow + 1,
    layout.sheet.getLastColumn()
  ).getDisplayValues();
  const plans = rows.map((values, index) => {
    const title = cellText_(values, layout.columns.nombre);
    const date = cellText_(values, layout.columns.fecha);
    if (!title || !date) return null;
    const imageValue = cellText_(values, layout.columns.imagen);
    return {
      rowNumber: layout.firstDataRow + index,
      title,
      date,
      imageValue
    };
  }).filter(Boolean);
  const usedFileIds = {};
  const fileCache = {};
  plans.forEach((plan) => {
    try {
      plan.targetName = driveImageFileName_("eventos", plan.title, plan.date);
      const cacheKey = plan.imageValue || plan.targetName;
      if (!Object.prototype.hasOwnProperty.call(fileCache, cacheKey)) {
        fileCache[cacheKey] = findDriveImageForMigration_(folder, plan.imageValue, plan.targetName);
      }
      const sourceFile = fileCache[cacheKey];
      if (!sourceFile) {
        report.missing.push({ row: plan.rowNumber, title: plan.title, image: plan.imageValue });
        return;
      }
      if (sourceFile.getMimeType() !== "image/webp") {
        throw new Error(`El archivo ${sourceFile.getName()} no es WebP.`);
      }
      let file = sourceFile;
      if (usedFileIds[file.getId()]) {
        file = file.makeCopy(plan.targetName, folder);
        report.copied += 1;
      } else {
        usedFileIds[file.getId()] = true;
        if (file.getName() !== plan.targetName) {
          file.setName(plan.targetName);
          report.renamed += 1;
        }
      }
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const imageUrl = driveImageUrl_(file);
      const cell = layout.sheet.getRange(plan.rowNumber, layout.columns.imagen + 1);
      cell.setNumberFormat("@");
      cell.setValue(imageUrl);
      report.linked += 1;
    } catch (error) {
      report.errors.push({ row: plan.rowNumber, title: plan.title, error: error.message || String(error) });
    }
  });
  return report;
}

function migrateContentDriveImages_(sheetName) {
  const table = getContentTable_(sheetName);
  const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS[sheetName]);
  const report = { renamed: 0, linked: 0, missing: [], errors: [] };
  const titleField = sheetName === "actividades" ? "titulo" : "nombre";
  let imageColumn = table.headers.indexOf("imagen");
  if (imageColumn < 0) {
    imageColumn = table.headers.length;
    table.sheet.getRange(1, imageColumn + 1).setNumberFormat("@").setValue("imagen");
  }
  table.rows.forEach((row) => {
    const title = String(row[titleField] || "").trim();
    if (!title) return;
    const imageValue = String(row.imagen || "").trim();
    const sourceName = imageFilenameFromValue_(imageValue);
    const targetName = /\.webp$/i.test(sourceName)
      ? sourceName
      : driveImageFileName_(sheetName, title, "");
    try {
      const file = findDriveImageForMigration_(folder, imageValue, targetName);
      if (!file) {
        report.missing.push({ row: row._row, title, image: imageValue });
        return;
      }
      if (file.getMimeType() !== "image/webp") {
        throw new Error(`El archivo ${file.getName()} no es WebP.`);
      }
      if (file.getName() !== targetName) {
        file.setName(targetName);
        report.renamed += 1;
      }
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const cell = table.sheet.getRange(row._row, imageColumn + 1);
      cell.setNumberFormat("@");
      cell.setValue(driveImageUrl_(file));
      report.linked += 1;
    } catch (error) {
      report.errors.push({ row: row._row, title, error: error.message || String(error) });
    }
  });
  return report;
}

function findDriveImageForMigration_(folder, imageValue, targetName) {
  const fileId = driveImageIdFromUrl_(imageValue);
  let sourceFile = null;
  if (fileId) {
    sourceFile = DriveApp.getFileById(fileId);
    const parents = sourceFile.getParents();
    let belongsToFolder = false;
    while (parents.hasNext()) {
      if (parents.next().getId() === folder.getId()) belongsToFolder = true;
    }
    if (!belongsToFolder) throw new Error(`El archivo ${sourceFile.getName()} no está en la carpeta asignada.`);
  } else {
    const sourceName = imageFilenameFromValue_(imageValue);
    if (sourceName) sourceFile = findUniqueDriveFile_(folder, sourceName);
  }
  const targetFile = findUniqueDriveFile_(folder, targetName);
  return targetFile || sourceFile;
}

function findUniqueDriveFile_(folder, name) {
  if (!name) return null;
  const files = folder.getFilesByName(name);
  let found = null;
  while (files.hasNext()) {
    const file = files.next();
    if (file.isTrashed()) continue;
    if (found) throw new Error(`Hay más de un archivo llamado ${name} en la carpeta.`);
    found = file;
  }
  return found;
}

function imageFilenameFromValue_(value) {
  const clean = String(value || "").split(/[?#]/)[0].replace(/\\/g, "/");
  const filename = clean.slice(clean.lastIndexOf("/") + 1);
  if (!filename) return "";
  try {
    return decodeURIComponent(filename);
  } catch (error) {
    throw new Error("El enlace de imagen contiene un nombre de archivo no válido.");
  }
}

function driveImageIdFromUrl_(value) {
  const text = String(value || "");
  const match = /[?&]id=([\w-]+)/.exec(text) || /\/d\/([\w-]+)/.exec(text);
  return match ? match[1] : "";
}

function driveImageUrl_(file) {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.getId())}&sz=w1600`;
}

function normalizeDriveImageUrl_(value) {
  const text = String(value || "").trim();
  const fileId = driveImageIdFromUrl_(text);
  if (!fileId || !/^https?:\/\/(?:drive\.google\.com|docs\.google\.com)\//i.test(text)) return text;
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`;
}

function storeOperationStatus_(operationId, result) {
  const id = String(operationId || "");
  if (!/^[\w-]{20,100}$/.test(id)) return;
  CacheService.getScriptCache().put(`cumulo_operation_${id}`, JSON.stringify(result), 300);
}

function validateContentField_(sheetName, field, value) {
  if (sheetName === "astrochaza" && field === "precio") {
    const price = parsePrice_(value);
    if (!Number.isFinite(price) || price < 0) throw new Error("Ingresa un precio válido.");
    return price;
  }
  if (sheetName === "astrochaza" && field === "visible") {
    const key = normalizeKey_(value);
    if (["si", "true", "1", "visible", "mostrar", "yes"].indexOf(key) >= 0) return "Sí";
    if (["no", "false", "0", "oculto", "ocultar", "hidden"].indexOf(key) >= 0) return "No";
    throw new Error("El valor de visibilidad del producto no es válido.");
  }
  if (sheetName === "eventos" && field === "categorias") {
    const categories = parseEventCategories_(value);
    const invalid = categories.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
    if (!categories.length || invalid.length) throw new Error("Selecciona únicamente categorías válidas para el evento.");
    return categories.join(", ");
  }
  const limits = {
    titulo: 180, categoria: 100, descripcion: 4000, idealPara: 300, duracion: 120,
    fecha: 80, fecha_subida: 80, nombre: 180, lugar: 200, miniatura: 2000
  };
  const text = String(value == null ? "" : value).trim();
  if (sheetName === "youtube" && field === "titulo" && text.length > 100) {
    throw new Error("El título de YouTube no puede superar los 100 caracteres.");
  }
  if (sheetName === "youtube" && field === "descripcion" && text.length > 5000) {
    throw new Error("La descripción de YouTube no puede superar los 5000 caracteres.");
  }
  if (sheetName === "youtube" && field === "miniatura" && text && !/^https:\/\/[^\s]+$/i.test(text)) {
    throw new Error("La miniatura debe tener un enlace público HTTPS directo a una imagen.");
  }
  if (sheetName === "youtube" && (field === "fecha" || field === "fecha_subida")) {
    if (!text) return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      throw new Error(field === "fecha_subida" ? "La fecha de subida no es válida." : "La fecha de la grabación no es válida.");
    }
    return text;
  }
  const label = field === "idealPara" ? "Ideal para" : field;
  const requiredTextFields = ["titulo", "nombre", "fecha", "categoria", "lugar"];
  if ((sheetName === "actividades" || sheetName === "astrochaza") && field === "descripcion") {
    requiredTextFields.push("descripcion");
  }
  if (!text && requiredTextFields.indexOf(field) >= 0) {
    throw new Error(`El campo ${label} es obligatorio.`);
  }
  const maxLength = sheetName === "youtube" && field === "descripcion" ? 5000 : (limits[field] || 2000);
  if (text.length > maxLength) throw new Error(`El campo ${label} supera el máximo de ${maxLength} caracteres.`);
  if (sheetName === "youtube" && field === "categoria" && YOUTUBE_CATEGORIES.indexOf(text) < 0) {
    throw new Error("La categoría de grabación no es válida.");
  }
  if (sheetName === "youtube" && field === "coleccion" && text && YOUTUBE_COLLECTIONS.indexOf(text) < 0) {
    throw new Error("La colección de la lectura no es válida.");
  }
  if (sheetName === "eventos" && field === "fecha" && /^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return formatEventDate_(text);
  }
  return text;
}

function parsePrice_(value) {
  const normalized = String(value == null ? "" : value).replace(/[^\d-]/g, "");
  return normalized ? Number(normalized) : NaN;
}

function parseVisibleValue_(value) {
  const key = normalizeKey_(value);
  return ["no", "false", "0", "oculto", "ocultar", "hidden"].indexOf(key) < 0;
}

function appendVideoFromFeed_(rawId, updates, preservedValues) {
  const id = String(rawId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("La grabación no tiene un identificador de YouTube válido.");
  const allowed = ["titulo", "fecha", "descripcion", "categoria", "coleccion", "miniatura"];
  if (Object.keys(updates).some((field) => allowed.indexOf(field) < 0)) throw new Error("Se intentó editar un campo no permitido.");
  if (preservedValues && (typeof preservedValues !== "object" || Array.isArray(preservedValues))) {
    throw new Error("Los datos originales de la grabación no son válidos.");
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table = getContentTable_("youtube");
    const row = new Array(table.headers.length).fill("");
    const preserved = {};
    ["titulo", "descripcion", "fecha", "fecha_subida", "categoria", "coleccion", "visualizaciones", "miniatura", "duracion"].forEach((field) => {
      if (preservedValues && Object.prototype.hasOwnProperty.call(preservedValues, field)) {
        preserved[field] = preservedValues[field];
      }
    });
    const values = Object.assign({
      titulo: "Video de Cúmulo",
      descripcion: "",
      fecha: "",
      fecha_subida: "",
      categoria: "Conferencias",
      coleccion: "",
      visualizaciones: "",
      miniatura: youtubeThumbnailUrl_(id),
      duracion: ""
    }, preserved, updates);
    const categoria = validateContentField_("youtube", "categoria", values.categoria);
    const coleccion = resolveYouTubeCollection_(values.coleccion, categoria, values.titulo);
    const normalized = {
      id,
      titulo: validateContentField_("youtube", "titulo", values.titulo),
      descripcion: validateContentField_("youtube", "descripcion", values.descripcion || ""),
      fecha: validateContentField_("youtube", "fecha", values.fecha || ""),
      categoria,
      coleccion: validateContentField_("youtube", "coleccion", coleccion),
      miniatura: validateContentField_("youtube", "miniatura", String(values.miniatura || "").trim() || youtubeThumbnailUrl_(id)),
      enlace: youtubeVideoUrl_(id)
    };
    let youtubeDetails = {};
    try {
      youtubeDetails = fetchYouTubeVideoDetails_([id])[id] || {};
    } catch (error) {
      Logger.log(`No se pudieron leer las visualizaciones y la duración de ${id}: ${error.message || error}`);
    }
    normalized.visualizaciones = normalizeYouTubeViewCount_(youtubeDetails.viewCount || values.visualizaciones);
    normalized.duracion = formatYouTubeDuration_(youtubeDetails.duration) || formatYouTubeDuration_(values.duracion);
    const detailsUploadDate = String(youtubeDetails.publishedAt || "").trim().slice(0, 10);
    const uploadDate = /^\d{4}-\d{2}-\d{2}$/.test(detailsUploadDate)
      ? detailsUploadDate
      : String(values.fecha_subida || "").trim();
    normalized.fecha_subida = validateContentField_("youtube", "fecha_subida", uploadDate);
    Object.keys(normalized).forEach((key) => {
      const column = table.headers.indexOf(key);
      if (column < 0) throw new Error(`Falta la columna ${key} en la hoja youtube.`);
      row[column] = normalized[key];
    });
    const metadataUpdates = {};
    if (Object.prototype.hasOwnProperty.call(updates, "titulo")) metadataUpdates.titulo = normalized.titulo;
    if (Object.prototype.hasOwnProperty.call(updates, "descripcion")) metadataUpdates.descripcion = normalized.descripcion;
    if (Object.keys(metadataUpdates).length) updateYouTubeVideoMetadata_(id, metadataUpdates);
    if (Object.prototype.hasOwnProperty.call(updates, "miniatura")) {
      updateYouTubeVideoThumbnail_(id, normalized.miniatura);
    }
    const rowNumber = Math.max(table.sheet.getLastRow() + 1, 2);
    const range = table.sheet.getRange(rowNumber, 1, 1, row.length);
    range.setNumberFormat("@");
    range.setValues([row]);
    setYouTubeLinkValues_(table.sheet, rowNumber, [normalized.enlace], table.headers.indexOf("enlace"));
    return { ok: true, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function sincronizarYouTube() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = getYouTubeSheet_();
    const layout = getYouTubeLayout_(sheet);
    const existingById = {};
    const lastRow = sheet.getLastRow();
    if (lastRow >= 2) {
      const rows = sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
      rows.forEach((values) => {
        const row = {};
        layout.headers.forEach((header, column) => {
          if (header) row[header] = String(values[column] == null ? "" : values[column]).trim();
        });
        const id = row.id || "";
        if (id && !existingById[id]) existingById[id] = row;
      });
    }

    const channelItems = fetchYouTubeChannelItems_();
    if (!channelItems.length) throw new Error("No se pudieron obtener los videos del canal de YouTube.");
    const youtubeDetails = fetchYouTubeVideoDetails_(channelItems.map((item) => item.id));
    const merged = {};

    channelItems.forEach((item) => {
      const id = item.id;
      if (!id || !/^[\w-]{11}$/.test(id) || merged[id]) return;
      const existing = existingById[id] || {};
      const details = youtubeDetails[id] || {};
      const detailsUploadDate = String(details.publishedAt || "").trim().slice(0, 10);
      const existingUploadDate = String(existing.fecha_subida || "").trim();
      const fechaSubida = /^\d{4}-\d{2}-\d{2}$/.test(detailsUploadDate)
        ? detailsUploadDate
        : (/^\d{4}-\d{2}-\d{2}$/.test(existingUploadDate)
          ? existingUploadDate
          : YOUTUBE_KNOWN_DATES[id] || "");
      const titulo = String(details.title || item.titulo || existing.titulo || "Video de Cúmulo").trim();
      const categoria = resolveYouTubeCategory_(existing.categoria, item);
      merged[id] = {
        id,
        titulo,
        descripcion: Object.prototype.hasOwnProperty.call(details, "description")
          ? String(details.description || "")
          : String(existing.descripcion || ""),
        fecha: String(existing.fecha || "").trim(),
        fecha_subida: fechaSubida,
        categoria,
        coleccion: resolveYouTubeCollection_(existing.coleccion, categoria, titulo),
        visualizaciones: normalizeYouTubeViewCount_(details.viewCount || existing.visualizaciones),
        miniatura: String(existing.miniatura || "").trim() || youtubeThumbnailUrl_(id),
        enlace: youtubeVideoUrl_(id),
        duracion: formatYouTubeDuration_(details.duration) || formatYouTubeDuration_(existing.duracion),
        _playlistDate: String(item.fecha || "").trim()
      };
    });

    const missingDates = Object.keys(merged).filter((id) => !/^\d{4}-\d{2}-\d{2}$/.test(merged[id].fecha_subida));
    if (missingDates.length) {
      const fetchedDates = fetchYouTubeWatchDates_(missingDates);
      missingDates.forEach((id) => {
        merged[id].fecha_subida = fetchedDates[id] || merged[id]._playlistDate || "";
      });
    }

    const rows = Object.keys(merged)
      .map((id) => merged[id])
      .sort((a, b) => {
        if (a.fecha_subida && b.fecha_subida && a.fecha_subida !== b.fecha_subida) return b.fecha_subida.localeCompare(a.fecha_subida);
        if (a.fecha_subida && !b.fecha_subida) return -1;
        if (!a.fecha_subida && b.fecha_subida) return 1;
        return 0;
      })
      .map((row) => layout.headers.map((header) => row[header] != null ? row[header] : ""));

    if (sheet.getLastRow() >= 2) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(layout.headers.length, sheet.getLastColumn())).clearContent();
    }
    const dataRange = sheet.getRange(2, 1, rows.length, layout.headers.length);
    dataRange.setNumberFormat("@");
    dataRange.setValues(rows);
    setYouTubeLinkValues_(
      sheet,
      2,
      rows.map((row) => row[layout.headers.indexOf("enlace")] || ""),
      layout.headers.indexOf("enlace")
    );

    const result = { ok: true, total: rows.length };
    Logger.log(`YouTube actualizado: ${rows.length} videos.`);
    return result;
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getYouTubeSheet_() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(YOUTUBE_SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(YOUTUBE_SHEET_NAME);
  if (sheet.getLastRow() === 0 || sheet.getLastColumn() === 0) {
    sheet.getRange(1, 1, 1, YOUTUBE_HEADERS.length).setValues([YOUTUBE_HEADERS]);
  }
  return sheet;
}

function getYouTubeLayout_(sheet) {
  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  const rowCount = sheet.getLastRow();
  let headers = rowCount >= 1
    ? sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_)
    : [];
  if (headers.length === 1 && !headers[0]) headers = [];
  const legacyTypeColumn = headers.indexOf("tipo");
  if (legacyTypeColumn >= 0 && headers.indexOf("visualizaciones") < 0) {
    headers[legacyTypeColumn] = "visualizaciones";
    sheet.getRange(1, legacyTypeColumn + 1).setNumberFormat("@").setValue("visualizaciones");
  }
  const needsLinkColumn = headers.indexOf("enlace") < 0;
  YOUTUBE_HEADERS.forEach((header) => {
    if (headers.indexOf(header) < 0) {
      headers.push(header);
      sheet.getRange(1, headers.length).setNumberFormat("@").setValue(header);
    }
  });
  if (needsLinkColumn && rowCount > 1) {
    const idColumn = headers.indexOf("id");
    const ids = sheet.getRange(2, idColumn + 1, rowCount - 1, 1).getDisplayValues();
    setYouTubeLinkValues_(sheet, 2, ids.map((row) => youtubeVideoUrl_(row[0])), headers.indexOf("enlace"));
  }
  return { sheet, headers };
}

function updateYouTubeVideoMetadata_(rawId, updates) {
  const id = String(rawId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("La grabación no tiene un identificador de YouTube válido.");
  const current = fetchYouTubeVideoDetails_([id])[id];
  if (!current) throw new Error(`No se encontró el video ${id} en el canal de YouTube.`);

  const snippet = {
    title: Object.prototype.hasOwnProperty.call(updates, "titulo") ? updates.titulo : current.title,
    description: Object.prototype.hasOwnProperty.call(updates, "descripcion") ? updates.descripcion : current.description || "",
    categoryId: current.categoryId
  };
  ["tags", "defaultLanguage", "defaultAudioLanguage"].forEach((field) => {
    if (current[field] !== undefined) snippet[field] = current[field];
  });
  const response = UrlFetchApp.fetch("https://youtube.googleapis.com/youtube/v3/videos?part=snippet", {
    method: "put",
    contentType: "application/json",
    muteHttpExceptions: true,
    headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
    payload: JSON.stringify({ id, snippet })
  });
  const result = parseYouTubeApiResponse_(response, "No se pudo guardar el título o la descripción en YouTube.");
  if (!result.id) throw new Error("YouTube no confirmó la actualización del video.");
  return result;
}

function updateYouTubeVideoThumbnail_(rawId, rawUrl) {
  const id = String(rawId || "").trim();
  const url = String(rawUrl || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("La grabación no tiene un identificador de YouTube válido.");
  if (!/^https:\/\/[^\s]+$/i.test(url)) {
    throw new Error("La miniatura debe tener un enlace público HTTPS directo a una imagen.");
  }

  const imageResponse = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  const imageStatus = imageResponse.getResponseCode();
  if (imageStatus < 200 || imageStatus >= 300) {
    throw new Error(`No se pudo descargar la miniatura desde el enlace (HTTP ${imageStatus}).`);
  }
  const image = imageResponse.getBlob();
  const contentType = String(image.getContentType() || "").toLowerCase().split(";")[0];
  if (["image/jpeg", "image/png", "application/octet-stream"].indexOf(contentType) < 0) {
    throw new Error("YouTube solo acepta miniaturas de imagen JPEG o PNG. Usa un enlace directo al archivo.");
  }
  const bytes = image.getBytes();
  if (bytes.length < 4 || bytes.length > 2 * 1024 * 1024) {
    throw new Error("La miniatura debe pesar entre 4 bytes y 2 MB.");
  }

  const response = UrlFetchApp.fetch(
    `https://youtube.googleapis.com/upload/youtube/v3/thumbnails/set?uploadType=media&videoId=${encodeURIComponent(id)}`,
    {
      method: "post",
      contentType,
      muteHttpExceptions: true,
      headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
      payload: bytes
    }
  );
  const result = parseYouTubeApiResponse_(response, "No se pudo actualizar la miniatura en YouTube.");
  if (!result.items || !result.items.length) throw new Error("YouTube no confirmó el cambio de miniatura.");
  return result;
}

function authorizeYouTubeApi_() {
  const url = `https://youtube.googleapis.com/youtube/v3/channels?part=id&id=${encodeURIComponent(YOUTUBE_CHANNEL_ID)}`;
  const response = UrlFetchApp.fetch(url, {
    muteHttpExceptions: true,
    headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }
  });
  parseYouTubeApiResponse_(response, "No se pudo autorizar el acceso a YouTube.");
}

function normalizeYouTubeViewCount_(value) {
  const digits = String(value == null ? "" : value).replace(/\D/g, "");
  return digits ? String(Number(digits)) : "";
}

function formatYouTubeDuration_(rawDuration) {
  const text = String(rawDuration || "").trim();
  if (/^\d+:\d{2}(?::\d{2})?$/.test(text)) return text;
  const match = text.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return "";
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  if (!hours && !minutes && !seconds) return "";
  if (hours) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function fetchYouTubeVideoDetails_(rawIds) {
  const ids = Array.from(new Set(rawIds.map((id) => String(id || "").trim()).filter((id) => /^[\w-]{11}$/.test(id))));
  const details = {};
  for (let start = 0; start < ids.length; start += 50) {
    const batch = ids.slice(start, start + 50);
    const url = `https://youtube.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${encodeURIComponent(batch.join(","))}`;
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }
    });
    const result = parseYouTubeApiResponse_(response, "No se pudieron leer los datos de los videos en YouTube.");
    (result.items || []).forEach((item) => {
      if (!item.id) return;
      details[item.id] = Object.assign({}, item.snippet || {}, {
        duration: item.contentDetails && item.contentDetails.duration || "",
        viewCount: item.statistics && item.statistics.viewCount || ""
      });
    });
  }
  return details;
}

function parseYouTubeApiResponse_(response, fallbackMessage) {
  const status = response.getResponseCode();
  let body = {};
  try {
    body = JSON.parse(response.getContentText() || "{}");
  } catch (error) {
    throw new Error(`${fallbackMessage} Respuesta no válida de la API de YouTube (HTTP ${status}).`);
  }
  if (status < 200 || status >= 300) {
    const detail = body.error && body.error.message;
    throw new Error(detail ? `${fallbackMessage} ${detail}` : `${fallbackMessage} HTTP ${status}.`);
  }
  return body;
}

function youtubeThumbnailUrl_(id) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

function youtubeVideoUrl_(id) {
  const videoId = String(id || "").trim();
  return /^[\w-]{11}$/.test(videoId)
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
    : "";
}

function setYouTubeLinkValues_(sheet, firstRow, urls, columnIndex) {
  if (columnIndex < 0 || !urls.length) return;
  const range = sheet.getRange(firstRow, columnIndex + 1, urls.length, 1);
  range.setNumberFormat("@");
  range.setRichTextValues(urls.map((rawUrl) => {
    const url = String(rawUrl || "");
    const value = SpreadsheetApp.newRichTextValue().setText(url);
    if (url) value.setLinkUrl(url);
    return [value.build()];
  }));
}

function resolveYouTubeCategory_(existing, item) {
  const fromPlaylist = String(item.categoria || "").trim();
  if (YOUTUBE_CATEGORIES.indexOf(fromPlaylist) >= 0) return fromPlaylist;
  const fromSeed = String(YOUTUBE_SEED_CATEGORIES[item.id] || "").trim();
  if (YOUTUBE_CATEGORIES.indexOf(fromSeed) >= 0) return fromSeed;
  const current = String(existing || "").trim();
  if (YOUTUBE_CATEGORIES.indexOf(current) >= 0) return current;
  const title = normalizeKey_(item.titulo || "");
  if (/(astrolectura|club de astro|la estrella y polaris|ray bradbury|hombre ilustrado|color que cayo)/.test(title)) {
    return "Astrolecturas";
  }
  if (/(charla|conferencia|fisica del universo|herencia quimica|telescopios espaciales|presentacion taller|eclipses|universo: todo|viajando por el mundo|maquinas a entender|planetologia|astrofotografia urbana|entre estrellas y planetas)/.test(title)) {
    return "Conferencias";
  }
  return "Conferencias";
}

function resolveYouTubeCollection_(existing, categoria, title) {
  if (categoria !== "Astrolecturas") return "";
  const current = String(existing || "").trim();
  if (YOUTUBE_COLLECTIONS.indexOf(current) >= 0) return current;
  const key = normalizeKey_(title || "");
  if (/dummies/.test(key)) return "Astronomía para dummies";
  if (/(terror|bradbury|lovecraft|hombre ilustrado|color que cayo|desterrados)/.test(key)) return "Terror y astronomía";
  if (/(navidad|astronavidad)/.test(key)) return "Navidad y astronomía";
  return "Otras lecturas";
}

function fetchYouTubeChannelItems_() {
  const items = [];
  const byId = {};
  YOUTUBE_PLAYLISTS.forEach((playlist) => {
    const playlistItems = fetchYouTubePlaylistItems_(playlist.id);
    if (!playlistItems.length) {
      if (playlist.optional) {
        Logger.log(`No se pudieron obtener videos de la playlist ${playlist.categoria} (${playlist.id}). Se omite.`);
        return;
      }
      throw new Error(`No se pudieron obtener los videos de la playlist ${playlist.categoria} (${playlist.id}).`);
    }
    playlistItems.forEach((item) => {
      const id = String(item && item.id || "").trim();
      if (!id || !/^[\w-]{11}$/.test(id)) return;
      if (byId[id]) {
        if (!byId[id].titulo && item.titulo) byId[id].titulo = String(item.titulo).trim();
        if (!byId[id].fecha && item.fecha) byId[id].fecha = String(item.fecha).trim();
        return;
      }
      const record = {
        id,
        titulo: String(item.titulo || "").trim(),
        fecha: String(item.fecha || "").trim(),
        categoria: playlist.categoria,
        isShort: Boolean(item.isShort)
      };
      byId[id] = record;
      items.push(record);
    });
  });
  return items;
}

function fetchYouTubePlaylistItems_(playlistId) {
  const id = String(playlistId || "").trim();
  if (!id) return [];
  try {
    const items = fetchYouTubePlaylistItemsViaApi_(id);
    if (items.length) return items;
  } catch (error) {
    Logger.log(`No se pudo leer la playlist ${id} con la API: ${error.message}. Se intentará con la página pública.`);
  }
  return fetchYouTubePlaylistVideoIds_(id).map((videoId) => ({ id: videoId }));
}

function fetchYouTubePlaylistItemsViaApi_(playlistId) {
  const items = [];
  const seen = {};
  let pageToken = "";
  let requests = 0;
  do {
    requests += 1;
    let url = `https://youtube.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}`;
    if (pageToken) url += `&pageToken=${encodeURIComponent(pageToken)}`;
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }
    });
    const result = parseYouTubeApiResponse_(response, `No se pudo leer la playlist ${playlistId}.`);
    (result.items || []).forEach((entry) => {
      const snippet = entry && entry.snippet || {};
      const contentDetails = entry && entry.contentDetails || {};
      const id = String(
        contentDetails.videoId ||
        (snippet.resourceId && snippet.resourceId.videoId) ||
        ""
      ).trim();
      if (!/^[\w-]{11}$/.test(id) || seen[id]) return;
      seen[id] = true;
      items.push({
        id,
        titulo: String(snippet.title || "").trim(),
        fecha: String(snippet.publishedAt || "").slice(0, 10),
        isShort: false
      });
    });
    pageToken = String(result.nextPageToken || "");
  } while (pageToken && requests < 10);
  return items;
}

function fetchYouTubePlaylistCategories_() {
  const categories = {};
  YOUTUBE_PLAYLISTS.forEach((playlist) => {
    const ids = fetchYouTubePlaylistVideoIds_(playlist.id);
    ids.forEach((id) => {
      if (id && !categories[id]) categories[id] = playlist.categoria;
    });
  });
  return categories;
}

function fetchYouTubePlaylistVideoIds_(playlistId) {
  const ids = [];
  const seen = {};
  const url = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}&hl=es&gl=CO`;
  let response;
  try {
    response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      headers: YOUTUBE_FETCH_HEADERS,
      followRedirects: true
    });
  } catch (error) {
    return ids;
  }
  if (!response || response.getResponseCode() !== 200) return ids;
  const html = response.getContentText();
  if (!html || html.indexOf("ytInitialData") < 0) return ids;
  let root;
  try {
    root = parseYouTubeInitialData_(html);
  } catch (error) {
    return ids;
  }
  const addItems = (list) => {
    let added = 0;
    list.forEach((item) => {
      if (!item.id || seen[item.id]) return;
      seen[item.id] = true;
      ids.push(item.id);
      added += 1;
    });
    return added;
  };
  const page = extractYouTubePage_(root, false);
  addItems(page.items);
  let token = page.tokens[0] || "";
  let requests = 0;
  while (token && requests < 5) {
    requests += 1;
    const data = fetchYouTubeContinuation_(html, token);
    if (!data) break;
    const extra = extractYouTubePage_(data, false);
    if (!addItems(extra.items)) break;
    token = extra.tokens[0] || "";
  }
  return ids;
}

function extractYouTubePage_(root, isShort) {
  const items = [];
  const tokens = [];
  const seen = {};
  walkJson_(root, (node) => {
    if (node.lockupViewModel) {
      const lockup = node.lockupViewModel;
      const id = String(lockup.contentId || "").trim();
      const contentType = String(lockup.contentType || "");
      if (id && !seen[id] && (!contentType || contentType.indexOf("VIDEO") >= 0)) {
        seen[id] = true;
        const meta = lockup.metadata && lockup.metadata.lockupMetadataViewModel || {};
        const titulo = meta.title && meta.title.content || "";
        items.push({ id, titulo: String(titulo).trim(), isShort: Boolean(isShort) });
      }
    }
    if (node.shortsLockupViewModel) {
      const shorts = node.shortsLockupViewModel;
      let id = "";
      walkJson_(shorts, (child) => {
        if (!id && child.reelWatchEndpoint && child.reelWatchEndpoint.videoId) {
          id = String(child.reelWatchEndpoint.videoId).trim();
        }
      });
      if (!id) {
        const match = String(shorts.entityId || "").match(/shorts-shelf-item-([\w-]{11})/);
        if (match) id = match[1];
      }
      if (id && !seen[id]) {
        seen[id] = true;
        const titulo = shorts.overlayMetadata && shorts.overlayMetadata.primaryText && shorts.overlayMetadata.primaryText.content || "";
        items.push({ id, titulo: String(titulo).trim(), isShort: true });
      }
    }
    if (node.continuationCommand && node.continuationCommand.token) {
      tokens.push(String(node.continuationCommand.token));
    }
  });
  return { items, tokens };
}

function parseYouTubeInitialData_(html) {
  const source = String(html || "");
  const patterns = [
    /var ytInitialData\s*=\s*(\{[\s\S]*?\});<\/script>/,
    /window\["ytInitialData"\]\s*=\s*(\{[\s\S]*?\});<\/script>/,
    /ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/
  ];
  for (let i = 0; i < patterns.length; i += 1) {
    const match = source.match(patterns[i]);
    if (!match) continue;
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      continue;
    }
  }
  throw new Error("La página de YouTube no contiene datos iniciales.");
}

function fetchYouTubeContinuation_(html, token) {
  const source = String(html || "");
  const key = (source.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1];
  const clientVersion = (source.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/) || [])[1];
  const visitorData = (source.match(/"VISITOR_DATA":"([^"]+)"/) || [])[1];
  if (!key || !clientVersion) return null;
  const client = { clientName: "WEB", clientVersion, hl: "es", gl: "CO" };
  if (visitorData) client.visitorData = visitorData;
  const url = `https://www.youtube.com/youtubei/v1/browse?key=${encodeURIComponent(key)}&prettyPrint=false`;
  const headers = Object.assign({}, YOUTUBE_FETCH_HEADERS, {
    Origin: "https://www.youtube.com",
    Referer: "https://www.youtube.com/"
  });
  let response;
  try {
    response = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      headers,
      payload: JSON.stringify({ context: { client }, continuation: token }),
      muteHttpExceptions: true
    });
  } catch (error) {
    return null;
  }
  if (response.getResponseCode() !== 200) return null;
  try {
    return JSON.parse(response.getContentText());
  } catch (error) {
    return null;
  }
}

function fetchYouTubeRssItems_() {
  const items = [];
  let response;
  try {
    response = UrlFetchApp.fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`,
      { muteHttpExceptions: true, headers: YOUTUBE_FETCH_HEADERS }
    );
  } catch (error) {
    return items;
  }
  if (response.getResponseCode() !== 200) return items;
  const entries = response.getContentText().match(/<entry>[\s\S]*?<\/entry>/g) || [];
  entries.forEach((entry) => {
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!idMatch) return;
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    let titulo = titleMatch ? titleMatch[1] : "";
    titulo = titulo.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "");
    titulo = titulo
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    const dateMatch = entry.match(/<published>(\d{4}-\d{2}-\d{2})/);
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/);
    const link = linkMatch ? linkMatch[1] : "";
    items.push({
      id: idMatch[1].trim(),
      titulo: titulo.trim(),
      fecha: dateMatch ? dateMatch[1] : "",
      isShort: /\/shorts\//.test(link)
    });
  });
  return items;
}

function fetchYouTubeWatchDates_(ids) {
  const dates = {};
  for (let start = 0; start < ids.length; start += 10) {
    const batch = ids.slice(start, start + 10);
    const requests = batch.map((id) => ({
      url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}&hl=es&gl=CO`,
      muteHttpExceptions: true,
      headers: YOUTUBE_FETCH_HEADERS
    }));
    let responses;
    try {
      responses = UrlFetchApp.fetchAll(requests);
    } catch (error) {
      continue;
    }
    responses.forEach((response, index) => {
      if (!response || response.getResponseCode() !== 200) return;
      const date = parseYouTubePublishDate_(response.getContentText());
      if (date) dates[batch[index]] = date;
    });
  }
  return dates;
}

function parseYouTubePublishDate_(html) {
  const match = String(html || "").match(/"publishDate":\{"simpleText":"([^"]+)"/);
  if (!match) return "";
  const dateMatch = match[1].match(/(\d{1,2})\s+([a-záéíóú]+)\s+(\d{4})/i);
  if (!dateMatch) return "";
  const months = {
    ene: "01", jan: "01",
    feb: "02",
    mar: "03",
    abr: "04", apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    ago: "08", aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dic: "12", dec: "12"
  };
  const monthKey = dateMatch[2].slice(0, 3).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const month = months[monthKey];
  if (!month) return "";
  return `${dateMatch[3]}-${month}-${String(Number(dateMatch[1])).padStart(2, "0")}`;
}

function walkJson_(value, visitor) {
  if (!value || typeof value !== "object") return;
  visitor(value);
  if (Array.isArray(value)) {
    value.forEach((item) => walkJson_(item, visitor));
    return;
  }
  Object.keys(value).forEach((key) => walkJson_(value[key], visitor));
}

function migrarCategoriasEventos() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const layout = getEventLayout_(getEventSheet_());
    const lastRow = layout.sheet.getLastRow();
    if (lastRow < layout.firstDataRow) {
      Logger.log("No hay eventos para actualizar.");
      return { ok: true, actualizados: 0, noReconocidas: [] };
    }
    const rowCount = lastRow - layout.firstDataRow + 1;
    const range = layout.sheet.getRange(layout.firstDataRow, layout.columns.categoria + 1, rowCount, 1);
    const values = range.getDisplayValues();
    let actualizados = 0;
    const noReconocidas = [];
    const output = values.map(([value]) => {
      const raw = String(value == null ? "" : value).trim();
      if (!raw) return [raw];
      const categorias = parseEventCategories_(raw);
      const invalidCategories = categorias.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
      if (invalidCategories.length) {
        noReconocidas.push(raw);
        return [raw];
      }
      const normalized = categorias.join(", ");
      if (normalized !== raw) actualizados += 1;
      return [normalized];
    });
    range.setNumberFormat("@");
    range.setValues(output);
    Logger.log(`Categorías actualizadas: ${actualizados}. Sin reconocer: ${JSON.stringify(noReconocidas)}`);
    return { ok: true, actualizados, noReconocidas };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

const EVENT_CATEGORY_AFICHE_SLUGS = {
  "Festival": ["festival"],
  "Conferencias": ["conferencias"],
  "Talleres": ["talleres"],
  "Eventos astronómicos": ["eventos-astronomicos"],
  "Observación por telescopio": ["observacion-por-telescopio", "observacion-telescopio", "observaciones-por-telescopio"],
  "Visitas a colegios": ["visitas-colegios", "visitas-a-colegios", "visita-a-colegios"],
  "Visitas a universidades": ["visitas-universidades", "visitas-a-universidades"],
  "Visitas a observatorios": ["visitas-a-observatorios", "visitas-observatorios", "visitas-a-observatorio"],
  "Domo planetario": ["domo-planetario", "domo"],
  "Actividades del semillero": ["actividades-del-semillero", "actividades-semillero", "semillero"],
  "Astrolecturas": ["astrolecturas"],
  "Capacitaciones": ["capacitaciones"],
  "Astrocine": ["astrocine"]
};

function eventAficheSlugs_(category) {
  const label = resolveEventCategory_(category);
  const configured = EVENT_CATEGORY_AFICHE_SLUGS[label];
  if (configured) return configured;
  const generic = driveImageSlug_(category);
  return generic ? [generic] : [];
}

function eventAficheDate_(value) {
  try {
    return formatImageDate_(String(value || "").trim());
  } catch (error) {
    return "";
  }
}

function getEventAficheUrls_(events) {
  const urls = events.map(() => "");
  const candidates = {};
  events.forEach((event) => {
    const date = eventAficheDate_(event.fechaTexto);
    if (!date) return;
    const categories = Array.isArray(event.categorias) ? event.categorias : [];
    categories.forEach((category) => {
      eventAficheSlugs_(category).forEach((slug) => {
        candidates[`${date}_${slug}.webp`] = true;
      });
    });
  });
  const pending = Object.keys(candidates);
  if (!pending.length) return urls;
  const found = {};
  let remaining = pending.length;

  const visit = (folder) => {
    const files = folder.getFiles();
    while (remaining > 0 && files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;
      const key = normalizeKey_(file.getName());
      if (candidates[key] && !found[key]) {
        found[key] = file;
        remaining -= 1;
      }
    }
    if (remaining <= 0) return;
    const subfolders = folder.getFolders();
    while (remaining > 0 && subfolders.hasNext()) {
      const subfolder = subfolders.next();
      if (subfolder.isTrashed()) continue;
      visit(subfolder);
    }
  };

  try {
    visit(DriveApp.getFolderById(AFICHES_FOLDER_ID));
  } catch (error) {
    console.error("No se pudieron consultar los afiches de eventos:", error);
    return urls;
  }

  events.forEach((event, index) => {
    const date = eventAficheDate_(event.fechaTexto);
    if (!date) return;
    const categories = Array.isArray(event.categorias) ? event.categorias : [];
    for (let categoryIndex = 0; categoryIndex < categories.length; categoryIndex += 1) {
      const slugs = eventAficheSlugs_(categories[categoryIndex]);
      for (let slugIndex = 0; slugIndex < slugs.length; slugIndex += 1) {
        const key = normalizeKey_(`${date}_${slugs[slugIndex]}.webp`);
        if (found[key]) {
          urls[index] = driveImageUrl_(found[key]);
          return;
        }
      }
    }
  });
  return urls;
}

function getEvents_() {
  const events = getEventsFromLayout_(getEventLayout_(getEventSheet_()));
  const afiches = getEventAficheUrls_(events);
  events.forEach((event, index) => {
    event.afiche = afiches[index] || "";
  });
  return events;
}

function createCalendarEvent_(payload, lock) {
  requireAdminSession_(payload.token);
  const result = createCalendarEventInternal_(payload, lock, false);
  syncUpcomingCalendarSheetAfterMutation_();
  return result;
}

function syncUpcomingCalendarSheetAfterMutation_() {
  try {
    getUpcomingCalendarEventsInternal_(true);
  } catch (error) {
    console.error("No se pudo actualizar la hoja eventos después de guardar el evento:", error);
  }
}

function createCalendarEventInternal_(payload, lock, lockAlreadyHeld) {
  const title = normalizeText_(payload.title, 180, "título");
  const eventDate = String(payload.date || "").trim();
  formatEventDate_(eventDate);

  const startText = String(payload.startTime || "").trim();
  const endText = String(payload.endTime || "").trim();
  if (Boolean(startText) !== Boolean(endText)) {
    throw new Error("Indica tanto la hora de inicio como la de finalización, o deja ambas vacías para un evento de todo el día.");
  }
  if (startText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startText)) {
    throw new Error("La hora de inicio no es válida.");
  }
  if (endText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(endText)) {
    throw new Error("La hora de finalización no es válida.");
  }

  const description = normalizeText_(payload.description, 2000, "descripción");
  const cupos = parseEventCapacity_(payload.cupos);
  const location = String(payload.location || "").trim();
  if (location.length > 200) throw new Error("El lugar supera el máximo de 200 caracteres.");
  const categories = parseEventCategories_(payload.categories);
  if (!categories.length) throw new Error("Selecciona al menos una categoría.");
  const invalidCategories = categories.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
  if (invalidCategories.length) throw new Error("Selecciona únicamente categorías válidas para el evento.");
  const calendarDescription = [
    `Categorías: ${categories.join(", ")}`,
    `Cupos: ${cupos}`,
    description
  ].join("\n\n");
  const timeZone = Session.getScriptTimeZone();
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");

  if (!lockAlreadyHeld) lock.waitLock(10000);
  try {
    const options = { description: calendarDescription };
    if (location) options.location = location;
    let createdEvent;
    if (!startText) {
      const today = Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd");
      if (eventDate < today) throw new Error("La fecha del evento debe ser hoy o posterior.");
      const allDayStart = Utilities.parseDate(eventDate, timeZone, "yyyy-MM-dd");
      createdEvent = calendar.createAllDayEvent(title, allDayStart, options);
    } else {
      const startAt = Utilities.parseDate(`${eventDate} ${startText}`, timeZone, "yyyy-MM-dd HH:mm");
      const endAt = Utilities.parseDate(`${eventDate} ${endText}`, timeZone, "yyyy-MM-dd HH:mm");
      if (startAt.getTime() <= Date.now()) {
        throw new Error("La hora de inicio del evento debe ser posterior a la hora actual.");
      }
      if (endAt.getTime() <= startAt.getTime()) {
        throw new Error("La hora de finalización debe ser posterior a la de inicio.");
      }
      createdEvent = calendar.createEvent(title, startAt, endAt, options);
    }
    return {
      ok: true,
      eventId: createdEvent.getId(),
      title: createdEvent.getTitle()
    };
  } finally {
    if (!lockAlreadyHeld && lock.hasLock()) lock.releaseLock();
  }
}

function updateCalendarEvent_(payload, lock) {
  requireAdminSession_(payload.token);
  const result = updateCalendarEventInternal_(payload, lock, false, false);
  syncUpcomingCalendarSheetAfterMutation_();
  return result;
}

function updateCalendarEventInternal_(payload, lock, lockAlreadyHeld, allowEmptyMetadata) {
  const eventId = String(payload.eventId || "").trim();
  if (!eventId) throw new Error("Falta el identificador del evento de Calendar.");
  const hasField = (name) => Object.prototype.hasOwnProperty.call(payload, name);

  const timeZone = Session.getScriptTimeZone();
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");
  const event = calendar.getEventById(eventId);
  if (!event || event.getEndTime().getTime() < Date.now()) {
    throw new Error("El evento ya no existe o dejó de ser un próximo evento.");
  }

  const current = parseCalendarEventDescription_(event.getDescription());
  const allDay = event.isAllDayEvent();
  const currentDate = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
  const currentStartText = allDay ? "" : Utilities.formatDate(event.getStartTime(), timeZone, "HH:mm");
  const currentEndText = allDay ? "" : Utilities.formatDate(event.getEndTime(), timeZone, "HH:mm");

  const title = hasField("title")
    ? normalizeText_(payload.title, 180, "título")
    : normalizeText_(event.getTitle(), 180, "título");
  const eventDate = hasField("date") ? String(payload.date || "").trim() : currentDate;
  formatEventDate_(eventDate);
  const startText = hasField("startTime") ? String(payload.startTime || "").trim() : currentStartText;
  const endText = hasField("endTime") ? String(payload.endTime || "").trim() : currentEndText;
  if (Boolean(startText) !== Boolean(endText)) {
    throw new Error("Indica ambas horas o déjalas vacías para un evento de todo el día.");
  }
  if (startText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startText)) {
    throw new Error("La hora de inicio no es válida.");
  }
  if (endText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(endText)) {
    throw new Error("La hora de finalización no es válida.");
  }
  const categories = parseEventCategories_(hasField("categories") ? payload.categories : current.categories);
  if (!categories.length && (!allowEmptyMetadata || hasField("categories"))) {
    throw new Error("Selecciona al menos una categoría.");
  }
  const invalidCategories = categories.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
  if (invalidCategories.length) throw new Error("Selecciona únicamente categorías válidas para el evento.");
  const location = hasField("location")
    ? String(payload.location || "").trim()
    : String(event.getLocation() || "").trim();
  if (location.length > 200) throw new Error("El lugar supera el máximo de 200 caracteres.");
  const description = hasField("description")
    ? normalizeText_(payload.description, 2000, "descripción")
    : (allowEmptyMetadata ? String(current.description || "").trim() : normalizeText_(current.description, 2000, "descripción"));
  const cupos = hasField("cupos")
    ? parseEventCapacity_(payload.cupos)
    : (allowEmptyMetadata && current.cupos == null ? null : parseEventCapacity_(current.cupos));

  const timeChanged = eventDate !== currentDate || startText !== currentStartText || endText !== currentEndText;
  if (timeChanged && eventDate < Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd")) {
    throw new Error("La fecha del evento debe ser hoy o posterior.");
  }
  let startAt = null;
  let endAt = null;
  if (startText) {
    startAt = Utilities.parseDate(`${eventDate} ${startText}`, timeZone, "yyyy-MM-dd HH:mm");
    endAt = Utilities.parseDate(`${eventDate} ${endText}`, timeZone, "yyyy-MM-dd HH:mm");
    if (endAt.getTime() <= startAt.getTime()) {
      throw new Error("La hora de finalización debe ser posterior a la de inicio.");
    }
    if (timeChanged && startAt.getTime() <= Date.now() && startAt.getTime() !== event.getStartTime().getTime()) {
      throw new Error("La hora de inicio debe ser futura.");
    }
  }

  if (!lockAlreadyHeld) lock.waitLock(10000);
  try {
    if (timeChanged) {
      if (startText) {
        event.setTime(startAt, endAt);
      } else {
        event.setAllDayDate(Utilities.parseDate(eventDate, timeZone, "yyyy-MM-dd"));
      }
    }
    event.setTitle(title);
    event.setLocation(location);
    const calendarDescription = [
      categories.length ? `Categorías: ${categories.join(", ")}` : "",
      cupos == null ? "" : `Cupos: ${cupos}`,
      current.posterUrl ? `Afiche: ${current.posterUrl}` : "",
      description
    ].filter(Boolean).join("\n\n");
    event.setDescription(calendarDescription);
    renameCalendarEventPoster_(eventId, title, eventDate, current.posterUrl);
    return { ok: true, eventId, title };
  } finally {
    if (!lockAlreadyHeld && lock.hasLock()) lock.releaseLock();
  }
}

function getAvailableEventSpots_(event, capacity, inscriptionCounts) {
  if (capacity == null) return null;
  const eventDate = Utilities.formatDate(event.getStartTime(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const key = calendarInscriptionKey_(event.getTitle(), eventDate);
  return Math.max(0, capacity - (inscriptionCounts.get(key) || 0));
}

function parseCalendarEventDescription_(rawDescription) {
  const text = String(rawDescription || "");
  const urls = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
  const cleanUrl = (value) => String(value || "").replace(/[),.;\]}]+$/g, "");
  const lines = text.split(/\r?\n/);
  const findLabeledUrl = (pattern) => {
    for (let index = 0; index < lines.length; index += 1) {
      if (!pattern.test(lines[index])) continue;
      const sameLine = lines[index].match(/https?:\/\/[^\s<>"']+/i);
      const nextLine = lines[index + 1] && lines[index + 1].match(/https?:\/\/[^\s<>"']+/i);
      const candidate = sameLine || nextLine;
      if (candidate) return cleanUrl(candidate[0]);
    }
    return "";
  };
  const posterUrl = findLabeledUrl(/(?:afiche|poster|flyer|imagen)\s*[:\-]?/i) ||
    urls.map(cleanUrl).find((url) => /\.(?:png|jpe?g|gif|webp)(?:[?#]|$)/i.test(url)) ||
    "";
  const categoryMatch = lines.find((line) => /^\s*categor[ií]as?\s*[:\-]/i.test(line));
  const categories = categoryMatch
    ? parseEventCategories_(categoryMatch.replace(/^\s*categor[ií]as?\s*[:\-]\s*/i, ""))
    : [];
  const capacityMatch = lines
    .map((line) => /^\s*cupos(?:\s+disponibles)?\s*[:\-]\s*(.+?)\s*$/i.exec(line))
    .find(Boolean);
  let cupos = null;
  if (capacityMatch) {
    const rawCupos = String(capacityMatch[1] || "").trim();
    if (/^\d+$/.test(rawCupos)) {
      const parsedCupos = Number(rawCupos);
      if (Number.isSafeInteger(parsedCupos) && parsedCupos > 0) cupos = parsedCupos;
    }
  }
  const description = text
    .replace(/https?:\/\/[^\s<>"']+/gi, "")
    .replace(/^\s*(?:afiche|poster|flyer|imagen|inscripci[oó]n|inscr[ií]bete|registro|reg[ií]strate)\s*[:\-]?\s*$/gim, "")
    .replace(/^\s*categor[ií]as?\s*[:\-].*$/gim, "")
    .replace(/^\s*cupos(?:\s+disponibles)?\s*[:\-].*$/gim, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  return { categories, description, posterUrl, cupos };
}

function calendarSheetIsoDate_(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return "";
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return "";
  const parsed = new Date(year, month - 1, day);
  if (year < 100) parsed.setFullYear(year);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return "";
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function normalizeCalendarSheetDate_(rawDate, displayDate, timeZone) {
  const zone = timeZone || Session.getScriptTimeZone();
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    return Utilities.formatDate(rawDate, zone, "yyyy-MM-dd");
  }
  const candidates = [rawDate, displayDate];
  for (let index = 0; index < candidates.length; index += 1) {
    const text = String(candidates[index] == null ? "" : candidates[index]).trim();
    if (!text) continue;
    let match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(text);
    if (match) {
      const iso = calendarSheetIsoDate_(Number(match[1]), Number(match[2]), Number(match[3]));
      if (iso) return iso;
    }
    match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
    if (match) {
      const iso = calendarSheetIsoDate_(Number(match[3]), Number(match[2]), Number(match[1]));
      if (iso) return iso;
    }
    match = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
    if (match) {
      const month = EVENT_MONTHS.indexOf(normalizeKey_(match[2])) + 1;
      const iso = month ? calendarSheetIsoDate_(Number(match[3]), month, Number(match[1])) : "";
      if (iso) return iso;
    }
  }
  throw new Error("La fecha del evento no es válida. Usa AAAA-MM-DD o DD/MM/AAAA.");
}

function normalizeCalendarSheetTime_(value, timeZone) {
  if (value === "" || value == null) return "";
  const zone = timeZone || Session.getScriptTimeZone();
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return Utilities.formatDate(value, zone, "HH:mm");
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    let fraction = value - Math.floor(value);
    if (fraction < 0) fraction += 1;
    const totalMinutes = Math.round(fraction * 24 * 60) % (24 * 60);
    return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
  }
  const text = String(value).trim();
  if (!text) return "";
  let match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(text);
  if (match) {
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours < 24 && minutes < 60) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }
  }
  match = /^(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?$/i.exec(text);
  if (match) {
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours >= 1 && hours <= 12 && minutes < 60) {
      hours = (hours % 12) + (match[3].toLowerCase() === "p" ? 12 : 0);
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }
  }
  throw new Error("La hora del evento no es válida. Usa HH:mm, por ejemplo 09:30 o 18:00.");
}

function getUpcomingCalendarEvents_() {
  return getUpcomingCalendarEventsInternal_(false);
}

function getUpcomingCalendarEventsInternal_(syncSheet) {
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario público de Cúmulo Bogotá.");

  const now = new Date();
  const through = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const events = calendar.getEvents(now, through);
  const savedPosters = getUpcomingEventPosterMap_();
  const inscriptionCounts = getInscriptionCountsByEvent_();
  const upcomingEvents = events.map((event) => {
    const metadata = parseCalendarEventDescription_(event.getDescription());
    const title = String(event.getTitle() || "").trim();
    const eventDate = Utilities.formatDate(event.getStartTime(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    const inscriptionCount = inscriptionCounts.get(calendarInscriptionKey_(title, eventDate)) || 0;
    return {
      eventId: event.getId(),
      title,
      startTime: event.getStartTime().toISOString(),
      endTime: event.getEndTime().toISOString(),
      eventDate,
      allDay: event.isAllDayEvent(),
      location: String(event.getLocation() || "").trim(),
      categories: metadata.categories,
      description: metadata.description,
      posterUrl: normalizeDriveImageUrl_(savedPosters[event.getId()] || metadata.posterUrl),
      cupos: metadata.cupos,
      inscripciones: inscriptionCount,
      cuposDisponibles: getAvailableEventSpots_(event, metadata.cupos, inscriptionCounts)
    };
  }).filter((event) => event.title).sort((a, b) => a.startTime.localeCompare(b.startTime));
  if (syncSheet === true) syncUpcomingCalendarSheet_(upcomingEvents);
  return upcomingEvents;
}

function getInscriptionCountsByEvent_() {
  const counts = new Map();
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(INSCRIPTION_SHEET_NAME);
  if (!sheet) {
    const key = normalizeHeader_(INSCRIPTION_SHEET_NAME);
    sheet = spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === key);
  }
  if (!sheet || sheet.getLastRow() < 2 || sheet.getLastColumn() < 1) return counts;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
  const activityColumn = headers.indexOf("actividad");
  const dateColumn = headers.indexOf("fecha");
  if (activityColumn < 0 || dateColumn < 0) return counts;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
  rows.forEach((row) => {
    const key = calendarInscriptionKey_(row[activityColumn], row[dateColumn]);
    if (!key) return;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return counts;
}

function calendarInscriptionKey_(activity, dateValue) {
  const activityKey = normalizeKey_(activity);
  if (!activityKey) return "";
  let dateKey = "";
  if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
    dateKey = Utilities.formatDate(dateValue, Session.getScriptTimeZone(), "yyyy-MM-dd");
  } else {
    const text = String(dateValue == null ? "" : dateValue).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) dateKey = text;
  }
  return dateKey ? `${dateKey}\n${activityKey}` : "";
}

function normalizePassportYear_(value) {
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return PASSPORT_YEAR;
  const year = Number(raw);
  return Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : PASSPORT_YEAR;
}

function passportEventKey_(title, date) {
  return `${normalizeKey_(title)}|${String(date || "").trim()}`;
}

function safePassportDate_(rawDate, displayDate, timeZone) {
  try {
    return normalizeCalendarSheetDate_(rawDate, displayDate, timeZone);
  } catch (error) {
    return "";
  }
}

function addPassportEvent_(map, event) {
  const nombre = String(event && event.nombre || "").trim();
  const fecha = String(event && event.fecha || "").trim();
  if (!nombre || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return;
  const key = passportEventKey_(nombre, fecha);
  const categorias = parseEventCategories_(event.categorias || []);
  const imagen = normalizeDriveImageUrl_(event.imagen || "");
  const existing = map.get(key);
  if (!existing) {
    map.set(key, { nombre, fecha, categorias, imagen });
    return;
  }
  if (!existing.categorias.length && categorias.length) existing.categorias = categorias;
  if (!existing.imagen && imagen) existing.imagen = imagen;
}

function isSemilleroEventCategories_(categories) {
  const marker = normalizeKey_(PASSPORT_SEMILLERO_CATEGORY);
  return (Array.isArray(categories) ? categories : [])
    .some((category) => normalizeKey_(category) === marker);
}

function getPassportProfileName_(email) {
  try {
    const sheet = getProfileSheet_();
    const firstDataRow = getFirstDataRow_(sheet);
    const lastRow = sheet.getLastRow();
    if (lastRow >= firstDataRow) {
      const width = Math.min(Math.max(sheet.getLastColumn(), PROFILE_HEADERS.length), PROFILE_HEADERS.length);
      const rows = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, width).getDisplayValues();
      const row = rows.find((values) => normalizeEmail_(values[1]) === email);
      const name = row ? String(row[0] || "").trim() : "";
      if (name) return name;
    }
  } catch (error) {
    console.error("No se pudo leer el nombre del perfil para el pasaporte:", error);
  }
  try {
    const sheet = getSpreadsheet_().getSheetByName(INSCRIPTION_SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 2 || sheet.getLastColumn() < 1) return "";
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
    const nameColumn = headers.indexOf("nombre");
    const emailColumn = headers.indexOf("correo");
    if (nameColumn < 0 || emailColumn < 0) return "";
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getDisplayValues();
    const row = rows.find((values) => normalizeEmail_(cellText_(values, emailColumn)) === email);
    return row ? cellText_(row, nameColumn) : "";
  } catch (error) {
    console.error("No se pudo leer el nombre de inscripciones para el pasaporte:", error);
    return "";
  }
}

function getPassportAttendedKeys_(email, year) {
  const keys = new Set();
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(ATTENDANCE_SHEET_NAME);
  if (!sheet) {
    const key = normalizeHeader_(ATTENDANCE_SHEET_NAME);
    sheet = spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === key);
  }
  if (!sheet || sheet.getLastRow() < 2 || sheet.getLastColumn() < 1) return keys;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
  const emailColumn = headers.indexOf("correo");
  const dateColumn = headers.indexOf("fecha");
  const activityColumn = headers.indexOf("actividad");
  if (emailColumn < 0 || dateColumn < 0 || activityColumn < 0) return keys;
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
  const displayValues = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getDisplayValues();
  const timeZone = Session.getScriptTimeZone();
  const targetYear = String(year);
  values.forEach((row, index) => {
    const displayRow = displayValues[index];
    if (normalizeEmail_(cellText_(displayRow, emailColumn)) !== email) return;
    const date = safePassportDate_(row[dateColumn], cellText_(displayRow, dateColumn), timeZone);
    if (!date || date.slice(0, 4) !== targetYear) return;
    const activity = normalizeKey_(cellText_(displayRow, activityColumn));
    if (activity) keys.add(passportEventKey_(activity, date));
  });
  return keys;
}

function getPassportData_(email, year) {
  if (!isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
  const yearNumber = normalizePassportYear_(year);
  const targetYear = String(yearNumber);
  const timeZone = Session.getScriptTimeZone();
  const map = new Map();

  try {
    const layout = getEventLayout_(getEventSheet_());
    getEventsFromLayout_(layout).forEach((event) => {
      const date = safePassportDate_(event.fechaTexto, event.fechaTexto, timeZone);
      if (!date || date.slice(0, 4) !== targetYear) return;
      addPassportEvent_(map, {
        nombre: event.nombre,
        fecha: date,
        categorias: event.categorias,
        imagen: event.imagen
      });
    });
  } catch (error) {
    console.error("No se pudieron leer los eventos archivados para el pasaporte:", error);
  }

  try {
    const spreadsheet = getSpreadsheet_();
    const sheet = spreadsheet.getSheetByName(UPCOMING_EVENT_SHEET_NAME) ||
      spreadsheet.getSheetByName("eventosProximos");
    if (sheet && sheet.getLastRow() >= 2 && sheet.getLastColumn() >= 1) {
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
      const titleColumn = headers.indexOf("titulo");
      const dateColumn = headers.indexOf("fecha");
      if (titleColumn >= 0 && dateColumn >= 0) {
        const categoryColumn = headers.indexOf("categorias");
        const imageColumn = headers.indexOf("imagen");
        const rowCount = sheet.getLastRow() - 1;
        const values = sheet.getRange(2, 1, rowCount, headers.length).getValues();
        const displayValues = sheet.getRange(2, 1, rowCount, headers.length).getDisplayValues();
        values.forEach((row, index) => {
          const displayRow = displayValues[index];
          const title = cellText_(displayRow, titleColumn);
          if (!title) return;
          const date = safePassportDate_(row[dateColumn], cellText_(displayRow, dateColumn), timeZone);
          if (!date || date.slice(0, 4) !== targetYear) return;
          addPassportEvent_(map, {
            nombre: title,
            fecha: date,
            categorias: categoryColumn >= 0 ? parseEventCategories_(cellText_(displayRow, categoryColumn)) : [],
            imagen: imageColumn >= 0 ? normalizeDriveImageUrl_(cellText_(displayRow, imageColumn)) : ""
          });
        });
      }
    }
  } catch (error) {
    console.error("No se pudo leer la hoja eventos para el pasaporte:", error);
  }

  try {
    const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
    if (calendar) {
      const startAt = Utilities.parseDate(`${targetYear}-01-01`, timeZone, "yyyy-MM-dd");
      const endAt = Utilities.parseDate(`${yearNumber + 1}-01-01`, timeZone, "yyyy-MM-dd");
      const posterMap = getUpcomingEventPosterMap_();
      calendar.getEvents(startAt, endAt).forEach((event) => {
        const title = String(event.getTitle() || "").trim();
        if (!title) return;
        const start = event.getStartTime();
        if (!(start instanceof Date) || Number.isNaN(start.getTime())) return;
        const date = Utilities.formatDate(start, timeZone, "yyyy-MM-dd");
        if (date.slice(0, 4) !== targetYear) return;
        const metadata = parseCalendarEventDescription_(event.getDescription());
        addPassportEvent_(map, {
          nombre: title,
          fecha: date,
          categorias: metadata.categories,
          imagen: normalizeDriveImageUrl_(posterMap[event.getId()] || metadata.posterUrl)
        });
      });
    }
  } catch (error) {
    console.error("No se pudieron leer los eventos del calendario para el pasaporte:", error);
  }

  const attendedKeys = getPassportAttendedKeys_(email, yearNumber);
  const events = Array.from(map.values())
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, "es"))
    .map((event) => {
      const isSemillero = isSemilleroEventCategories_(event.categorias);
      return {
        nombre: event.nombre,
        fecha: event.fecha,
        imagen: event.imagen,
        categoria: isSemillero ? "semillero" : "externos",
        categoriaNombre: isSemillero ? PASSPORT_SEMILLERO_CATEGORY : PASSPORT_EXTERNAL_CATEGORY,
        asistio: attendedKeys.has(passportEventKey_(event.nombre, event.fecha))
      };
    });

  const summarize = (id, label) => {
    const categoryEvents = events.filter((event) => event.categoria === id);
    return {
      id,
      nombre: label,
      sellos: categoryEvents.filter((event) => event.asistio).length,
      total: categoryEvents.length
    };
  };

  return {
    anio: yearNumber,
    nombre: getPassportProfileName_(email) || email,
    correo: email,
    categorias: [
      summarize("semillero", PASSPORT_SEMILLERO_CATEGORY),
      summarize("externos", PASSPORT_EXTERNAL_CATEGORY)
    ],
    eventos: events
  };
}

function sincronizarEventosCalendario() {
  const events = getUpcomingCalendarEventsInternal_(true);
  const result = { ok: true, actualizados: events.length };
  Logger.log(`Eventos de Calendar sincronizados: ${events.length}`);
  getSpreadsheet_().toast(`${events.length} evento(s) sincronizado(s) desde Google Calendar.`, "Cúmulo", 6);
  return result;
}

const EVENT_ARCHIVE_START_KEY = "cumulo_eventos_archivo_desde";

function configureEventArchiveTrigger_(resetStartDate) {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === "archivarEventosFinalizados") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("archivarEventosFinalizados").timeBased().everyDays(1).atHour(1).create();
  const properties = PropertiesService.getScriptProperties();
  const currentValue = String(properties.getProperty(EVENT_ARCHIVE_START_KEY) || "").trim();
  if (resetStartDate || !/^\d{4}-\d{2}-\d{2}$/.test(currentValue)) {
    properties.setProperty(
      EVENT_ARCHIVE_START_KEY,
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd")
    );
  }
}

function configurarTrasladoEventosFinalizados() {
  const spreadsheet = getSpreadsheet_();
  getEventLayout_(getEventSheet_());
  authorizeCalendarAccess();
  configureEventArchiveTrigger_(true);
  spreadsheet.toast("Los eventos finalizados se copiarán automáticamente a la hoja de vida.", "Cúmulo", 8);
  return { ok: true };
}

function archivarEventosFinalizados() {
  const timeZone = Session.getScriptTimeZone();
  const today = Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd");
  const properties = PropertiesService.getScriptProperties();
  let from = String(properties.getProperty(EVENT_ARCHIVE_START_KEY) || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || from > today) {
    const todayStart = Utilities.parseDate(today, timeZone, "yyyy-MM-dd");
    from = Utilities.formatDate(new Date(todayStart.getTime() - 24 * 60 * 60 * 1000), timeZone, "yyyy-MM-dd");
  }

  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario público de Cúmulo Bogotá.");

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  const result = { ok: true, creados: 0, existentes: 0, errores: [] };
  try {
    const layout = getEventLayout_(getEventSheet_());
    const knownTitleDate = new Set();
    const knownImageDate = new Set();
    const lastRow = layout.sheet.getLastRow();
    if (lastRow >= layout.firstDataRow) {
      const rows = layout.sheet
        .getRange(layout.firstDataRow, 1, lastRow - layout.firstDataRow + 1, layout.lastColumn)
        .getDisplayValues();
      rows.forEach((values) => {
        const nameKey = normalizeKey_(cellText_(values, layout.columns.nombre));
        const rawDate = cellText_(values, layout.columns.fecha);
        let dateIso = "";
        try {
          dateIso = rawDate ? normalizeCalendarSheetDate_(rawDate, rawDate, timeZone) : "";
        } catch (error) {
          dateIso = "";
        }
        const dateKey = dateIso || normalizeKey_(rawDate);
        if (!nameKey || !dateKey) return;
        knownTitleDate.add(`${nameKey}|${dateKey}`);
        const imageId = driveImageIdFromUrl_(cellText_(values, layout.columns.imagen));
        if (imageId) knownImageDate.add(`${imageId}|${dateKey}`);
      });
    }

    const posterMap = getUpcomingEventPosterMap_();
    const startAt = Utilities.parseDate(from, timeZone, "yyyy-MM-dd");
    const calendarEvents = calendar.getEvents(startAt, new Date());
    calendarEvents.forEach((event) => {
      const endTime = event.getEndTime();
      if (!(endTime instanceof Date) || Number.isNaN(endTime.getTime())) return;
      const lastMoment = new Date(endTime.getTime() - (event.isAllDayEvent() ? 1 : 0));
      const endDate = Utilities.formatDate(lastMoment, timeZone, "yyyy-MM-dd");
      if (!endDate || endDate >= today) return;

      const title = String(event.getTitle() || "").trim();
      if (!title) return;
      const eventDate = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
      const titleKey = `${normalizeKey_(title)}|${eventDate}`;
      const metadata = parseCalendarEventDescription_(event.getDescription());
      const posterUrl = normalizeDriveImageUrl_(posterMap[event.getId()] || metadata.posterUrl);
      const imageId = driveImageIdFromUrl_(posterUrl);
      const imageKey = imageId ? `${imageId}|${eventDate}` : "";
      if (knownTitleDate.has(titleKey) || (imageKey && knownImageDate.has(imageKey))) {
        result.existentes += 1;
        return;
      }

      try {
        const categories = metadata.categories.filter((category) => EVENT_CATEGORIES.indexOf(category) >= 0);
        const row = new Array(layout.lastColumn).fill("");
        row[layout.columns.nombre] = title;
        row[layout.columns.fecha] = formatEventDate_(eventDate);
        row[layout.columns.lugar] = String(event.getLocation() || "").trim();
        row[layout.columns.descripcion] = metadata.description;
        row[layout.columns.categoria] = (categories.length ? categories : ["Actividades del semillero"]).join(", ");
        row[layout.columns.imagen] = posterUrl;
        const rowNumber = Math.max(layout.sheet.getLastRow() + 1, layout.firstDataRow);
        const range = layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn);
        range.setNumberFormat("@");
        range.setValues([row]);
        knownTitleDate.add(titleKey);
        if (imageKey) knownImageDate.add(imageKey);
        result.creados += 1;
      } catch (error) {
        const message = `${title}: ${error.message || String(error)}`;
        result.errores.push(message);
        console.error(`No se pudo copiar el evento finalizado a la hoja de vida: ${message}`, error);
      }
    });

    if (!result.errores.length) properties.setProperty(EVENT_ARCHIVE_START_KEY, today);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }

  Logger.log(`Eventos finalizados copiados a la hoja de vida: ${result.creados}; ya existentes: ${result.existentes}; errores: ${result.errores.length}.`);
  if (result.creados > 0) {
    getSpreadsheet_().toast(`${result.creados} evento(s) finalizado(s) copiado(s) a la hoja de vida.`, "Cúmulo", 6);
  }
  return result;
}

function authorizeCalendarAccess() {
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario público de Cúmulo Bogotá.");
  Logger.log(`Acceso autorizado al calendario: ${calendar.getName()}`);
}

function authorizeDriveAccess() {
  const folderNames = Object.keys(DRIVE_IMAGE_FOLDERS).map((sheetName) => {
    const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS[sheetName]);
    return folder.getName();
  });
  Logger.log(`Acceso autorizado a carpetas de imágenes: ${folderNames.join(", ")}`);
  return folderNames;
}

function getUpcomingEventPosterSheet_() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(UPCOMING_EVENT_SHEET_NAME);
  if (!sheet) {
    const legacySheet = spreadsheet.getSheetByName("eventosProximos");
    if (legacySheet) {
      legacySheet.setName(UPCOMING_EVENT_SHEET_NAME);
      sheet = legacySheet;
    }
  }
  if (!sheet) sheet = spreadsheet.insertSheet(UPCOMING_EVENT_SHEET_NAME);
  let headers = sheet.getLastColumn()
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_)
    : [];
  if (headers.length === 1 && !headers[0]) headers = [];
  UPCOMING_EVENT_HEADERS.forEach((header) => {
    const key = normalizeHeader_(header);
    if (headers.indexOf(key) >= 0) return;
    headers.push(key);
    sheet.getRange(1, headers.length).setNumberFormat("@").setValue(header);
  });
  return {
    sheet,
    headers,
    columns: Object.fromEntries(headers.map((header, index) => [header, index]))
  };
}

function getUpcomingEventPosterMap_() {
  const layout = getUpcomingEventPosterSheet_();
  const posterMap = {};
  const spreadsheet = getSpreadsheet_();
  const legacy = spreadsheet.getSheetByName("eventosProximos");
  const sheets = [];
  if (legacy && legacy.getSheetId() !== layout.sheet.getSheetId()) sheets.push(legacy);
  sheets.push(layout.sheet);
  sheets.forEach((sheet) => {
    const lastRow = sheet.getLastRow();
    if (lastRow < 2 || sheet.getLastColumn() < 1) return;
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
    const idColumn = headers.indexOf("idevento");
    const imageColumn = headers.indexOf("imagen");
    if (idColumn < 0 || imageColumn < 0) return;
    const rows = sheet.getRange(2, 1, lastRow - 1, headers.length).getDisplayValues();
    rows.forEach((row) => {
      const eventId = cellText_(row, idColumn);
      const imageUrl = cellText_(row, imageColumn);
      if (eventId && imageUrl && !posterMap[eventId]) posterMap[eventId] = normalizeDriveImageUrl_(imageUrl);
    });
  });
  return posterMap;
}

function syncUpcomingCalendarSheet_(events) {
  const layout = getUpcomingEventPosterSheet_();
  const columns = layout.columns;
  const rows = events.map((event) => {
    const row = new Array(layout.headers.length).fill("");
    row[columns.idevento] = event.eventId;
    row[columns.titulo] = event.title;
    row[columns.fecha] = event.eventDate;
    row[columns.hora] = event.allDay
      ? ""
      : Utilities.formatDate(new Date(event.startTime), Session.getScriptTimeZone(), "HH:mm");
    row[columns.horafin] = event.allDay
      ? ""
      : Utilities.formatDate(new Date(event.endTime), Session.getScriptTimeZone(), "HH:mm");
    row[columns.lugar] = event.location;
    row[columns.categorias] = event.categories.join(", ");
    row[columns.descripcion] = event.description;
    row[columns.cupos] = event.cupos == null ? "" : event.cupos;
    row[columns.imagen] = event.posterUrl;
    return row;
  });
  const trimValues = (values) => values.map((value) => String(value == null ? "" : value).trim());
  const normalizedRows = rows.map(trimValues);
  const lastRow = layout.sheet.getLastRow();
  const existingRows = lastRow > 1
    ? layout.sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues().map(trimValues)
    : [];
  const unchanged = existingRows.length === normalizedRows.length &&
    normalizedRows.every((row, rowIndex) => row.every((value, columnIndex) => value === existingRows[rowIndex][columnIndex]));
  if (unchanged) return events;
  if (lastRow > 1) {
    layout.sheet.getRange(2, 1, lastRow - 1, layout.headers.length).clearContent();
  }
  if (rows.length) {
    const range = layout.sheet.getRange(2, 1, rows.length, layout.headers.length);
    range.setNumberFormat("@");
    range.setValues(rows);
  }
  return events;
}

function getEventsFromLayout_(layout) {
  const lastRow = layout.sheet.getLastRow();
  if (lastRow < layout.firstDataRow) return [];
  const rows = layout.sheet
    .getRange(layout.firstDataRow, 1, lastRow - layout.firstDataRow + 1, layout.lastColumn)
    .getDisplayValues();

  return rows
    .map((values, index) => {
      const nombre = cellText_(values, layout.columns.nombre);
      const fechaTexto = cellText_(values, layout.columns.fecha);
      const categorias = parseEventCategories_(cellText_(values, layout.columns.categoria));
      if (!nombre || !fechaTexto || !categorias.length) return null;
      const imagen = layout.columns.imagen >= 0 ? cellText_(values, layout.columns.imagen) : "";
      return {
        nombre,
        fechaTexto,
        lugar: cellText_(values, layout.columns.lugar),
        categorias,
        imagen: normalizeDriveImageUrl_(imagen),
        descripcion: cellText_(values, layout.columns.descripcion),
        fotos: cellText_(values, layout.columns.fotos),
        carpetaDrive: cellText_(values, layout.columns.carpetaDrive),
        _row: layout.firstDataRow + index
      };
    })
    .filter(Boolean);
}

function getEventSheet_() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(EVENT_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === EVENT_SHEET_NAME);
  }
  if (!sheet) {
    throw new Error(`No existe la pestaña "${EVENT_SHEET_NAME}" en la hoja de cálculo.`);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, EVENT_HEADERS.length).setValues([EVENT_HEADERS]);
  }
  return sheet;
}

function getEventLayout_(sheet) {
  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  const scanRows = Math.min(Math.max(sheet.getLastRow(), 1), 10);
  const candidateRows = sheet.getRange(1, 1, scanRows, lastColumn).getDisplayValues();
  let headerRow = -1;
  let headers = [];
  for (let index = 0; index < candidateRows.length; index += 1) {
    const normalized = candidateRows[index].map(normalizeHeader_);
    const hasName = normalized.includes("nombre");
    const hasDate = normalized.includes("fecha") || normalized.includes("fechatexto") || normalized.includes("fecha_texto");
    const hasCategory = normalized.includes("categorias") || normalized.includes("categoria");
    if (hasName && hasDate && hasCategory) {
      headerRow = index + 1;
      headers = normalized;
      break;
    }
  }
  if (headerRow === -1) {
    throw new Error("La pestaña eventos debe tener encabezados nombre, fecha, lugar, descripcion, categorias e imagen.");
  }

  const findColumn = (aliases) => {
    for (let index = 0; index < aliases.length; index += 1) {
      const column = headers.indexOf(aliases[index]);
      if (column >= 0) return column;
    }
    return -1;
  };
  const columns = {
    nombre: findColumn(["nombre"]),
    fecha: findColumn(["fecha", "fechatexto", "fecha_texto"]),
    lugar: findColumn(["lugar", "ciudad"]),
    descripcion: findColumn(["descripcion", "descripcion_evento"]),
    categoria: findColumn(["categorias", "categoria"]),
    imagen: findColumn(["imagen", "imagen_url"]),
    fotos: findColumn(["fotos", "imagenes", "imagenes_adicionales"]),
    carpetaDrive: findColumn(["carpetadrive", "carpeta_drive", "carpeta_de_drive"])
  };
  if (columns.lugar < 0 || columns.descripcion < 0) {
    throw new Error("La pestaña eventos debe incluir las columnas lugar y descripcion.");
  }
  return {
    sheet,
    lastColumn,
    headerRow,
    firstDataRow: headerRow + 1,
    columns
  };
}

function getProfileSheet_() {
  const spreadsheet = getSpreadsheet_();
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function getSpreadsheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error("El Apps Script debe estar vinculado a la hoja de cálculo.");
  return spreadsheet;
}

function getFirstDataRow_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, PROFILE_HEADERS.length).setValues([PROFILE_HEADERS]);
    return 2;
  }

  const headerWidth = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, headerWidth)
    .getDisplayValues()[0]
    .map(normalizeHeader_);

  const nameIndex = headers.indexOf("nombre");
  const emailIndex = headers.indexOf("correo");
  if (nameIndex === -1 || emailIndex === -1) {
    throw new Error("Los encabezados deben ser nombre y correo en las columnas A y B.");
  }
  let phoneIndex = headers.indexOf("telefono");
  if (phoneIndex === -1) {
    phoneIndex = headers.length;
    sheet.getRange(1, phoneIndex + 1).setNumberFormat("@").setValue("telefono");
    headers.push("telefono");
  }

  const needsMigration = nameIndex !== 0 || emailIndex !== 1 || phoneIndex !== 2 || headerWidth > PROFILE_HEADERS.length;
  if (!needsMigration) return 2;

  const sourceWidth = Math.max(headerWidth, headers.length);
  const oldRows = lastRow >= 2
    ? sheet.getRange(2, 1, lastRow - 1, sourceWidth).getDisplayValues()
    : [];
  const profiles = oldRows
    .map((values) => [
      String(values[nameIndex] || "").trim(),
      normalizeEmail_(values[emailIndex]),
      String(values[phoneIndex] || "").trim()
    ])
    .filter((values) => values[1]);

  sheet.clearContents();
  sheet.getRange(1, 1, 1, PROFILE_HEADERS.length).setValues([PROFILE_HEADERS]);
  if (profiles.length) {
    const range = sheet.getRange(2, 1, profiles.length, PROFILE_HEADERS.length);
    range.setNumberFormat("@");
    range.setValues(profiles);
  }
  return 2;
}

function formatEventDate_(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value == null ? "" : value).trim());
  if (!match) throw new Error("Selecciona una fecha válida.");
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error("Selecciona una fecha válida.");
  }
  return `${day} de ${EVENT_MONTHS[month - 1]} de ${year}`;
}

function cellText_(values, column) {
  if (column < 0 || column >= values.length) return "";
  return String(values[column] == null ? "" : values[column]).trim();
}

function normalizeHeader_(value) {
  return String(value == null ? "" : value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_");
}

function normalizeKey_(value) {
  return String(value == null ? "" : value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function resolveEventCategory_(value) {
  const text = String(value == null ? "" : value).trim();
  if (!text) return "";
  const key = normalizeKey_(text);
  if (EVENT_CATEGORY_ALIASES[key]) return EVENT_CATEGORY_ALIASES[key];
  const direct = EVENT_CATEGORIES.find((category) => normalizeKey_(category) === key);
  return direct || text;
}

function parseEventCategories_(value) {
  const rawValues = Array.isArray(value) ? value : [value];
  const categories = [];
  rawValues.forEach((raw) => {
    String(raw == null ? "" : raw).split(/[,;\n]+/).forEach((part) => {
      const resolved = resolveEventCategory_(part);
      if (resolved && categories.indexOf(resolved) < 0) categories.push(resolved);
    });
  });
  return categories;
}

function parseEventCapacity_(value) {
  const raw = String(value == null ? "" : value).trim();
  if (!raw) throw new Error("Indica el número de cupos disponibles.");
  if (!/^\d+$/.test(raw)) throw new Error("El número de cupos disponibles debe ser un entero mayor que cero.");
  const cupos = Number(raw);
  if (!Number.isSafeInteger(cupos) || cupos < 1) {
    throw new Error("El número de cupos disponibles debe ser un entero mayor que cero.");
  }
  return cupos;
}

function normalizeText_(value, maxLength, label) {
  const text = String(value == null ? "" : value).trim();
  if (!text) throw new Error(`El campo ${label} es obligatorio.`);
  if (text.length > maxLength) throw new Error(`El campo ${label} supera el máximo de ${maxLength} caracteres.`);
  return text;
}

function normalizeEmail_(value) {
  return String(value == null ? "" : value).trim().toLowerCase();
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function jsonOutput_(payload, callback) {
  const json = JSON.stringify(payload);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(`${callback}(${json});`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

const AFICHES_TITULOS_SINGULAR = {
  "conferencia": "Conferencia",
  "conferencias": "Conferencia",
  "charla": "Charla",
  "charlas": "Charla",
  "taller": "Taller",
  "talleres": "Taller",
  "astrocine": "Astrocine",
  "astrolectura": "Astrolectura",
  "astrolecturas": "Astrolectura",
  "capacitacion": "Capacitación",
  "capacitaciones": "Capacitación",
  "evento": "Evento",
  "eventos": "Evento",
  "festival": "Festival",
  "visita": "Visita",
  "visitas": "Visita",
  "domo": "Domo",
  "observacion": "Observación",
  "observaciones": "Observación",
  "juego": "Juego",
  "juegos": "Juego",
  "concurso": "Concurso",
  "concursos": "Concurso",
  "divulgacion": "Divulgación"
};

function aficheTituloDesdeCarpeta_(folderName) {
  const raw = String(folderName || "").trim();
  const key = normalizeKey_(raw);
  if (AFICHES_TITULOS_SINGULAR[key]) return AFICHES_TITULOS_SINGULAR[key];
  let singular = raw;
  if (/[aeiou]nces$/i.test(singular)) singular = singular.replace(/ces$/i, "z");
  else if (/es$/i.test(singular) && singular.length > 3) singular = singular.slice(0, -2);
  else if (/s$/i.test(singular) && singular.length > 2) singular = singular.slice(0, -1);
  return singular.charAt(0).toUpperCase() + singular.slice(1);
}

function aficheFechaDesdeNombre_(name) {
  const text = String(name || "");
  const match = /(\d{4})[-_](\d{2})[-_](\d{2})/.exec(text);
  if (!match) return "";
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  try {
    formatEventDate_(iso);
    return iso;
  } catch (error) {
    return "";
  }
}

function aficheNombreDestino_(fileName, folderName) {
  const base = String(fileName || "").replace(/\.[^.]+$/, "");
  const slug = driveImageSlug_(folderName);
  const suffix = `_${slug}`;
  const baseWithoutSuffix = base.toLowerCase().endsWith(suffix)
    ? base.slice(0, base.length - suffix.length)
    : base;
  return `${baseWithoutSuffix}${suffix}.webp`;
}

function afichesListar() {
  const root = DriveApp.getFolderById(AFICHES_FOLDER_ID);
  const items = [];
  const visit = (folder, folderName) => {
    const files = folder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;
      const name = file.getName();
      const mimeType = String(file.getMimeType() || "");
      if (!/^image\//i.test(mimeType) && !/\.(?:webp|png|jpe?g|gif|avif|bmp)$/i.test(name)) continue;
      const fileFolderName = folderName || folder.getName();
      const targetName = aficheNombreDestino_(name, fileFolderName);
      const date = aficheFechaDesdeNombre_(name) ||
        Utilities.formatDate(file.getDateCreated(), Session.getScriptTimeZone(), "yyyy-MM-dd");
      items.push({
        id: file.getId(),
        name,
        mimeType,
        folderName: fileFolderName,
        targetName,
        date,
        needsConversion: mimeType !== "image/webp" || !/\.webp$/i.test(name)
      });
    }
    const subfolders = folder.getFolders();
    while (subfolders.hasNext()) {
      const subfolder = subfolders.next();
      if (subfolder.isTrashed()) continue;
      visit(subfolder, folderName || subfolder.getName());
    }
  };
  visit(root, "");
  items.sort((a, b) => a.folderName.localeCompare(b.folderName) || a.name.localeCompare(b.name));
  return items;
}

function afichesLeerBase64(fileId) {
  const file = DriveApp.getFileById(String(fileId || "").trim());
  const blob = file.getBlob();
  return {
    base64: Utilities.base64Encode(blob.getBytes()),
    mimeType: String(blob.getContentType() || file.getMimeType() || "")
  };
}

function afichesProcesar(payload) {
  const fileId = String(payload && payload.fileId || "").trim();
  if (!fileId) throw new Error("Falta el archivo del afiche.");
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const oldFile = DriveApp.getFileById(fileId);
    if (oldFile.isTrashed()) throw new Error("El archivo del afiche ya no existe.");
    const parents = oldFile.getParents();
    const parent = parents.hasNext() ? parents.next() : DriveApp.getFolderById(AFICHES_FOLDER_ID);
    const folderName = String(payload.folderName || "").trim();
    if (!folderName) throw new Error("No se pudo identificar la carpeta del afiche.");
    const targetName = aficheNombreDestino_(oldFile.getName(), folderName);
    const imageBase64 = String(payload.imageBase64 || "");
    let file = oldFile;
    let converted = false;
    if (imageBase64) {
      const bytes = Utilities.base64Decode(imageBase64);
      if (bytes.length < 12) throw new Error("La imagen WebP está vacía.");
      const header = bytes.slice(0, 4).concat(bytes.slice(8, 12))
        .map((byte) => String.fromCharCode((byte + 256) % 256))
        .join("");
      if (header !== "RIFFWEBP") throw new Error("El navegador no generó un WebP válido.");
      const existing = parent.getFilesByName(targetName);
      let existingFile = null;
      while (existing.hasNext()) {
        const candidate = existing.next();
        if (!candidate.isTrashed() && candidate.getId() !== oldFile.getId()) {
          existingFile = candidate;
          break;
        }
      }
      if (existingFile) {
        file = existingFile;
      } else {
        file = parent.createFile(Utilities.newBlob(bytes, "image/webp", targetName));
        converted = true;
      }
    } else if (oldFile.getMimeType() !== "image/webp") {
      throw new Error("El archivo no es WebP y no se recibió una versión convertida.");
    } else if (oldFile.getName() !== targetName) {
      oldFile.setName(targetName);
    }
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const date = String(payload.date || "").trim() || aficheFechaDesdeNombre_(oldFile.getName()) ||
      Utilities.formatDate(file.getDateCreated(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    const title = aficheTituloDesdeCarpeta_(folderName);
    const sheetResult = afichesGuardarFichaEvento_(file, oldFile, title, date);
    if (converted && oldFile.getId() !== file.getId()) oldFile.setTrashed(true);
    return {
      ok: true,
      fileName: file.getName(),
      url: driveImageUrl_(file),
      title,
      date,
      created: sheetResult.created,
      updated: sheetResult.updated,
      row: sheetResult.row
    };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function afichesGuardarFichaEvento_(file, oldFile, title, date) {
  const layout = getEventLayout_(getEventSheet_());
  if (layout.columns.imagen < 0) {
    layout.columns.imagen = layout.lastColumn;
    layout.lastColumn += 1;
    layout.sheet.getRange(layout.headerRow, layout.lastColumn).setNumberFormat("@").setValue("imagen");
  }
  const sheet = layout.sheet;
  const newId = file.getId();
  const oldId = oldFile ? oldFile.getId() : "";
  const newUrl = driveImageUrl_(file);
  const lastRow = sheet.getLastRow();
  const rows = lastRow >= layout.firstDataRow
    ? sheet.getRange(layout.firstDataRow, 1, lastRow - layout.firstDataRow + 1, Math.max(layout.lastColumn, layout.lastColumn)).getDisplayValues()
    : [];
  let updated = false;
  let row = 0;
  rows.forEach((values, index) => {
    const rowNumber = layout.firstDataRow + index;
    const imageValue = cellText_(values, layout.columns.imagen);
    const imageId = driveImageIdFromUrl_(imageValue);
    const matches = imageId
      ? (imageId === newId || (oldId && imageId === oldId))
      : normalizeKey_(imageValue) === normalizeKey_(file.getName());
    if (!matches) return;
    if (imageValue !== newUrl) {
      const cell = sheet.getRange(rowNumber, layout.columns.imagen + 1);
      cell.setNumberFormat("@");
      cell.setValue(newUrl);
    }
    updated = true;
    row = rowNumber;
  });
  if (updated) return { created: false, updated: true, row };
  const fechaTexto = formatEventDate_(date);
  const rowValues = new Array(layout.lastColumn).fill("");
  rowValues[layout.columns.nombre] = title;
  rowValues[layout.columns.fecha] = fechaTexto;
  rowValues[layout.columns.lugar] = "Observatorio Astronómico Nacional, Bogotá";
  rowValues[layout.columns.descripcion] = "";
  rowValues[layout.columns.categoria] = "Actividades del semillero";
  rowValues[layout.columns.imagen] = newUrl;
  const rowNumber = Math.max(sheet.getLastRow() + 1, layout.firstDataRow);
  const range = sheet.getRange(rowNumber, 1, 1, layout.lastColumn);
  range.setNumberFormat("@");
  range.setValues([rowValues]);
  return { created: true, updated: false, row: rowNumber };
}

function convertirAfichesYCrearFichas() {
  const html = HtmlService.createHtmlOutput(afichesHerramientaHtml_())
    .setWidth(560)
    .setHeight(640);
  SpreadsheetApp.getUi().showModalDialog(html, "Convertir afiches y crear fichas");
}

function afichesHerramientaHtml_() {
  return `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<style>
  body { margin: 0; padding: 18px; font-family: Arial, sans-serif; background: #0b1024; color: #e5e7f5; }
  h1 { margin: 0 0 8px; font-size: 1.1rem; }
  p { margin: 0 0 10px; font-size: 0.86rem; color: #b8c0de; }
  .bar { height: 10px; border-radius: 99px; background: #1b2445; overflow: hidden; margin: 10px 0; }
  .bar__fill { height: 100%; width: 0; background: #6366f1; transition: width 0.2s ease; }
  button { padding: 0.65rem 1.2rem; border: 0; border-radius: 99px; background: #6366f1; color: #fff; font-weight: 700; cursor: pointer; }
  button:disabled { opacity: 0.5; cursor: default; }
  ul { margin: 10px 0 0; padding: 0 0 0 18px; max-height: 220px; overflow-y: auto; font-size: 0.8rem; }
  li { margin-bottom: 3px; }
  .is-error { color: #fca5a5; }
  .is-ok { color: #86efac; }
</style>
</head>
<body>
  <h1>Convertir afiches y crear fichas</h1>
  <p id="summary">Leyendo la carpeta de afiches...</p>
  <div class="bar"><div class="bar__fill" id="fill"></div></div>
  <p id="status">Preparando...</p>
  <button id="start" type="button" disabled>Iniciar</button>
  <ul id="log"></ul>
  <script>
    var items = [];
    var running = false;
    var summary = document.getElementById('summary');
    var statusEl = document.getElementById('status');
    var fill = document.getElementById('fill');
    var logEl = document.getElementById('log');
    var startBtn = document.getElementById('start');

    function addLog(text, className) {
      var li = document.createElement('li');
      li.textContent = text;
      if (className) li.className = className;
      logEl.appendChild(li);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function callServer(name, args) {
      return new Promise(function (resolve, reject) {
        var runner = google.script.run.withSuccessHandler(resolve).withFailureHandler(function (error) {
          reject(new Error(error && error.message ? error.message : 'Error desconocido'));
        });
        runner[name].apply(runner, args || []);
      });
    }

    function blobToBase64(blob) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () {
          var result = String(reader.result || '');
          resolve(result.slice(result.indexOf(',') + 1));
        };
        reader.onerror = function () { reject(new Error('No se pudo leer el WebP generado.')); };
        reader.readAsDataURL(blob);
      });
    }

    function convertToWebpBase64(base64, mimeType) {
      return new Promise(function (resolve, reject) {
        var image = new Image();
        image.onload = function () {
          try {
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, image.naturalWidth || image.width);
            canvas.height = Math.max(1, image.naturalHeight || image.height);
            var context = canvas.getContext('2d');
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(function (blob) {
              if (!blob || blob.type !== 'image/webp') {
                reject(new Error('El navegador no pudo generar WebP.'));
                return;
              }
              blobToBase64(blob).then(resolve).catch(reject);
            }, 'image/webp', 0.9);
          } catch (error) {
            reject(error);
          }
        };
        image.onerror = function () { reject(new Error('No se pudo abrir la imagen original.')); };
        image.src = 'data:' + (mimeType || 'image/png') + ';base64,' + base64;
      });
    }

    async function processItem(item) {
      var payload = {
        fileId: item.id,
        folderName: item.folderName,
        date: item.date
      };
      if (item.needsConversion && item.mimeType !== 'image/webp') {
        var source = await callServer('afichesLeerBase64', [item.id]);
        payload.imageBase64 = await convertToWebpBase64(source.base64, source.mimeType || item.mimeType);
      }
      return callServer('afichesProcesar', [payload]);
    }

    async function start() {
      if (running) return;
      running = true;
      startBtn.disabled = true;
      logEl.innerHTML = '';
      var total = items.length;
      var done = 0;
      var created = 0;
      var updated = 0;
      var errors = 0;
      statusEl.textContent = 'Procesando 1 de ' + total + '...';
      for (var index = 0; index < items.length; index += 1) {
        var item = items[index];
        statusEl.textContent = 'Procesando ' + (index + 1) + ' de ' + total + ': ' + item.name;
        try {
          var result = await processItem(item);
          if (result.created) created += 1;
          if (result.updated) updated += 1;
          addLog((result.created ? 'Ficha creada: ' : 'Ficha actualizada: ') + result.fileName, 'is-ok');
        } catch (error) {
          errors += 1;
          addLog('Error con ' + item.name + ': ' + (error.message || error), 'is-error');
        }
        done += 1;
        fill.style.width = (total ? Math.round(done * 100 / total) : 100) + '%';
      }
      running = false;
      startBtn.disabled = false;
      startBtn.textContent = 'Volver a revisar';
      statusEl.textContent = 'Terminado: ' + done + ' afiches procesados, ' + created + ' fichas creadas, ' + updated + ' actualizadas, ' + errors + ' errores.';
    }

    startBtn.addEventListener('click', function () {
      if (startBtn.textContent === 'Volver a revisar') {
        startBtn.disabled = true;
        startBtn.textContent = 'Iniciar';
        logEl.innerHTML = '';
        callServer('afichesListar', []).then(onList).catch(onListError);
        return;
      }
      start();
    });

    function onList(list) {
      items = list || [];
      var pending = items.filter(function (item) { return item.needsConversion; }).length;
      summary.textContent = items.length + ' afiches encontrados en la carpeta (afiches y subcarpetas). ' + pending + ' requieren conversión a WebP.';
      statusEl.textContent = items.length ? 'Listo para procesar.' : 'No se encontraron imágenes en la carpeta de afiches.';
      startBtn.disabled = !items.length;
    }

    function onListError(error) {
      summary.textContent = 'No se pudo leer la carpeta de afiches.';
      statusEl.textContent = error && error.message ? error.message : 'Error desconocido';
    }

    callServer('afichesListar', []).then(onList).catch(onListError);
  </script>
</body>
</html>`;
}
