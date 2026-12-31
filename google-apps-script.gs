const SHEET_NAME = "perfiles";
const PROFILE_HEADERS = ["nombre", "correo", "telefono", "nombre_completo"];
const EVENT_SHEET_NAME = "hoja_de_vida";
const EVENT_HEADERS = ["nombre", "fecha", "ciudad", "lugar", "categoria", "subcategoria", "etiquetas", "descripcion", "imagen", "afiche", "fotos", "carpetaDrive"];
const UPCOMING_EVENT_SHEET_NAME = "eventos";
const UPCOMING_EVENT_HEADERS = ["idEvento", "titulo", "fecha", "hora", "horaFin", "ciudad", "lugar", "categoria", "subcategoria", "etiquetas", "descripcion", "cupos", "palabraClave", "imagen"];
const EVENT_TYPES = ["Eventos externos", "Actividades del semillero"];
const EVENT_SUBCATEGORY_MAP = {
  "Eventos externos": ["Conferencias", "Eventos astronómicos", "Festivales", "Visitas a colegios", "Visitas a universidades"],
  "Actividades del semillero": ["Astrolecturas", "Astrocine", "Conferencias", "Talleres", "Visitas a observatorios", "Observación por telescopio"]
};
const EVENT_TAGS = ["Galileo", "Atlas", "Apolo", "Domo", "Astrochaza", "Evento pago", "Dobson", "SvBony", "Invitaciones a eventos", "Viajes"];
const INSCRIPTION_SHEET_NAME = "inscripciones";
const INSCRIPTION_HEADERS = ["nombre", "correo", "telefono", "actividad", "fecha", "terminos"];
const ATTENDANCE_SHEET_NAME = "asistencias";
const ATTENDANCE_HEADERS = ["correo", "fecha", "actividad", "palabraClave", "Opiniones", "Aprendizajes"];
const POINTS_SHEET_NAME = "puntos";
const POINTS_HEADERS = ["fecha", "correo", "usuario", "accion", "puntos", "referencia", "detalle"];
const ABILITIES_SHEET_NAME = "habilidades";
const ABILITIES_HEADERS = ["correo", "habilidad"];
const REDEMPTION_CODES_SHEET_NAME = "codigos_canje";
const REDEMPTION_CODES_HEADERS = ["codigo", "correo", "usuario", "puntos", "detalle", "fecha", "expira", "usado", "fechauso", "admin"];
const QUIZ_RESPONSES_SHEET_NAME = "cuestionarios";
const QUIZ_RESPONSES_HEADERS = ["fecha", "correo", "usuario", "tipo", "referencia", "titulo", "palabras", "respuesta"];
const REDEMPTION_CODE_TTL_MS = 24 * 60 * 60 * 1000;

const POINT_RULES_SHEET_NAME = "reglas_puntos";
const CATEGORIES_SHEET_NAME = "categorias";
const POINT_RULES_CACHE_KEY = "cumulo_point_rules_v4";
const CATEGORIES_CACHE_KEY = "cumulo_categories_v2";

// La configuración funcional se obtiene de las hojas reglas_puntos y categorias.
// No mantener aquí catálogos, nombres de acciones ni valores de puntuación.
const NAVIGATION_SOCIAL_PREFIX = "social:";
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
const TREASURY_SPREADSHEET_ID = "1DiLPsYMqv1W87csd2GT_xUMr4h4pRkvdEFZd64lI0R0";
const TREASURY_SHEET_NAME = "viaticos";
const EVENT_DRIVE_MEDIA_ROOT_ID = "1rguIxLBTdVY82JgRCD7_yzS6qmL6_R_c";
const EVENT_DRIVE_MEDIA_CATEGORY_FOLDERS = {
  "Actividades del semillero": "1cJThF-SS121BYCmkUVb68Xd4BYBCwNU5",
  "Eventos externos": "1ZeV-WS8uG1hMCK4jNXmjyUgaXS3uhdZH"
};
const CONTENT_SHEETS = { actividades: "portafolio", youtube: "grabaciones", astrochaza: "productos", admins: "admins" };
const YOUTUBE_SHEET_NAME = "grabaciones";
const LEGACY_SHEET_RENAMES = [
  ["eventos", "hoja_de_vida"], ["actividades", "portafolio"], ["astrochaza", "productos"],
  ["youtube", "grabaciones"], ["calendario", "eventos"]
];
let legacySheetNamesChecked = false;
let pointRulesMigrationRunning = false;
const YOUTUBE_HEADERS = ["id", "titulo", "descripcion", "fecha", "categoria", "coleccion", "visualizaciones", "miniatura", "enlace", "duracion", "fecha_subida"];
const YOUTUBE_CATEGORIES = ["Conferencias", "Astrolecturas", "Domo", "VIP"];
const YOUTUBE_PLAYLISTS = [
  { categoria: "Conferencias", id: "PLZjIIckpV_cr1EC7rW2wH-6rA80LyMjA9" },
  { categoria: "Astrolecturas", id: "PLZjIIckpV_coFdRuz6HKXMyHWaMFwFc78" },
  { categoria: "VIP", coleccion: "Domo", id: "PLBM3_dFxXpoI", optional: true },
  { categoria: "VIP", id: "PLZX4-DA63WeI", optional: true }
];
const YOUTUBE_CHANNEL_ID = "UCJqcsfZ0hc9-4fkVA_ezvQQ";
const ADMIN_SESSION_TTL_SECONDS = 21600;
const EVENT_MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const YT_STATS_LAST_SYNC_KEY = "cumulo_youtube_stats_last_sync";
const CALENDAR_SHEET_SNAPSHOT_KEY = "cumulo_calendar_sheet_event_ids_v1";


// Las automatizaciones se instalan una sola vez desde el editor de Apps Script
// ejecutando instalarAutomatizacionesCumulo(). No se muestra menú al usuario.
function instalarAutomatizacionesCumulo() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();

  // Validar hojas y permisos antes de crear los disparadores.
  getYouTubeLayout_(getYouTubeSheet_());
  getUpcomingEventPosterSheet_();
  saveCalendarSheetSnapshot_(getUpcomingCalendarSheetEventIds_());
  try { migrarReglasPuntosCategorias_(); } catch (error) {}
  authorizeYouTubeApi_();
  authorizeCalendarAccess();

  const handlersToReplace = new Set([
    "sincronizacionYouTubeAutomatica",
    "actualizarYouTubeAlEditar",
    "sincronizarEventosCalendario",
    "archivarEventosFinalizados",
    "sincronizarCalendarioAlEditar",
    "sincronizarCalendarioAlCambiar",
    "actualizarReglasPuntosAlEditar"
  ]);
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (handlersToReplace.has(trigger.getHandlerFunction())) ScriptApp.deleteTrigger(trigger);
  });

  // YouTube: importar novedades/estadísticas periódicamente y publicar
  // cambios de título/descripción hechos en la hoja.
  ScriptApp.newTrigger("sincronizacionYouTubeAutomatica").timeBased().everyHours(6).create();
  ScriptApp.newTrigger("actualizarYouTubeAlEditar").forSpreadsheet(spreadsheet).onEdit().create();
  ScriptApp.newTrigger("actualizarReglasPuntosAlEditar").forSpreadsheet(spreadsheet).onEdit().create();

  // Calendar: recoger eventos periódicamente, además de enviar cambios
  // realizados en la hoja de eventos hacia Calendar.
  ScriptApp.newTrigger("sincronizarEventosCalendario").timeBased().everyMinutes(15).create();
  ScriptApp.newTrigger("sincronizarCalendarioAlEditar").forSpreadsheet(spreadsheet).onEdit().create();
  ScriptApp.newTrigger("sincronizarCalendarioAlCambiar").forSpreadsheet(spreadsheet).onChange().create();

  // Revisar eventos finalizados cada 15 minutos para archivarlos sin esperar
  // al día siguiente. No reiniciar el punto inicial si ya estaba configurado.
  configureEventArchiveTrigger_(false);
  spreadsheet.toast("Automatizaciones de Cúmulo instaladas correctamente.", "Cúmulo", 8);
  return { ok: true };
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
  return renamed;
}

function asegurarTriggerYouTubeAutomatico_() {
  const triggers = ScriptApp.getProjectTriggers();
  const hasAuto = triggers.some((t) => t.getHandlerFunction() === "sincronizacionYouTubeAutomatica");
  triggers.forEach((trigger) => {
    if (trigger.getHandlerFunction() === "sincronizarYouTube") ScriptApp.deleteTrigger(trigger);
  });
  if (!hasAuto) {
    ScriptApp.newTrigger("sincronizacionYouTubeAutomatica").timeBased().everyHours(6).create();
  }
}

function getUpcomingCalendarSheetEventIds_() {
  const layout = getUpcomingEventPosterSheet_();
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || layout.columns.idevento === undefined || layout.columns.idevento < 0) return [];
  const values = sheet.getRange(2, layout.columns.idevento + 1, lastRow - 1, 1).getDisplayValues();
  return Array.from(new Set(
    values
      .map((row) => String(row[0] || "").trim())
      .filter(Boolean)
  ));
}

function getCalendarSheetSnapshot_() {
  const raw = PropertiesService.getScriptProperties().getProperty(CALENDAR_SHEET_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((id) => String(id || "").trim()).filter(Boolean) : null;
  } catch (error) {
    return null;
  }
}

function saveCalendarSheetSnapshot_(eventIds) {
  const unique = Array.from(new Set(
    (Array.isArray(eventIds) ? eventIds : [])
      .map((id) => String(id || "").trim())
      .filter(Boolean)
  ));
  PropertiesService.getScriptProperties().setProperty(CALENDAR_SHEET_SNAPSHOT_KEY, JSON.stringify(unique));
}

function reconcileDeletedCalendarEvents_() {
  const currentIds = getUpcomingCalendarSheetEventIds_();
  const previousIds = getCalendarSheetSnapshot_();
  if (previousIds === null) {
    saveCalendarSheetSnapshot_(currentIds);
    return 0;
  }
  const currentSet = new Set(currentIds);
  const removedIds = previousIds.filter((id) => !currentSet.has(id));
  let deleted = 0;
  if (removedIds.length) {
    const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
    if (calendar) {
      removedIds.forEach((id) => {
        try {
          const calendarEvent = calendar.getEventById(id);
          if (!calendarEvent) return;
          calendarEvent.deleteEvent();
          deleted += 1;
        } catch (error) {}
      });
    }
  }
  saveCalendarSheetSnapshot_(currentIds);
  return deleted;
}

function ensureCalendarChangeTrigger_() {
  try {
    const spreadsheet = getSpreadsheet_();
    const triggers = ScriptApp.getProjectTriggers();
    const exists = triggers.some((trigger) => trigger.getHandlerFunction() === "sincronizarCalendarioAlCambiar");
    if (exists) return;
    ScriptApp.newTrigger("sincronizarCalendarioAlCambiar").forSpreadsheet(spreadsheet).onChange().create();
  } catch (error) {}
}

function sincronizarCalendarioAlCambiar(event) {
  if (!event || !event.source) return;
  migrateLegacySheetNames_();
  const changeType = String(event.changeType || "").toUpperCase();
  if (changeType === "FORMAT") return;
  let sheet = null;
  try {
    sheet = event.source.getActiveSheet();
  } catch (error) {
    sheet = event.source.getSheetByName(UPCOMING_EVENT_SHEET_NAME);
  }
  if (!sheet || normalizeHeader_(sheet.getName()) !== normalizeHeader_(UPCOMING_EVENT_SHEET_NAME)) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const deleted = reconcileDeletedCalendarEvents_();
    if (deleted) {
      sheet.getParent().toast(`${deleted} evento(s) eliminado(s) de Google Calendar.`, "Cúmulo", 6);
    }
  } catch (error) {
    sheet.getParent().toast(error.message || "No se pudo sincronizar la eliminación con Google Calendar.", "Error de sincronización", 10);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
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
    ["categoria", "categoria"],
    ["subcategoria", "subcategoria"],
    ["etiquetas", "etiquetas"],
    ["ciudad", "ciudad"],
    ["lugar", "lugar"],
    ["descripcion", "description"],
    ["cupos", "cupos"],
    ["palabraclave", "palabraClave"]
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
  let deletedEvents = 0;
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
      const capacity = readText("cupos");
      const legacyCategories = layout.columns.categorias >= 0
        ? splitLegacyCategories_(readText("categorias"))
        : [];
      const classification = normalizeEventClassification_(
        readText("categoria"),
        readText("subcategoria"),
        legacyCategories,
        readText("etiquetas")
      );

      try {
        if (eventId) {
          if (!changedFields.length) continue;
          const payload = { eventId };
          changedFields.forEach(([header, field]) => {
            if (field === "date") {
              payload[field] = normalizeCalendarSheetDate_(rawDate, readText(header), timeZone);
            } else if (field === "startTime" || field === "endTime") {
              payload[field] = normalizeCalendarSheetTime_(values[layout.columns[header]], timeZone);
            } else {
              payload[field] = readText(header);
            }
          });
          updateCalendarEventInternal_(payload, lock, true, true);
          syncedRows += 1;
          continue;
        }

        const rowHasData = values.some((value) => String(value == null ? "" : value).trim());
        if (!rowHasData || !title || !rawDate || !description || !capacity || !classification.subcategoria) continue;
        const payload = {
          title,
          date: normalizeCalendarSheetDate_(rawDate, readText("fecha"), timeZone),
          startTime: normalizeCalendarSheetTime_(values[layout.columns.hora], timeZone),
          endTime: normalizeCalendarSheetTime_(values[layout.columns.horafin], timeZone),
          categoria: classification.categoria,
          subcategoria: classification.subcategoria,
          etiquetas: readText("etiquetas"),
          ciudad: readText("ciudad"),
          lugar: readText("lugar"),
          palabraClave: readText("palabraclave"),
          description,
          cupos: capacity
        };
        const result = createCalendarEventInternal_(payload, lock, true);
        sheet.getRange(rowNumber, idColumn).setNumberFormat("@").setValue(result.eventId);
        syncedRows += 1;
      } catch (error) {
        failures.push(`Fila ${rowNumber}: ${error.message || String(error)}`);
      }
    }
    deletedEvents = reconcileDeletedCalendarEvents_();
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }

  if (failures.length) {
    sheet.getParent().toast(failures.slice(0, 2).join(" | "), "Error de sincronización", 10);
  } else if (syncedRows || deletedEvents) {
    const messages = [];
    if (syncedRows) messages.push(`${syncedRows} fila(s) sincronizada(s) con Google Calendar.`);
    if (deletedEvents) messages.push(`${deletedEvents} evento(s) eliminado(s) de Google Calendar.`);
    sheet.getParent().toast(messages.join(" "), "Cúmulo", 6);
  }
}

function actualizarReglasPuntosAlEditar(event) {
  if (!event || !event.range) return;
  const sheet = event.range.getSheet();
  if (normalizeHeader_(sheet.getName()) !== normalizeHeader_(POINT_RULES_SHEET_NAME)) return;
  CacheService.getScriptCache().remove(POINT_RULES_CACHE_KEY);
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
    }
  }
  if (failures.length) {
    sheet.getParent().toast(`No se actualizaron ${failures.length} video(s) en YouTube.`, "Error de sincronización", 10);
  } else if (updated) {
    sheet.getParent().toast(`${updated} video(s) actualizado(s) en YouTube.`, "Cúmulo", 5);
  }
}

function sincronizarYouTube() {
  return sincronizacionYouTubeAutomatica();
}

function sincronizacionYouTubeAutomatica() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    asegurarTriggerYouTubeAutomatico_();
    const sheet = getYouTubeSheet_();
    const layout = getYouTubeLayout_(sheet);
    const idCol = layout.headers.indexOf("id");
    const viewsCol = layout.headers.indexOf("visualizaciones");
    const durationCol = layout.headers.indexOf("duracion");
    const uploadDateCol = layout.headers.indexOf("fecha_subida");
    const linkCol = layout.headers.indexOf("enlace");
    const thumbCol = layout.headers.indexOf("miniatura");
    const titleCol = layout.headers.indexOf("titulo");
    const descCol = layout.headers.indexOf("descripcion");
    const catCol = layout.headers.indexOf("categoria");

    const rowById = {};
    const lastRow = sheet.getLastRow();
    if (lastRow >= 2 && idCol >= 0) {
      const existingValues = sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
      existingValues.forEach((values, idx) => {
        const id = String(values[idCol] == null ? "" : values[idCol]).trim();
        if (!/^[\w-]{11}$/.test(id) || rowById[id]) return;
        const rowObj = {};
        layout.headers.forEach((h, c) => { if (h) rowObj[h] = String(values[c] == null ? "" : values[c]).trim(); });
        rowById[id] = { rowNumber: idx + 2, data: rowObj };
      });
    }

    const channelItems = fetchYouTubeChannelItems_();
    if (!channelItems.length) throw new Error("No se pudieron obtener los videos del canal de YouTube.");

    const props = PropertiesService.getScriptProperties();
    const lastStatsSync = Number(props.getProperty(YT_STATS_LAST_SYNC_KEY) || 0);
    const shouldRefreshStats = !Object.keys(rowById).length || (Date.now() - lastStatsSync) >= 24 * 60 * 60 * 1000;

    const newItems = channelItems.filter((item) => /^[\w-]{11}$/.test(item.id) && !rowById[item.id]);
    const idsToFetch = shouldRefreshStats
      ? Array.from(new Set(Object.keys(rowById).concat(channelItems.map((item) => item.id))))
      : newItems.map((item) => item.id);

    const youtubeDetails = idsToFetch.length ? fetchYouTubeVideoDetails_(idsToFetch) : {};

    // 1. Actualizar solo celdas puntuales en filas existentes (sin borrar ni reordenar)
    let updatedExisting = 0;
    Object.keys(rowById).forEach((id) => {
      const entry = rowById[id];
      const details = youtubeDetails[id] || {};
      const current = entry.data;
      const updates = [];

      if (shouldRefreshStats && details.viewCount != null && viewsCol >= 0) {
        const nextViews = normalizeYouTubeViewCount_(details.viewCount);
        if (nextViews !== current.visualizaciones) updates.push([viewsCol, nextViews]);
      }
      if (!current.duracion && details.duration && durationCol >= 0) {
        const nextDuration = formatYouTubeDuration_(details.duration);
        if (nextDuration) updates.push([durationCol, nextDuration]);
      }
      const apiUploadDate = String(details.publishedAt || "").trim().slice(0, 10);
      if (!current.fecha_subida && /^\d{4}-\d{2}-\d{2}$/.test(apiUploadDate) && uploadDateCol >= 0) {
        updates.push([uploadDateCol, apiUploadDate]);
      }
      if (!current.enlace && linkCol >= 0) {
        updates.push([linkCol, youtubeVideoUrl_(id)]);
      }
      if (!current.miniatura && thumbCol >= 0) {
        updates.push([thumbCol, youtubeThumbnailUrl_(id)]);
      }

      if (updates.length) {
        updates.forEach(([colIdx, val]) => {
          const cell = sheet.getRange(entry.rowNumber, colIdx + 1);
          cell.setNumberFormat("@").setValue(val);
        });
        if (updates.some(([colIdx]) => colIdx === linkCol)) {
          setYouTubeLinkValues_(sheet, entry.rowNumber, [youtubeVideoUrl_(id)], linkCol);
        }
        updatedExisting += 1;
      }
    });

    // 2. Agregar al final únicamente videos nuevos
    let addedNew = 0;
    newItems.forEach((item) => {
      const id = item.id;
      const details = youtubeDetails[id] || {};
      const apiUploadDate = String(details.publishedAt || "").trim().slice(0, 10);
      const record = {
        id,
        titulo: String(details.title || item.titulo || "").trim(),
        descripcion: String(details.description || ""),
        fecha: "",
        categoria: item.categoria || "",
        coleccion: item.coleccion || "",
        visualizaciones: normalizeYouTubeViewCount_(details.viewCount),
        miniatura: youtubeThumbnailUrl_(id),
        enlace: youtubeVideoUrl_(id),
        duracion: formatYouTubeDuration_(details.duration),
        fecha_subida: /^\d{4}-\d{2}-\d{2}$/.test(apiUploadDate) ? apiUploadDate : (item.fecha || "")
      };
      const rowValues = layout.headers.map((header) => record[header] != null ? record[header] : "");
      const targetRow = Math.max(sheet.getLastRow() + 1, 2);
      const range = sheet.getRange(targetRow, 1, 1, layout.headers.length);
      range.setNumberFormat("@");
      range.setValues([rowValues]);
      if (linkCol >= 0) setYouTubeLinkValues_(sheet, targetRow, [record.enlace], linkCol);
      addedNew += 1;
    });

    if (shouldRefreshStats) {
      props.setProperty(YT_STATS_LAST_SYNC_KEY, String(Date.now()));
    }

    return { ok: true, updatedExisting, addedNew, statsActualizadas: shouldRefreshStats };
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
  YOUTUBE_HEADERS.forEach((header) => {
    if (headers.indexOf(header) < 0) {
      headers.push(header);
      sheet.getRange(1, headers.length).setNumberFormat("@").setValue(header);
    }
  });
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
    throw new Error("YouTube solo acepta miniaturas de imagen JPEG o PNG.");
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

function fetchYouTubeChannelItems_() {
  const items = [];
  const byId = {};
  YOUTUBE_PLAYLISTS.forEach((playlist) => {
    const playlistItems = fetchYouTubePlaylistItemsViaApi_(playlist.id);
    playlistItems.forEach((item) => {
      const id = String(item && item.id || "").trim();
      if (!id || !/^[\w-]{11}$/.test(id) || byId[id]) return;
      byId[id] = {
        id,
        titulo: String(item.titulo || "").trim(),
        fecha: String(item.fecha || "").trim(),
        categoria: playlist.categoria,
        coleccion: playlist.coleccion || ""
      };
      items.push(byId[id]);
    });
  });
  return items;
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
      const id = String(contentDetails.videoId || (snippet.resourceId && snippet.resourceId.videoId) || "").trim();
      if (!/^[\w-]{11}$/.test(id) || seen[id]) return;
      seen[id] = true;
      items.push({
        id,
        titulo: String(snippet.title || "").trim(),
        fecha: String(snippet.publishedAt || "").slice(0, 10)
      });
    });
    pageToken = String(result.nextPageToken || "");
  } while (pageToken && requests < 10);
  return items;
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
    if (action === "eventmedia" || action === "eventomedia") {
      const nombre = String(e.parameter.nombre || e.parameter.title || "").trim();
      if (!nombre) throw new Error("Falta el nombre del evento.");
      const event = {
        nombre,
        fechaTexto: String(e.parameter.fechaTexto || e.parameter.fecha || "").trim(),
        categoria: String(e.parameter.categoria || "").trim(),
        subcategoria: String(e.parameter.subcategoria || "").trim()
      };
      const enriched = applyEventDriveMedia_([event])[0] || event;
      return jsonOutput_({
        ok: true,
        afiche: enriched.afiche || "",
        fotos: Array.isArray(enriched.fotos) ? enriched.fotos : []
      }, callback);
    }
    if (action === "categories" || action === "categorias") {
      return jsonOutput_({ ok: true, categorias: getCategoriesConfig_().items }, callback);
    }
    if (action === "content") {
      const sheetName = normalizeKey_(e && e.parameter && e.parameter.sheet);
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
        telefono: String(row[2] || "").trim(),
        nombre_completo: String(row[3] || "").trim()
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
    if (action === "requestredemptioncode") {
      const result = requestRedemptionCode_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "redeempointsbycode") {
      const result = redeemPointsByCode_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "submiterrorreport") {
      const result = submitErrorReport_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "submitdonationreceipt") {
      const result = submitDonationReceipt_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "submitquizresponse") {
      const result = submitQuizResponse_(payload);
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
    if (action === "deletecontentimage") {
      const result = deleteContentImage_(payload);
      storeOperationStatus_(payload.operationId, result);
      return jsonOutput_(result);
    }
    if (action === "uploadeventphoto") {
      const result = uploadEventPhoto_(payload);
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
  const existingFullName = existingIndex >= 0 ? String(rows[existingIndex][3] || "").trim() : "";
  const rawFullName = payload.nombre_completo != null
    ? payload.nombre_completo
    : (payload.fullName != null ? payload.fullName : payload.nombreCompleto);
  const fullName = rawFullName != null
    ? String(rawFullName).trim()
    : existingFullName;
  if (fullName.length > 120) throw new Error("El nombre completo no puede superar 120 caracteres.");

  const profileRange = sheet.getRange(rowNumber, 1, 1, PROFILE_HEADERS.length);
  profileRange.setNumberFormat("@");
  profileRange.setValues([[username, email, telefono, fullName]]);

  return {
    ok: true,
    profile: { nombre: username, correo: email, telefono, nombre_completo: fullName }
  };
}

function submitQuizResponse_(payload) {
  const email = normalizeEmail_(payload.correo || payload.email);
  if (!isValidEmail_(email)) throw new Error("Inicia sesión para enviar tu respuesta.");
  const tipo = normalizeKey_(payload.tipo) === "libro" ? "libro"
    : (normalizeKey_(payload.tipo) === "video" ? "video" : "");
  if (!tipo) throw new Error("Tipo de cuestionario no válido.");
  const respuesta = String(payload.respuesta || "").trim();
  const palabras = respuesta.split(/\s+/).filter(Boolean).length;
  if (palabras < 50) throw new Error("La respuesta debe tener al menos 50 palabras.");
  if (respuesta.length > 10000) throw new Error("La respuesta es demasiado larga.");
  const referencia = String(payload.referencia || "").trim().slice(0, 120);
  const titulo = String(payload.titulo || "").trim().slice(0, 200);
  const usuario = resolvePointUsername_(email, payload.usuario || "");
  const fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/Bogota", "yyyy-MM-dd HH:mm:ss");
  appendFormRow_(QUIZ_RESPONSES_SHEET_NAME, QUIZ_RESPONSES_HEADERS, {
    fecha,
    correo: email,
    usuario,
    tipo,
    referencia,
    titulo,
    palabras,
    respuesta
  });
  return { ok: true, palabras };
}

function submitRegistration_(payload) {
  const email = normalizeEmail_(payload.correo);
  if (!email || email.length > 254 || !isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
  const profile = findProfileByEmail_(email);
  const nombre = normalizeText_((profile && profile.nombre_completo) || payload.nombre, 120, "nombre");
  const telefono = normalizePhone_((profile && profile.telefono) || payload.telefono);
  if (!isAcceptedTerms_(payload.terminos)) throw new Error("Debes aceptar los términos y condiciones.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const linkedEvent = getLinkedCalendarEvent_(payload);
    const { actividad, fecha } = assertLinkedEventFields_(payload, linkedEvent);
    assertRegistrationOpen_(linkedEvent);
    const inscriptionCounts = getInscriptionCountsByEvent_();
    const capacity = parseCalendarEventDescription_(linkedEvent.event.getDescription()).cupos;
    const availableSpots = getAvailableEventSpots_(linkedEvent.event, capacity, inscriptionCounts);
    if (availableSpots === 0) throw new Error("No quedan cupos disponibles para este evento.");
    const row = appendFormRow_(INSCRIPTION_SHEET_NAME, INSCRIPTION_HEADERS, {
      nombre, correo: email, telefono, actividad, fecha, terminos: "Sí"
    });
    let awarded = 0;
    const awards = [];
    try {
      awarded = awardEventActivityPoint_(email, nombre, "inscripcion", payload.eventId, actividad, fecha, awards) || 0;
    } catch (error) {
      awards.length = 0;
    }
    return {
      ok: true, message: "Inscripción registrada.", row, awarded, awards,
      cuposDisponibles: availableSpots == null ? null : availableSpots - 1
    };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function normalizeAttendanceKeyword_(value) {
  return normalizeKey_(value)
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshteinDistance_(a, b) {
  const left = String(a || "");
  const right = String(b || "");
  if (!left.length) return right.length;
  if (!right.length) return left.length;
  const distances = [];
  for (let row = 0; row <= left.length; row += 1) {
    distances[row] = [row];
  }
  for (let column = 0; column <= right.length; column += 1) {
    distances[0][column] = column;
  }
  for (let row = 1; row <= left.length; row += 1) {
    for (let column = 1; column <= right.length; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1;
      distances[row][column] = Math.min(
        distances[row - 1][column] + 1,
        distances[row][column - 1] + 1,
        distances[row - 1][column - 1] + cost
      );
      if (
        row > 1 &&
        column > 1 &&
        left[row - 1] === right[column - 2] &&
        left[row - 2] === right[column - 1]
      ) {
        distances[row][column] = Math.min(distances[row][column], distances[row - 2][column - 2] + 1);
      }
    }
  }
  return distances[left.length][right.length];
}

function isAttendanceKeywordMatch_(expected, provided) {
  const normalizedExpected = normalizeAttendanceKeyword_(expected);
  const normalizedProvided = normalizeAttendanceKeyword_(provided);
  if (!normalizedExpected || !normalizedProvided) return false;
  if (normalizedExpected === normalizedProvided) return true;
  if (normalizedExpected.length <= 2 || normalizedProvided.length <= 2) return false;
  const maxDistance = Math.min(3, Math.max(1, Math.floor(Math.max(normalizedExpected.length, normalizedProvided.length) * 0.2)));
  return levenshteinDistance_(normalizedExpected, normalizedProvided) <= maxDistance;
}

function submitAttendance_(payload) {
  const linkedEvent = getLinkedCalendarEvent_(payload);
  const { actividad, fecha } = assertLinkedEventFields_(payload, linkedEvent);
  assertAttendanceOpen_(linkedEvent);
  const email = normalizeEmail_(payload.correo);
  if (!email || email.length > 254 || !isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
  const expectedKeyword = parseCalendarEventDescription_(linkedEvent.event.getDescription()).palabraClave;
  if (!expectedKeyword) throw new Error("Este evento no tiene una palabra clave configurada para la asistencia.");
  const palabraClave = normalizeText_(payload.palabraClave, 120, "palabra clave");
  if (!isAttendanceKeywordMatch_(expectedKeyword, palabraClave)) {
    throw new Error("La palabra clave no coincide. Verifica e inténtalo de nuevo.");
  }
  const opiniones = normalizeText_(payload.opiniones, 1500, "opinión");
  const aprendizajes = normalizeText_(payload.aprendizajes, 1500, "aprendizaje");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const row = appendFormRow_(ATTENDANCE_SHEET_NAME, ATTENDANCE_HEADERS, {
      correo: email, fecha, actividad, palabraClave, opiniones, aprendizajes
    });
    let awarded = 0;
    const awards = [];
    try {
      awarded = awardEventActivityPoint_(email, "", "asistencia", payload.eventId, actividad, fecha, awards) || 0;
    } catch (error) {
      awards.length = 0;
    }
    return { ok: true, message: "Asistencia registrada.", row, awarded, awards };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function submitDonationReceipt_(payload) {
  const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "application/pdf"];
  const mimeType = String(payload.mimeType || "").trim().toLowerCase();
  if (allowedMimeTypes.indexOf(mimeType) < 0) {
    throw new Error("El comprobante debe ser una imagen o un archivo PDF.");
  }
  const rawBase64 = String(payload.fileBase64 || "").replace(/^data:[^;]+;base64,/, "");
  if (!rawBase64) throw new Error("Selecciona un comprobante.");
  const bytes = Utilities.base64Decode(rawBase64);
  if (!bytes.length || bytes.length > 8 * 1024 * 1024) {
    throw new Error("El comprobante no puede superar 8 MB.");
  }
  const anonymousValue = payload.anonymous;
  const anonymous = anonymousValue === true ||
    ["true", "1", "si", "on", "yes"].indexOf(normalizeKey_(anonymousValue)) >= 0;
  const admins = getAdminEmails_().filter((email, index, list) => email && list.indexOf(email) === index);
  const recipients = admins.length ? admins : ["cumulobogota@gmail.com"];
  const originalName = String(payload.fileName || "comprobante")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .trim()
    .slice(0, 120) || "comprobante";
  const lines = [];
  if (anonymous) {
    lines.push("Enviado de forma anónima.");
  } else {
    const username = String(payload.usuario || payload.username || "").trim().slice(0, 80);
    const email = normalizeEmail_(payload.correo || payload.email);
    if (username) lines.push(`Usuario: ${username}`);
    if (email && isValidEmail_(email)) lines.push(`Correo: ${email}`);
  }
  lines.push("", "Se adjunta el comprobante de donación.");
  MailApp.sendEmail({
    to: recipients.join(","),
    subject: "Nuevo comprobante de donación",
    body: lines.join("\n"),
    attachments: [Utilities.newBlob(bytes, mimeType, originalName)]
  });
  return { ok: true, message: "Comprobante enviado." };
}

function submitErrorReport_(payload) {
  const email = normalizeEmail_(payload.correo || payload.email);
  if (!email || !isValidEmail_(email)) throw new Error("Inicia sesión para reportar un error.");
  const descripcion = normalizeText_(payload.descripcion, 1500, "descripción del error");
  const username = resolvePointUsername_(email, payload.usuario || "");

  MailApp.sendEmail({
    to: "cumulobogota@gmail.com",
    subject: `Reporte de error o corrección - ${username}`,
    body: [
      `Usuario: ${username}`,
      `Correo: ${email}`,
      "",
      "Descripción:",
      descripcion
    ].join("\n")
  });

  const rule = getPointRuleByKeys_(["reportError", "errorReport", "reporte_error", "report", "reporte", "reportar_error"]);
  if (!rule) {
    throw new Error(`No existe una regla activa para el reporte de error en la hoja ${POINT_RULES_SHEET_NAME}.`);
  }
  const reference = `reporte_error:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
  const lock = LockService.getScriptLock();
  let pointResult = null;
  lock.waitLock(10000);
  try {
    pointResult = recordPoint_(
      email,
      rule.accion,
      Number(rule.puntos),
      reference,
      getRuleDetalle_(rule),
      { username }
    );
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
  const awards = [];
  collectPointAward_(awards, pointResult, getRuleMotivo_(rule));
  return {
    ok: true,
    message: "Reporte enviado.",
    puntos: getPointsSummary_(email),
    awarded: pointResult && pointResult.added ? pointResult.points : 0,
    awards
  };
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
      const rule = getNavigationPointRule_(navigation.clave) || getRequiredPointRule_("navigation");
      const username = resolvePointUsername_(email, fallbackName);
      const replacements = {
        detalle_nav: navigation.detalle,
        clave_nav: navigation.clave,
        motivo_nav: navigation.motivo
      };
      const detail = getRuleDetalle_(rule, replacements);
      const reason = getRuleMotivo_(rule, replacements);
      const result = recordPoint_(email, rule.accion, rule.puntos, `nav:${navigation.clave}`, detail, { username });
      if (collectPointAward_(awards, result, reason)) awarded += result.points;
    } else if (type === "video") {
      const rule = getRequiredPointRule_("video");
      const videoId = String(payload.videoId || payload.id || "").trim();
      if (!videoId || videoId.length > 100 || !/^[\w-]+$/.test(videoId)) throw new Error("El video no es válido.");
      const title = String(payload.titulo || "").trim().slice(0, 180);
      const username = resolvePointUsername_(email, fallbackName);
      const videoAction = rule.accion;
      const rows = getPointRows_();
      const hasOpenedVideo = rows.some((row) => (
        row.correo === email &&
        (row.accion === videoAction || String(row.referencia || "").indexOf("video:") === 0)
      ));
      const replacements = { titulo, video_id: videoId };
      const detail = getRuleDetalle_(rule, replacements);
      const result = recordPoint_(
        email,
        videoAction,
        hasOpenedVideo ? 0 : rule.puntos,
        `video:${videoId}`,
        detail,
        { username, allowZero: hasOpenedVideo }
      );
      if (!hasOpenedVideo && collectPointAward_(awards, result, getRuleMotivo_(rule, replacements))) {
        awarded += result.points;
      }
      awarded += evaluateVideoAchievements_(email, username, awards);
    } else if (["canje", "canjear", "redimir"].indexOf(type) >= 0) {
      const pointsToRedeem = Math.floor(Number(payload.puntos != null ? payload.puntos : payload.points));
      if (!Number.isFinite(pointsToRedeem) || pointsToRedeem <= 0) throw new Error("La cantidad de puntos a canjear no es válida.");
      const rows = getPointRows_();
      const available = rows.filter((row) => row.correo === email).reduce((sum, row) => sum + row.puntos, 0);
      if (pointsToRedeem > available) throw new Error("No tienes puntos suficientes para este canje.");
      const username = resolvePointUsername_(email, fallbackName);
      const detail = String(payload.detalle || "").trim().slice(0, 240);
      const reference = `canje:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
      const result = recordPoint_(email, "canje", -pointsToRedeem, reference, detail, { username, allowNegative: true });
      return { ok: true, puntos: getPointsSummary_(email), awarded: 0, awards: [], firstLogin: false, redeemed: result.points };
    } else if (type === "libro") {
      const rule = getRequiredPointRule_("book");
      const username = resolvePointUsername_(email, fallbackName);
      const result = recordPoint_(email, rule.accion, rule.puntos, "libro:astronomia_al_viento", getRuleDetalle_(rule), { username });
      if (collectPointAward_(awards, result, getRuleMotivo_(rule))) awarded += result.points;
    } else if (["compra whatsapp", "compra_whatsapp", "compra"].indexOf(type) >= 0) {
      const rule = getRequiredPointRule_("cartPurchase");
      const username = resolvePointUsername_(email, fallbackName);
      const reference = `compra_whatsapp:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
      const result = recordPoint_(email, rule.accion, rule.puntos, reference, getRuleDetalle_(rule), { username });
      if (collectPointAward_(awards, result, getRuleMotivo_(rule))) awarded += result.points;
    } else {
      throw new Error("Tipo de punto no válido.");
    }
    return { ok: true, puntos: getPointsSummary_(email), awarded, awards, firstLogin };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function isRetiredNavigationKey_(rawKey) {
  const key = String(rawKey == null ? "" : rawKey).trim().toLowerCase();
  return key === "portafolio_final" || key.indexOf("hoja_vida_categoria_final:") === 0;
}

function resolveNavigationReward_(rawKey) {
  const key = String(rawKey == null ? "" : rawKey).trim().toLowerCase().slice(0, 120);
  if (!key || isRetiredNavigationKey_(key) || !/^[a-z0-9][a-z0-9:_-]*$/.test(key)) return null;

  // Las categorías se resuelven desde la hoja categorias; las demás claves
  // de navegación se aceptan de forma dinámica para no duplicar catálogos aquí.
  let match = /^hoja_vida_categoria:([a-z0-9-]+)$/.exec(key);
  if (match) {
    const category = getCategoriesConfig_().items.find((item) => item.slug === match[1]);
    if (!category) return null;
    return {
      clave: key,
      detalle: `Cambió el filtro de categoría: ${category.nombre}`,
      motivo: `cambiar al filtro de categoría: ${category.nombre}`
    };
  }

  const label = navigationKeyToLabel_(key);
  if (key.indexOf(NAVIGATION_SOCIAL_PREFIX) === 0) {
    const social = navigationKeyToLabel_(key.slice(NAVIGATION_SOCIAL_PREFIX.length));
    return { clave: key, detalle: `Abrió la red social: ${social}`, motivo: `abrir ${social}` };
  }
  return { clave: key, detalle: label, motivo: label.charAt(0).toLowerCase() + label.slice(1) };
}

function navigationKeyToLabel_(key) {
  return String(key || "").replace(/^hoja_vida_/, "").replace(/[_:-]+/g, " ")
    .trim().split(/\s+/).map((word) => word ? word.charAt(0).toUpperCase() + word.slice(1) : "").join(" ");
}

function applyPointRuleTemplate_(template, values, fallback) {
  const source = String(template == null ? "" : template).trim();
  if (!source) return String(fallback || "").trim();
  return source.replace(/\{([a-z0-9_]+)\}/gi, (token, key) =>
    Object.prototype.hasOwnProperty.call(values || {}, key) ? String(values[key]) : token
  );
}

function formatPointDateTime_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/Bogota", "yyyy-MM-dd HH:mm:ss");
}

function isRedeemCodeUsed_(row) {
  const status = normalizeKey_(row && row.usado);
  return Boolean(status && status !== "no" && status !== "false" && status !== "0" && status !== "activo");
}

function isRedeemCodeExpired_(row, now) {
  const expires = Number(row && row.expira);
  return !Number.isFinite(expires) || expires <= (now || Date.now());
}

function readRedemptionCodes_(layout) {
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const width = Math.max(sheet.getLastColumn(), REDEMPTION_CODES_HEADERS.length);
  const values = sheet.getRange(2, 1, lastRow - 1, width).getDisplayValues();
  const columns = layout.columns;
  return values.map((row, index) => ({
    row: index + 2,
    codigo: cellText_(row, columns.codigo),
    correo: normalizeEmail_(cellText_(row, columns.correo)),
    usuario: cellText_(row, columns.usuario),
    puntos: Number(cellText_(row, columns.puntos)) || 0,
    detalle: cellText_(row, columns.detalle),
    fecha: cellText_(row, columns.fecha),
    expira: cellText_(row, columns.expira),
    usado: cellText_(row, columns.usado),
    fechauso: cellText_(row, columns.fechauso),
    admin: cellText_(row, columns.admin)
  })).filter((row) => row.codigo);
}

function updateRedemptionCodeRow_(layout, rowNumber, fields) {
  Object.keys(fields).forEach((field) => {
    const column = layout.columns[normalizeHeader_(field)];
    if (column === undefined) return;
    layout.sheet.getRange(rowNumber, column + 1).setNumberFormat("@").setValue(fields[field]);
  });
}

function requestRedemptionCode_(payload) {
  const email = normalizeEmail_(payload.correo || payload.email);
  if (!email || !isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
  const requested = Math.floor(Number(payload.puntos != null ? payload.puntos : payload.points) || 0);
  if (!Number.isFinite(requested) || requested <= 0) throw new Error("La cantidad de puntos a canjear no es válida.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const available = getPointRows_()
      .filter((row) => row.correo === email)
      .reduce((sum, row) => sum + row.puntos, 0);
    if (available <= 0) throw new Error("No tienes puntos disponibles para canjear.");
    if (requested > available) throw new Error("No tienes puntos suficientes para este canje.");

    const layout = getFormLayout_(REDEMPTION_CODES_SHEET_NAME, REDEMPTION_CODES_HEADERS);
    const rows = readRedemptionCodes_(layout);
    const now = Date.now();
    const expiresAt = now + REDEMPTION_CODE_TTL_MS;
    const fecha = formatPointDateTime_();

    rows.forEach((row) => {
      if (row.correo !== email || isRedeemCodeUsed_(row) || isRedeemCodeExpired_(row, now)) return;
      updateRedemptionCodeRow_(layout, row.row, { usado: "reemplazado", fechauso: fecha, admin: "sistema" });
    });

    let code = "";
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const candidate = String(Math.floor(100000 + Math.random() * 900000));
      if (!rows.some((row) => row.codigo === candidate)) {
        code = candidate;
        break;
      }
    }
    if (!code) throw new Error("No se pudo generar el código de canje. Inténtalo de nuevo.");

    const username = resolvePointUsername_(email, payload.usuario || "");
    const detail = String(payload.detalle || "").trim().slice(0, 240);
    appendFormRow_(REDEMPTION_CODES_SHEET_NAME, REDEMPTION_CODES_HEADERS, {
      codigo: code,
      correo: email,
      usuario: username,
      puntos: requested,
      detalle: detail,
      fecha,
      expira: String(expiresAt),
      usado: "no",
      fechauso: "",
      admin: ""
    });
    return { ok: true, codigo: code, expira: expiresAt, puntos: requested, disponible: available };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function resolveRedeemAdminEmail_(payload) {
  const token = String(payload.token || "").trim();
  if (token) {
    try {
      return requireAdminSession_(token);
    } catch (error) {
      // Si la sesión venció, se valida igualmente el correo administrador.
    }
  }
  const email = normalizeEmail_(payload.adminEmail || payload.admin_email || payload.email);
  if (!email || !isValidEmail_(email) || !isAdminEmail_(email)) {
    throw new Error("Solo un administrador puede canjear puntos.");
  }
  return email;
}

function redeemPointsByCode_(payload) {
  const adminEmail = resolveRedeemAdminEmail_(payload);
  const code = String(payload.code || "").trim();
  if (!/^\d{6}$/.test(code)) throw new Error("Ingresa un código de 6 dígitos.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const layout = getFormLayout_(REDEMPTION_CODES_SHEET_NAME, REDEMPTION_CODES_HEADERS);
    const rows = readRedemptionCodes_(layout);
    const record = rows.find((row) => row.codigo === code);
    if (!record) throw new Error("El código de canje no existe.");
    if (isRedeemCodeUsed_(record)) throw new Error("Este código de canje ya fue utilizado.");
    if (isRedeemCodeExpired_(record)) {
      updateRedemptionCodeRow_(layout, record.row, {
        usado: "expirado",
        fechauso: formatPointDateTime_(),
        admin: adminEmail
      });
      throw new Error("El código de canje venció. Cada código es válido por 1 día.");
    }
    const targetEmail = normalizeEmail_(record.correo);
    if (!targetEmail || !isValidEmail_(targetEmail)) throw new Error("El código no tiene un usuario válido.");

    const available = getPointRows_()
      .filter((row) => row.correo === targetEmail)
      .reduce((sum, row) => sum + row.puntos, 0);
    if (available <= 0) throw new Error("El usuario no tiene puntos disponibles para canjear.");

    const username = resolvePointUsername_(targetEmail, record.usuario || "");
    const result = recordPoint_(
      targetEmail,
      "canje",
      -available,
      `canje:codigo:${code}`,
      `Canje en Astrochaza con código ${code}`,
      { username, allowNegative: true }
    );
    if (!result || !result.added) throw new Error("No se pudo registrar el canje. Inténtalo de nuevo.");
    updateRedemptionCodeRow_(layout, record.row, {
      usado: "si",
      fechauso: formatPointDateTime_(),
      admin: adminEmail
    });
    return {
      ok: true,
      codigo: code,
      correo: targetEmail,
      usuario: username,
      puntosRestados: available,
      total: getPointsSummary_(targetEmail).total
    };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getRequiredPointRule_(key) {
  const rule = getPointRulesConfig_().actions[key];
  if (!rule || !Number.isFinite(Number(rule.puntos))) {
    throw new Error(`No existe una regla activa para '${key}' en la hoja ${POINT_RULES_SHEET_NAME}.`);
  }
  return rule;
}

function getPointRuleByKeys_(keys) {
  const actions = getPointRulesConfig_().actions;
  for (let index = 0; index < keys.length; index += 1) {
    const rule = actions[keys[index]];
    if (rule && Number.isFinite(Number(rule.puntos))) return rule;
  }
  return null;
}

function getNavigationPointRule_(key) {
  const config = getPointRulesConfig_();
  const normalized = String(key || "").trim().toLowerCase();
  if (!normalized) return null;
  return (config.navigationRules && config.navigationRules[normalized]) || null;
}

function getRuleFieldText_(rule, field, replacements) {
  const source = rule && rule[field] != null ? String(rule[field]).trim() : "";
  if (!source) return "";
  return String(applyPointRuleTemplate_(source, replacements || {}, source) || "").trim();
}

function getRuleDetalle_(rule, replacements) {
  return getRuleFieldText_(rule, "detalle", replacements) || getRuleFieldText_(rule, "motivo", replacements);
}

function getRuleMotivo_(rule, replacements) {
  return getRuleFieldText_(rule, "motivo", replacements) || getRuleFieldText_(rule, "detalle", replacements);
}

function collectPointAward_(awards, result, reason) {
  if (!result || !result.added) return false;
  if (Array.isArray(awards)) awards.push({ puntos: result.points, motivo: String(reason || "").trim() });
  return true;
}

function awardEventActivityPoint_(email, fallbackName, action, eventId, actividad, fecha, awards) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) return 0;
  const eventKey = String(eventId || "").trim() || `${normalizeKey_(actividad)}|${String(fecha || "").trim()}`;
  const rules = getPointRulesConfig_().actions;
  const isAttendance = action === "asistencia";
  const rule = isAttendance
    ? getRequiredPointRule_("attendance")
    : getRequiredPointRule_("registration");
  const replacements = { actividad, fecha };
  const username = resolvePointUsername_(normalizedEmail, fallbackName);
  const result = recordPoint_(
    normalizedEmail,
    rule.accion,
    rule.puntos,
    `${action}:${eventKey}`,
    getRuleDetalle_(rule, replacements),
    { username }
  );
  let awarded = collectPointAward_(awards, result, getRuleMotivo_(rule, replacements)) ? result.points : 0;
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
  const addPoint = (rule, reference, replacements) => {
    const result = recordPoint_(
      normalizedEmail,
      rule.accion,
      rule.puntos,
      reference,
      getRuleDetalle_(rule, replacements),
      { username }
    );
    if (!collectPointAward_(awards, result, getRuleMotivo_(rule, replacements))) return false;
    awarded += result.points;
    return true;
  };
  const dailyRule = getRequiredPointRule_("dailyLogin");
  const firstRule = getRequiredPointRule_("firstLogin");
  const phoneRule = getRequiredPointRule_("phone");
  const dateReplacements = { fecha: today };
  addPoint(dailyRule, `inicio_sesion:${today}`, dateReplacements);
  const rows = getPointRows_();
  const hasFirstLogin = rows.some((row) => row.correo === normalizedEmail && (row.accion === firstRule.accion || row.referencia === "primer_inicio_sesion"));
  if (!hasFirstLogin) {
    firstLogin = addPoint(firstRule, "primer_inicio_sesion", dateReplacements);
  }
  const phone = profile ? String(profile.telefono || "").trim() : "";
  if (phone) addPoint(phoneRule, "telefono_registrado", { telefono: phone });
  const fullName = profile ? String(profile.nombre_completo || profile.nombreCompleto || profile.fullName || "").trim() : "";
  const fullNameRule = getPointRuleByKeys_(["fullName", "fullname", "nombreCompleto", "nombre_completo", "full_name"]);
  if (fullName && fullNameRule) addPoint(fullNameRule, "nombre_completo_registrado", { nombre_completo: fullName });
  awarded += evaluateStreakAchievements_(normalizedEmail, username, awards);
  return { awarded, firstLogin };
}

function evaluateAttendanceAchievements_(email, username, awards) {
  const normalizedEmail = normalizeEmail_(email);
  const rows = getPointRows_();
  const count = countUniquePointReferences_(rows, normalizedEmail, "asistencia");
  const existing = new Set(rows.filter((row) => row.correo === normalizedEmail).map((row) => row.referencia));
  let awarded = 0;
  const achAttendance = getPointRulesConfig_().achievements.asistencia || [];
  achAttendance.forEach((item) => {
    const { meta, puntos } = item;
    if (count < meta) return;
    const reference = item.referencia || `logro_${item.clave}`;
    if (existing.has(reference)) return;
    const detail = item.detalle || item.motivo || item.clave;
    const reason = item.motivo || item.detalle || item.clave;
    const result = recordPoint_(normalizedEmail, item.accion, puntos, reference, detail, { username });
    if (collectPointAward_(awards, result, reason)) awarded += result.points;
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
  const achVideos = getPointRulesConfig_().achievements.videos || [];
  achVideos.forEach((item) => {
    const { meta, puntos } = item;
    if (count < meta) return;
    const reference = item.referencia || `logro_${item.clave}`;
    if (existing.has(reference)) return;
    const detail = item.detalle || item.motivo || item.clave;
    const reason = item.motivo || item.detalle || item.clave;
    const result = recordPoint_(normalizedEmail, item.accion, puntos, reference, detail, { username });
    if (collectPointAward_(awards, result, reason)) awarded += result.points;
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
  const achStreak = getPointRulesConfig_().achievements.racha || [];
  achStreak.forEach((item) => {
    const { meta, puntos } = item;
    if (longest < meta) return;
    const reference = item.referencia || `logro_${item.clave}`;
    if (existing.has(reference)) return;
    const detail = item.detalle || item.motivo || item.clave;
    const reason = item.motivo || item.detalle || item.clave;
    const result = recordPoint_(normalizedEmail, item.accion, puntos, reference, detail, { username });
    if (collectPointAward_(awards, result, reason)) awarded += result.points;
    existing.add(reference);
  });
  return awarded;
}

function recordPoint_(email, action, points, reference, detail, options) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) throw new Error("Correo no válido para registrar puntos.");
  const safeAction = String(action || "").trim();
  const safePoints = Number(points) || 0;
  const safeReference = String(reference || "").trim();
  if (!safeAction) throw new Error("Acción de puntos no válida.");
  const allowNegative = Boolean(options && options.allowNegative);
  const allowZero = Boolean(options && options.allowZero);
  if ((safePoints === 0 && !allowZero) || (!allowNegative && safePoints < 0)) {
    throw new Error("Los puntos deben ser mayores que cero.");
  }

  const rows = getPointRows_();
  if (safeReference && rows.some((row) => row.correo === normalizedEmail && row.referencia === safeReference)) {
    return { added: false, row: null, points: 0 };
  }
  const username = (options && options.username) || resolvePointUsername_(normalizedEmail, "");
  const fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/Bogota", "yyyy-MM-dd HH:mm:ss");
  const row = appendFormRow_(POINTS_SHEET_NAME, POINTS_HEADERS, {
    fecha, correo: normalizedEmail, usuario: username, accion: safeAction,
    puntos: safePoints, referencia: safeReference, detalle: String(detail || "").trim().slice(0, 240)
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
  return values.map((row, index) => ({
    row: index + 2,
    fecha: cellText_(row, columns.fecha),
    correo: normalizeEmail_(cellText_(row, columns.correo)),
    usuario: cellText_(row, columns.usuario),
    accion: cellText_(row, columns.accion),
    puntos: Number(String(cellText_(row, columns.puntos)).replace(",", ".")) || 0,
    referencia: cellText_(row, columns.referencia),
    detalle: cellText_(row, columns.detalle)
  })).filter((row) => row.correo || row.accion || row.puntos);
}

function parseTreasuryMoney_(value) {
  let text = String(value == null ? "" : value).trim().replace(/[^\d.,-]/g, "");
  if (!text) return 0;
  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  const decimalSeparator = lastComma > lastDot ? "," : (lastDot > lastComma ? "." : "");
  if (decimalSeparator) {
    const decimalIndex = text.lastIndexOf(decimalSeparator);
    const fractional = text.slice(decimalIndex + 1);
    if (/^\d{1,2}$/.test(fractional)) {
      const integerPart = text.slice(0, decimalIndex).replace(/[.,]/g, "");
      text = `${integerPart}.${fractional}`;
    } else {
      text = text.replace(/[.,]/g, "");
    }
  }
  const number = Number(text);
  return Number.isFinite(number) ? number : 0;
}

function getTreasuryViaticosMap_() {
  const cache = CacheService.getScriptCache();
  const cacheKey = "cumulo_treasury_viaticos_v3";
  const cached = cache.get(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (error) {}
  }
  const totals = {};
  try {
    const spreadsheet = SpreadsheetApp.openById(TREASURY_SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(TREASURY_SHEET_NAME) ||
      spreadsheet.getSheets().find((candidate) => normalizeKey_(candidate.getName()) === normalizeKey_(TREASURY_SHEET_NAME));
    if (sheet && sheet.getLastRow() >= 2) {
      const lastColumn = Math.max(sheet.getLastColumn(), 1);
      const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_);
      const emailColumn = headers.indexOf("correo") >= 0 ? headers.indexOf("correo") : headers.indexOf("email");
      const moneyColumn = headers.indexOf("viaticos") >= 0
        ? headers.indexOf("viaticos")
        : (headers.indexOf("viatico") >= 0 ? headers.indexOf("viatico") : headers.indexOf("monto"));
      if (emailColumn >= 0 && moneyColumn >= 0) {
        const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastColumn).getDisplayValues();
        rows.forEach((row) => {
          const email = normalizeEmail_(row[emailColumn]);
          if (!email || !isValidEmail_(email)) return;
          const amount = parseTreasuryMoney_(row[moneyColumn]);
          if (!Number.isFinite(amount) || amount === 0) return;
          totals[email] = (totals[email] || 0) + amount;
        });
      }
    }
    try {
      cache.put(cacheKey, JSON.stringify(totals), 300);
    } catch (error) {}
  } catch (error) {
    return {};
  }
  return totals;
}

function probarAccesoTesoreria() {
  const spreadsheet = SpreadsheetApp.openById(TREASURY_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(TREASURY_SHEET_NAME) ||
    spreadsheet.getSheets().find((candidate) => normalizeKey_(candidate.getName()) === normalizeKey_(TREASURY_SHEET_NAME));
  if (!sheet) throw new Error(`No se encontró la hoja ${TREASURY_SHEET_NAME} en el archivo de tesorería.`);
  return { ok: true, hoja: sheet.getName(), filas: sheet.getLastRow() };
}

function getTreasuryViaticosPoints_(email) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) return 0;
  const totals = getTreasuryViaticosMap_();
  if (!Object.prototype.hasOwnProperty.call(totals, normalizedEmail)) return 0;
  return Math.max(0, Math.round(Number(totals[normalizedEmail]) || 0));
}

function getPointsSummary_(email) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail || !isValidEmail_(normalizedEmail)) throw new Error("Ingresa un correo válido.");
  const rows = getPointRows_();
  const rulesConfig = getPointRulesConfig_();
  const profileNames = getProfileNamesLookup_();
  const userRows = rows.filter((row) => row.correo === normalizedEmail);
  const viaticos = getTreasuryViaticosPoints_(normalizedEmail);
  const total = userRows.reduce((sum, row) => sum + row.puntos, 0) + viaticos;
  const historyRows = userRows.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || b.row - a.row);
  const historial = historyRows.filter((row) => row.puntos !== 0).slice(0, 100).map((row) => ({
    fecha: row.fecha, accion: row.accion, puntos: row.puntos, detalle: row.detalle,
    categoria: getPointCategory_(row, rulesConfig)
  }));
  const rankingYear = String(PASSPORT_YEAR);
  const rankingStartDate = `${Number(rankingYear) - 1}-12-31`;
  const rankingTotals = {
    global: {},
    [rankingYear]: {},
    historico: {}
  };
  const rankingModes = Object.keys(rankingTotals);
  const ensureRankingTotal = (mode, entryEmail) => {
    if (rankingTotals[mode][entryEmail] === undefined) rankingTotals[mode][entryEmail] = 0;
  };
  const seedRankingEmail = (entryEmail) => {
    rankingModes.forEach((mode) => ensureRankingTotal(mode, entryEmail));
  };
  const names = Object.assign({}, profileNames);
  Object.keys(profileNames).forEach(seedRankingEmail);
  rows.forEach((row) => {
    if (!row.correo || !isValidEmail_(row.correo)) return;
    seedRankingEmail(row.correo);
    const points = Number(row.puntos) || 0;
    const rowDate = String(row.fecha || "").trim().slice(0, 10);
    rankingTotals.global[row.correo] += points;
    if (rowDate === rankingStartDate || rowDate.slice(0, 4) === rankingYear) {
      rankingTotals[rankingYear][row.correo] += points;
    }
    if (points > 0) rankingTotals.historico[row.correo] += points;
    if (!names[row.correo] && row.usuario) names[row.correo] = row.usuario;
  });
  seedRankingEmail(normalizedEmail);
  if (!names[normalizedEmail]) names[normalizedEmail] = normalizedEmail.split("@")[0] || normalizedEmail;

  const buildRanking = (modeTotals) => {
    const ranked = Object.keys(modeTotals)
      .map((entryEmail) => ({ correo: entryEmail, usuario: names[entryEmail] || entryEmail, puntos: modeTotals[entryEmail] }))
      .sort((a, b) => b.puntos - a.puntos || a.usuario.localeCompare(b.usuario) || a.correo.localeCompare(b.correo))
      .map((entry, index) => ({ posicion: index + 1, correo: entry.correo, usuario: entry.usuario, puntos: entry.puntos }));
    const currentRank = ranked.find((entry) => entry.correo === normalizedEmail) || null;
    return {
      top: ranked.slice(0, 5).map((entry) => ({
        posicion: entry.posicion, usuario: entry.usuario, puntos: entry.puntos, esActual: entry.correo === normalizedEmail
      })),
      usuario: currentRank ? { posicion: currentRank.posicion, usuario: currentRank.usuario, puntos: currentRank.puntos } : null
    };
  };
  const rankings = {};
  rankingModes.forEach((mode) => { rankings[mode] = buildRanking(rankingTotals[mode]); });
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
  const navegacionReglas = {};
  Object.keys(rulesConfig.navigationRules || {}).forEach((key) => {
    const rule = rulesConfig.navigationRules[key];
    if (!rule) return;
    navegacionReglas[key] = {
      puntos: Number(rule.puntos) || 0,
      detalle: rule.detalle || "",
      motivo: rule.motivo || ""
    };
  });
  return {
    usuario: names[normalizedEmail], total, viaticos, historial, historialTotal: userRows.length, navegacion,
    navegacionReglas,
    logros: buildPointsAchievements_(rows, normalizedEmail, rulesConfig),
    ranking: rankings.global,
    rankings
  };
}

function getPointCategory_(row, rulesConfig) {
  const config = rulesConfig || getPointRulesConfig_();
  const reference = String(row && row.referencia || "").trim();
  if (reference && Object.prototype.hasOwnProperty.call(config.achievementCategories || {}, reference)) {
    return config.achievementCategories[reference] || "";
  }
  const actionKey = normalizeKey_(row && row.accion || "");
  if (actionKey && Object.prototype.hasOwnProperty.call(config.actionCategories || {}, actionKey)) {
    return config.actionCategories[actionKey] || "";
  }
  return "";
}

function getAchievementUnit_(clave) {
  const key = String(clave || "");
  if (key.indexOf("asistencia") === 0) return "eventos";
  if (key.indexOf("video") === 0) return "grabaciones";
  if (key.indexOf("racha") === 0) return "días";
  return "";
}

function buildPointsAchievements_(rows, email, rulesConfig) {
  const attended = countUniquePointReferences_(rows, email, "asistencia");
  const videos = countUniquePointReferences_(rows, email, "video");
  const streak = getLongestLoginStreak_(getLoginDayKeys_(rows, email));
  const logros = [];
  const config = rulesConfig || getPointRulesConfig_();
  const ach = config.achievements;
  const pushAchievements = (list, progress) => {
    (list || []).forEach((item) => {
      logros.push({
        id: item.clave,
        grupo: item.categoriaLabel || item.categoria || "",
        categoria: item.categoria || "",
        nombre: item.detalle || item.motivo || item.clave,
        meta: item.meta,
        puntos: item.puntos,
        progreso: Math.min(progress, item.meta),
        unidad: getAchievementUnit_(item.clave),
        desbloqueado: progress >= item.meta
      });
    });
  };
  pushAchievements(ach.asistencia, attended);
  pushAchievements(ach.videos, videos);
  pushAchievements(ach.racha, streak);
  buildNavigationAchievements_(rows, email).forEach((achievement) => logros.push(achievement));
  buildUpcomingEventAchievements_(email, rows, config).forEach((achievement) => logros.push(achievement));
  return logros;
}

function buildUpcomingEventAchievements_(email, rows, config) {
  const normalizedEmail = normalizeEmail_(email);
  const layout = getUpcomingEventPosterSheet_();
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const eventRows = sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
  const events = eventRows.map((values) => {
    const titulo = cellText_(values, layout.columns.titulo);
    const fecha = parseEventDriveDateIso_(cellText_(values, layout.columns.fecha));
    const idEvento = cellText_(values, layout.columns.idevento);
    if (!titulo || !fecha) return null;
    return { titulo, fecha, idEvento };
  }).filter(Boolean);
  if (!events.length) return [];

  const attendedKeys = new Set();
  const attendanceSheet = getSpreadsheet_().getSheetByName(ATTENDANCE_SHEET_NAME);
  if (attendanceSheet && attendanceSheet.getLastRow() >= 2) {
    const headers = attendanceSheet.getRange(1, 1, 1, attendanceSheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
    const emailColumn = headers.indexOf("correo");
    const dateColumn = headers.indexOf("fecha");
    const activityColumn = headers.indexOf("actividad");
    if (emailColumn >= 0 && dateColumn >= 0 && activityColumn >= 0) {
      attendanceSheet.getRange(2, 1, attendanceSheet.getLastRow() - 1, headers.length).getDisplayValues().forEach((row) => {
        if (normalizeEmail_(row[emailColumn]) !== normalizedEmail) return;
        const activityKey = normalizeKey_(row[activityColumn]);
        const date = parseEventDriveDateIso_(row[dateColumn]) || String(row[dateColumn] || "").trim().slice(0, 10);
        if (activityKey && date) attendedKeys.add(`${activityKey}|${date}`);
      });
    }
  }

  const pointAttendanceRefs = new Set();
  (rows || []).forEach((row) => {
    if (normalizeEmail_(row.correo) !== normalizedEmail) return;
    const reference = String(row.referencia || "").trim();
    if (row.accion === "asistencia" || reference.indexOf("asistencia:") === 0) pointAttendanceRefs.add(reference);
  });
  const attendanceRule = config && config.actions ? config.actions.attendance : null;
  const attendancePoints = attendanceRule ? Number(attendanceRule.puntos) || 0 : 0;

  return events.map((event) => {
    const key = `${normalizeKey_(event.titulo)}|${event.fecha}`;
    const eventKey = String(event.idEvento || "").trim() || key;
    const attended = attendedKeys.has(key) ||
      pointAttendanceRefs.has(`asistencia:${eventKey}`) ||
      pointAttendanceRefs.has(`asistencia:${key}`);
    return {
      id: `evento_${eventKey}`,
      grupo: "Participación",
      categoria: "participacion",
      nombre: `Logro: asistir a ${event.titulo}`,
      meta: 1,
      puntos: attendancePoints,
      progreso: attended ? 1 : 0,
      unidad: "evento",
      fecha: event.fecha,
      tipo: "evento",
      desbloqueado: attended
    };
  }).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
}

function buildNavigationAchievements_(rows, email) {
  const claimed = {};
  const userNavigationRows = rows.filter((row) => row.correo === email && row.accion === "navegacion" && String(row.referencia || "").indexOf("nav:") === 0);
  userNavigationRows.forEach((row) => {
    const key = String(row.referencia).slice(4);
    if (key && !isRetiredNavigationKey_(key)) claimed[key] = row.detalle || navigationKeyToLabel_(key);
  });

  // Las categorías disponibles proceden de la hoja categorias. Se incluye
  // el hito dinámico de filtro; los demás hitos se muestran cuando ya hay
  // registros, sin mantener un inventario duplicado dentro del script.
  getCategoriesConfig_().items.forEach((category) => {
    const filterKey = `hoja_vida_categoria:${category.slug}`;
    if (claimed[filterKey] === undefined) claimed[filterKey] = null;
  });

  const defaultNavigationRule = getRequiredPointRule_("navigation");
  const achievements = Object.keys(claimed).map((key) => {
    const rule = getNavigationPointRule_(key) || defaultNavigationRule;
    const unlocked = Boolean(userNavigationRows.some((row) => String(row.referencia) === `nav:${key}`));
    const categoryMatch = /^hoja_vida_categoria:([a-z0-9-]+)$/.exec(key);
    let name = claimed[key] || rule.detalle || navigationKeyToLabel_(key);
    if (categoryMatch) {
      const category = getCategoriesConfig_().items.find((item) => item.slug === categoryMatch[1]);
      if (category) name = rule.detalle || `Filtrar la categoría ${category.nombre}`;
    }
    return {
      id: `navegacion_${key.replace(/[^a-z0-9]+/g, "_")}`,
      grupo: rule.categoriaLabel || rule.categoria || "",
      categoria: rule.categoria || "",
      nombre: name,
      meta: 1,
      puntos: Number(rule.puntos),
      progreso: unlocked ? 1 : 0,
      unidad: "vez",
      desbloqueado: unlocked
    };
  });

  const todayParts = getPointDateKey_().split("-").map(Number);
  const tomorrowDate = new Date(Date.UTC(todayParts[0], todayParts[1] - 1, todayParts[2] + 1));
  const tomorrowKey = `${tomorrowDate.getUTCFullYear()}-${String(tomorrowDate.getUTCMonth() + 1).padStart(2, "0")}-${String(tomorrowDate.getUTCDate()).padStart(2, "0")}`;
  const dailyLoginRule = getPointRuleByKeys_(["dailyLogin", "daily_login", "dailylogin", "inicio_sesion"]);
  achievements.unshift({
    id: "navegacion_inicio_sesion_manana",
    grupo: "Inicio de sesión",
    categoria: "navegacion",
    nombre: "Iniciar sesión mañana",
    meta: 1,
    puntos: dailyLoginRule ? Number(dailyLoginRule.puntos) || 0 : 0,
    progreso: 0,
    unidad: "vez",
    fecha: tomorrowKey,
    tipo: "fecha",
    desbloqueado: false
  });

  return achievements;
}

function countUniquePointReferences_(rows, email, action) {
  const references = {};
  rows.forEach((row) => {
    if (row.correo !== email || row.accion !== action) return;
    references[row.referencia || `${row.detalle}|${row.fecha}`] = true;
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
  let longest = 0, current = 0, previous = null;
  days.forEach((day) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    if (!match) return;
    const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    current = (previous !== null && time - previous === 86400000) ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = time;
  });
  return longest;
}

function getPointDateKey_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/Bogota", "yyyy-MM-dd");
}

function resolvePointUsername_(email, fallbackName) {
  const profile = findProfileByEmail_(email);
  if (profile && profile.nombre) return profile.nombre.slice(0, 80);
  const fallback = String(fallbackName || "").trim();
  return (fallback || String(email || "").split("@")[0] || String(email || "")).slice(0, 80);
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
    telefono: String(row[2] || "").trim(),
    nombre_completo: String(row[3] || "").trim()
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
    const name = String(values[0] || "").trim();
    if (email && isValidEmail_(email) && name) lookup[email] = name;
  });
  return lookup;
}

function assertAttendanceOpen_(linkedEvent) {
  const now = Date.now();
  if (now < linkedEvent.startAt) throw new Error("El evento aún no ha comenzado.");
  const endOfDay = new Date(linkedEvent.startAt);
  endOfDay.setHours(23, 59, 59, 999);
  if (now > endOfDay.getTime()) throw new Error("El día del evento terminó.");
}

function assertRegistrationOpen_(linkedEvent) {
  if (Number.isFinite(linkedEvent.endAt) && Date.now() >= linkedEvent.endAt) {
    throw new Error("El evento ya finalizó. Las inscripciones están cerradas.");
  }
}

function getLinkedCalendarEvent_(payload) {
  const eventId = String(payload.eventId || "").trim();
  if (!eventId || eventId.length > 500) throw new Error("El identificador del evento no es válido.");
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");
  const event = calendar.getEventById(eventId);
  if (!event) throw new Error("El evento ya no está disponible.");
  const startTime = event.getStartTime();
  return {
    event,
    title: String(event.getTitle() || "").trim(),
    eventDate: Utilities.formatDate(startTime, Session.getScriptTimeZone(), "yyyy-MM-dd"),
    startAt: startTime.getTime(),
    endAt: event.getEndTime().getTime()
  };
}

function assertLinkedEventFields_(payload, linkedEvent) {
  const actividad = normalizeText_(payload.actividad, 180, "actividad");
  const fecha = String(payload.fecha || "").trim();
  if (!linkedEvent.title || normalizeKey_(actividad) !== normalizeKey_(linkedEvent.title)) {
    throw new Error("La actividad no coincide con la ficha del evento.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha !== linkedEvent.eventDate) {
    throw new Error("La fecha no coincide con la ficha del evento.");
  }
  return { actividad: linkedEvent.title, fecha: linkedEvent.eventDate };
}

function normalizePhone_(value) {
  const text = normalizeText_(value, 30, "teléfono");
  const digits = text.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(text) || digits.length < 7 || digits.length > 15) throw new Error("Ingresa un teléfono válido.");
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
  let sheet = spreadsheet.getSheetByName(sheetName) ||
    spreadsheet.getSheets().find((candidate) => normalizeHeader_(candidate.getName()) === normalizeHeader_(sheetName)) ||
    spreadsheet.insertSheet(sheetName);
  const lastColumn = sheet.getLastColumn();
  let headers = (sheet.getLastRow() > 0 && lastColumn > 0)
    ? sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_)
    : [];
  if (headers.length === 1 && !headers[0]) headers = [];
  requiredHeaders.forEach((header) => {
    const key = normalizeHeader_(header);
    if (headers.indexOf(key) >= 0) return;
    sheet.getRange(1, headers.length + 1).setNumberFormat("@").setValue(header);
    headers.push(key);
  });
  return { sheet, headers, columns: Object.fromEntries(headers.map((header, index) => [header, index])) };
}

function addEvent_(payload, lock) {
  requireAdminSession_(payload.token);
  const nombre = normalizeText_(payload.nombre, 180, "nombre");
  const fechaTexto = formatEventDate_(payload.fecha);
  const classification = eventClassificationFromInput_(payload);
  const ciudad = normalizeText_(payload.ciudad, 120, "ciudad");
  const lugar = normalizeText_(payload.lugar, 200, "lugar");
  const descripcion = normalizeText_(payload.descripcion, 2000, "descripción");

  lock.waitLock(10000);
  const layout = getEventLayout_(getEventSheet_());
  ensureEventLayoutColumns_(layout, ["categoria", "subcategoria", "etiquetas", "ciudad", "lugar", "imagen"]);
  const existingEvents = getEventsFromLayout_(layout);
  if (existingEvents.some((event) => normalizeKey_(event.nombre) === normalizeKey_(nombre))) {
    throw new Error("Ya existe un evento con ese nombre.");
  }
  const row = new Array(layout.lastColumn).fill("");
  row[layout.columns.nombre] = nombre;
  row[layout.columns.fecha] = fechaTexto;
  row[layout.columns.ciudad] = ciudad;
  row[layout.columns.lugar] = lugar;
  row[layout.columns.descripcion] = descripcion;
  row[layout.columns.categoria] = classification.categoria;
  row[layout.columns.subcategoria] = classification.subcategoria;
  row[layout.columns.etiquetas] = classification.etiquetas.join("; ");
  const rowNumber = Math.max(layout.sheet.getLastRow() + 1, layout.firstDataRow);
  const range = layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn);
  range.setNumberFormat("@");
  range.setValues([row]);
  return {
    ok: true,
    event: {
      nombre, fechaTexto, ciudad, lugar,
      categoria: classification.categoria,
      subcategoria: classification.subcategoria,
      etiquetas: classification.etiquetas,
      categorias: [classification.categoria, classification.subcategoria].filter(Boolean),
      imagen: "", descripcion
    }
  };
}

function getDefaultProductCharacteristics_(text) {
  const normalized = normalizeKey_(text);
  if (/(libro|revista|guia|cuaderno|cuadernillo|libreta|edicion|lectura)/.test(normalized)) return "Tamaño: 14 × 21 cm\nMaterial: papel\nPáginas: según edición";
  if (/(camiseta|playera|buzo|sudadera|ropa|tela)/.test(normalized)) return "Tamaño: S, M, L, XL\nMaterial: algodón";
  if (/(taza|mug)/.test(normalized)) return "Capacidad: 330 ml\nMaterial: cerámica";
  if (/(sticker|calcoman|pegatina)/.test(normalized)) return "Tamaño: 8 × 8 cm\nMaterial: vinilo";
  if (/(poster|afiche|lamina)/.test(normalized)) return "Tamaño: 30 × 45 cm\nMaterial: papel";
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
    const price = String(row.precio || "").trim();
    if (!name || !price || String(row.caracteristicas || "").trim()) return;
    const characteristics = getDefaultProductCharacteristics_(`${name} ${row.descripcion || ""}`);
    row.caracteristicas = characteristics;
    table.sheet.getRange(row._row, column + 1).setNumberFormat("@").setValue(characteristics);
  });
}

function getContentSheetData_(sheetName) {
  if (sheetName === "admins") return { admins: getAdminEmails_() };
  const table = getContentTable_(sheetName);
  if (sheetName === "actividades") {
    return {
      actividades: table.rows.filter((row) => row.titulo).map((row) => ({
        id: String(row._row), titulo: String(row.titulo), descripcion: String(row.descripcion || ""),
        imagen: normalizeDriveImageUrl_(String(row.imagen || "")), duracion: String(row.duracion || ""), _row: row._row
      }))
    };
  }
  if (sheetName === "youtube") {
    return {
      videos: table.rows.filter((row) => row.id && row.titulo).map((row) => {
        const rawCategory = String(row.categoria || "Conferencias").trim();
        const isDomo = normalizeKey_(rawCategory) === "domo";
        const rawCollection = String(row.coleccion || "").trim();
        return {
          id: String(row.id), titulo: String(row.titulo), descripcion: String(row.descripcion || ""),
          fecha: String(row.fecha || ""), fecha_subida: String(row.fecha_subida || ""),
          categoria: isDomo ? "VIP" : rawCategory,
          coleccion: isDomo && !rawCollection ? "Domo" : rawCollection,
          visualizaciones: String(row.visualizaciones || ""), miniatura: String(row.miniatura || ""),
          enlace: String(row.enlace || youtubeVideoUrl_(row.id)), duracion: String(row.duracion || ""), _row: row._row
        };
      })
    };
  }
  if (sheetName === "astrochaza") {
    const folderImages = listDriveFolderImages_(DRIVE_IMAGE_FOLDERS.astrochaza);
    return {
      Astrochaza: table.rows.filter((row) => row.nombre && row.precio !== "").map((row) => ({
        id: String(row._row), nombre: String(row.nombre), precio: parsePrice_(row.precio),
        imagen: normalizeDriveImageUrl_(String(row.imagen || "")), descripcion: String(row.descripcion || ""),
        caracteristicas: String(row.caracteristicas || ""), fotos: findAstrochazaExtraPhotos_(row, folderImages),
        visible: parseVisibleValue_(row.visible), _row: row._row
      }))
    };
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
  const headers = sheetName === "youtube"
    ? getYouTubeLayout_(sheet).headers
    : sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getDisplayValues()[0].map(normalizeHeader_);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    const emptyTable = { sheet, headers, rows: [], firstDataRow: 2 };
    if (sheetName === "astrochaza") ensureProductCharacteristicsColumn_(emptyTable);
    return emptyTable;
  }
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getDisplayValues();
  const imageColumnValues = {};
  headers.forEach((header, index) => {
    if (/^(?:imagen|imagen_url|afiche|poster|miniatura)$/.test(header)) {
      imageColumnValues[index] = readImageColumnValues_(sheet, 2, values.length, index, values);
    }
  });
  const rows = values.map((cells, rowIndex) => {
    const row = { _row: rowIndex + 2 };
    headers.forEach((header, index) => {
      if (!header) return;
      row[header] = Object.prototype.hasOwnProperty.call(imageColumnValues, index)
        ? imageColumnValues[index][rowIndex] : cells[index];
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
  return table.rows.map((row) => normalizeEmail_(row[emailColumn])).filter((email) => isValidEmail_(email));
}

function isAdminEmail_(email) {
  return getAdminEmails_().includes(normalizeEmail_(email));
}

function adminCodeCacheKey_(email) {
  return `cumulo_admin_code_${normalizeEmail_(email)}`;
}

function requestAdminCode_(payload) {
  const email = normalizeEmail_(payload.email);
  if (!isValidEmail_(email) || !isAdminEmail_(email)) throw new Error("Ese correo no está autorizado en la hoja admins.");
  const cache = CacheService.getScriptCache();
  const cooldownKey = `cumulo_admin_cooldown_${email}`;
  if (cache.get(cooldownKey)) throw new Error("Espera un minuto antes de solicitar otro código.");
  const code = String(Math.floor(100000 + Math.random() * 900000));
  MailApp.sendEmail({
    to: email,
    subject: "Código para activar el modo de edición de Cúmulo",
    body: `Tu código de verificación es ${code}. Expira en 10 minutos.`
  });
  cache.put(adminCodeCacheKey_(email), code, 600);
  cache.put(`cumulo_admin_attempts_${email}`, "0", 600);
  cache.put(cooldownKey, "1", 60);
  return { ok: true };
}

function verifyAdminCode_(rawEmail, rawCode) {
  const email = normalizeEmail_(rawEmail);
  const code = String(rawCode || "").trim();
  if (!isValidEmail_(email) || !isAdminEmail_(email) || !/^\d{6}$/.test(code)) throw new Error("El código o correo no es válido.");
  const cache = CacheService.getScriptCache();
  const codeKey = adminCodeCacheKey_(email);
  const storedCode = cache.get(codeKey);
  const attemptsKey = `cumulo_admin_attempts_${email}`;
  const attempts = Number(cache.get(attemptsKey) || 0);
  if (!storedCode || attempts >= 5) {
    cache.remove(codeKey);
    throw new Error("El código expiró o se agotaron los intentos.");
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
  if (!email || !isAdminEmail_(email)) throw new Error("Activa el modo de edición con un código de administrador.");
  return email;
}

function updateContent_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  const updates = payload.updates;
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) throw new Error("No se recibieron cambios válidos.");
  if (Number(payload.row) < 2 && sheetName === "youtube") {
    return appendVideoFromFeed_(payload.identity, updates, payload.preservedValues);
  }
  const editableFields = {
    actividades: { titulo: "titulo", descripcion: "descripcion", duracion: "duracion" },
    youtube: { titulo: "titulo", fecha: "fecha", descripcion: "descripcion", categoria: "categoria", coleccion: "coleccion", miniatura: "miniatura" },
    astrochaza: { nombre: "nombre", precio: "precio", descripcion: "descripcion", caracteristicas: "caracteristicas", visible: "visible" },
    eventos: {
      nombre: "nombre", fecha: "fecha", categoria: "categoria", subcategoria: "subcategoria",
      etiquetas: "etiquetas", ciudad: "ciudad", lugar: "lugar", descripcion: "descripcion"
    }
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
    let sheet, columns, lastRow, columnsLength = 0, table = null;
    if (sheetName === "eventos") {
      const layout = getEventLayout_(getEventSheet_());
      ensureEventLayoutColumns_(layout, ["categoria", "subcategoria", "etiquetas", "ciudad", "lugar"]);
      sheet = layout.sheet; columns = layout.columns; lastRow = sheet.getLastRow();
    } else {
      table = getContentTable_(sheetName);
      sheet = table.sheet;
      columns = Object.fromEntries(table.headers.map((header, index) => [header, index]));
      columnsLength = table.headers.length;
      lastRow = sheet.getLastRow();
    }
    if (rowNumber > lastRow) throw new Error("La ficha ya no existe en la hoja.");
    const normalizedUpdates = {};
    requestedFields.forEach((field) => {
      const column = columns[fields[field]];
      if (column === undefined || column < 0) throw new Error(`Falta la columna ${fields[field]} en la hoja ${sheetName}.`);
      normalizedUpdates[field] = validateContentField_(sheetName, field, updates[field]);
    });
    if (sheetName === "eventos" && requestedFields.some((field) => ["categoria", "subcategoria"].indexOf(field) >= 0)) {
      const readColumn = (field) => {
        const column = columns[fields[field]];
        return column === undefined || column < 0 ? "" : String(sheet.getRange(rowNumber, column + 1).getDisplayValue() || "").trim();
      };
      const finalCategoria = Object.prototype.hasOwnProperty.call(normalizedUpdates, "categoria")
        ? normalizedUpdates.categoria : readColumn("categoria");
      const finalSubcategoria = Object.prototype.hasOwnProperty.call(normalizedUpdates, "subcategoria")
        ? normalizedUpdates.subcategoria : readColumn("subcategoria");
      const legacyCategories = columns.categorias !== undefined && columns.categorias >= 0
        ? splitLegacyCategories_(String(sheet.getRange(rowNumber, columns.categorias + 1).getDisplayValue() || ""))
        : [];
      const normalizedClassification = normalizeEventClassification_(
        finalCategoria,
        finalSubcategoria,
        legacyCategories,
        []
      );
      eventClassificationFromValues_(
        normalizedClassification.categoria,
        normalizedClassification.subcategoria,
        []
      );
    }
    if (sheetName === "youtube" && requestedFields.some((field) => ["titulo", "descripcion", "miniatura"].indexOf(field) >= 0)) {
      const current = sheet.getRange(rowNumber, 1, 1, table.headers.length).getDisplayValues()[0];
      const currentRow = {};
      table.headers.forEach((header, index) => { if (header) currentRow[header] = String(current[index] || "").trim(); });
      if (!/^[\w-]{11}$/.test(currentRow.id || "")) throw new Error("La grabación no tiene un ID válido.");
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
  if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("No se recibieron datos válidos.");
  const schemas = {
    actividades: { fields: { titulo: "titulo", descripcion: "descripcion", duracion: "duracion" }, required: ["titulo", "descripcion"], image: "" },
    astrochaza: { fields: { nombre: "nombre", precio: "precio", descripcion: "descripcion", caracteristicas: "caracteristicas" }, required: ["nombre", "precio", "descripcion"], image: "" }
  };
  const schema = schemas[sheetName];
  if (!schema) throw new Error("No se permite crear fichas en esta pestaña.");
  const requestedFields = Object.keys(values);
  if (schema.required.some((f) => !Object.prototype.hasOwnProperty.call(values, f))) throw new Error("Faltan campos obligatorios.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table = getContentTable_(sheetName);
    const row = new Array(table.headers.length).fill("");
    requestedFields.forEach((field) => {
      const col = table.headers.indexOf(schema.fields[field]);
      if (col >= 0) row[col] = validateContentField_(sheetName, field, values[field]);
    });
    const visibleCol = table.headers.indexOf("visible");
    if (sheetName === "astrochaza" && visibleCol >= 0) row[visibleCol] = "true";
    const rowNumber = Math.max(table.sheet.getLastRow() + 1, 2);
    const range = table.sheet.getRange(rowNumber, 1, 1, row.length);
    range.setNumberFormat("@");
    range.setValues([row]);
    return { ok: true, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function sanitizeDriveUploadName_(value, fallback) {
  const cleaned = String(value || "")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  return cleaned || fallback || `imagen_${Date.now()}.webp`;
}

function createDriveImageThenRename_(folder, bytes, tempName, finalName) {
  if (finalName) {
    const targetKey = String(finalName).trim().toLowerCase();
    try {
      const existingFiles = folder.getFiles();
      while (existingFiles.hasNext()) {
        const existing = existingFiles.next();
        if (!existing || existing.isTrashed()) continue;
        if (String(existing.getName() || "").trim().toLowerCase() === targetKey) {
          existing.setTrashed(true);
        }
      }
    } catch (error) {}
  }
  const initialName = sanitizeDriveUploadName_(tempName, `imagen_${Date.now()}.webp`);
  const file = folder.createFile(Utilities.newBlob(bytes, "image/webp", initialName));
  if (finalName && file.getName() !== finalName) file.setName(finalName);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file;
}

function getOrCreateEventDriveCategoryFolder_(typeFolder, subcategoria) {
  if (!typeFolder) throw new Error("No se encontró la carpeta de la categoría en Drive.");
  const existing = findEventDriveCategoryFolder_(typeFolder, subcategoria);
  if (existing) return existing;
  const canonical = canonicalEventSubcategory_(subcategoria) || String(subcategoria || "").trim();
  if (!canonical) throw new Error("La subcategoría del evento no es válida.");
  try {
    return typeFolder.createFolder(canonical);
  } catch (error) {
    throw new Error(`No se pudo crear la carpeta de la subcategoría "${canonical}" en Drive.`);
  }
}

function uploadEventPhoto_(payload) {
  requireAdminSession_(payload.token);
  if (String(payload.mimeType || "").trim().toLowerCase() !== "image/webp") {
    throw new Error("La fotografía debe estar en formato WebP.");
  }
  const bytes = Utilities.base64Decode(String(payload.imageBase64 || ""));
  if (bytes.length < 12 || bytes.length > 10 * 1024 * 1024) {
    throw new Error("Tamaño de imagen no válido.");
  }
  const rowNumber = Number(payload.row);
  if (!Number.isInteger(rowNumber) || rowNumber < 2) throw new Error("Fila de evento no válida.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const layout = getEventLayout_(getEventSheet_());
    ensureEventLayoutColumns_(layout, ["categoria", "subcategoria", "etiquetas", "ciudad", "lugar", "imagen", "afiche", "fotos"]);
    if (rowNumber > layout.sheet.getLastRow()) throw new Error("El evento no existe.");
    const values = layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).getDisplayValues()[0];
    const legacyCategories = layout.columns.categorias >= 0
      ? splitLegacyCategories_(cellText_(values, layout.columns.categorias))
      : [];
    const classification = normalizeEventClassification_(
      cellText_(values, layout.columns.categoria),
      cellText_(values, layout.columns.subcategoria),
      legacyCategories,
      cellText_(values, layout.columns.etiquetas)
    );
    if (!classification.categoria || !classification.subcategoria) {
      throw new Error("Completa la categoría y la subcategoría del evento antes de subir fotografías.");
    }
    const dateIso = parseEventDriveDateIso_(cellText_(values, layout.columns.fecha));
    if (!dateIso) throw new Error("La fecha del evento no es válida para nombrar las fotografías.");
    const typeFolder = getEventDriveTypeFolder_(classification.categoria);
    if (!typeFolder) throw new Error("No se encontró la carpeta de la categoría en Drive.");
    const categoryFolder = getOrCreateEventDriveCategoryFolder_(typeFolder, classification.subcategoria);
    const slug = eventSlug_(classification.subcategoria) || "evento";
    const prefix = `${dateIso}_${slug}_`;
    const pattern = new RegExp(`^${escapeRegExp_(prefix)}(\\d+)\\.webp$`, "i");
    let nextIndex = 1;
    const files = categoryFolder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;
      const match = pattern.exec(String(file.getName() || ""));
      if (match) nextIndex = Math.max(nextIndex, Number(match[1]) + 1);
    }
    const fileName = `${prefix}${nextIndex}.webp`;
    const file = createDriveImageThenRename_(categoryFolder, bytes, payload.originalName || payload.fileName || "", fileName);
    const imageUrl = driveImageUrl_(file);
    const fotosColumn = layout.columns.fotos >= 0 ? layout.columns.fotos : -1;
    if (fotosColumn >= 0) {
      const currentPhotos = parseEventSheetPhotos_(cellText_(values, fotosColumn));
      if (!currentPhotos.some((url) => sameDriveImage_(url, imageUrl))) currentPhotos.push(imageUrl);
      layout.sheet.getRange(rowNumber, fotosColumn + 1).setNumberFormat("@").setValue(currentPhotos.join("; "));
    }
    const cache = CacheService.getScriptCache();
    [2, 3].forEach((depth) => {
      try { cache.remove(`cumulo_event_drive_${categoryFolder.getId()}_${depth}`); } catch (error) {}
      try { cache.remove(`cumulo_event_drive_${typeFolder.getId()}_${depth}`); } catch (error) {}
    });
    return { ok: true, imageUrl, fileName, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function uploadContentImage_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  if (!Object.prototype.hasOwnProperty.call(DRIVE_IMAGE_FOLDERS, sheetName)) throw new Error("Sección no permitida.");
  if (String(payload.mimeType || "") !== "image/webp") throw new Error("La imagen debe ser WebP.");
  const bytes = Utilities.base64Decode(String(payload.imageBase64 || ""));
  if (bytes.length < 12 || bytes.length > 10 * 1024 * 1024) throw new Error("Tamaño de imagen no válido.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const target = getDriveImageUploadTarget_(sheetName, payload);
    const folder = target.folder || DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS[sheetName]);
    const file = createDriveImageThenRename_(folder, bytes, payload.originalName || payload.fileName || "", target.fileName);
    const imageUrl = driveImageUrl_(file);
    writeDriveImageUrl_(target, imageUrl);
    if (sheetName === "eventos" && target.folder) {
      const cache = CacheService.getScriptCache();
      [2, 3].forEach((depth) => {
        try { cache.remove(`cumulo_event_drive_${target.folder.getId()}_${depth}`); } catch (error) {}
      });
    }
    return { ok: true, imageUrl, fileName: target.fileName, additional: Boolean(target.skipSheetWrite) };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function deleteContentImage_(payload) {
  requireAdminSession_(payload.token);
  const sheetName = normalizeKey_(payload.sheet);
  const imageUrl = String(payload.imageUrl || "").trim();
  if (!imageUrl) throw new Error("No se indicó la imagen a eliminar.");
  const rowNumber = Number(payload.row);
  if (sheetName === "eventos") {
    const layout = getEventLayout_(getEventSheet_());
    ensureEventLayoutColumns_(layout, ["imagen", "afiche", "fotos"]);
    if (rowNumber < layout.firstDataRow || rowNumber > layout.sheet.getLastRow()) {
      throw new Error("Evento no encontrado.");
    }
    const kind = normalizeKey_(payload.kind || "");
    if (kind === "afiche" && layout.columns.afiche >= 0) {
      const current = normalizeDriveImageUrl_(cellText_(layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).getDisplayValues()[0], layout.columns.afiche));
      if (sameDriveImage_(current, imageUrl)) {
        layout.sheet.getRange(rowNumber, layout.columns.afiche + 1).setNumberFormat("@").setValue("");
      }
    } else if (kind === "principal" && layout.columns.imagen >= 0) {
      const current = normalizeDriveImageUrl_(cellText_(layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).getDisplayValues()[0], layout.columns.imagen));
      if (sameDriveImage_(current, imageUrl)) {
        layout.sheet.getRange(rowNumber, layout.columns.imagen + 1).setNumberFormat("@").setValue("");
      }
    } else if (layout.columns.fotos >= 0) {
      const currentRaw = cellText_(layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).getDisplayValues()[0], layout.columns.fotos);
      const remaining = parseEventSheetPhotos_(currentRaw).filter((url) => !sameDriveImage_(url, imageUrl));
      layout.sheet.getRange(rowNumber, layout.columns.fotos + 1).setNumberFormat("@").setValue(remaining.join("; "));
    }
    const fileId = driveImageIdFromUrl_(imageUrl);
    if (fileId) {
      try {
        const file = DriveApp.getFileById(fileId);
        if (file && !file.isTrashed()) file.setTrashed(true);
      } catch (error) {}
    }
    return { ok: true };
  }
  if (sheetName !== "astrochaza") throw new Error("Sección no permitida para eliminar imágenes.");
  const table = getContentTable_("astrochaza");
  const row = table.rows.find((item) => item._row === rowNumber);
  if (!row) throw new Error("Producto no encontrado.");
  if (sameDriveImage_(row.imagen, imageUrl)) {
    throw new Error("No se puede eliminar la imagen principal del producto.");
  }
  const fileId = driveImageIdFromUrl_(imageUrl);
  if (fileId) {
    try {
      const file = DriveApp.getFileById(fileId);
      if (file && !file.isTrashed()) file.setTrashed(true);
    } catch (error) {}
  }
  const fotosColumn = table.headers.indexOf("fotos");
  if (fotosColumn >= 0) {
    const raw = String(table.sheet.getRange(rowNumber, fotosColumn + 1).getDisplayValues()[0][0] || "");
    const remaining = parseEventSheetPhotos_(raw).filter((url) => !sameDriveImage_(url, imageUrl));
    table.sheet.getRange(rowNumber, fotosColumn + 1).setNumberFormat("@").setValue(remaining.join("; "));
  }
  return { ok: true };
}

function uploadYouTubeThumbnail_(payload) {
  requireAdminSession_(payload.token);
  const id = String(payload.id || payload.videoId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("ID de YouTube no válido.");
  const mimeType = String(payload.mimeType || "").trim().toLowerCase().split(";")[0];
  if (mimeType !== "image/jpeg" && mimeType !== "image/png") throw new Error("Miniatura debe ser JPEG o PNG.");
  const bytes = Utilities.base64Decode(String(payload.imageBase64 || ""));
  if (bytes.length < 4 || bytes.length > 2 * 1024 * 1024) throw new Error("Tamaño de miniatura no válido.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const response = UrlFetchApp.fetch(
      `https://youtube.googleapis.com/upload/youtube/v3/thumbnails/set?uploadType=media&videoId=${encodeURIComponent(id)}`,
      { method: "post", contentType: mimeType, muteHttpExceptions: true, headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }, payload: bytes }
    );
    const result = parseYouTubeApiResponse_(response, "No se pudo actualizar la miniatura en YouTube.");
    const thumb = (result.items && result.items[0] && (result.items[0].maxres || result.items[0].high || result.items[0].default)) || {};
    const miniatura = String(thumb.url || "").trim() || `${youtubeThumbnailUrl_(id)}?v=${Date.now()}`;
    const table = getContentTable_("youtube");
    const miniaturaColumn = table.headers.indexOf("miniatura");
    const row = table.rows.find((item) => String(item.id || "").trim() === id);
    if (row && miniaturaColumn >= 0) {
      table.sheet.getRange(row._row, miniaturaColumn + 1).setNumberFormat("@").setValue(miniatura);
    }
    return { ok: true, miniatura };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function findDriveRootFolderByName_(name) {
  const targetKey = normalizeKey_(name);
  if (!targetKey) return null;
  try {
    const folders = DriveApp.getFoldersByName(String(name || "").trim());
    while (folders.hasNext()) {
      const folder = folders.next();
      if (folder && !folder.isTrashed() && normalizeKey_(folder.getName()) === targetKey) return folder;
    }
  } catch (error) {}
  return null;
}

function findDriveChildFolderByName_(parent, name) {
  if (!parent) return null;
  const targetKey = normalizeKey_(name);
  const targetSlug = eventSlug_(name);
  if (!targetKey) return null;
  return getDriveChildFolders_(parent).find((folder) => (
    normalizeKey_(folder.getName()) === targetKey ||
    eventSlug_(folder.getName()) === targetSlug
  )) || null;
}

function getEventDrivePosterRootFolder_() {
  const existing = findDriveRootFolderByName_("afiches");
  if (existing) return existing;
  const photosRoot = getDriveFolderByIdSafe_(EVENT_DRIVE_MEDIA_ROOT_ID);
  if (photosRoot) {
    try {
      const parents = photosRoot.getParents();
      if (parents.hasNext()) return parents.next().createFolder("afiches");
    } catch (error) {}
  }
  return DriveApp.createFolder("afiches");
}

function getEventDrivePosterFolder_(categoria, subcategoria) {
  const root = getEventDrivePosterRootFolder_();
  const typeName = normalizeEventType_(categoria) || String(categoria || "").trim();
  if (!typeName) throw new Error("La categoría del evento no es válida para guardar el afiche.");
  const typeFolder = findDriveChildFolderByName_(root, typeName) || root.createFolder(typeName);
  const subcategoryName = canonicalEventSubcategory_(subcategoria) || String(subcategoria || "").trim();
  if (!subcategoryName) throw new Error("La subcategoría del evento no es válida para guardar el afiche.");
  return findDriveChildFolderByName_(typeFolder, subcategoryName) || typeFolder.createFolder(subcategoryName);
}

function findEventDrivePosterFile_(event) {
  const root = findDriveRootFolderByName_("afiches");
  if (!root) return "";
  const typeName = normalizeEventType_(event.categoria) || String(event.categoria || "").trim();
  const typeFolder = findDriveChildFolderByName_(root, typeName);
  if (!typeFolder) return "";
  const subcategoryName = canonicalEventSubcategory_(event.subcategoria) || String(event.subcategoria || "").trim();
  const subcategoryFolder = findDriveChildFolderByName_(typeFolder, subcategoryName);
  if (!subcategoryFolder) return "";
  const dateIso = parseEventDriveDateIso_(event.fechaTexto);
  const subcategorySlug = eventSlug_(subcategoryName) || "evento";
  const expectedName = dateIso ? `${dateIso}_${subcategorySlug}.webp` : `${subcategorySlug}.webp`;
  try {
    const files = subcategoryFolder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (!file || file.isTrashed()) continue;
      if (String(file.getName() || "").toLowerCase() === expectedName.toLowerCase()) return driveImageUrl_(file);
    }
  } catch (error) {}
  return "";
}

function getDriveImageUploadTarget_(sheetName, payload) {
  if (sheetName === "calendario") {
    const eventId = String(payload.eventId || "").trim();
    const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
    const event = calendar && calendar.getEventById(eventId);
    if (!event) throw new Error("Evento no encontrado.");
    const layout = getUpcomingEventPosterSheet_();
    const timeZone = Session.getScriptTimeZone();
    const date = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
    const rows = layout.sheet.getLastRow() >= 2 ? layout.sheet.getRange(2, 1, layout.sheet.getLastRow() - 1, layout.headers.length).getDisplayValues() : [];
    const existingIndex = rows.findIndex((r) => cellText_(r, layout.columns.idevento) === eventId);
    const metadata = parseCalendarEventDescription_(event.getDescription());
    const row = new Array(layout.headers.length).fill("");
    row[layout.columns.idevento] = eventId;
    row[layout.columns.titulo] = String(event.getTitle() || "").trim();
    row[layout.columns.fecha] = date;
    row[layout.columns.hora] = event.isAllDayEvent() ? "" : Utilities.formatDate(event.getStartTime(), timeZone, "HH:mm");
    row[layout.columns.horafin] = event.isAllDayEvent() ? "" : Utilities.formatDate(event.getEndTime(), timeZone, "HH:mm");
    row[layout.columns.ciudad] = metadata.ciudad;
    row[layout.columns.lugar] = metadata.lugar || String(event.getLocation() || "").trim();
    row[layout.columns.categoria] = metadata.categoria;
    row[layout.columns.subcategoria] = metadata.subcategoria;
    row[layout.columns.etiquetas] = metadata.etiquetas.join("; ");
    row[layout.columns.descripcion] = metadata.description;
    row[layout.columns.cupos] = metadata.cupos == null ? "" : metadata.cupos;
    row[layout.columns.palabraclave] = metadata.palabraClave || "";
    return {
      sheetName, sheet: layout.sheet, headers: layout.headers, columns: layout.columns,
      rowNumber: existingIndex >= 0 ? existingIndex + 2 : Math.max(layout.sheet.getLastRow() + 1, 2),
      existing: existingIndex >= 0, row, fileName: calendarEventPosterFileName_(date, metadata.subcategoria)
    };
  }
  if (sheetName === "eventos") {
    const layout = getEventLayout_(getEventSheet_());
    ensureEventLayoutColumns_(layout, ["categoria", "subcategoria", "etiquetas", "ciudad", "lugar", "imagen", "afiche", "fotos"]);
    const rowNumber = Number(payload.row);
    const values = layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).getDisplayValues()[0];
    const legacyCategories = layout.columns.categorias >= 0
      ? splitLegacyCategories_(cellText_(values, layout.columns.categorias))
      : [];
    const classification = normalizeEventClassification_(
      cellText_(values, layout.columns.categoria),
      cellText_(values, layout.columns.subcategoria),
      legacyCategories,
      cellText_(values, layout.columns.etiquetas)
    );
    if (!classification.categoria || !classification.subcategoria) {
      throw new Error("Completa la categoría y la subcategoría del evento antes de subir imágenes.");
    }
    const eventDate = parseEventDriveDateIso_(cellText_(values, layout.columns.fecha));
    if (!eventDate) throw new Error("La fecha del evento no es válida para nombrar las imágenes.");
    const subcategorySlug = eventSlug_(classification.subcategoria) || "evento";
    const fileName = `${eventDate}_${subcategorySlug}.webp`;
    const isPrincipal = normalizeKey_(payload.kind) === "principal";
    if (isPrincipal) {
      const typeFolder = getEventDriveTypeFolder_(classification.categoria);
      if (!typeFolder) throw new Error("No se encontró la carpeta de la categoría en Drive.");
      const folder = getOrCreateEventDriveCategoryFolder_(typeFolder, classification.subcategoria);
      return {
        sheetName,
        sheet: layout.sheet,
        rowNumber,
        imageColumn: layout.columns.imagen,
        folder,
        fileName
      };
    }
    return {
      sheetName,
      sheet: layout.sheet,
      rowNumber,
      imageColumn: layout.columns.afiche >= 0 ? layout.columns.afiche : layout.columns.imagen,
      folder: getEventDrivePosterFolder_(classification.categoria, classification.subcategoria),
      fileName
    };
  }
  const table = getContentTable_(sheetName);
  const rowNumber = Number(payload.row);
  const row = table.rows.find((item) => item._row === rowNumber);
  const title = String(sheetName === "actividades" ? row.titulo : row.nombre).trim();
  const additional = sheetName === "astrochaza" && (payload.additional === true || String(payload.additional).toLowerCase() === "true");
  if (additional) {
    const folder = DriveApp.getFolderById(DRIVE_IMAGE_FOLDERS.astrochaza);
    const baseName = driveImageSlug_(title);
    return { sheetName, sheet: table.sheet, rowNumber, fileName: `${baseName}${getNextDriveImageSuffix_(folder, baseName)}.webp`, skipSheetWrite: true };
  }
  return { sheetName, sheet: table.sheet, rowNumber, imageColumn: table.headers.indexOf("imagen"), fileName: driveImageFileName_(sheetName, title, "") };
}

function calendarEventPosterFileName_(date, subcategoria) {
  const datePrefix = date ? `${formatImageDate_(date)}_` : "";
  const subcategorySlug = eventSlug_(canonicalEventSubcategory_(subcategoria) || subcategoria || "") || "evento";
  return `${datePrefix}${subcategorySlug}.webp`;
}

function renameCalendarEventPoster_(eventId, title, date, descriptionPosterUrl, subcategoria) {
  const posterUrl = (getUpcomingEventPosterMap_()[eventId]) || descriptionPosterUrl || "";
  const fileId = driveImageIdFromUrl_(posterUrl);
  if (!fileId) return;
  try {
    const file = DriveApp.getFileById(fileId);
    if (file.isTrashed()) return;
    const targetName = calendarEventPosterFileName_(date, subcategoria);
    if (file.getName() !== targetName) file.setName(targetName);
  } catch (e) {}
}

function writeDriveImageUrl_(target, imageUrl) {
  if (target.skipSheetWrite) return;
  if (target.sheetName === "calendario" && !target.existing) {
    const row = target.row.slice();
    row[target.columns.imagen] = imageUrl;
    const range = target.sheet.getRange(target.rowNumber, 1, 1, row.length);
    range.setNumberFormat("@").setValues([row]);
    return;
  }
  const col = target.sheetName === "calendario" ? target.columns.imagen : target.imageColumn;
  target.sheet.getRange(target.rowNumber, col + 1).setNumberFormat("@").setValue(imageUrl);
}

function driveImageSlug_(title) {
  return normalizeKey_(title).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "imagen";
}

function driveImageFileName_(sheetName, title, date) {
  const slug = driveImageSlug_(title);
  if (sheetName === "actividades" || sheetName === "astrochaza") return `${slug}.webp`;
  const datePrefix = date ? `${formatImageDate_(date)}_` : "";
  return `${datePrefix}${slug}.webp`;
}

function escapeRegExp_(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function productPhotoPattern_(baseName) {
  return new RegExp(`^${escapeRegExp_(baseName)}[\\s_-]*(\\d+)\\.(?:webp|jpe?g|png|gif|avif)$`, "i");
}

function listDriveFolderImages_(folderId) {
  const images = [];
  const imagePattern = /\.(?:webp|jpe?g|png|gif|avif)$/i;
  const visit = (folder, depth) => {
    if (!folder) return;
    try {
      const files = folder.getFiles();
      while (files.hasNext()) {
        const file = files.next();
        if (!file.isTrashed() && imagePattern.test(file.getName())) {
          images.push({ id: file.getId(), name: file.getName(), url: driveImageUrl_(file) });
        }
      }
    } catch (error) {}
    if (depth <= 0) return;
    try {
      const folders = folder.getFolders();
      while (folders.hasNext()) {
        const child = folders.next();
        if (!child.isTrashed()) visit(child, depth - 1);
      }
    } catch (error) {}
  };
  const root = getDriveFolderByIdSafe_(folderId);
  if (root) visit(root, 2);
  return images;
}

function getDriveFolderByIdSafe_(folderId) {
  const id = String(folderId || "").trim();
  if (!id) return null;
  try {
    const folder = DriveApp.getFolderById(id);
    return folder && !folder.isTrashed() ? folder : null;
  } catch (error) {
    return null;
  }
}

function getDriveChildFolders_(folder) {
  const children = [];
  if (!folder) return children;
  try {
    const folders = folder.getFolders();
    while (folders.hasNext()) {
      const child = folders.next();
      if (!child.isTrashed()) children.push(child);
    }
  } catch (error) {}
  return children;
}

function normalizeEventDriveText_(value) {
  return normalizeKey_(value).replace(/[^a-z0-9]+/g, " ").trim();
}

function parseEventDriveDateIso_(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  let match = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:[T\s].*)?$/.exec(text);
  if (match) {
    return `${match[1]}-${String(match[2]).padStart(2, "0")}-${String(match[3]).padStart(2, "0")}`;
  }
  match = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(text);
  if (match) {
    let day = Number(match[1]);
    let month = Number(match[2]);
    if (month > 12 && day <= 12) {
      const swap = day;
      day = month;
      month = swap;
    }
    return `${match[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  match = /^(\d{1,2})\s+de\s+([a-záéíóúüñ]+)\s+de\s+(\d{4})$/i.exec(text);
  if (match) {
    const monthKey = normalizeKey_(match[2]);
    const month = monthKey === "setiembre" ? 8 : EVENT_MONTHS.indexOf(monthKey);
    if (month >= 0) {
      return `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
    }
  }
  return "";
}

function getEventDriveTypeFolder_(categoria) {
  const type = normalizeEventType_(categoria);
  const directId = EVENT_DRIVE_MEDIA_CATEGORY_FOLDERS[type] || "";
  const direct = getDriveFolderByIdSafe_(directId);
  if (direct) return direct;
  if (!type) return null;
  const root = getDriveFolderByIdSafe_(EVENT_DRIVE_MEDIA_ROOT_ID);
  if (!root) return null;
  return getDriveChildFolders_(root).find((folder) => normalizeKey_(folder.getName()) === normalizeKey_(type)) || null;
}

function findEventDriveCategoryFolder_(typeFolder, subcategoria) {
  if (!typeFolder) return null;
  const canonical = canonicalEventSubcategory_(subcategoria) || String(subcategoria || "").trim();
  if (!canonical) return null;
  const targetKey = normalizeKey_(canonical);
  const targetSlug = eventSlug_(canonical);
  return getDriveChildFolders_(typeFolder).find((folder) => {
    const name = String(folder.getName() || "").trim();
    return normalizeKey_(name) === targetKey ||
      eventSlug_(name) === targetSlug ||
      normalizeKey_(canonicalEventSubcategory_(name)) === targetKey;
  }) || null;
}

function collectEventDriveMediaEntries_(folder, depth) {
  const entries = [];
  const imagePattern = /\.(?:webp|jpe?g|png|gif|avif|bmp|heic)$/i;
  const posterPattern = /(^| )(afiche|afiches|poster|posters|cartel|portada)( |$)/;
  const photoPattern = /(^| )(foto|fotos|fotografia|fotografias|imagen|imagenes|galeria|captura|capturas|album)( |$)/;
  const visit = (current, remaining, pathNames) => {
    try {
      const files = current.getFiles();
      while (files.hasNext()) {
        const file = files.next();
        if (file.isTrashed()) continue;
        const name = String(file.getName() || "").trim();
        if (!name || !imagePattern.test(name)) continue;
        const baseName = normalizeEventDriveText_(name.replace(/\.[^.]+$/, ""));
        const folderPath = normalizeEventDriveText_(pathNames.join(" "));
        const searchText = normalizeEventDriveText_(pathNames.concat(name).join(" "));
        entries.push({
          id: file.getId(),
          name,
          url: driveImageUrl_(file),
          baseName,
          folderPath,
          searchText,
          posterMarker: posterPattern.test(`${folderPath} ${baseName}`),
          photoMarker: photoPattern.test(`${folderPath} ${baseName}`)
        });
      }
    } catch (error) {}
    if (remaining <= 0) return;
    getDriveChildFolders_(current).forEach((child) => {
      visit(child, remaining - 1, pathNames.concat(String(child.getName() || "").trim()));
    });
  };
  visit(folder, depth, []);
  entries.sort((a, b) => String(a.name).localeCompare(String(b.name), "es", { numeric: true }));
  return entries;
}

function getCachedEventDriveEntries_(folderId, depth) {
  const key = `cumulo_event_drive_${folderId}_${depth}`;
  try {
    const cached = CacheService.getScriptCache().get(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {}
  const folder = getDriveFolderByIdSafe_(folderId);
  if (!folder) return [];
  const entries = collectEventDriveMediaEntries_(folder, depth);
  try {
    CacheService.getScriptCache().put(key, JSON.stringify(entries), 300);
  } catch (error) {}
  return entries;
}

function findEventDriveMedia_(event, entries) {
  if (!Array.isArray(entries) || !entries.length) return { poster: "", photos: [], folderId: "" };
  const titleText = normalizeEventDriveText_(event.nombre);
  const titleCompact = titleText.replace(/\s+/g, "");
  const dateIso = parseEventDriveDateIso_(event.fechaTexto);
  const dateCompact = dateIso ? dateIso.replace(/-/g, "") : "";
  const dateDmy = dateIso ? `${dateIso.slice(8, 10)}${dateIso.slice(5, 7)}${dateIso.slice(0, 4)}` : "";
  const titleSlugCompact = eventSlug_(event.nombre).replace(/-/g, "");
  const subcategorySlugCompact = eventSlug_(event.subcategoria || "").replace(/-/g, "");
  const matched = [];
  entries.forEach((entry) => {
    const search = entry.searchText || "";
    const padded = ` ${search} `;
    const compact = search.replace(/\s+/g, "");
    let score = 0;
    if (titleText && titleText.length >= 3 && padded.indexOf(` ${titleText} `) >= 0) {
      score += 120;
    } else if (titleCompact && titleCompact.length >= 5 && compact.indexOf(titleCompact) >= 0) {
      score += 100;
    }
    if (dateIso) {
      const spacedDate = dateIso.replace(/-/g, " ");
      if (padded.indexOf(` ${spacedDate} `) >= 0 || compact.indexOf(dateCompact) >= 0) {
        score += 80;
      } else if (dateDmy && compact.indexOf(dateDmy) >= 0) {
        score += 70;
      } else {
        const year = dateIso.slice(0, 4);
        const monthKey = Number(dateIso.slice(5, 7));
        const monthName = monthKey === 9 ? "setiembre" : EVENT_MONTHS[monthKey - 1];
        const day = String(Number(dateIso.slice(8, 10)));
        if (year && monthName && padded.indexOf(` ${year} `) >= 0 &&
            padded.indexOf(` ${monthName} `) >= 0 &&
            new RegExp(`(?:^| )0?${day}(?: |$)`).test(padded)) {
          score += 60;
        }
      }
    }
    if (score > 0) matched.push({ entry, score });
  });
  if (!matched.length) return { poster: "", photos: [], folderId: "" };
  const candidates = matched.map((item) => item.entry);
  candidates.sort((a, b) => String(a.name).localeCompare(String(b.name), "es", { numeric: true }));
  const poster = candidates.find((entry) => entry.posterMarker) || null;
  const posterId = poster ? poster.id : "";
  const photos = [];
  candidates.forEach((entry) => {
    if (!entry.url || entry.id === posterId || entry.posterMarker) return;
    if (photos.indexOf(entry.url) < 0) photos.push(entry.url);
  });
  return {
    poster: poster ? poster.url : "",
    photos,
    folderId: poster && poster.folderId ? poster.folderId : ""
  };
}

function parseEventSheetPhotos_(raw) {
  const rawList = Array.isArray(raw) ? raw : [raw];
  const source = [];
  rawList.forEach((item) => {
    if (typeof item !== "string") {
      if (item && item.url) source.push(String(item.url));
      return;
    }
    const text = item.trim();
    if (!text) return;
    const matches = text.match(/https?:\/\/[^\s;,]+/gi) || [];
    if (matches.length) {
      matches.forEach((url) => source.push(url));
    } else {
      text.split(/[;\n]+/).map((value) => value.trim()).filter(Boolean).forEach((value) => source.push(value));
    }
  });
  const photos = [];
  source.forEach((item) => {
    const url = normalizeDriveImageUrl_(item);
    if (url && !photos.some((existing) => sameDriveImage_(existing, url))) photos.push(url);
  });
  return photos;
}

function sameDriveImage_(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const idA = driveImageIdFromUrl_(a);
  const idB = driveImageIdFromUrl_(b);
  return Boolean(idA && idB && idA === idB);
}

function applyEventDriveMedia_(events) {
  const typeFolderCache = {};
  const categoryFolderCache = {};
  const entriesCache = {};
  return events.map((event) => {
    const type = normalizeEventType_(event.categoria) || event.categoria || "";
    let typeFolder = typeFolderCache[type];
    if (typeFolder === undefined) {
      typeFolder = getEventDriveTypeFolder_(type);
      typeFolderCache[type] = typeFolder;
    }
    const categoryKey = `${type}|${normalizeKey_(event.subcategoria)}`;
    let categoryFolder = categoryFolderCache[categoryKey];
    if (categoryFolder === undefined) {
      categoryFolder = findEventDriveCategoryFolder_(typeFolder, event.subcategoria);
      categoryFolderCache[categoryKey] = categoryFolder;
    }
    const searchFolder = categoryFolder || typeFolder;
    const cacheKey = `${searchFolder ? searchFolder.getId() : "none"}|${normalizeKey_(event.subcategoria)}`;
    if (!Object.prototype.hasOwnProperty.call(entriesCache, cacheKey)) {
      entriesCache[cacheKey] = searchFolder
        ? getCachedEventDriveEntries_(searchFolder.getId(), categoryFolder ? 3 : 2)
        : [];
    }
    const driveMedia = findEventDriveMedia_(event, entriesCache[cacheKey]);
    const afichesPoster = findEventDrivePosterFile_(event);
    const poster = afichesPoster || event.afiche || "";
    const principal = event.imagen || "";
    const photos = [];
    if (principal && (!poster || !sameDriveImage_(principal, poster))) photos.push(principal);
    driveMedia.photos.forEach((url) => {
      if (poster && sameDriveImage_(url, poster)) return;
      if (!photos.some((existing) => sameDriveImage_(existing, url))) photos.push(url);
    });
    parseEventSheetPhotos_(event.fotos).forEach((url) => {
      if (poster && sameDriveImage_(url, poster)) return;
      if (!photos.some((existing) => sameDriveImage_(existing, url))) photos.push(url);
    });
    return {
      ...event,
      imagen: principal,
      afiche: poster,
      fotos: photos
    };
  });
}

function findAstrochazaExtraPhotos_(row, folderImages) {
  const files = Array.isArray(folderImages) ? folderImages.slice() : [];
  const primaryId = driveImageIdFromUrl_(row.imagen);
  const primaryFile = files.find((file) => file.id === primaryId);
  const baseNames = [];
  if (primaryFile) baseNames.push(primaryFile.name.replace(/\.[^.]+$/, ""));
  const slugBase = driveImageSlug_(row.nombre);
  if (slugBase && baseNames.indexOf(slugBase) < 0) baseNames.push(slugBase);
  const patterns = baseNames.map((base) => productPhotoPattern_(base));
  const compactBases = baseNames.map((base) => normalizeKey_(base).replace(/[^a-z0-9]+/g, "")).filter(Boolean);
  const photos = [];
  files
    .slice()
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es", { numeric: true }))
    .forEach((file) => {
      if (!file || !file.url || !file.name) return;
      if (file.id === primaryId || (row.imagen && sameDriveImage_(file.url, row.imagen))) return;
      const rawBase = file.name.replace(/\.[^.]+$/, "");
      const compactFile = normalizeKey_(rawBase).replace(/[^a-z0-9]+/g, "");
      const matched = patterns.some((pattern) => pattern.test(file.name)) || compactBases.some((base) => (
        compactFile.indexOf(base) === 0 && /\d/.test(compactFile.slice(base.length))
      ));
      if (!matched) return;
      if (!photos.some((existing) => sameDriveImage_(existing, file.url))) photos.push(file.url);
    });
  parseEventSheetPhotos_(row.fotos).forEach((url) => {
    if (!url) return;
    if (row.imagen && sameDriveImage_(url, row.imagen)) return;
    if (!photos.some((existing) => sameDriveImage_(existing, url))) photos.push(url);
  });
  return photos;
}

function getNextDriveImageSuffix_(folder, baseName) {
  const pattern = productPhotoPattern_(baseName);
  let maxSuffix = 1;
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.isTrashed()) continue;
    const match = pattern.exec(String(file.getName() || ""));
    if (match && Number(match[1]) > maxSuffix) maxSuffix = Number(match[1]);
  }
  return maxSuffix + 1;
}

function formatImageDate_(value) {
  const text = String(value || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) throw new Error("Fecha de imagen no válida.");
  return text;
}

function driveImageIdFromUrl_(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^[\w-]{20,}$/.test(text)) return text;
  const patterns = [
    /[?&]id=([\w-]{10,})/,
    /\/d\/([\w-]{10,})/,
    /\/thumbnail\?id=([\w-]{10,})/
  ];
  for (let i = 0; i < patterns.length; i += 1) {
    const match = patterns[i].exec(text);
    if (match) return match[1];
  }
  return "";
}

function driveImageUrl_(file) {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(file.getId())}=w1600`;
}

function normalizeDriveImageUrl_(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const withProtocol = text.indexOf("//") === 0
    ? `https:${text}`
    : (/^[\w.-]+\.[a-z]{2,}(?:\/|$)/i.test(text) ? `https://${text}` : text);
  const fileId = driveImageIdFromUrl_(withProtocol);
  const isGoogleImage = /^(?:https?:\/\/)?(?:(?:drive|docs|drive\.usercontent)\.google\.com|(?:www|lh[3-6])\.googleusercontent\.com)\//i.test(withProtocol) ||
    /^[\w-]{20,}$/.test(withProtocol);
  if (!fileId || !isGoogleImage) return withProtocol;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1600`;
}

function resolveImageCellValue_(displayValue, linkUrl, formula) {
  const text = String(displayValue || "").trim();
  if (/^(?:https?:)?\/\//i.test(text) || /^data:image\//i.test(text)) return text;
  const link = String(linkUrl || "").trim();
  if (/^(?:https?:)?\/\//i.test(link)) return link;
  const match = /(?:HYPERLINK|IMAGE)\(\s*"([^"]+)"/i.exec(String(formula || ""));
  if (match && /^(?:https?:)?\/\//i.test(match[1])) return match[1];
  if (/^[\w-]{20,}$/.test(text)) return `https://drive.google.com/file/d/${text}/view`;
  return text;
}

function readImageColumnValues_(sheet, firstRow, rowCount, columnIndex, displayRows) {
  if (columnIndex < 0 || rowCount < 1) return [];
  const result = [];
  let richValues = [];
  let formulas = [];
  try {
    const range = sheet.getRange(firstRow, columnIndex + 1, rowCount, 1);
    richValues = range.getRichTextValues();
    formulas = range.getFormulas();
  } catch (error) {
    richValues = [];
    formulas = [];
  }
  for (let i = 0; i < rowCount; i += 1) {
    const display = displayRows && displayRows[i] ? cellText_(displayRows[i], columnIndex) : "";
    const rich = richValues[i] && richValues[i][0];
    const link = rich && typeof rich.getLinkUrl === "function" ? rich.getLinkUrl() : "";
    result.push(resolveImageCellValue_(display, link, formulas[i] && formulas[i][0]));
  }
  return result;
}

function storeOperationStatus_(operationId, result) {
  const id = String(operationId || "");
  if (/^[\w-]{20,100}$/.test(id)) CacheService.getScriptCache().put(`cumulo_operation_${id}`, JSON.stringify(result), 300);
}

function validateContentField_(sheetName, field, value) {
  if (sheetName === "astrochaza" && field === "precio") {
    const price = parsePrice_(value);
    if (!Number.isFinite(price) || price < 0) throw new Error("Precio no válido.");
    return price;
  }
  if (sheetName === "astrochaza" && field === "visible") {
    const key = normalizeKey_(value);
    if (["si", "true", "1", "visible", "mostrar", "yes"].indexOf(key) >= 0) return "true";
    if (["no", "false", "0", "oculto", "ocultar", "hidden"].indexOf(key) >= 0) return "false";
    throw new Error("Visibilidad no válida.");
  }
  const text = String(value == null ? "" : value).trim();
  if (sheetName === "youtube" && field === "titulo" && text.length > 100) throw new Error("Título demasiado largo.");
  if (sheetName === "youtube" && field === "descripcion" && text.length > 5000) throw new Error("Descripción demasiado larga.");
  if (sheetName === "youtube" && field === "miniatura" && text && !/^https:\/\/[^\s]+$/i.test(text)) throw new Error("Miniatura inválida.");
  if (sheetName === "youtube" && field === "categoria" && text && YOUTUBE_CATEGORIES.indexOf(text) < 0) throw new Error("Categoría no válida.");
  if (sheetName === "eventos" && field === "fecha" && /^\d{4}-\d{2}-\d{2}$/.test(text)) return formatEventDate_(text);
  if (sheetName === "eventos" && field === "categoria") {
    const tipo = normalizeEventType_(value);
    if (!tipo) throw new Error("Categoría no válida.");
    return tipo;
  }
  if (sheetName === "eventos" && field === "subcategoria") {
    const subcategoria = canonicalEventSubcategory_(value);
    if (!subcategoria || !isKnownEventSubcategory_(subcategoria)) throw new Error("Subcategoría no válida.");
    return subcategoria;
  }
  if (sheetName === "eventos" && field === "etiquetas") {
    const tags = parseEventTags_(value);
    const invalidTag = tags.find((tag) => EVENT_TAGS.indexOf(tag) < 0);
    if (invalidTag) throw new Error(`Etiqueta no válida: ${invalidTag}`);
    return tags.join("; ");
  }
  if (sheetName === "eventos" && field === "ciudad") return normalizeText_(value, 120, "ciudad");
  if (sheetName === "eventos" && field === "lugar") return normalizeText_(value, 200, "lugar");
  return text;
}

function parsePrice_(value) {
  const normalized = String(value == null ? "" : value).replace(/[^\d-]/g, "");
  return normalized ? Number(normalized) : NaN;
}

function parseVisibleValue_(value) {
  return ["no", "false", "0", "oculto", "ocultar", "hidden"].indexOf(normalizeKey_(value)) < 0;
}

function appendVideoFromFeed_(rawId, updates, preservedValues) {
  const id = String(rawId || "").trim();
  if (!/^[\w-]{11}$/.test(id)) throw new Error("ID de YouTube no válido.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table = getContentTable_("youtube");
    const values = Object.assign({
      titulo: "", descripcion: "", fecha: "", fecha_subida: "",
      categoria: "", coleccion: "", visualizaciones: "", miniatura: youtubeThumbnailUrl_(id), duracion: ""
    }, preservedValues || {}, updates);
    const details = fetchYouTubeVideoDetails_([id])[id] || {};
    const apiDate = String(details.publishedAt || "").trim().slice(0, 10);
    const record = {
      id,
      titulo: validateContentField_("youtube", "titulo", values.titulo || details.title || ""),
      descripcion: validateContentField_("youtube", "descripcion", values.descripcion || ""),
      fecha: validateContentField_("youtube", "fecha", values.fecha || ""),
      fecha_subida: /^\d{4}-\d{2}-\d{2}$/.test(apiDate) ? apiDate : String(values.fecha_subida || "").trim(),
      categoria: String(values.categoria || "").trim(),
      coleccion: String(values.coleccion || "").trim(),
      visualizaciones: normalizeYouTubeViewCount_(details.viewCount || values.visualizaciones),
      miniatura: validateContentField_("youtube", "miniatura", String(values.miniatura || "").trim() || youtubeThumbnailUrl_(id)),
      enlace: youtubeVideoUrl_(id),
      duracion: formatYouTubeDuration_(details.duration) || formatYouTubeDuration_(values.duracion)
    };
    const row = table.headers.map((h) => record[h] != null ? record[h] : "");
    const rowNumber = Math.max(table.sheet.getLastRow() + 1, 2);
    const range = table.sheet.getRange(rowNumber, 1, 1, row.length);
    range.setNumberFormat("@").setValues([row]);
    setYouTubeLinkValues_(table.sheet, rowNumber, [record.enlace], table.headers.indexOf("enlace"));
    return { ok: true, row: rowNumber };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getEvents_() {
  return getEventsFromLayout_(getEventLayout_(getEventSheet_()));
}

function createCalendarEvent_(payload, lock) {
  requireAdminSession_(payload.token);
  const result = createCalendarEventInternal_(payload, lock, false);
  syncUpcomingCalendarSheetAfterMutation_();
  return result;
}

function syncUpcomingCalendarSheetAfterMutation_() {
  try { getUpcomingCalendarEventsInternal_(true); } catch (e) {}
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
  const rawPalabraClave = String(payload.palabraClave || payload.palabra_clave || "").trim();
  const palabraClave = lockAlreadyHeld
    ? (rawPalabraClave ? normalizeText_(rawPalabraClave, 120, "palabra clave") : "")
    : normalizeText_(rawPalabraClave, 120, "palabra clave");
  const classification = eventClassificationFromInput_(payload);
  const ciudad = normalizeText_(payload.ciudad, 120, "ciudad");
  const lugar = normalizeText_(payload.lugar, 200, "lugar");
  const timeZone = Session.getScriptTimeZone();
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario.");
  const location = [ciudad, lugar].filter(Boolean).join(", ");
  const options = {
    description: formatCalendarEventDescription_({
      categoria: classification.categoria,
      subcategoria: classification.subcategoria,
      etiquetas: classification.etiquetas,
      ciudad,
      lugar,
      cupos,
      palabraClave,
      posterUrl: "",
      description
    })
  };
  if (location) options.location = location;
  let startAt = null;
  let endAt = null;
  if (!startText) {
    const today = Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd");
    if (eventDate < today) throw new Error("La fecha del evento debe ser hoy o posterior.");
  } else {
    startAt = Utilities.parseDate(`${eventDate} ${startText}`, timeZone, "yyyy-MM-dd HH:mm");
    endAt = Utilities.parseDate(`${eventDate} ${endText}`, timeZone, "yyyy-MM-dd HH:mm");
    if (startAt.getTime() <= Date.now()) {
      throw new Error("La hora de inicio del evento debe ser posterior a la hora actual.");
    }
    if (endAt.getTime() <= startAt.getTime()) {
      throw new Error("La hora de finalización debe ser posterior a la de inicio.");
    }
  }
  if (!lockAlreadyHeld) lock.waitLock(10000);
  try {
    const createdEvent = !startText
      ? calendar.createAllDayEvent(title, Utilities.parseDate(eventDate, timeZone, "yyyy-MM-dd"), options)
      : calendar.createEvent(title, startAt, endAt, options);
    return { ok: true, eventId: createdEvent.getId(), title: createdEvent.getTitle() };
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
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario de Cúmulo Bogotá.");
  const event = calendar.getEventById(eventId);
  if (!event || event.getEndTime().getTime() < Date.now()) {
    throw new Error("El evento ya no existe o dejó de ser un próximo evento.");
  }
  const timeZone = Session.getScriptTimeZone();
  const current = parseCalendarEventDescription_(event.getDescription());
  const has = (field) => Object.prototype.hasOwnProperty.call(payload, field);
  const allDay = event.isAllDayEvent();
  const currentDate = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
  const currentStartText = allDay ? "" : Utilities.formatDate(event.getStartTime(), timeZone, "HH:mm");
  const currentEndText = allDay ? "" : Utilities.formatDate(event.getEndTime(), timeZone, "HH:mm");
  const title = has("title") ? normalizeText_(payload.title, 180, "título") : normalizeText_(event.getTitle(), 180, "título");
  const eventDate = has("date") ? String(payload.date || "").trim() : currentDate;
  formatEventDate_(eventDate);
  const startText = has("startTime") ? String(payload.startTime || "").trim() : currentStartText;
  const endText = has("endTime") ? String(payload.endTime || "").trim() : currentEndText;
  if (Boolean(startText) !== Boolean(endText)) {
    throw new Error("Indica ambas horas o déjalas vacías para un evento de todo el día.");
  }
  if (startText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startText)) {
    throw new Error("La hora de inicio no es válida.");
  }
  if (endText && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(endText)) {
    throw new Error("La hora de finalización no es válida.");
  }

  const hasLegacyCategories = has("categories") || has("categorias");
  const legacyInput = has("categories") ? payload.categories : has("categorias") ? payload.categorias : [];
  const hasClassificationInput = ["categoria", "subcategoria", "etiquetas", "categories", "categorias"].some(has);
  let classification = {
    categoria: current.categoria,
    subcategoria: current.subcategoria,
    etiquetas: current.etiquetas
  };
  if (hasClassificationInput) {
    const onlyEtiquetas = has("etiquetas") && !["categoria", "subcategoria", "categories", "categorias"].some(has);
    if (onlyEtiquetas) {
      classification = eventClassificationFromValues_(
        current.categoria,
        current.subcategoria,
        parseEventTags_(payload.etiquetas)
      );
    } else {
      const normalized = normalizeEventClassification_(
        has("categoria") ? payload.categoria : (hasLegacyCategories ? "" : current.categoria),
        has("subcategoria") ? payload.subcategoria : (hasLegacyCategories ? "" : current.subcategoria),
        splitLegacyCategories_(legacyInput),
        has("etiquetas") ? payload.etiquetas : current.etiquetas
      );
      classification = eventClassificationFromValues_(normalized.categoria, normalized.subcategoria, normalized.etiquetas);
    }
  } else if (!classification.categoria && !allowEmptyMetadata) {
    throw new Error("Selecciona una categoría y una subcategoría válidas para el evento.");
  }

  const ciudad = has("ciudad") ? normalizeText_(payload.ciudad, 120, "ciudad") : current.ciudad;
  const lugar = has("lugar")
    ? normalizeText_(payload.lugar, 200, "lugar")
    : has("location")
      ? normalizeText_(payload.location, 200, "lugar")
      : (current.lugar || String(event.getLocation() || "").trim());
  const location = [ciudad, lugar].filter(Boolean).join(", ");
  const description = has("description")
    ? normalizeText_(payload.description, 2000, "descripción")
    : (allowEmptyMetadata ? String(current.description || "").trim() : normalizeText_(current.description, 2000, "descripción"));
  const cupos = has("cupos")
    ? parseEventCapacity_(payload.cupos)
    : (allowEmptyMetadata && current.cupos == null ? null : parseEventCapacity_(current.cupos));
  const palabraClave = has("palabraClave")
    ? normalizeText_(payload.palabraClave, 120, "palabra clave")
    : String(current.palabraClave || "").trim();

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
    event.setDescription(formatCalendarEventDescription_({
      categoria: classification.categoria,
      subcategoria: classification.subcategoria,
      etiquetas: classification.etiquetas,
      ciudad,
      lugar,
      cupos,
      palabraClave,
      posterUrl: current.posterUrl,
      description
    }));
    renameCalendarEventPoster_(eventId, title, eventDate, current.posterUrl, classification.subcategoria);
    return { ok: true, eventId, title };
  } finally {
    if (!lockAlreadyHeld && lock.hasLock()) lock.releaseLock();
  }
}
function getAvailableEventSpots_(event, capacity, inscriptionCounts) {
  if (capacity == null) return null;
  const eventDate = Utilities.formatDate(event.getStartTime(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  return Math.max(0, capacity - (inscriptionCounts.get(calendarInscriptionKey_(event.getTitle(), eventDate)) || 0));
}

function formatCalendarEventDescription_(metadata) {
  const classificationLines = [
    metadata.categoria ? `Categoría: ${metadata.categoria}` : "",
    metadata.subcategoria ? `Subcategoría: ${metadata.subcategoria}` : "",
    Array.isArray(metadata.etiquetas) && metadata.etiquetas.length
      ? `Etiquetas: ${metadata.etiquetas.join("; ")}`
      : "",
    metadata.ciudad ? `Ciudad: ${metadata.ciudad}` : "",
    metadata.lugar ? `Lugar: ${metadata.lugar}` : ""
  ].filter(Boolean);
  return [
    classificationLines.join("\n"),
    metadata.cupos == null ? "" : `Cupos: ${metadata.cupos}`,
    metadata.palabraClave ? `Palabra clave: ${metadata.palabraClave}` : "",
    metadata.posterUrl ? `Afiche: ${metadata.posterUrl}` : "",
    metadata.description || ""
  ].filter(Boolean).join("\n\n");
}

function parseCalendarEventDescription_(rawDescription) {
  const text = String(rawDescription || "");
  const lines = text.split(/\r?\n/);
  const readLine = (pattern) => {
    const match = lines.map((line) => pattern.exec(line)).find(Boolean);
    return match ? String(match[1] || "").trim() : "";
  };
  const rawCategoria = readLine(/^\s*categor[ií]a\s*[:\-]\s*(.*)$/i);
  const rawSubcategoria = readLine(/^\s*subcategor[ií]a\s*[:\-]\s*(.*)$/i);
  const rawEtiquetas = readLine(/^\s*etiquetas?\s*[:\-]\s*(.*)$/i);
  const ciudad = readLine(/^\s*ciudad\s*[:\-]\s*(.*)$/i);
  const lugar = readLine(/^\s*lugar\s*[:\-]\s*(.*)$/i);
  const palabraClave = readLine(/^\s*palabra\s+clave\s*[:\-]\s*(.*)$/i);
  const legacyLine = readLine(/^\s*categor[ií]as\s*[:\-]\s*(.*)$/i);
  const classification = normalizeEventClassification_(
    rawCategoria,
    rawSubcategoria,
    splitLegacyCategories_(legacyLine),
    rawEtiquetas
  );
  const capacityMatch = lines.map((line) => /^\s*cupos(?:\s+disponibles)?\s*[:\-]\s*(\d+)\s*$/i.exec(line)).find(Boolean);
  const cupos = capacityMatch ? Number(capacityMatch[1]) : null;
  const posterMatch = text.match(/https?:\/\/[^\s<>"']+/i);
  const description = text
    .replace(/https?:\/\/[^\s<>"']+/gi, "")
    .replace(/^\s*(?:afiche|categor[ií]as?|subcategor[ií]a|etiquetas?|ciudad|lugar|cupos(?:\s+disponibles)?|palabra\s+clave)\s*[:\-].*$/gim, "")
    .trim();
  return {
    categoria: classification.categoria,
    subcategoria: classification.subcategoria,
    etiquetas: classification.etiquetas,
    ciudad,
    lugar,
    categories: [classification.categoria, classification.subcategoria].filter(Boolean),
    description,
    posterUrl: posterMatch ? posterMatch[0] : "",
    cupos,
    palabraClave
  };
}

function normalizeCalendarSheetDate_(rawDate, displayDate, timeZone) {
  const zone = timeZone || Session.getScriptTimeZone();
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) return Utilities.formatDate(rawDate, zone, "yyyy-MM-dd");
  const text = String(displayDate || rawDate || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  if (match) return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  throw new Error("Fecha no válida.");
}

function normalizeCalendarSheetTime_(value, timeZone) {
  if (value === "" || value == null) return "";
  const zone = timeZone || Session.getScriptTimeZone();
  if (value instanceof Date && !Number.isNaN(value.getTime())) return Utilities.formatDate(value, zone, "HH:mm");
  return String(value).trim().slice(0, 5);
}

function getUpcomingCalendarEvents_() {
  return getUpcomingCalendarEventsInternal_(false);
}

function getUpcomingCalendarEventsInternal_(syncSheet) {
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  const now = new Date();
  const events = calendar.getEvents(now, new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000));
  const savedPosters = getUpcomingEventPosterMap_();
  const inscriptionCounts = getInscriptionCountsByEvent_();
  const upcomingEvents = events.map((event) => {
    const metadata = parseCalendarEventDescription_(event.getDescription());
    const title = String(event.getTitle() || "").trim();
    const eventDate = Utilities.formatDate(event.getStartTime(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    const lugar = metadata.lugar || String(event.getLocation() || "").trim();
    return {
      eventId: event.getId(), title, startTime: event.getStartTime().toISOString(), endTime: event.getEndTime().toISOString(),
      eventDate, allDay: event.isAllDayEvent(),
      categoria: metadata.categoria,
      subcategoria: metadata.subcategoria,
      etiquetas: metadata.etiquetas,
      ciudad: metadata.ciudad,
      lugar,
      location: [metadata.ciudad, lugar].filter(Boolean).join(", "),
      categories: metadata.categories,
      description: metadata.description,
      posterUrl: normalizeDriveImageUrl_(savedPosters[event.getId()] || metadata.posterUrl),
      palabraClave: metadata.palabraClave || "",
      cupos: metadata.cupos, inscripciones: inscriptionCounts.get(calendarInscriptionKey_(title, eventDate)) || 0,
      cuposDisponibles: getAvailableEventSpots_(event, metadata.cupos, inscriptionCounts)
    };
  }).filter((event) => event.title).sort((a, b) => a.startTime.localeCompare(b.startTime));
  if (syncSheet === true) syncUpcomingCalendarSheet_(upcomingEvents);
  return upcomingEvents;
}

function getInscriptionCountsByEvent_() {
  const counts = new Map();
  const sheet = getSpreadsheet_().getSheetByName(INSCRIPTION_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return counts;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
  const actCol = headers.indexOf("actividad"), dateCol = headers.indexOf("fecha");
  if (actCol < 0 || dateCol < 0) return counts;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues().forEach((row) => {
    const key = calendarInscriptionKey_(row[actCol], row[dateCol]);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  });
  return counts;
}

function calendarInscriptionKey_(activity, dateValue) {
  const actKey = normalizeKey_(activity);
  if (!actKey) return "";
  const dateKey = dateValue instanceof Date ? Utilities.formatDate(dateValue, Session.getScriptTimeZone(), "yyyy-MM-dd") : String(dateValue || "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? `${dateKey}\n${actKey}` : "";
}

function normalizePassportYear_(value) {
  const year = Number(String(value || "").trim());
  return Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : PASSPORT_YEAR;
}

function passportEventKey_(title, date) {
  return `${normalizeKey_(title)}|${String(date || "").trim()}`;
}

function getPassportAbilities_(email) {
  const normalizedEmail = normalizeEmail_(email);
  if (!normalizedEmail) return [];
  const layout = getFormLayout_(ABILITIES_SHEET_NAME, ABILITIES_HEADERS);
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const width = Math.max(sheet.getLastColumn(), ABILITIES_HEADERS.length);
  const rows = sheet.getRange(2, 1, lastRow - 1, width).getDisplayValues();
  const emailColumn = layout.columns[normalizeHeader_("correo")];
  const abilityColumn = layout.columns[normalizeHeader_("habilidad")] !== undefined
    ? layout.columns[normalizeHeader_("habilidad")]
    : layout.columns[normalizeHeader_("habilidades")];
  if (emailColumn === undefined || abilityColumn === undefined) return [];
  const abilities = [];
  rows.forEach((row) => {
    if (normalizeEmail_(cellText_(row, emailColumn)) !== normalizedEmail) return;
    const ability = cellText_(row, abilityColumn);
    if (ability && abilities.indexOf(ability) < 0) abilities.push(ability);
  });
  return abilities;
}

function getPassportData_(email, year) {
  if (!isValidEmail_(email)) throw new Error("Ingresa un correo válido.");
  const yearNumber = normalizePassportYear_(year);
  const targetYear = String(yearNumber);
  const startDate = `${Number(targetYear) - 1}-12-31`;
  const endDateExclusive = `${Number(targetYear) + 1}-01-01`;
  const map = new Map();

  getEventsFromLayout_(getEventLayout_(getEventSheet_())).forEach((event) => {
    const date = parseEventDriveDateIso_(event.fechaTexto);
    if (!date || date < startDate || date >= endDateExclusive) return;
    map.set(passportEventKey_(event.nombre, date), {
      nombre: event.nombre,
      fecha: date,
      categoria: event.categoria,
      subcategoria: event.subcategoria,
      categorias: event.categorias,
      imagen: event.imagen
    });
  });

  const upcomingLayout = getUpcomingEventPosterSheet_();
  if (upcomingLayout.sheet.getLastRow() >= 2) {
    upcomingLayout.sheet.getRange(2, 1, upcomingLayout.sheet.getLastRow() - 1, upcomingLayout.headers.length).getDisplayValues().forEach((values) => {
      const nombre = cellText_(values, upcomingLayout.columns.titulo);
      const date = parseEventDriveDateIso_(cellText_(values, upcomingLayout.columns.fecha));
      if (!nombre || !date || date < startDate || date >= endDateExclusive) return;
      const rawCategoria = cellText_(values, upcomingLayout.columns.categoria);
      const rawSubcategoria = cellText_(values, upcomingLayout.columns.subcategoria);
      const classification = normalizeEventClassification_(rawCategoria, rawSubcategoria, [], []);
      const imagen = normalizeDriveImageUrl_(cellText_(values, upcomingLayout.columns.imagen) || "");
      const key = passportEventKey_(nombre, date);
      const existing = map.get(key);
      if (existing && existing.imagen) return;
      map.set(key, {
        nombre,
        fecha: date,
        categoria: classification.categoria,
        subcategoria: classification.subcategoria,
        categorias: [classification.categoria, classification.subcategoria].filter(Boolean),
        imagen
      });
    });
  }

  const attendedKeys = new Set();
  const attSheet = getSpreadsheet_().getSheetByName(ATTENDANCE_SHEET_NAME);
  if (attSheet && attSheet.getLastRow() >= 2) {
    const headers = attSheet.getRange(1, 1, 1, attSheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
    const eCol = headers.indexOf("correo"), dCol = headers.indexOf("fecha"), aCol = headers.indexOf("actividad");
    attSheet.getRange(2, 1, attSheet.getLastRow() - 1, headers.length).getDisplayValues().forEach((r) => {
      if (normalizeEmail_(r[eCol]) === email) attendedKeys.add(passportEventKey_(r[aCol], r[dCol]));
    });
  }

  const categoryItems = getCategoriesConfig_().items;
  const includeExternal = isAdminEmail_(email);
  const events = Array.from(map.values()).map((ev) => {
    const eventTypeKey = normalizeKey_(ev.categoria);
    let passportMode = eventTypeKey === normalizeKey_(PASSPORT_SEMILLERO_CATEGORY)
      ? "semillero"
      : (eventTypeKey === normalizeKey_(PASSPORT_EXTERNAL_CATEGORY) ? "externos" : "");
    if (!passportMode) {
      const eventTypeItem = categoryItems.find((item) => normalizeKey_(item.nombre) === eventTypeKey);
      if (eventTypeItem && eventTypeItem.passport) passportMode = eventTypeItem.passport;
    }
    if (!passportMode) {
      const lookupValues = [ev.subcategoria, ev.categoria].concat(ev.categorias || []).filter(Boolean);
      const matched = lookupValues
        .map((c) => categoryItems.find((item) => (
          normalizeKey_(item.nombre) === normalizeKey_(c) ||
          item.slug === normalizeKey_(c) ||
          item.aliases.indexOf(normalizeKey_(c)) >= 0
        )))
        .find(Boolean);
      passportMode = matched ? matched.passport : "externos";
    }
    const isSemillero = passportMode === "semillero";
    return {
      nombre: ev.nombre, fecha: ev.fecha, imagen: ev.imagen,
      categoria: isSemillero ? "semillero" : "externos",
      categoriaNombre: isSemillero ? PASSPORT_SEMILLERO_CATEGORY : PASSPORT_EXTERNAL_CATEGORY,
      excluidoPasaporte: passportMode === "ninguno",
      asistio: attendedKeys.has(passportEventKey_(ev.nombre, ev.fecha))
    };
  }).filter((ev) => !ev.excluidoPasaporte && (includeExternal || ev.categoria === "semillero"));

  const summarize = (id, label) => {
    const list = events.filter((e) => e.categoria === id);
    return { id, nombre: label, sellos: list.filter((e) => e.asistio).length, total: list.length };
  };
  const categories = [summarize("semillero", PASSPORT_SEMILLERO_CATEGORY)];
  if (includeExternal) categories.push(summarize("externos", PASSPORT_EXTERNAL_CATEGORY));
  return {
    anio: yearNumber, nombre: (findProfileByEmail_(email) && findProfileByEmail_(email).nombre) || email,
    correo: email, categorias: categories, eventos: events, habilidades: getPassportAbilities_(email)
  };
}

function sincronizarEventosCalendario() {
  const events = getUpcomingCalendarEventsInternal_(true);
  getSpreadsheet_().toast(`${events.length} evento(s) sincronizado(s).`, "Cúmulo", 6);
  return { ok: true, actualizados: events.length };
}

const EVENT_ARCHIVE_START_KEY = "cumulo_eventos_archivo_desde";
const ABSENCE_PENALTY_START_KEY = "cumulo_inasistencia_penalizacion_desde";

function configureEventArchiveTrigger_(resetStartDate) {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === "archivarEventosFinalizados") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("archivarEventosFinalizados").timeBased().everyMinutes(15).create();
  const props = PropertiesService.getScriptProperties();
  if (resetStartDate || !props.getProperty(EVENT_ARCHIVE_START_KEY)) {
    props.setProperty(EVENT_ARCHIVE_START_KEY, Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd"));
  }
}

function archivarEventosFinalizados() {
  const timeZone = Session.getScriptTimeZone();
  const today = Utilities.formatDate(new Date(), timeZone, "yyyy-MM-dd");
  const props = PropertiesService.getScriptProperties();
  const from = props.getProperty(EVENT_ARCHIVE_START_KEY) || today;
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let creados = 0;
  try {
    const layout = getEventLayout_(getEventSheet_());
    ensureEventLayoutColumns_(layout, ["ciudad", "lugar", "categoria", "subcategoria", "etiquetas"]);
    const known = new Set();
    if (layout.sheet.getLastRow() >= layout.firstDataRow) {
      layout.sheet.getRange(layout.firstDataRow, 1, layout.sheet.getLastRow() - layout.firstDataRow + 1, layout.lastColumn).getDisplayValues().forEach((r) => {
        known.add(`${normalizeKey_(cellText_(r, layout.columns.nombre))}|${cellText_(r, layout.columns.fecha)}`);
      });
    }
    const now = new Date();
    calendar.getEvents(Utilities.parseDate(from, timeZone, "yyyy-MM-dd"), now).forEach((event) => {
      // Calendar devuelve los eventos del intervalo; solo archivar los que ya terminaron.
      if (event.getEndTime().getTime() > now.getTime()) return;
      const title = String(event.getTitle() || "").trim();
      const eventDate = Utilities.formatDate(event.getStartTime(), timeZone, "yyyy-MM-dd");
      const fechaTexto = formatEventDate_(eventDate);
      if (known.has(`${normalizeKey_(title)}|${fechaTexto}`)) return;
      const meta = parseCalendarEventDescription_(event.getDescription());
      const classification = normalizeEventClassification_(
        meta.categoria,
        meta.subcategoria,
        [],
        meta.etiquetas
      );
      const row = new Array(layout.lastColumn).fill("");
      row[layout.columns.nombre] = title;
      row[layout.columns.fecha] = fechaTexto;
      row[layout.columns.ciudad] = meta.ciudad;
      row[layout.columns.lugar] = meta.lugar || String(event.getLocation() || "").trim();
      row[layout.columns.categoria] = classification.categoria || "Actividades del semillero";
      row[layout.columns.subcategoria] = classification.subcategoria;
      row[layout.columns.etiquetas] = classification.etiquetas.join("; ");
      row[layout.columns.descripcion] = meta.description;
      const rowNumber = Math.max(layout.sheet.getLastRow() + 1, layout.firstDataRow);
      layout.sheet.getRange(rowNumber, 1, 1, layout.lastColumn).setNumberFormat("@").setValues([row]);
      creados += 1;
    });
    props.setProperty(EVENT_ARCHIVE_START_KEY, today);
    try {
      aplicarPenalizacionesInasistencia_();
    } catch (error) {}
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
  return { ok: true, creados };
}

function getDateKeyWithOffset_(timeZone, offsetDays) {
  const zone = timeZone || Session.getScriptTimeZone() || "America/Bogota";
  const todayKey = Utilities.formatDate(new Date(), zone, "yyyy-MM-dd");
  const parts = todayKey.split("-").map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + offsetDays));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function normalizeInscriptionDateKey_(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone() || "America/Bogota", "yyyy-MM-dd");
  }
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return "";
  const parsed = parseEventDriveDateIso_(raw);
  if (parsed) return parsed;
  return /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : "";
}

function aplicarPenalizacionesInasistencia_() {
  const timeZone = Session.getScriptTimeZone() || "America/Bogota";
  const today = getDateKeyWithOffset_(timeZone, 0);
  const yesterday = getDateKeyWithOffset_(timeZone, -1);
  const props = PropertiesService.getScriptProperties();
  let startDate = props.getProperty(ABSENCE_PENALTY_START_KEY);
  if (!startDate) {
    startDate = yesterday;
    props.setProperty(ABSENCE_PENALTY_START_KEY, startDate);
  }

  const layout = getFormLayout_(INSCRIPTION_SHEET_NAME, INSCRIPTION_HEADERS);
  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { ok: true, penalizados: 0 };
  const emailColumn = layout.columns.correo;
  const activityColumn = layout.columns.actividad;
  const dateColumn = layout.columns.fecha;
  const nameColumn = layout.columns.nombre;
  if (emailColumn === undefined || activityColumn === undefined || dateColumn === undefined) {
    return { ok: true, penalizados: 0 };
  }

  const attendedKeys = new Set();
  const attendanceSheet = getSpreadsheet_().getSheetByName(ATTENDANCE_SHEET_NAME);
  if (attendanceSheet && attendanceSheet.getLastRow() >= 2) {
    const attHeaders = attendanceSheet.getRange(1, 1, 1, attendanceSheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_);
    const attEmail = attHeaders.indexOf("correo");
    const attDate = attHeaders.indexOf("fecha");
    const attActivity = attHeaders.indexOf("actividad");
    if (attEmail >= 0 && attDate >= 0 && attActivity >= 0) {
      attendanceSheet.getRange(2, 1, attendanceSheet.getLastRow() - 1, attHeaders.length).getDisplayValues().forEach((row) => {
        const email = normalizeEmail_(row[attEmail]);
        const activityKey = normalizeKey_(row[attActivity]);
        const date = normalizeInscriptionDateKey_(row[attDate]);
        if (email && activityKey && date) attendedKeys.add(`${email}|${activityKey}|${date}`);
      });
    }
  }

  const penaltyRule = getPointRuleByKeys_(["absencePenalty", "absence_penalty", "penalizacionInasistencia", "penalizacion_inasistencia", "inasistencia"]) || {
    clave: "absencePenalty",
    puntos: -500,
    accion: "penalizacion_inasistencia",
    detalle: "Inasistencia a evento inscrito",
    motivo: "Se te restaron 500 puntos por no asistir a un evento al que te inscribiste."
  };
  const penaltyAmount = Math.abs(Math.round(Number(penaltyRule.puntos) || 0));
  if (!penaltyAmount) return { ok: true, penalizados: 0 };

  const existingPenalties = new Set(
    getPointRows_()
      .filter((row) => String(row.referencia || "").indexOf("penalizacion_inasistencia:") === 0)
      .map((row) => `${row.correo}|${row.referencia}`)
  );
  const rows = sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
  let penalizados = 0;
  rows.forEach((row) => {
    const email = normalizeEmail_(row[emailColumn]);
    const actividad = String(row[activityColumn] || "").trim();
    const fecha = normalizeInscriptionDateKey_(row[dateColumn]);
    if (!email || !actividad || !fecha) return;
    if (fecha < startDate || fecha >= today) return;
    const activityKey = normalizeKey_(actividad);
    if (attendedKeys.has(`${email}|${activityKey}|${fecha}`)) return;
    const reference = `penalizacion_inasistencia:${fecha}|${activityKey}`;
    if (existingPenalties.has(`${email}|${reference}`)) return;
    const detail = getRuleDetalle_(penaltyRule, { actividad, fecha }) || `Inasistencia a "${actividad}" del ${fecha}`;
    const username = resolvePointUsername_(email, nameColumn !== undefined ? String(row[nameColumn] || "").trim() : "");
    const result = recordPoint_(
      email,
      penaltyRule.accion || "penalizacion_inasistencia",
      -penaltyAmount,
      reference,
      detail,
      { username, allowNegative: true }
    );
    if (result && result.added) {
      existingPenalties.add(`${email}|${reference}`);
      penalizados += 1;
    }
  });
  return { ok: true, penalizados };
}

function aplicarPenalizacionesInasistencia() {
  return aplicarPenalizacionesInasistencia_();
}

function authorizeCalendarAccess() {
  const calendar = CalendarApp.getCalendarById(GOOGLE_CALENDAR_ID);
  if (!calendar) throw new Error("No se pudo acceder al calendario.");
}

function getUpcomingEventPosterSheet_() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  const sheet = spreadsheet.getSheetByName(UPCOMING_EVENT_SHEET_NAME) || spreadsheet.insertSheet(UPCOMING_EVENT_SHEET_NAME);
  let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(normalizeHeader_) : [];
  if (headers.length === 1 && !headers[0]) headers = [];
  const legacyKeywordColumn = headers.findIndex((header) => ["inscripcion", "inscripciones"].indexOf(header) >= 0);
  if (legacyKeywordColumn >= 0 && headers.indexOf("palabraclave") < 0) {
    headers[legacyKeywordColumn] = "palabraclave";
    sheet.getRange(1, legacyKeywordColumn + 1).setNumberFormat("@").setValue("palabraClave");
  }
  UPCOMING_EVENT_HEADERS.forEach((header) => {
    const key = normalizeHeader_(header);
    if (headers.indexOf(key) < 0) {
      headers.push(key);
      sheet.getRange(1, headers.length).setNumberFormat("@").setValue(header);
    }
  });
  return { sheet, headers, columns: Object.fromEntries(headers.map((h, i) => [h, i])) };
}

function getUpcomingEventPosterMap_() {
  const layout = getUpcomingEventPosterSheet_();
  const posterMap = {};
  const lastRow = layout.sheet.getLastRow();
  if (lastRow < 2) return posterMap;
  const rows = layout.sheet.getRange(2, 1, lastRow - 1, layout.headers.length).getDisplayValues();
  const imageValues = readImageColumnValues_(layout.sheet, 2, rows.length, layout.columns.imagen, rows);
  rows.forEach((row, index) => {
    const eventId = cellText_(row, layout.columns.idevento);
    const imageUrl = imageValues[index] || cellText_(row, layout.columns.imagen);
    if (eventId && imageUrl) posterMap[eventId] = normalizeDriveImageUrl_(imageUrl);
  });
  return posterMap;
}

function syncUpcomingCalendarSheet_(events) {
  const layout = getUpcomingEventPosterSheet_();
  const rows = events.map((event) => {
    const row = new Array(layout.headers.length).fill("");
    row[layout.columns.idevento] = event.eventId;
    row[layout.columns.titulo] = event.title;
    row[layout.columns.fecha] = event.eventDate;
    row[layout.columns.hora] = event.allDay ? "" : Utilities.formatDate(new Date(event.startTime), Session.getScriptTimeZone(), "HH:mm");
    row[layout.columns.horafin] = event.allDay ? "" : Utilities.formatDate(new Date(event.endTime), Session.getScriptTimeZone(), "HH:mm");
    row[layout.columns.ciudad] = event.ciudad || "";
    row[layout.columns.lugar] = event.lugar || "";
    row[layout.columns.categoria] = event.categoria || "";
    row[layout.columns.subcategoria] = event.subcategoria || "";
    row[layout.columns.etiquetas] = Array.isArray(event.etiquetas) ? event.etiquetas.join("; ") : "";
    row[layout.columns.descripcion] = event.description;
    row[layout.columns.cupos] = event.cupos == null ? "" : event.cupos;
    row[layout.columns.palabraclave] = event.palabraClave || "";
    row[layout.columns.imagen] = event.posterUrl;
    return row;
  });
  if (layout.sheet.getLastRow() > 1) layout.sheet.getRange(2, 1, layout.sheet.getLastRow() - 1, layout.headers.length).clearContent();
  if (rows.length) layout.sheet.getRange(2, 1, rows.length, layout.headers.length).setNumberFormat("@").setValues(rows);
  saveCalendarSheetSnapshot_(events.map((event) => event.eventId));
  ensureCalendarChangeTrigger_();
}

function getEventsFromLayout_(layout) {
  const lastRow = layout.sheet.getLastRow();
  if (lastRow < layout.firstDataRow) return [];
  const rows = layout.sheet.getRange(layout.firstDataRow, 1, lastRow - layout.firstDataRow + 1, layout.lastColumn).getDisplayValues();
  const imageValues = readImageColumnValues_(layout.sheet, layout.firstDataRow, rows.length, layout.columns.imagen, rows);
  const posterColumn = layout.columns.afiche >= 0 ? layout.columns.afiche : -1;
  const posterValues = posterColumn >= 0 && posterColumn !== layout.columns.imagen
    ? readImageColumnValues_(layout.sheet, layout.firstDataRow, rows.length, posterColumn, rows)
    : imageValues;
  return rows
    .map((values, index) => {
      const nombre = cellText_(values, layout.columns.nombre);
      const fechaTexto = cellText_(values, layout.columns.fecha);
      const legacyCategories = layout.columns.categorias >= 0
        ? splitLegacyCategories_(cellText_(values, layout.columns.categorias))
        : [];
      const classification = normalizeEventClassification_(
        cellText_(values, layout.columns.categoria),
        cellText_(values, layout.columns.subcategoria),
        legacyCategories,
        cellText_(values, layout.columns.etiquetas)
      );
      if (!nombre || !fechaTexto || (!classification.categoria && !classification.subcategoria)) return null;
      const posterImage = posterColumn >= 0
        ? (posterValues[index] || cellText_(values, posterColumn))
        : "";
      const sheetPhotos = parseEventSheetPhotos_(cellText_(values, layout.columns.fotos));
      const fotoPrincipal = normalizeDriveImageUrl_(
        imageValues[index] ||
        cellText_(values, layout.columns.imagen) ||
        ""
      );
      const imagen = normalizeDriveImageUrl_(
        fotoPrincipal ||
        sheetPhotos[0] ||
        posterImage ||
        ""
      );
      return {
        nombre, fechaTexto,
        categoria: classification.categoria,
        subcategoria: classification.subcategoria,
        etiquetas: classification.etiquetas,
        ciudad: cellText_(values, layout.columns.ciudad),
        lugar: cellText_(values, layout.columns.lugar),
        categorias: [classification.categoria, classification.subcategoria].filter(Boolean),
        imagen,
        fotoPrincipal,
        afiche: normalizeDriveImageUrl_(posterImage),
        descripcion: cellText_(values, layout.columns.descripcion),
        fotos: sheetPhotos,
        carpetaDrive: cellText_(values, layout.columns.carpetaDrive),
        _row: layout.firstDataRow + index
      };
    }).filter(Boolean);
}

function getEventSheet_() {
  migrateLegacySheetNames_();
  const spreadsheet = getSpreadsheet_();
  const sheet = spreadsheet.getSheetByName(EVENT_SHEET_NAME);
  if (!sheet) throw new Error(`No existe la pestaña "${EVENT_SHEET_NAME}".`);
  return sheet;
}

function getEventLayout_(sheet) {
  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_);
  const findColumn = (aliases) => aliases.map((a) => headers.indexOf(a)).find((i) => i >= 0) ?? -1;
  return {
    sheet, lastColumn, headerRow: 1, firstDataRow: 2,
    columns: {
      nombre: findColumn(["nombre"]),
      fecha: findColumn(["fecha", "fechatexto", "fecha_texto"]),
      ciudad: findColumn(["ciudad"]),
      lugar: findColumn(["lugar"]),
      categoria: findColumn(["categoria"]),
      subcategoria: findColumn(["subcategoria"]),
      etiquetas: findColumn(["etiquetas"]),
      categorias: findColumn(["categorias"]),
      descripcion: findColumn(["descripcion", "descripcion_evento"]),
      imagen: findColumn(["imagen", "imagen_url"]),
      afiche: findColumn(["afiche", "afiche_url", "poster", "poster_url"]),
      fotos: findColumn(["fotos", "imagenes"]),
      carpetaDrive: findColumn(["carpetadrive", "carpeta_drive"])
    }
  };
}

function getProfileSheet_() {
  const spreadsheet = getSpreadsheet_();
  const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, PROFILE_HEADERS.length).setValues([PROFILE_HEADERS]);
    return sheet;
  }
  let lastColumn = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_);
  PROFILE_HEADERS.forEach((header) => {
    const key = normalizeHeader_(header);
    if (headers.indexOf(key) >= 0) return;
    sheet.getRange(1, headers.length + 1).setNumberFormat("@").setValue(header);
    headers.push(key);
  });
  return sheet;
}

function getSpreadsheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error("El Apps Script debe estar vinculado a la hoja de cálculo.");
  return spreadsheet;
}

function getFirstDataRow_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, PROFILE_HEADERS.length).setValues([PROFILE_HEADERS]);
  }
  return 2;
}

function formatEventDate_(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) throw new Error("Selecciona una fecha válida.");
  return `${Number(match[3])} de ${EVENT_MONTHS[Number(match[2]) - 1]} de ${match[1]}`;
}

function cellText_(values, column) {
  return (column < 0 || column >= values.length) ? "" : String(values[column] == null ? "" : values[column]).trim();
}

function normalizeHeader_(value) {
  return String(value == null ? "" : value).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");
}

function normalizeKey_(value) {
  return String(value == null ? "" : value).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}

function limpiarCacheConfiguracion_() {
  const cache = CacheService.getScriptCache();
  cache.remove(POINT_RULES_CACHE_KEY);
  cache.remove(CATEGORIES_CACHE_KEY);
  try {
    getSpreadsheet_().toast("Caché de categorías y reglas de puntos limpiada.", "Cúmulo", 5);
  } catch (e) {}
}

function getCategoriesConfig_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CATEGORIES_CACHE_KEY);
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }

  const sheet = getSpreadsheet_().getSheetByName(CATEGORIES_SHEET_NAME);
  const items = [];
  if (sheet && sheet.getLastRow() >= 2) {
    const lastCol = Math.max(sheet.getLastColumn(), 1);
    const headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(normalizeHeader_);
    const col = (name) => headers.indexOf(name);
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getDisplayValues();
    rows.forEach((r) => {
      const activeRaw = col("activa") >= 0 ? normalizeKey_(r[col("activa")]) : "si";
      if (["no", "false", "0", "inactiva", "oculto"].indexOf(activeRaw) >= 0) return;
      const nombre = col("nombre") >= 0 ? String(r[col("nombre")] || "").trim() : "";
      if (!nombre) return;
      const slug = col("slug") >= 0 && String(r[col("slug")] || "").trim()
        ? normalizeKey_(r[col("slug")]).replace(/\s+/g, "-")
        : normalizeKey_(nombre).replace(/\s+/g, "-");
      const passport = col("pasaporte") >= 0 ? normalizeKey_(r[col("pasaporte")]) : "externos";
      const aliases = col("alias") >= 0
        ? String(r[col("alias")] || "").split(/[,;\n]+/).map((a) => normalizeKey_(a)).filter(Boolean)
        : [];
      items.push({ slug, nombre, passport, aliases });
    });
  }

  const config = { items };
  cache.put(CATEGORIES_CACHE_KEY, JSON.stringify(config), 300);
  return config;
}

function splitLegacyCategories_(value) {
  const parts = [];
  (Array.isArray(value) ? value : [value]).forEach((raw) => {
    String(raw || "").split(/[,;\n]+/).forEach((part) => {
      const text = part.trim();
      if (text && parts.indexOf(text) < 0) parts.push(text);
    });
  });
  return parts;
}

function normalizeEventType_(value) {
  const key = normalizeKey_(value);
  if (!key) return "";
  if (
    key === normalizeKey_("Actividades del semillero") ||
    key === "semillero" ||
    key === "actividades-del-semillero"
  ) return "Actividades del semillero";
  if (
    key === normalizeKey_("Eventos externos") ||
    key === "externos" ||
    key === "eventos-externos"
  ) return "Eventos externos";
  return "";
}

function eventSlug_(value) {
  return normalizeKey_(value).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function canonicalEventSubcategory_(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const key = normalizeKey_(raw);
  const slug = eventSlug_(raw);
  const aliases = {
    "festival": "Festivales",
    "festivales": "Festivales",
    "conferencia": "Conferencias",
    "charla": "Conferencias",
    "visita-a-colegio": "Visitas a colegios",
    "visitas-colegios": "Visitas a colegios",
    "colegio": "Visitas a colegios",
    "visita-a-universidad": "Visitas a universidades",
    "visitas-universidades": "Visitas a universidades",
    "visitas-a-universidad": "Visitas a universidades",
    "eventos-astronomicos": "Eventos astronómicos",
    "taller": "Talleres",
    "visita-a-observatorio": "Visitas a observatorios",
    "visitas-a-observatorio": "Visitas a observatorios",
    "visitas-observatorios": "Visitas a observatorios",
    "observacion-con-telescopio": "Observación por telescopio",
    "observaciones-por-telescopio": "Observación por telescopio",
    "telescopio": "Observación por telescopio"
  };
  if (Object.prototype.hasOwnProperty.call(aliases, slug)) return aliases[slug];
  if (Object.prototype.hasOwnProperty.call(aliases, key)) return aliases[key];
  let match = "";
  EVENT_TYPES.forEach((type) => {
    EVENT_SUBCATEGORY_MAP[type].forEach((label) => {
      if (!match && (normalizeKey_(label) === key || eventSlug_(label) === slug)) match = label;
    });
  });
  return match || raw;
}

function getEventTypeForSubcategory_(subcategory) {
  const label = canonicalEventSubcategory_(subcategory);
  return EVENT_TYPES.find((type) => EVENT_SUBCATEGORY_MAP[type].indexOf(label) >= 0) || "";
}

function isKnownEventSubcategory_(value) {
  const label = canonicalEventSubcategory_(value);
  return EVENT_TYPES.some((type) => EVENT_SUBCATEGORY_MAP[type].indexOf(label) >= 0);
}

function parseEventTags_(value) {
  const tags = [];
  (Array.isArray(value) ? value : [value]).forEach((raw) => {
    String(raw || "").split(/[,;\n]+/).forEach((part) => {
      const text = part.trim();
      if (!text) return;
      const key = normalizeKey_(text);
      const match = EVENT_TAGS.find((tag) => normalizeKey_(tag) === key);
      const tag = match || text;
      if (tags.indexOf(tag) < 0) tags.push(tag);
    });
  });
  return tags;
}

function normalizeEventClassification_(rawCategoria, rawSubcategoria, legacyCategories, rawTags) {
  const legacyParts = splitLegacyCategories_(legacyCategories);
  let legacyType = "";
  let legacySubcategory = "";
  legacyParts.forEach((part) => {
    const type = normalizeEventType_(part);
    if (type) {
      if (!legacyType) legacyType = type;
      return;
    }
    if (!legacySubcategory) {
      const subcategory = canonicalEventSubcategory_(part);
      if (subcategory) legacySubcategory = subcategory;
    }
  });

  let categoria = normalizeEventType_(rawCategoria);
  let subcategoria = canonicalEventSubcategory_(rawSubcategoria);
  if (!categoria && rawCategoria && !subcategoria) {
    const candidate = canonicalEventSubcategory_(rawCategoria);
    if (isKnownEventSubcategory_(candidate)) subcategoria = candidate;
  }
  if (!categoria && subcategoria && isKnownEventSubcategory_(subcategoria)) {
    categoria = getEventTypeForSubcategory_(subcategoria);
  }
  if (!categoria && legacyType) categoria = legacyType;
  if (!categoria && legacySubcategory) {
    categoria = getEventTypeForSubcategory_(legacySubcategory) || "Eventos externos";
  }
  if (!subcategoria && legacySubcategory) subcategoria = legacySubcategory;
  return {
    categoria,
    subcategoria,
    etiquetas: parseEventTags_(rawTags)
  };
}

function eventClassificationFromValues_(categoria, subcategoria, etiquetas) {
  const type = normalizeEventType_(categoria);
  if (!type) throw new Error("Categoría no válida.");
  const subcategory = canonicalEventSubcategory_(subcategoria);
  if (!subcategory || EVENT_SUBCATEGORY_MAP[type].indexOf(subcategory) < 0) {
    throw new Error("La subcategoría no pertenece a la categoría seleccionada.");
  }
  const tags = parseEventTags_(etiquetas);
  const invalidTag = tags.find((tag) => EVENT_TAGS.indexOf(tag) < 0);
  if (invalidTag) throw new Error(`Etiqueta no válida: ${invalidTag}`);
  return { categoria: type, subcategoria: subcategory, etiquetas: tags };
}

function eventClassificationFromInput_(payload) {
  const legacy = splitLegacyCategories_(payload.categories != null ? payload.categories : payload.categorias);
  const normalized = normalizeEventClassification_(
    payload.categoria,
    payload.subcategoria,
    legacy,
    payload.etiquetas
  );
  return eventClassificationFromValues_(normalized.categoria, normalized.subcategoria, normalized.etiquetas);
}

function ensureEventLayoutColumns_(layout, requiredHeaders) {
  requiredHeaders.forEach((header) => {
    const name = header === "carpetaDrive" ? "carpetaDrive" : normalizeHeader_(header);
    if (layout.columns[name] !== undefined && layout.columns[name] >= 0) return;
    layout.columns[name] = layout.lastColumn;
    layout.lastColumn += 1;
    layout.sheet.getRange(layout.headerRow, layout.lastColumn).setNumberFormat("@").setValue(header);
  });
}

function isExplicitPointMessage_(value) {
  const text = String(value || "").trim();
  if (!text) return false;
  return /^(?:ganaste|sumaste|obtuviste|recibiste|lograste|desbloqueaste|completaste)\b/i.test(text) ||
    /\bpuntos?\b/i.test(text);
}

function extractNavigationRuleKey_(clave, referencia, action) {
  const rawRef = String(referencia || "").trim().toLowerCase();
  const rawClave = String(clave || "").trim().toLowerCase();
  const rawAction = normalizeKey_(action);
  let key = "";
  if (rawRef.indexOf("nav:") === 0) key = rawRef.slice(4);
  else if (rawClave.indexOf("nav:") === 0) key = rawClave.slice(4);
  else if (rawClave.indexOf("navigation:") === 0) key = rawClave.slice(11);
  else if (rawAction === "navegacion" && normalizeKey_(clave) !== "navigation") key = rawClave;
  key = key.trim();
  if (!key || /[{}*]/.test(key) || key.indexOf("clave_nav") >= 0) return "";
  return key;
}

function getNavigationRuleSeeds_() {
  const seeds = [
    { key: "portafolio_visitar", detalle: "Visitar el portafolio", reason: "visitar el portafolio" },
    { key: "hoja_vida_visitar", detalle: "Visitar la Hoja de vida", reason: "visitar la Hoja de vida" },
    { key: "eventos_visitar", detalle: "Visitar los próximos eventos", reason: "visitar los próximos eventos" },
    { key: "grabaciones_visitar", detalle: "Visitar las grabaciones", reason: "visitar las grabaciones" },
    { key: "productos_visitar", detalle: "Visitar los productos", reason: "visitar los productos" },
    { key: "libreria_visitar", detalle: "Visitar la Librería virtual", reason: "visitar la Librería virtual" },
    { key: "puntos_abrir", detalle: "Abrir tus puntos", reason: "abrir tus puntos" },
    { key: "ranking_abrir", detalle: "Abrir el ranking", reason: "abrir el ranking" },
    { key: "perfil_abrir", detalle: "Abrir tu perfil", reason: "abrir tu perfil" },
    { key: "pasaporte_abrir", detalle: "Abrir tu pasaporte", reason: "abrir tu pasaporte" },
    { key: "whatsapp_abrir", detalle: "Abrir WhatsApp", reason: "abrir WhatsApp" },
    { key: "hoja_vida_ficha", detalle: "Abrir una ficha de la Hoja de vida", reason: "abrir una ficha de la Hoja de vida" },
    { key: "hoja_vida_semillero_girar", detalle: "Girar una tarjeta del semillero", reason: "girar una tarjeta del semillero" },
    { key: "hoja_vida_ciudad", detalle: "Cambiar el filtro de ciudad", reason: "cambiar el filtro de ciudad" },
    { key: "hoja_vida_anio", detalle: "Cambiar el filtro de año", reason: "cambiar el filtro de año" },
    { key: "hoja_vida_semillero", detalle: "Cambiar a las actividades del semillero", reason: "cambiar a las actividades del semillero" },
    { key: "hoja_vida_buscar", detalle: "Buscar en la Hoja de vida", reason: "buscar en la Hoja de vida" },
    { key: "productos_carrito", detalle: "Abrir el carrito de productos", reason: "abrir el carrito de productos" },
    { key: "productos_agregar", detalle: "Agregar un producto al carrito", reason: "agregar un producto al carrito" },
    { key: "productos_abrir", detalle: "Abrir un producto", reason: "abrir un producto" },
    { key: "productos_buscar", detalle: "Buscar productos", reason: "buscar productos" },
    { key: "productos_ordenar", detalle: "Ordenar productos", reason: "ordenar productos" },
    { key: "eventos_girar", detalle: "Girar la tarjeta de un próximo evento", reason: "girar la tarjeta de un próximo evento" },
    { key: "libreria_pagina", detalle: "Pasar de la primera página del libro", reason: "pasar de la primera página del libro" },
    { key: "grabaciones_layout", detalle: "Cambiar la vista de grabaciones", reason: "cambiar la vista de grabaciones" },
    { key: "grabaciones_playlist_astrolecturas", detalle: "Abrir la playlist Astrolecturas", reason: "abrir la playlist Astrolecturas" },
    { key: "grabaciones_buscar", detalle: "Buscar grabaciones", reason: "buscar grabaciones" }
  ];
  (getCategoriesConfig_().items || []).forEach((category) => {
    seeds.push({
      key: `hoja_vida_categoria:${category.slug}`,
      detalle: `Filtrar la categoría ${category.nombre}`,
      reason: `filtrar la categoría ${category.nombre}`
    });
  });
  const socialLabels = {
    instagram: "Instagram",
    x: "X/Twitter",
    threads: "Threads",
    youtube: "YouTube",
    canal: "Canal de Cúmulo",
    email: "Correo",
    form: "Formulario",
    whatsapp: "WhatsApp"
  };
  Object.keys(socialLabels).forEach((key) => {
    seeds.push({
      key: `social:${key}`,
      detalle: `Abrir ${socialLabels[key]}`,
      reason: `abrir ${socialLabels[key]}`
    });
  });
  const unique = {};
  seeds.forEach((seed) => {
    if (!unique[seed.key]) unique[seed.key] = seed;
  });
  return Object.keys(unique).map((key) => unique[key]);
}

function migrarReglasPuntosCategorias_() {
  const sheet = getSpreadsheet_().getSheetByName(POINT_RULES_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return { ok: true, updated: 0 };
  const requiredHeaders = ["clave", "tipo", "puntos", "accion_log", "referencia_log", "detalle_log", "motivo", "activa", "meta"];
  let lastColumn = Math.max(sheet.getLastColumn(), 1);
  let headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(normalizeHeader_);
  if (headers.length === 1 && !headers[0]) headers = [];
  requiredHeaders.forEach((header) => {
    if (headers.indexOf(header) >= 0) return;
    sheet.getRange(1, headers.length + 1).setNumberFormat("@").setValue(header);
    headers.push(header);
    lastColumn = Math.max(lastColumn, headers.length);
  });
  const col = (name) => headers.indexOf(name);
  const tipoCol = col("tipo");
  if (tipoCol < 0) return { ok: true, updated: 0 };
  const motivoCol = col("motivo");
  const puntosCol = col("puntos");
  const claveCol = col("clave");
  const accionCol = col("accion_log");
  const referenciaCol = col("referencia_log");
  const detalleCol = col("detalle_log");
  const range = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastColumn);
  const display = range.getDisplayValues();
  let updated = 0;
  const existingNavigationKeys = {};
  const existingRuleKeys = {};
  const navigationDefaults = {
    points: 0,
    category: "Navegación",
    action: "navegacion"
  };
  const setCellIfChanged = (rowNumber, rowValues, column, value) => {
    if (column < 0) return false;
    const current = String(rowValues[column] == null ? "" : rowValues[column]).trim();
    const next = String(value == null ? "" : value).trim();
    if (current === next) return false;
    sheet.getRange(rowNumber, column + 1).setNumberFormat("@").setValue(next);
    updated += 1;
    return true;
  };
  display.forEach((row, index) => {
    const rowNumber = index + 2;
    const clave = claveCol >= 0 ? String(row[claveCol] || "").trim() : "";
    const claveKey = normalizeKey_(clave);
    if (claveKey) existingRuleKeys[claveKey] = true;
    const actionRaw = accionCol >= 0 ? String(row[accionCol] || "").trim() : "";
    const actionKey = normalizeKey_(actionRaw);
    const referenciaRaw = referenciaCol >= 0 ? String(row[referenciaCol] || "").trim() : "";
    const detalleRaw = detalleCol >= 0 ? String(row[detalleCol] || "").trim() : "";
    const motivoRaw = motivoCol >= 0 ? String(row[motivoCol] || "").trim() : "";
    const currentTipo = tipoCol >= 0 ? String(row[tipoCol] || "").trim() : "";
    const currentTipoKey = normalizeKey_(currentTipo);
    let category = "";
    if (currentTipoKey === "navegacion") category = "Navegación";
    else if (currentTipoKey === "participacion") category = "Participación";
    else if (currentTipoKey === "retos") category = "Retos";
    else if (
      ["dailylogin", "firstlogin", "navigation", "inicio_sesion", "primer_inicio_sesion", "navegacion"].indexOf(claveKey) >= 0 ||
      ["inicio_sesion", "primer_inicio_sesion", "navegacion"].indexOf(actionKey) >= 0
    ) category = "Navegación";
    else if (
      claveKey.indexOf("video") === 0 ||
      claveKey.indexOf("racha") === 0 ||
      actionKey === "video"
    ) category = "Retos";
    else category = "Participación";
    const points = puntosCol >= 0
      ? Math.round(Number(String(row[puntosCol] || "").replace(",", ".")) || 0)
      : 0;
    const placeholderText = `${referenciaRaw} ${detalleRaw} ${motivoRaw}`;
    const isGenericNavigation = claveKey === "navigation" ||
      (actionKey === "navegacion" && /[{}]/.test(placeholderText));
    if (isGenericNavigation) {
      if (points > 0) navigationDefaults.points = points;
      if (category) navigationDefaults.category = category;
      navigationDefaults.action = actionRaw || navigationDefaults.action;
    }
    setCellIfChanged(rowNumber, row, tipoCol, category);
    if (isGenericNavigation) {
      const genericDetalle = detalleRaw && !/[{}]/.test(detalleRaw) ? detalleRaw : "Navegar por la página";
      const genericMotivo = motivoRaw && isExplicitPointMessage_(motivoRaw) && !/[{}]/.test(motivoRaw)
        ? motivoRaw
        : `Ganaste ${points} ${points === 1 ? "punto" : "puntos"} por navegar por la página.`;
      setCellIfChanged(rowNumber, row, referenciaCol, "nav:*");
      setCellIfChanged(rowNumber, row, detalleCol, genericDetalle);
      setCellIfChanged(rowNumber, row, motivoCol, genericMotivo);
    } else if (motivoRaw && !isExplicitPointMessage_(motivoRaw)) {
      setCellIfChanged(
        rowNumber,
        row,
        motivoCol,
        `Ganaste ${points} ${points === 1 ? "punto" : "puntos"} por ${motivoRaw.replace(/[.!?]+$/, "")}.`
      );
    }
    const navKey = extractNavigationRuleKey_(clave, referenciaRaw, actionRaw);
    if (navKey) existingNavigationKeys[navKey] = true;
  });

  const navigationPoints = navigationDefaults.points > 0 ? navigationDefaults.points : 0;
  if (navigationPoints > 0) {
    getNavigationRuleSeeds_().forEach((seed) => {
      if (existingNavigationKeys[seed.key]) return;
      const row = new Array(headers.length).fill("");
      const set = (header, value) => {
        const column = col(header);
        if (column >= 0) row[column] = value;
      };
      set("clave", seed.key);
      set("tipo", navigationDefaults.category);
      set("puntos", navigationPoints);
      set("accion_log", navigationDefaults.action);
      set("referencia_log", `nav:${seed.key}`);
      set("detalle_log", seed.detalle);
      set("motivo", `Ganaste ${navigationPoints} ${navigationPoints === 1 ? "punto" : "puntos"} por ${seed.reason}.`);
      set("activa", "Sí");
      set("meta", "");
      const rowNumber = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(rowNumber, 1, 1, headers.length).setNumberFormat("@").setValues([row]);
      existingNavigationKeys[seed.key] = true;
      updated += 1;
    });
  }
  const hasFullNameRule = existingRuleKeys.fullname || existingRuleKeys.nombrecompleto || existingRuleKeys.full_name || existingRuleKeys.nombre_completo;
  if (!hasFullNameRule) {
    const row = new Array(headers.length).fill("");
    const set = (header, value) => {
      const column = col(header);
      if (column >= 0) row[column] = value;
    };
    set("clave", "fullName");
    set("tipo", "Participación");
    set("puntos", 50);
    set("accion_log", "nombre_completo");
    set("referencia_log", "nombre_completo_registrado");
    set("detalle_log", "Nombre completo agregado al perfil");
    set("motivo", "Ganaste 50 puntos por agregar tu nombre completo al perfil.");
    set("activa", "Sí");
    set("meta", "");
    const rowNumber = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(rowNumber, 1, 1, headers.length).setNumberFormat("@").setValues([row]);
    existingRuleKeys.fullname = true;
    updated += 1;
  }
  const hasAbsencePenaltyRule = existingRuleKeys.absencepenalty || existingRuleKeys.absence_penalty || existingRuleKeys.penalizacioninasistencia || existingRuleKeys.penalizacion_inasistencia || existingRuleKeys.inasistencia;
  if (!hasAbsencePenaltyRule) {
    const row = new Array(headers.length).fill("");
    const set = (header, value) => {
      const column = col(header);
      if (column >= 0) row[column] = value;
    };
    set("clave", "absencePenalty");
    set("tipo", "Participación");
    set("puntos", -500);
    set("accion_log", "penalizacion_inasistencia");
    set("referencia_log", "penalizacion_inasistencia");
    set("detalle_log", "Inasistencia a evento inscrito");
    set("motivo", "Se te restaron 500 puntos por no asistir a un evento al que te inscribiste.");
    set("activa", "Sí");
    set("meta", "");
    const rowNumber = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(rowNumber, 1, 1, headers.length).setNumberFormat("@").setValues([row]);
    existingRuleKeys.absencepenalty = true;
    updated += 1;
  }
  if (updated) CacheService.getScriptCache().remove(POINT_RULES_CACHE_KEY);
  return { ok: true, updated };
}

function migrarReglasPuntosCategorias() {
  return migrarReglasPuntosCategorias_();
}

function getPointRulesConfig_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(POINT_RULES_CACHE_KEY);
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }

  const actions = {};
  const achievements = { asistencia: [], videos: [], racha: [] };
  const actionCategories = {};
  const achievementCategories = {};
  const navigationRules = {};
  let needsMigration = false;
  let hasGenericNavigationRule = false;
  let hasFullNameRule = false;
  let hasAbsencePenaltyRule = false;

  const sheet = getSpreadsheet_().getSheetByName(POINT_RULES_SHEET_NAME);
  if (sheet && sheet.getLastRow() >= 2) {
    const lastCol = Math.max(sheet.getLastColumn(), 1);
    const headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(normalizeHeader_);
    const col = (name) => headers.indexOf(name);
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getDisplayValues();
    rows.forEach((r) => {
      const rawClaveKey = col("clave") >= 0 ? normalizeKey_(r[col("clave")]) : "";
      if (["fullname", "nombrecompleto", "full_name", "nombre_completo"].indexOf(rawClaveKey) >= 0) hasFullNameRule = true;
      if (["absencepenalty", "absence_penalty", "penalizacioninasistencia", "penalizacion_inasistencia", "inasistencia"].indexOf(rawClaveKey) >= 0) hasAbsencePenaltyRule = true;
      const activeRaw = col("activa") >= 0 ? normalizeKey_(r[col("activa")]) : "si";
      if (["no", "false", "0", "inactiva", "oculto"].indexOf(activeRaw) >= 0) return;
      const clave = col("clave") >= 0 ? String(r[col("clave")] || "").trim() : "";
      const rawTipo = col("tipo") >= 0 ? String(r[col("tipo")] || "").trim() : "";
      const tipoKey = normalizeKey_(rawTipo);
      const puntos = Number(String(col("puntos") >= 0 ? r[col("puntos")] : "").replace(",", "."));
      if (!clave || !Number.isFinite(puntos)) return;

      const metaRaw = col("meta") >= 0 ? String(r[col("meta")] || "").trim() : "";
      const meta = Number(metaRaw.replace(",", "."));
      const isAchievement = (Number.isFinite(meta) && meta > 0) || tipoKey === "logro";
      const categoryKey = ["navegacion", "participacion", "retos"].indexOf(tipoKey) >= 0 ? tipoKey : "";
      const categoryLabel = categoryKey ? rawTipo : "";
      const accionRaw = col("accion_log") >= 0 ? String(r[col("accion_log")] || "").trim() : "";
      const referenciaRaw = col("referencia_log") >= 0 ? String(r[col("referencia_log")] || "").trim() : "";
      const detalleRaw = col("detalle_log") >= 0 ? String(r[col("detalle_log")] || "").trim() : "";
      const motivoRaw = col("motivo") >= 0 ? String(r[col("motivo")] || "").trim() : "";
      if (!categoryKey && (!tipoKey || tipoKey === "accion" || tipoKey === "logro")) needsMigration = true;
      if (motivoRaw && !isExplicitPointMessage_(motivoRaw)) needsMigration = true;
      if (/[{}]/.test(`${referenciaRaw} ${detalleRaw} ${motivoRaw}`)) needsMigration = true;

      if (isAchievement) {
        if (!Number.isFinite(meta) || meta <= 0) return;
        const grupo = clave.indexOf("asistencia") === 0 ? "asistencia"
          : (clave.indexOf("video") === 0 ? "videos" : (clave.indexOf("racha") === 0 ? "racha" : ""));
        if (!grupo) return;
        const referencia = referenciaRaw || `logro_${clave}`;
        achievements[grupo].push({
          clave,
          meta,
          puntos,
          accion: accionRaw || clave,
          referencia,
          detalle: detalleRaw || motivoRaw || clave,
          motivo: motivoRaw,
          categoria: categoryKey,
          categoriaLabel: categoryLabel
        });
        achievementCategories[referencia] = categoryKey;
      } else {
        const action = {
          clave,
          puntos,
          accion: accionRaw || clave,
          referencia: referenciaRaw,
          detalle: detalleRaw,
          motivo: motivoRaw,
          categoria: categoryKey,
          categoriaLabel: categoryLabel
        };
        actions[clave] = action;
        actionCategories[normalizeKey_(action.accion)] = categoryKey;
        actionCategories[normalizeKey_(clave)] = categoryKey;
        const navKey = extractNavigationRuleKey_(clave, referenciaRaw, action.accion);
        if (navKey) navigationRules[navKey] = action;
        if (normalizeKey_(clave) === "navigation" || normalizeKey_(action.accion) === "navegacion") {
          hasGenericNavigationRule = true;
        }
      }
    });
  }
  if (hasGenericNavigationRule && Object.keys(navigationRules).length === 0) needsMigration = true;
  if (sheet && sheet.getLastRow() >= 2 && !hasFullNameRule) needsMigration = true;
  if (sheet && sheet.getLastRow() >= 2 && !hasAbsencePenaltyRule) needsMigration = true;

  if (needsMigration && !pointRulesMigrationRunning) {
    pointRulesMigrationRunning = true;
    try {
      const migrated = migrarReglasPuntosCategorias_();
      if (migrated && migrated.updated) {
        cache.remove(POINT_RULES_CACHE_KEY);
        pointRulesMigrationRunning = false;
        return getPointRulesConfig_();
      }
    } catch (error) {
      pointRulesMigrationRunning = false;
    }
    pointRulesMigrationRunning = false;
  }

  const config = { actions, achievements, actionCategories, achievementCategories, navigationRules };
  cache.put(POINT_RULES_CACHE_KEY, JSON.stringify(config), 300);
  return config;
}

function parseEventCapacity_(value) {
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return null;
  const cupos = Number(raw);
  if (!Number.isInteger(cupos) || cupos < 1) throw new Error("Cupos no válidos.");
  return cupos;
}

function normalizeText_(value, maxLength, label) {
  const text = String(value == null ? "" : value).trim();
  if (!text) throw new Error(`El campo ${label} es obligatorio.`);
  if (text.length > maxLength) throw new Error(`El campo ${label} supera el máximo permitido.`);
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
    return ContentService.createTextOutput(`${callback}(${json});`).setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
