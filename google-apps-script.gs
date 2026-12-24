const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["nombre", "correo"];

function doGet(e) {
  const callback = String(e && e.parameter && e.parameter.callback || "");
  try {
    const action = String(e && e.parameter && e.parameter.action || "get").toLowerCase();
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
    if (String(payload.action || "").toLowerCase() !== "upsert") {
      throw new Error("Acción POST no válida.");
    }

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

    return jsonOutput_({
      ok: true,
      profile: {
        nombre: username,
        correo: email
      }
    });
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || "No se pudo guardar el perfil." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getProfileSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error("El Apps Script debe estar vinculado a la hoja de cálculo.");
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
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

function normalizeHeader_(value) {
  return String(value == null ? "" : value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_");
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
