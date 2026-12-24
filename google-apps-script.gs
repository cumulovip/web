const PROFILE_SPREADSHEET_ID = "1O8M6umC4RU6pJpSPOrW2BW6gzFb_AgGyAqdnldiCRMk";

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

    const rows = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, 3).getDisplayValues();
    const row = rows.find((values) => normalizeEmail_(values[1]) === email);
    if (!row) return jsonOutput_({ ok: true, profile: null }, callback);

    return jsonOutput_({
      ok: true,
      profile: {
        username: row[0],
        email: normalizeEmail_(row[1]),
        description: row[2]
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

    const username = normalizeText_(payload.username, 80, "nombre de usuario");
    const email = normalizeEmail_(payload.email);
    const description = normalizeText_(payload.description, 1000, "descripción");
    if (!isValidEmail_(email)) throw new Error("Ingresa un correo válido.");

    lock.waitLock(10000);
    const sheet = getProfileSheet_();
    const firstDataRow = getFirstDataRow_(sheet);
    const lastRow = sheet.getLastRow();
    const rows = lastRow >= firstDataRow
      ? sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, 3).getDisplayValues()
      : [];
    const existingIndex = rows.findIndex((values) => normalizeEmail_(values[1]) === email);
    const rowNumber = existingIndex >= 0 ? firstDataRow + existingIndex : Math.max(lastRow + 1, firstDataRow);

    const profileRange = sheet.getRange(rowNumber, 1, 1, 3);
    profileRange.setNumberFormat("@");
    profileRange.setValues([[username, email, description]]);

    return jsonOutput_({
      ok: true,
      profile: { username: username, email: email, description: description }
    });
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || "No se pudo guardar el perfil." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getProfileSheet_() {
  const spreadsheet = SpreadsheetApp.openById(PROFILE_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheets()[0];
  if (!sheet) throw new Error("La hoja de cálculo no tiene pestañas.");
  return sheet;
}

function getFirstDataRow_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 3).setValues([["Nombre de usuario", "Correo", "Descripción"]]);
    return 2;
  }

  const emailHeader = String(sheet.getRange(1, 2).getDisplayValue()).trim().toLowerCase();
  return emailHeader === "correo" || emailHeader === "email" ? 2 : 1;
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
