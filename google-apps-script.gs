const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["id", "nombre", "correo", "actualizado_en"];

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
    const row = rows.find((values) => normalizeEmail_(values[2]) === email);
    if (!row) return jsonOutput_({ ok: true, profile: null }, callback);

    return jsonOutput_({
      ok: true,
      profile: {
        id: row[0],
        nombre: row[1],
        correo: normalizeEmail_(row[2]),
        actualizado_en: row[3]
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
    const existingIndex = rows.findIndex((values) => normalizeEmail_(values[2]) === email);
    const rowNumber = existingIndex >= 0 ? firstDataRow + existingIndex : Math.max(lastRow + 1, firstDataRow);
    const id = existingIndex >= 0 && rows[existingIndex][0]
      ? String(rows[existingIndex][0])
      : Utilities.getUuid();
    const updatedAt = new Date().toISOString();

    const profileRange = sheet.getRange(rowNumber, 1, 1, PROFILE_HEADERS.length);
    profileRange.setNumberFormat("@");
    profileRange.setValues([[id, username, email, updatedAt]]);

    return jsonOutput_({
      ok: true,
      profile: {
        id: id,
        nombre: username,
        correo: email,
        actualizado_en: updatedAt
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
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, PROFILE_HEADERS.length).setValues([PROFILE_HEADERS]);
    return 2;
  }

  const headers = sheet.getRange(1, 1, 1, Math.max(PROFILE_HEADERS.length, sheet.getLastColumn()))
    .getDisplayValues()[0]
    .map(normalizeHeader_);
  const requiredHeaders = PROFILE_HEADERS.slice(0, 4);
  if (!requiredHeaders.every((header, index) => headers[index] === header)) {
    throw new Error("Los encabezados deben comenzar con id, nombre, correo y actualizado_en.");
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
