const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["nombre", "correo"];
const EVENT_SHEET_NAME = "eventos";
const EVENT_HEADERS = ["nombre", "fecha", "lugar", "descripcion", "categorias", "imagen", "fotos", "carpetaDrive"];
const CONTENT_SHEETS = {
  actividades: "actividades",
  youtube: "youtube",
  astrochaza: "astrochaza",
  admins: "admins"
};
const ADMIN_SESSION_TTL_SECONDS = 21600;
const DEFAULT_EVENT_IMAGE = "assets/img/eventos/charla.webp";
const DEFAULT_ACTIVITY_IMAGE = "assets/img/actividades/charlas-astronomia.webp";
const DEFAULT_PRODUCT_IMAGE = "assets/img/astrochaza/astronauta-3d-normal.webp";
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
    if (action === "content") {
      const sheetName = normalizeKey_(e.parameter.sheet);
      return jsonOutput_({ ok: true, data: getContentSheetData_(sheetName) }, callback);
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
        correo: normalizeEmail_(row[1])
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
    if (action === "addevent" || action === "add_event") return jsonOutput_(addEvent_(payload, lock));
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
        imagen: String(row.imagen || DEFAULT_ACTIVITY_IMAGE),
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
        fecha: String(row.fecha || ""),
        categoria: String(row.categoria || "Divulgación"),
        tipo: String(row.tipo || "Video"),
        _row: row._row
      }));
    return { videos };
  }
  if (sheetName === "astrochaza") {
    const Astrochaza = table.rows
      .filter((row) => row.nombre && row.precio !== "")
      .map((row) => ({
        id: String(row._row),
        nombre: String(row.nombre),
        precio: parsePrice_(row.precio),
        imagen: String(row.imagen || ""),
        descripcion: String(row.descripcion || ""),
        _row: row._row
      }));
    return { Astrochaza };
  }
  throw new Error("La hoja solicitada no es una hoja de contenido permitida.");
}

function getContentTable_(sheetName) {
  const actualName = CONTENT_SHEETS[sheetName];
  if (!actualName) throw new Error("La hoja solicitada no es una hoja de contenido permitida.");
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(actualName);
  if (!sheet) throw new Error(`No existe la pestaña "${actualName}".`);
  const lastColumn = sheet.getLastColumn();
  if (lastColumn < 1) throw new Error(`La pestaña "${actualName}" no tiene encabezados.`);
  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { sheet, headers, rows: [], firstDataRow: 2 };
  const values = sheet.getRange(2, 1, lastRow - 1, lastColumn).getDisplayValues();
  const rows = values.map((cells, rowIndex) => {
    const row = { _row: rowIndex + 2 };
    headers.forEach((header, index) => {
      if (header) row[header] = cells[index];
    });
    return row;
  }).filter((row) => Object.keys(row).some((key) => key !== "_row" && String(row[key] || "").trim()));
  return { sheet, headers, rows, firstDataRow: 2 };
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
    return appendVideoFromFeed_(payload.identity, updates);
  }
  const editableFields = {
    actividades: { titulo: "titulo", descripcion: "descripcion", duracion: "duracion" },
    youtube: { titulo: "titulo", fecha: "fecha", categoria: "categoria", tipo: "tipo" },
    astrochaza: { nombre: "nombre", precio: "precio", descripcion: "descripcion" },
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
    if (sheetName === "eventos") {
      const layout = getEventLayout_(getEventSheet_());
      sheet = layout.sheet;
      columns = layout.columns;
      lastRow = sheet.getLastRow();
    } else {
      const table = getContentTable_(sheetName);
      sheet = table.sheet;
      columns = Object.fromEntries(table.headers.map((header, index) => [header, index]));
      lastRow = sheet.getLastRow();
    }
    if (rowNumber > lastRow) throw new Error("La ficha ya no existe en la hoja.");
    requestedFields.forEach((field) => {
      const column = columns[fields[field]];
      if (column === undefined || column < 0) throw new Error(`Falta la columna ${fields[field]} en la hoja ${sheetName}.`);
      const value = validateContentField_(sheetName, field, updates[field]);
      const cell = sheet.getRange(rowNumber, column + 1);
      if (typeof value === "string") cell.setNumberFormat("@");
      cell.setValue(value);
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
      image: DEFAULT_ACTIVITY_IMAGE
    },
    astrochaza: {
      fields: { nombre: "nombre", precio: "precio", descripcion: "descripcion" },
      required: ["nombre", "precio", "descripcion"],
      image: DEFAULT_PRODUCT_IMAGE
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
    const requiredHeaders = Object.keys(schema.fields).map((field) => schema.fields[field]).concat("imagen");
    const missingHeaders = requiredHeaders.filter((header) => table.headers.indexOf(header) < 0);
    if (missingHeaders.length) throw new Error(`Faltan columnas en la pestaña ${sheetName}: ${missingHeaders.join(", ")}.`);
    const row = new Array(table.headers.length).fill("");
    requestedFields.forEach((field) => {
      const column = table.headers.indexOf(schema.fields[field]);
      row[column] = validateContentField_(sheetName, field, values[field]);
    });
    row[table.headers.indexOf("imagen")] = schema.image;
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
  if (sheetName === "eventos" && field === "categorias") {
    const categories = parseEventCategories_(value);
    const invalid = categories.filter((category) => EVENT_CATEGORIES.indexOf(category) < 0);
    if (!categories.length || invalid.length) throw new Error("Selecciona únicamente categorías válidas para el evento.");
    return categories.join(", ");
  }
  const limits = {
    titulo: 180, categoria: 100, descripcion: 4000, idealPara: 300, duracion: 120,
    fecha: 80, tipo: 30, nombre: 180, lugar: 200
  };
  const text = String(value == null ? "" : value).trim();
  const label = field === "idealPara" ? "Ideal para" : field;
  const requiredTextFields = ["titulo", "nombre", "fecha", "categoria", "tipo", "lugar"];
  if ((sheetName === "actividades" || sheetName === "astrochaza") && field === "descripcion") {
    requiredTextFields.push("descripcion");
  }
  if (!text && requiredTextFields.indexOf(field) >= 0) {
    throw new Error(`El campo ${label} es obligatorio.`);
  }
  const maxLength = limits[field] || 2000;
  if (text.length > maxLength) throw new Error(`El campo ${label} supera el máximo de ${maxLength} caracteres.`);
  if (sheetName === "youtube" && field === "categoria" && ["Conferencias", "Astrolecturas", "Divulgación"].indexOf(text) < 0) {
    throw new Error("La categoría de grabación no es válida.");
  }
  if (sheetName === "youtube" && field === "tipo" && ["Video", "Short"].indexOf(text) < 0) {
    throw new Error("El tipo de grabación no es válido.");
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

function appendVideoFromFeed_(rawId, updates) {
  const id = String(rawId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("La grabación no tiene un identificador de YouTube válido.");
  const allowed = ["titulo", "fecha", "categoria", "tipo"];
  if (Object.keys(updates).some((field) => allowed.indexOf(field) < 0)) throw new Error("Se intentó editar un campo no permitido.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table = getContentTable_("youtube");
    const row = new Array(table.headers.length).fill("");
    const values = Object.assign({ titulo: "Video de Cúmulo", fecha: "", categoria: "Divulgación", tipo: "Video" }, updates);
    const normalized = {
      id,
      titulo: validateContentField_("youtube", "titulo", values.titulo),
      fecha: String(values.fecha || "").trim(),
      categoria: validateContentField_("youtube", "categoria", values.categoria),
      tipo: validateContentField_("youtube", "tipo", values.tipo)
    };
    Object.keys(normalized).forEach((key) => {
      const column = table.headers.indexOf(key);
      if (column < 0) throw new Error(`Falta la columna ${key} en la hoja youtube.`);
      row[column] = normalized[key];
    });
    const rowNumber = Math.max(table.sheet.getLastRow() + 1, 2);
    const range = table.sheet.getRange(rowNumber, 1, 1, row.length);
    range.setNumberFormat("@");
    range.setValues([row]);
    return { ok: true, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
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
        imagen: imagen || DEFAULT_EVENT_IMAGE,
        descripcion: cellText_(values, layout.columns.descripcion),
        fotos: cellText_(values, layout.columns.fotos),
        carpetaDrive: cellText_(values, layout.columns.carpetaDrive),
        _row: layout.firstDataRow + index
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
