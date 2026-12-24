const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["nombre", "correo"];
const EVENT_SHEET_NAME = "eventos";
const EVENT_HEADERS = ["nombre", "fecha", "lugar", "descripcion", "categorias", "imagen", "fotos", "carpetaDrive"];
const DEFAULT_EVENT_IMAGE = "assets/img/eventos/charla.webp";
const EVENT_MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];
const EVENT_CATEGORIES = [
  "Festival",
  "Conferencias",
  "Talleres",
  "Eventos astronómicos",
  "Visitas a colegios",
  "Visitas a universidades",
  "Domo planetario",
  "Actividades del semillero",
  "Astrolecturas",
  "Capacitaciones",
  "Astrocine",
  "Juegos y concursos"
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
  "visita a colegio": "Visitas a colegios",
  "visitas a colegio": "Visitas a colegios",
  "visitas a colegios": "Visitas a colegios",
  "colegio": "Visitas a colegios",
  "visita a universidad": "Visitas a universidades",
  "visitas a universidad": "Visitas a universidades",
  "visitas a universidades": "Visitas a universidades",
  "visita": "Visitas a universidades",
  "domo": "Domo planetario",
  "domo planetario": "Domo planetario",
  "actividades del semillero": "Actividades del semillero",
  "astrolecturas": "Astrolecturas",
  "capacitaciones": "Capacitaciones",
  "astrocine": "Astrocine",
  "juegos y concursos": "Juegos y concursos"
};

function doGet(e) {
  const callback = String(e && e.parameter && e.parameter.callback || "");
  try {
    const action = String(e && e.parameter && e.parameter.action || "get").trim().toLowerCase();
    if (action === "events" || action === "eventos") {
      return jsonOutput_({ ok: true, eventos: getEvents_() }, callback);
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
        correo: normalizeEmail_(row[1])
      }
    }, callback);
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || "No se pudo consultar el perfil." }, callback);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const payload = JSON.parse(e && e.postData && e.postData.contents || "{}");
    const action = String(payload.action || "").trim().toLowerCase();
    if (action === "upsert") return jsonOutput_(upsertProfile_(payload, lock));
    if (action === "addevent" || action === "add_event") return jsonOutput_(addEvent_(payload, lock));
    throw new Error("Acción POST no válida.");
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || "No se pudo guardar la información." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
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

  const profileRange = sheet.getRange(rowNumber, 1, 1, PROFILE_HEADERS.length);
  profileRange.setNumberFormat("@");
  profileRange.setValues([[username, email]]);

  return {
    ok: true,
    profile: {
      nombre: username,
      correo: email
    }
  };
}

function addEvent_(payload, lock) {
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
  row[layout.columns.imagen] = DEFAULT_EVENT_IMAGE;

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
      imagen: DEFAULT_EVENT_IMAGE,
      descripcion
    }
  };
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

function getEvents_() {
  return getEventsFromLayout_(getEventLayout_(getEventSheet_()));
}

function getEventsFromLayout_(layout) {
  const lastRow = layout.sheet.getLastRow();
  if (lastRow < layout.firstDataRow) return [];
  const rows = layout.sheet
    .getRange(layout.firstDataRow, 1, lastRow - layout.firstDataRow + 1, layout.lastColumn)
    .getDisplayValues();

  return rows
    .map((values) => {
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
        imagen: imagen || DEFAULT_EVENT_IMAGE,
        descripcion: cellText_(values, layout.columns.descripcion),
        fotos: cellText_(values, layout.columns.fotos),
        carpetaDrive: cellText_(values, layout.columns.carpetaDrive)
      };
    })
    .filter(Boolean);
}

function getEventSheet_() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(EVENT_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === EVENT_SHEET_NAME);
  }
  if (!sheet) {
    throw new Error('No existe la pestaña "eventos" en la hoja de cálculo.');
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

  const lastColumn = Math.max(sheet.getLastColumn(), PROFILE_HEADERS.length);
  const headers = sheet.getRange(1, 1, 1, lastColumn)
    .getDisplayValues()[0]
    .map(normalizeHeader_);

  if (headers[0] === PROFILE_HEADERS[0] && headers[1] === PROFILE_HEADERS[1]) {
    return 2;
  }

  const nameIndex = headers.indexOf("nombre");
  const emailIndex = headers.indexOf("correo");
  if (nameIndex === -1 || emailIndex === -1) {
    throw new Error("Los encabezados deben ser nombre y correo en las columnas A y B.");
  }

  const oldRows = lastRow >= 2
    ? sheet.getRange(2, 1, lastRow - 1, lastColumn).getDisplayValues()
    : [];
  const profiles = oldRows
    .map((values) => [String(values[nameIndex] || "").trim(), normalizeEmail_(values[emailIndex])])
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
