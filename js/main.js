(() => {
  "use strict";

  const CONFIG = {
    siteName: "Cúmulo Bogotá",
    links: {
      form: {
        label: "tiny.cc/cumulobogota",
        short: "Formulario",
        url: "https://tiny.cc/cumulobogota",
        icon: "link"
      },
      whatsapp: {
        label: "WhatsApp Business 333 250 3218",
        short: "WhatsApp",
        url: "https://wa.me/573332503218",
        icon: "whatsapp"
      },
      instagram: {
        label: "Instagram @cumulobogota",
        short: "Instagram",
        url: "https://instagram.com/cumulobogota",
        icon: "instagram"
      },
      x: {
        label: "X/Twitter @cumulobogota",
        short: "X / Twitter",
        url: "https://x.com/cumulobogota",
        icon: "x"
      },
      threads: {
        label: "Threads @cumulobogota",
        short: "Threads",
        url: "https://www.threads.net/@cumulobogota",
        icon: "threads"
      },
      youtube: {
        label: "YouTube @cumulobogota",
        short: "YouTube",
        url: "https://www.youtube.com/@C%C3%BAmuloBogot%C3%A1",
        icon: "youtube"
      },
      canal: {
        label: "Canal de Cúmulo @cumulobogota",
        short: "Canal",
        url: "https://whatsapp.com/channel/0029VaRhpRQHwXbGuyprbB1a",
        icon: "canal"
      },
      email: {
        label: "Correo: cumulobogota@gmail.com",
        short: "Correo",
        url: "mailto:cumulobogota@gmail.com",
        icon: "email"
      }
    },
    profile: {
      appsScriptUrl: "https://script.google.com/macros/s/AKfycbzXLTWIy8mi1amvpGCp4l2IYY_iLodRqGlU6jalXvATqwlcbTV8iJUDs4ZpL1cc1yAq7A/exec"
    },
    cv: {
      canvaUrl: "https://canva.link/39stqt8iw43altp"
    },
    eventCategories: [
      {
        value: "eventos-externos",
        label: "Eventos externos",
        aliases: ["Externos"],
        subcategories: [
          { value: "conferencias", label: "Conferencias", aliases: ["Conferencia", "Charla"] },
          { value: "eventos-astronomicos", label: "Eventos astronómicos", aliases: ["Observación", "Observatorio", "Encuentro", "Feria", "Comunidad", "Medio"] },
          { value: "festivales", label: "Festivales", aliases: ["Festival"] },
          { value: "visitas-a-colegios", label: "Visitas a colegios", aliases: ["Visita a colegio", "Colegio"] },
          { value: "visitas-a-universidades", label: "Visitas a universidades", aliases: ["Visita a universidad", "Visita"] }
        ]
      },
      {
        value: "actividades-del-semillero",
        label: "Actividades del semillero",
        aliases: ["Semillero"],
        subcategories: [
          { value: "astrolecturas", label: "Astrolecturas", aliases: [] },
          { value: "astrocine", label: "Astrocine", aliases: [] },
          { value: "conferencias", label: "Conferencias", aliases: ["Conferencia", "Charla"] },
          { value: "talleres", label: "Talleres", aliases: ["Taller"] },
          { value: "visitas-a-observatorios", label: "Visitas a observatorios", aliases: ["Visita a observatorio", "Visitas a observatorio"] },
          { value: "observacion-por-telescopio", label: "Observación por telescopio", aliases: ["Observaciones por telescopio", "Observación con telescopio"] }
        ]
      }
    ],
    eventTags: ["Galileo", "Atlas", "Apolo", "Domo", "Astrochaza", "Evento pago", "Dobson", "SvBony", "Invitaciones a eventos", "Viajes"]
  };

  const icons = {
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
    canal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>'
  };

  const escapeHTML = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const extractDriveImageId = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    if (/^[\w-]{20,}$/.test(text)) return text;
    const patterns = [
      /\/d\/([\w-]{10,})/,
      /[?&]id=([\w-]{10,})/,
      /\/thumbnail\?id=([\w-]{10,})/
    ];
    for (const pattern of patterns) {
      const match = pattern.exec(text);
      if (match) return match[1];
    }
    return "";
  };

  const isGoogleImageHost = (value) => /^(?:(?:https?:)?\/\/)?(?:(?:drive|docs|drive\.usercontent)\.google\.com|(?:www|lh[3-6])\.googleusercontent\.com)\//i.test(String(value || "").trim());

  const normalizeImageSrc = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const withProtocol = raw.startsWith("//")
      ? `https:${raw}`
      : (/^[\w.-]+\.[a-z]{2,}(?:\/|$)/i.test(raw) ? `https://${raw}` : raw);
    const httpsUrl = /^http:\/\//i.test(withProtocol) ? withProtocol.replace(/^http:\/\//i, "https://") : withProtocol;
    const driveId = extractDriveImageId(httpsUrl);
    if (driveId && (isGoogleImageHost(httpsUrl) || /^[\w-]{20,}$/.test(httpsUrl))) {
      return `https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w1600`;
    }
    return httpsUrl;
  };

  const getImageCandidates = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return [];
    const candidates = [];
    const add = (url) => {
      if (url && !candidates.includes(url)) candidates.push(url);
    };
    const driveId = extractDriveImageId(raw);
    if (driveId && isGoogleImageHost(raw)) {
      add(`https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w1600`);
      add(`https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId)}&sz=w1600`);
      add(`https://drive.google.com/uc?export=view&id=${encodeURIComponent(driveId)}`);
    }
    add(normalizeImageSrc(raw));
    add(raw);
    return candidates;
  };

  const handleImageError = (image, mode = "remove") => {
    if (!image) return;
    const source = image.dataset.imageSource || image.getAttribute("src") || "";
    const candidates = getImageCandidates(source);
    const nextIndex = (Number(image.dataset.imageFallbackIndex) || 0) + 1;
    if (nextIndex < candidates.length) {
      image.dataset.imageFallbackIndex = String(nextIndex);
      image.src = candidates[nextIndex];
      return;
    }
    const media = image.closest(".event-card__media, .event-card__media--placeholder, .activity-card__media, .product-card__media");
    if (mode === "placeholder" && media) media.classList.add("event-card__media--placeholder");
    image.remove();
  };

  const advanceImageVariant = (image) => {
    if (!image || image.dataset.imageSequenceLoading === "true") return;
    const original = image.dataset.imageSequenceBase || image.getAttribute("src") || "";
    const match = /^(.*?)(\.[^./?#]+)([?#].*)?$/.exec(original);
    if (!match) return;
    const currentIndex = Math.max(1, Number(image.dataset.imageSequenceIndex) || 1);
    const nextIndex = currentIndex + 1;
    const candidate = `${match[1]}${nextIndex}${match[2]}${match[3] || ""}`;
    const probe = new window.Image();
    image.dataset.imageSequenceBase = original;
    image.dataset.imageSequenceLoading = "true";
    probe.onload = () => {
      image.src = candidate;
      image.dataset.imageSequenceIndex = String(nextIndex);
      delete image.dataset.imageSequenceLoading;
    };
    probe.onerror = () => {
      if (currentIndex > 1) {
        image.src = original;
        image.dataset.imageSequenceIndex = "1";
      }
      delete image.dataset.imageSequenceLoading;
    };
    probe.src = candidate;
  };

  const requestJSONP = (endpoint, params = {}, timeout = 12000) => new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
    const callbackName = `__cumuloCallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    let timeoutId;
    const cleanUp = () => {
      window.clearTimeout(timeoutId);
      delete window[callbackName];
      script.remove();
    };

    url.searchParams.set("callback", callbackName);
    window[callbackName] = (payload) => {
      cleanUp();
      resolve(payload);
    };
    script.onerror = () => {
      cleanUp();
      reject(new Error("Apps Script no devolvió una respuesta JSONP válida."));
    };
    timeoutId = window.setTimeout(() => {
      cleanUp();
      reject(new Error("Apps Script no respondió a tiempo."));
    }, timeout);
    script.src = url.toString();
    document.head.appendChild(script);
  });

  const getAppsScriptEndpoint = () => {
    const endpoint = String(CONFIG.profile && CONFIG.profile.appsScriptUrl || "").trim();
    if (!endpoint) throw new Error("La conexión con Google Sheets aún no está configurada.");
    return endpoint;
  };

  const postAppsScript = async (payload) => {
    try {
      await fetch(getAppsScriptEndpoint(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      throw new Error("No se pudo enviar la solicitud a Apps Script. Verifica la conexión y el despliegue.");
    }
    const result = await requestJSONP(getAppsScriptEndpoint(), {
      action: "operationStatus",
      id: payload.operationId,
      _: Date.now()
    });
    if (!result || result.ok !== true) {
      throw new Error(result && result.error ? result.error : "Apps Script no confirmó la operación.");
    }
    return result;
  };

  const fetchSheet = async (sheet, validate) => {
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "content",
        sheet,
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : `No se pudo cargar la hoja ${sheet}.`);
    }
    if (!payload || payload.ok !== true || !payload.data) {
      throw new Error(payload && payload.error ? payload.error : `Apps Script no devolvió datos válidos para ${sheet}.`);
    }
    if (typeof validate === "function" && !validate(payload.data)) {
      throw new Error(`La pestaña ${sheet} no tiene la estructura esperada.`);
    }
    return payload.data;
  };

  const fetchPassport = async (email, year) => {
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "passport",
        email,
        year,
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudo cargar el pasaporte.");
    }
    if (!payload || payload.ok !== true || !payload.pasaporte) {
      throw new Error(payload && payload.error ? payload.error : "Apps Script no devolvió los datos del pasaporte.");
    }
    return payload.pasaporte;
  };

  const fetchPoints = async (email) => {
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "points",
        email,
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudieron cargar los puntos.");
    }
    if (!payload || payload.ok !== true || !payload.puntos) {
      throw new Error(payload && payload.error ? payload.error : "Apps Script no devolvió los puntos del perfil.");
    }
    return payload.puntos;
  };

  const registerPoint = async ({ email, usuario = "", tipo = "perfil", videoId = "", titulo = "", clave = "", puntos = 0, detalle = "" }) => {
    if (!email) throw new Error("Inicia sesión para registrar puntos.");
    const payload = await postAppsScript({
      action: "registrarPunto",
      correo: email,
      usuario,
      tipo,
      videoId,
      titulo,
      clave,
      puntos,
      detalle,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true || !payload.puntos) {
      throw new Error(payload && payload.error ? payload.error : "Apps Script no confirmó los puntos.");
    }
    return payload;
  };

  const requestAdminCode = async (email) => postAppsScript({
    action: "requestAdminCode",
    email,
    operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
  });

  const verifyAdminCode = async (email, code) => {
    const payload = await postAppsScript({
      action: "verifyAdminCode",
      email,
      code,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true || !payload.token) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo verificar el código.");
    }
    return payload.token;
  };

  const requestRedemptionCode = async ({ email, usuario = "", points = 0, detalle = "" }) => {
    if (!email) throw new Error("Inicia sesión para canjear puntos.");
    const payload = await postAppsScript({
      action: "requestRedemptionCode",
      correo: email,
      usuario,
      puntos: points,
      detalle,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true || !payload.codigo) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo generar el código de canje.");
    }
    return payload;
  };

  const redeemPointsByCode = async ({ code, adminEmail = "", token = "" }) => {
    if (!code) throw new Error("Ingresa un código de canje.");
    const payload = await postAppsScript({
      action: "redeemPointsByCode",
      code,
      adminEmail,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo canjear el código.");
    }
    return payload;
  };

  const updateContent = async ({ sheet, row, identity = "", updates, preservedValues, token }) => {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      throw new Error("No se recibieron cambios válidos.");
    }
    const operationId = `${Date.now()}${Math.random().toString(36).slice(2)}`;
    return postAppsScript({
      action: "updateContent",
      sheet,
      row,
      identity,
      updates,
      preservedValues,
      token,
      operationId
    });
  };

  const createContent = async ({ sheet, values, token }) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para crear la ficha.");
    }
    return postAppsScript({
      action: "createContent",
      sheet,
      values,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const submitErrorReport = async ({ email, usuario = "", descripcion = "" }) => {
    if (!email) throw new Error("Inicia sesión para reportar un error.");
    const message = String(descripcion || "").trim();
    if (!message) throw new Error("Describe el error o la corrección.");
    const payload = await postAppsScript({
      action: "submitErrorReport",
      correo: email,
      usuario,
      descripcion: message,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo enviar el reporte.");
    }
    return payload;
  };

  const createCalendarEvent = async ({ values, token }) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para crear el evento.");
    }
    return postAppsScript({
      ...values,
      action: "createCalendarEvent",
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const updateCalendarEvent = async ({ eventId, values, token }) => {
    if (!eventId || !values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para editar el evento.");
    }
    return postAppsScript({
      ...values,
      action: "updateCalendarEvent",
      eventId,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const submitRegistration = async ({ values }) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para la inscripción.");
    }
    return postAppsScript({
      ...values,
      action: "submitRegistration",
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const submitAttendance = async ({ values }) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para la asistencia.");
    }
    return postAppsScript({
      ...values,
      action: "submitAttendance",
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const loadImageSource = async (file) => {
    if (typeof window.createImageBitmap === "function") {
      return window.createImageBitmap(file);
    }
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const element = new Image();
      element.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(element);
      };
      element.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("No se pudo abrir la imagen seleccionada."));
      };
      element.src = objectUrl;
    });
  };

  const readFileBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const separator = result.indexOf(",");
      if (separator < 0) {
        reject(new Error("No se pudo leer el archivo de imagen."));
        return;
      }
      resolve(result.slice(separator + 1));
    };
    reader.onerror = () => reject(new Error("No se pudo leer el archivo de imagen."));
    reader.readAsDataURL(file);
  });

  const convertImageToWebP = async (file) => {
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      throw new Error("Selecciona un archivo de imagen válido.");
    }
    if (!file.size || file.size > 10 * 1024 * 1024) {
      throw new Error("La imagen debe pesar menos de 10 MB.");
    }
    if (file.type === "image/webp" && /\.webp$/i.test(file.name)) return file;

    const image = await loadImageSource(file);

    const maxDimension = 2560;
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo preparar la imagen para convertirla.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    if (typeof image.close === "function") image.close();

    if (typeof canvas.toBlob !== "function") {
      throw new Error("Este navegador no permite convertir imágenes a WebP.");
    }
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (!result) {
          reject(new Error("No se pudo convertir la imagen a WebP."));
          return;
        }
        resolve(result);
      }, "image/webp", 0.9);
    });
    if (blob.type !== "image/webp") {
      throw new Error("Este navegador no pudo generar una imagen WebP.");
    }
    if (!blob.size || blob.size > 10 * 1024 * 1024) {
      throw new Error("La imagen WebP debe pesar menos de 10 MB.");
    }
    const baseName = file.name.replace(/\.[^.]+$/, "") || "imagen";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now()
    });
  };

  const convertImageToYouTubeThumbnail = async (file) => {
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      throw new Error("Selecciona un archivo de imagen válido.");
    }
    if (!file.size || file.size > 10 * 1024 * 1024) {
      throw new Error("La imagen debe pesar menos de 10 MB.");
    }
    const maxBytes = 2 * 1024 * 1024;
    if ((file.type === "image/jpeg" || file.type === "image/png") && file.size <= maxBytes) {
      return file;
    }

    const image = await loadImageSource(file);
    const maxDimension = 1280;
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    let width = Math.max(1, Math.round(image.width * scale));
    let height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context || typeof canvas.toBlob !== "function") {
      if (typeof image.close === "function") image.close();
      throw new Error("Este navegador no permite preparar la miniatura.");
    }
    let blob = null;
    try {
      for (let resizeAttempt = 0; resizeAttempt < 5 && !blob; resizeAttempt += 1) {
        canvas.width = width;
        canvas.height = height;
        context.fillStyle = "#000";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        for (let quality = 0.92; quality >= 0.5; quality -= 0.08) {
          const candidate = await new Promise((resolve) => {
            canvas.toBlob((result) => resolve(result), "image/jpeg", quality);
          });
          if (candidate && candidate.size <= maxBytes) {
            blob = candidate;
            break;
          }
        }
        width = Math.max(1, Math.round(width * 0.75));
        height = Math.max(1, Math.round(height * 0.75));
      }
    } finally {
      if (typeof image.close === "function") image.close();
    }
    if (!blob) {
      throw new Error("La miniatura supera el límite de 2 MB. Selecciona una imagen más liviana.");
    }
    const baseName = file.name.replace(/\.[^.]+$/, "") || "miniatura";
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now()
    });
  };

  const uploadEventPhoto = async ({ row, file, token }) => {
    if (!(file instanceof File)) throw new Error("Selecciona una fotografía válida.");
    const webpFile = await convertImageToWebP(file);
    const imageBase64 = await readFileBase64(webpFile);
    return postAppsScript({
      action: "uploadEventPhoto",
      row,
      originalName: file.name || "",
      mimeType: webpFile.type,
      imageBase64,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const submitDonationReceipt = async ({ file, anonymous = false, usuario = "", email = "" }) => {
    if (!(file instanceof File)) throw new Error("Selecciona un comprobante.");
    if (file.size > 8 * 1024 * 1024) throw new Error("El comprobante no puede superar 8 MB.");
    const fileBase64 = await readFileBase64(file);
    const payload = await postAppsScript({
      action: "submitDonationReceipt",
      fileName: file.name || "comprobante",
      mimeType: file.type || "application/octet-stream",
      fileBase64,
      anonymous: Boolean(anonymous),
      usuario,
      correo: email,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo enviar el comprobante.");
    }
    return payload;
  };

  const uploadContentImage = async ({ sheet, row, identity = "", eventId = "", file, token, additional = false, kind = "" }) => {
    if (!(file instanceof File)) throw new Error("Selecciona un archivo de imagen.");
    const webpFile = await convertImageToWebP(file);
    const imageBase64 = await readFileBase64(webpFile);
    return postAppsScript({
      action: "uploadContentImage",
      sheet,
      row,
      identity,
      eventId,
      additional: Boolean(additional),
      kind: String(kind || ""),
      originalName: file.name || "",
      mimeType: webpFile.type,
      imageBase64,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const submitQuizResponse = async ({ email, usuario = "", tipo, referencia = "", titulo = "", respuesta }) => {
    if (!respuesta || !String(respuesta).trim()) throw new Error("Escribe tu respuesta.");
    return postAppsScript({
      action: "submitQuizResponse",
      correo: email,
      usuario,
      tipo,
      referencia,
      titulo,
      respuesta,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const deleteContentImage = async ({ sheet, row, identity = "", imageUrl, token }) => {
    if (!imageUrl) throw new Error("No se indicó la imagen a eliminar.");
    return postAppsScript({
      action: "deleteContentImage",
      sheet,
      row,
      identity,
      imageUrl,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const uploadYouTubeThumbnail = async ({ id, file, token }) => {
    const videoId = String(id || "").trim();
    if (!/^[\w-]{11}$/.test(videoId)) {
      throw new Error("La grabación no tiene un identificador de YouTube válido.");
    }
    const thumbnailFile = await convertImageToYouTubeThumbnail(file);
    const imageBase64 = await readFileBase64(thumbnailFile);
    return postAppsScript({
      action: "uploadYouTubeThumbnail",
      id: videoId,
      mimeType: thumbnailFile.type,
      imageBase64,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const categoryKey = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const getEventTypeOptions = () => (
    Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories.map((category) => category.label) : []
  );

  const getEventCategoryConfig = (value) => {
    const key = categoryKey(value);
    if (!key) return null;
    return (Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories : []).find((category) => (
      categoryKey(category.label) === key ||
      categoryKey(category.value) === key ||
      (Array.isArray(category.aliases) && category.aliases.some((alias) => categoryKey(alias) === key))
    )) || null;
  };

  const getEventSubcategoryOptions = (typeLabel = "") => {
    const typeConfig = typeLabel ? getEventCategoryConfig(typeLabel) : null;
    const categories = typeConfig
      ? [typeConfig]
      : (Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories : []);
    const options = [];
    categories.forEach((category) => {
      (Array.isArray(category.subcategories) ? category.subcategories : []).forEach((subcategory) => {
        options.push({
          value: subcategory.value,
          label: subcategory.label,
          category: category.label,
          aliases: Array.isArray(subcategory.aliases) ? subcategory.aliases : []
        });
      });
    });
    return options.sort((a, b) => a.label.localeCompare(b.label, "es"));
  };

  const getEventTagOptions = () => (
    Array.isArray(CONFIG.eventTags) ? CONFIG.eventTags.slice() : []
  );

  const resolveEventType = (value) => {
    const config = getEventCategoryConfig(value);
    return config ? config.label : "";
  };

  const resolveEventSubcategory = (value) => {
    const key = categoryKey(value);
    if (!key) return "";
    const match = getEventSubcategoryOptions().find((option) => (
      categoryKey(option.label) === key ||
      categoryKey(option.value) === key ||
      option.aliases.some((alias) => categoryKey(alias) === key)
    ));
    return match ? match.label : String(value || "").trim();
  };

  const normalizeEventTags = (value) => {
    const rawValues = Array.isArray(value) ? value : [value];
    const knownTags = getEventTagOptions();
    const resolved = [];
    rawValues.forEach((raw) => {
      String(raw || "").split(/[,;\n]+/).forEach((part) => {
        const text = part.trim();
        if (!text) return;
        const key = categoryKey(text);
        const match = knownTags.find((tag) => categoryKey(tag) === key);
        const tag = match || text;
        if (!resolved.includes(tag)) resolved.push(tag);
      });
    });
    return resolved;
  };

  const normalizeEvent = (item) => {
    if (!item || typeof item !== "object") return null;
    const nombre = String(item.nombre || "").trim();
    const fechaTexto = String(item.fechaTexto || item.fecha || "").trim();
    if (!nombre || !fechaTexto) return null;
    const legacyCategories = item.categorias == null
      ? []
      : (Array.isArray(item.categorias) ? item.categorias : [item.categorias]);
    const legacySubcategory = legacyCategories
      .map((category) => resolveEventSubcategory(category))
      .find((category) => category && getEventSubcategoryOptions().some((option) => option.label === category)) || "";
    const legacySemillero = legacyCategories.some((category) => (
      categoryKey(category) === categoryKey("Actividades del semillero")
    ));
    let subcategoria = resolveEventSubcategory(item.subcategoria) || legacySubcategory;
    if (!subcategoria && item.categoria) {
      const categoryAsSubcategory = resolveEventSubcategory(item.categoria);
      if (getEventSubcategoryOptions().some((option) => option.label === categoryAsSubcategory)) {
        subcategoria = categoryAsSubcategory;
      }
    }
    let categoria = resolveEventType(item.categoria);
    if (!getEventTypeOptions().includes(categoria)) {
      const subcategoryConfig = getEventSubcategoryOptions().find((option) => option.label === subcategoria);
      if (subcategoryConfig) categoria = subcategoryConfig.category;
      else if (legacySemillero) categoria = "Actividades del semillero";
      else if (!categoria) categoria = "Eventos externos";
    }
    const etiquetas = normalizeEventTags(item.etiquetas);
    const imageUrl = String(item.imagen || item.afiche || item.poster || "").trim();
    const aficheUrl = String(item.afiche || item.imagen || item.poster || "").trim();
    const imagen = normalizeImageSrc(imageUrl);
    const afiche = normalizeImageSrc(aficheUrl);
    return {
      nombre,
      fechaTexto,
      categoria,
      subcategoria,
      etiquetas,
      ciudad: String(item.ciudad || "").trim(),
      lugar: String(item.lugar || "").trim(),
      categorias: [categoria, subcategoria].filter(Boolean),
      imagen,
      afiche,
      descripcion: String(item.descripcion || "").trim(),
      fotos: item.fotos || [],
      carpetaDrive: String(item.carpetaDrive || "").trim(),
      _row: Number(item._row) || 0
    };
  };

  async function fetchEvents() {
    const endpoint = getAppsScriptEndpoint();
    let payload;
    try {
      payload = await requestJSONP(endpoint, { action: "events", _: Date.now() });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudieron consultar los eventos en Google Sheets.");
    }
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "No se pudieron consultar los eventos en Google Sheets.");
    }
    if (!Array.isArray(payload.eventos)) {
      throw new Error("Apps Script no devolvió una lista de eventos válida.");
    }
    return {
      eventos: payload.eventos.map(normalizeEvent).filter(Boolean),
      googleDriveApiKey: String(payload.googleDriveApiKey || "")
    };
  }

  const fetchEventMedia = async ({ nombre = "", fechaTexto = "", categoria = "", subcategoria = "" }) => {
    const title = String(nombre || "").trim();
    if (!title) throw new Error("No se pudo identificar el evento.");
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "eventMedia",
        nombre: title,
        fechaTexto,
        categoria,
        subcategoria,
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudieron cargar las imágenes del evento.");
    }
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "Apps Script no devolvió las imágenes del evento.");
    }
    return {
      afiche: normalizeImageSrc(String(payload.afiche || "")),
      fotos: Array.isArray(payload.fotos) ? payload.fotos : []
    };
  };

  async function fetchUpcomingEvents() {
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "upcomingEvents",
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudieron consultar los próximos eventos de Google Calendar.");
    }
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "Google Calendar no devolvió los próximos eventos.");
    }
    if (!Array.isArray(payload.eventos)) {
      throw new Error("Apps Script no devolvió una lista de próximos eventos válida.");
    }
    return payload.eventos;
  }

  const whatsappUrl = (message) => {
    const base = CONFIG.links.whatsapp.url.split("?")[0];
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
  };

  const renderState = (container, { type = "loading", title = "", message = "", actionLabel = "", onAction = null }) => {
    const box = document.createElement("div");
    box.className = `state-box${type === "error" ? " state-box--error" : ""}`;
    if (type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      box.appendChild(spinner);
    }
    if (title) {
      const strong = document.createElement("strong");
      strong.textContent = title;
      box.appendChild(strong);
    }
    if (message) {
      const p = document.createElement("p");
      p.textContent = message;
      box.appendChild(p);
    }
    if (actionLabel && onAction) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn--ghost btn--sm";
      button.textContent = actionLabel;
      button.addEventListener("click", onAction);
      box.appendChild(button);
    }
    container.replaceChildren(box);
  };

  const renderSkeletons = (container, count = 4) => {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const item = document.createElement("div");
      item.className = "skeleton";
      item.setAttribute("aria-hidden", "true");
      fragment.appendChild(item);
    }
    container.replaceChildren(fragment);
  };

  let revealObserver = null;

  const observeReveals = (root = document) => {
    const items = root.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    items.forEach((item) => revealObserver.observe(item));
  };

  const renderSocialLinks = () => {
    document.querySelectorAll("[data-social-links]").forEach((container) => {
      const variant = container.dataset.socialLinks || "contact";
      const compact = variant === "compact";
      const fragment = document.createDocumentFragment();
      Object.entries(CONFIG.links).forEach(([key, link]) => {
        if (variant === "contact" && (key === "form" || key === "whatsapp")) return;
        const anchor = document.createElement("a");
        anchor.className = `social-btn social-btn--${variant}`;
        anchor.href = link.url;
        if (!link.url.startsWith("mailto:")) {
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
        }
        anchor.title = link.label;
        anchor.setAttribute("aria-label", link.label);
        anchor.dataset.socialKey = key;
        const label = compact ? (link.short || link.label) : link.label;
        const iconOnly = variant === "contact" || variant === "footer";
        anchor.innerHTML = iconOnly
          ? (icons[link.icon] || icons.link)
          : `${icons[link.icon] || icons.link}<span>${escapeHTML(label)}</span>`;
        fragment.appendChild(anchor);
      });
      container.replaceChildren(fragment);
    });

    const formLink = CONFIG.links.form;
    if (formLink) {
      document.querySelectorAll("[data-contact-cta]").forEach((anchor) => {
        anchor.href = formLink.url;
        anchor.textContent = formLink.label || formLink.short || anchor.textContent;
      });
    }
  };

  const initNavigation = () => {
    const header = document.getElementById("siteHeader");
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const views = Array.from(document.querySelectorAll("[data-view]"));

    const closeMenu = () => {
      if (!header || !toggle) return;
      header.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
    };

    if (header && toggle && menu) {
      toggle.addEventListener("click", () => {
        const isOpen = header.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
      });

      menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && header.classList.contains("is-open")) {
          closeMenu();
          toggle.focus();
        }
      });

      document.addEventListener("click", (event) => {
        if (!header.classList.contains("is-open")) return;
        if (!header.contains(event.target)) closeMenu();
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 980) closeMenu();
      });
    }

    let ticking = false;
    const updateHeader = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });

    updateHeader();

    if (!views.length) return;

    const defaultView = views[0];
    const defaultTitle = "Cúmulo Bogotá | Semillero abierto de astronomía";
    let currentId = defaultView.id;

    const getHashId = () => {
      try {
        return decodeURIComponent(window.location.hash.replace(/^#/, ""));
      } catch (error) {
        return window.location.hash.replace(/^#/, "");
      }
    };

    const showView = (id, { updateHash = false, scroll = true } = {}) => {
      const target = views.find((view) => view.id === id) || defaultView;
      if (!target) return;
      const previousScrollY = window.scrollY;
      currentId = target.id;
      views.forEach((view) => {
        const active = view === target;
        view.hidden = !active;
        view.classList.toggle("is-active", active);
      });
      document.body.classList.toggle("view-productos", target.id === "astrochaza");
      document.body.classList.toggle("view-inicio", target.id === "inicio");
      if (target.id !== "astrochaza") {
        document.body.classList.remove("cart-open");
        const cartPanel = document.getElementById("astrochazaCartPanel");
        const cartOverlay = document.getElementById("astrochazaCartOverlay");
        if (cartPanel) cartPanel.hidden = true;
        if (cartOverlay) cartOverlay.hidden = true;
        const cartToggle = document.querySelector(".floating-cart");
        if (cartToggle) {
          cartToggle.setAttribute("aria-expanded", "false");
          cartToggle.setAttribute("aria-pressed", "false");
        }
      }
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${target.id}`;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      document.title = target.id === defaultView.id
        ? defaultTitle
        : `${target.dataset.title || "Cúmulo Bogotá"} | Cúmulo Bogotá`;
      if (updateHash && window.location.hash !== `#${target.id}`) {
        if (window.history && typeof window.history.pushState === "function") {
          window.history.pushState(null, "", `#${target.id}`);
        } else {
          window.location.hash = target.id;
        }
      }
      closeMenu();
      if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
      else if (window.scrollY !== previousScrollY) {
        window.scrollTo({ top: previousScrollY, behavior: "auto" });
      }
      observeReveals(target);
      window.dispatchEvent(new CustomEvent("cumulo:view-change", { detail: { id: target.id } }));
    };

    const scrollToHashTarget = (id) => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.location.hash !== `#${id}`) {
        if (window.history && typeof window.history.pushState === "function") {
          window.history.pushState(null, "", `#${id}`);
        } else {
          window.location.hash = id;
        }
      }
      closeMenu();
      return true;
    };

    const handleLocation = () => {
      const id = getHashId();
      if (views.some((view) => view.id === id)) {
        showView(id, { updateHash: false, scroll: false });
      } else if (id && document.getElementById(id)) {
        document.getElementById(id).scrollIntoView({ behavior: "auto", block: "start" });
      }
    };

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        event.preventDefault();
        const id = href.slice(1);
        if (views.some((view) => view.id === id)) {
          showView(id, { updateHash: id !== currentId, scroll: false });
        } else {
          scrollToHashTarget(id);
        }
      });
    });

    const brandLink = header ? header.querySelector(".brand") : null;
    if (brandLink) {
      brandLink.addEventListener("click", (event) => {
        const href = brandLink.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        event.preventDefault();
        const id = href.slice(1);
        showView(id, { updateHash: id !== currentId, scroll: false });
      });
    }

    window.addEventListener("hashchange", handleLocation);
    window.addEventListener("popstate", handleLocation);

    const initialId = getHashId();
    showView(views.some((view) => view.id === initialId) ? initialId : defaultView.id, {
      updateHash: false,
      scroll: false
    });
    if (initialId && !views.some((view) => view.id === initialId)) {
      const target = document.getElementById(initialId);
      if (target) window.requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto", block: "start" }));
    }
  };

  const initFileUploadLabels = () => {
    document.addEventListener("change", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.type !== "file") return;
      const upload = input.closest(".file-upload");
      if (!upload) return;
      const label = upload.querySelector("[data-file-upload-label]");
      if (!label) return;
      const fileCount = input.files ? input.files.length : 0;
      const hasFile = fileCount > 0;
      if (hasFile && input.multiple) {
        label.textContent = fileCount === 1 ? "1 foto seleccionada" : `${fileCount} fotos seleccionadas`;
      } else {
        label.textContent = hasFile ? "Cambiar imagen" : (label.dataset.defaultLabel || "Subir imagen");
      }
    });
  };

  const initContactPrompt = () => {
    const prompt = document.createElement("div");
    prompt.className = "contact-prompt";
    prompt.hidden = true;
    prompt.setAttribute("role", "dialog");
    prompt.setAttribute("aria-modal", "false");
    prompt.setAttribute("aria-labelledby", "contactPromptTitle");
    prompt.setAttribute("aria-describedby", "contactPromptText");

    const panel = document.createElement("div");
    panel.className = "contact-prompt__body";
    const icon = document.createElement("span");
    icon.className = "contact-prompt__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = icons.email;
    const content = document.createElement("div");
    content.className = "contact-prompt__content";
    const title = document.createElement("p");
    title.className = "contact-prompt__title";
    title.id = "contactPromptTitle";
    title.textContent = "¿Quieres saber algo de Cúmulo?";
    const text = document.createElement("p");
    text.className = "contact-prompt__text";
    text.id = "contactPromptText";
    text.appendChild(document.createTextNode("No dudes en dejarnos un mensaje en "));
    const link = document.createElement("a");
    link.href = CONFIG.links.email.url;
    link.textContent = "cumulobogota@gmail.com";
    text.appendChild(link);
    content.append(title, text);
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "contact-prompt__close";
    closeButton.setAttribute("aria-label", "Cerrar mensaje de contacto");
    closeButton.textContent = "×";
    panel.append(icon, content, closeButton);
    prompt.appendChild(panel);
    document.body.appendChild(prompt);

    let hideTimer = null;
    const clearHideTimer = () => {
      if (hideTimer === null) return;
      window.clearTimeout(hideTimer);
      hideTimer = null;
    };
    const hidePrompt = () => {
      clearHideTimer();
      prompt.hidden = true;
    };
    const showPrompt = () => {
      clearHideTimer();
      prompt.hidden = false;
      hideTimer = window.setTimeout(() => {
        hideTimer = null;
        prompt.hidden = true;
      }, 9000);
    };

    closeButton.addEventListener("click", hidePrompt);
    link.addEventListener("click", () => window.setTimeout(hidePrompt, 0));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !prompt.hidden) hidePrompt();
    });
    document.addEventListener("click", (event) => {
      if (prompt.hidden) return;
      if (event.target instanceof Node && prompt.contains(event.target)) return;
      hidePrompt();
    });

    const isEditableTarget = (target) => target instanceof Element && Boolean(
      target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")
    );

    document.addEventListener("contextmenu", (event) => {
      if (isEditableTarget(event.target)) return;
      event.preventDefault();
      showPrompt();
    });

    let pressTimer = null;
    let pressOrigin = null;
    let suppressClick = false;
    let suppressClickTimer = null;
    const clearPress = () => {
      if (pressTimer !== null) {
        window.clearTimeout(pressTimer);
        pressTimer = null;
      }
      pressOrigin = null;
    };
    const clearSuppressClick = () => {
      if (suppressClickTimer !== null) {
        window.clearTimeout(suppressClickTimer);
        suppressClickTimer = null;
      }
      suppressClick = false;
    };
    document.addEventListener("pointerdown", clearSuppressClick, true);

    document.addEventListener("touchstart", (event) => {
      clearSuppressClick();
      clearPress();
      if (event.touches.length !== 1 || isEditableTarget(event.target)) return;
      const touch = event.touches[0];
      pressOrigin = { x: touch.clientX, y: touch.clientY };
      pressTimer = window.setTimeout(() => {
        pressTimer = null;
        pressOrigin = null;
        suppressClick = true;
        if (suppressClickTimer !== null) window.clearTimeout(suppressClickTimer);
        suppressClickTimer = window.setTimeout(() => {
          suppressClick = false;
          suppressClickTimer = null;
        }, 1200);
        if (typeof navigator.vibrate === "function") navigator.vibrate(10);
        showPrompt();
      }, 600);
    }, { passive: true });

    document.addEventListener("touchmove", (event) => {
      if (pressTimer === null || !pressOrigin || event.touches.length !== 1) return;
      const touch = event.touches[0];
      if (Math.hypot(touch.clientX - pressOrigin.x, touch.clientY - pressOrigin.y) > 10) clearPress();
    }, { passive: true });

    document.addEventListener("touchend", (event) => {
      if (pressTimer !== null) {
        clearPress();
        return;
      }
      if (suppressClick && event.cancelable) event.preventDefault();
    }, { passive: false });

    document.addEventListener("touchcancel", clearPress, { passive: true });
    document.addEventListener("click", (event) => {
      if (!suppressClick) return;
      if (event.target instanceof Node && prompt.contains(event.target)) {
        clearSuppressClick();
        return;
      }
      clearSuppressClick();
      event.preventDefault();
      event.stopPropagation();
    }, true);
  };

  const initLayoutToggles = () => {
    document.querySelectorAll("[data-layout-controls]").forEach((controls) => {
      const target = document.getElementById(controls.dataset.layoutTarget || "");
      if (!target) return;
      const isVideosLayout = controls.dataset.layoutTarget === "youtubeGrid";
      const button = controls.querySelector("[data-layout-toggle]");
      if (!button) return;
      const setLayout = (layout) => {
        const isList = layout === "list";
        target.classList.toggle("is-list-view", isList);
        target.classList.toggle("is-thumbnail-view", !isList);
        button.dataset.layoutCurrent = layout;
        button.setAttribute("aria-pressed", String(!isList));
        const label = isList ? "Cambiar a vista de miniaturas" : "Cambiar a vista de lista";
        button.setAttribute("aria-label", label);
        button.title = label;
      };
      button.addEventListener("click", () => {
        const isList = target.classList.contains("is-list-view");
        setLayout(isList ? "thumbnails" : "list");
        if (isVideosLayout) {
          window.CumuloPoints?.awardNavigation?.("grabaciones_layout");
        }
      });
      const isMobile = typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 760px)").matches;
      setLayout(target.id === "cvEventsGrid" && isMobile ? "thumbnails" : "list");
    });
  };

  const initYear = () => {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = year;
    });
  };

  let quizDialog = null;
  let activeQuiz = null;
  let quizElements = null;
  const countQuizWords = (value) => String(value || "").trim().split(/\s+/).filter(Boolean).length;
  const setQuizStatus = (message, type = "error") => {
    if (!quizElements) return;
    quizElements.status.textContent = message;
    quizElements.status.dataset.type = type;
    quizElements.status.hidden = !message;
  };
  const ensureQuizDialog = () => {
    if (quizDialog) return quizDialog;
    quizDialog = document.createElement("dialog");
    quizDialog.className = "profile-dialog profile-dialog--quiz quiz-dialog";
    quizDialog.setAttribute("aria-labelledby", "quizDialogTitle");
    quizDialog.innerHTML = `
      <div class="profile-dialog__panel">
        <header class="profile-dialog__header">
          <div>
            <p class="profile-dialog__eyebrow">Cuestionario</p>
            <h2 class="profile-dialog__title" id="quizDialogTitle">Responde el cuestionario</h2>
          </div>
          <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-quiz-close>×</button>
        </header>
        <form class="profile-form" data-quiz-form>
          <p class="quiz-dialog__question" data-quiz-question></p>
          <label class="profile-form__field">Tu respuesta
            <textarea name="respuesta" data-quiz-response rows="7" placeholder="Escribe aquí tu respuesta..." required></textarea>
          </label>
          <p class="quiz-dialog__counter" data-quiz-counter aria-live="polite">0/50</p>
          <p class="quiz-dialog__warning" data-quiz-warning>
            <svg class="quiz-dialog__warning-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.6 2.4 17.2A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.8L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
            <span data-quiz-warning-text>Advertencia: Tu respuesta se evaluará y si notamos que es trampa te quitaremos los puntos.</span>
          </p>
          <p class="profile-dialog__status" data-quiz-status role="status" hidden></p>
          <button class="btn btn--primary btn--block" type="submit" hidden>Enviar respuesta</button>
        </form>
      </div>
    `;
    document.body.appendChild(quizDialog);
    quizElements = {
      title: quizDialog.querySelector("#quizDialogTitle"),
      question: quizDialog.querySelector("[data-quiz-question]"),
      warning: quizDialog.querySelector("[data-quiz-warning-text]"),
      counter: quizDialog.querySelector("[data-quiz-counter]"),
      form: quizDialog.querySelector("[data-quiz-form]"),
      textarea: quizDialog.querySelector("[data-quiz-response]"),
      status: quizDialog.querySelector("[data-quiz-status]"),
      submit: quizDialog.querySelector('[type="submit"]')
    };
    const updateQuizCounter = () => {
      const words = countQuizWords(quizElements.textarea.value);
      quizElements.counter.textContent = `${words}/50`;
      quizElements.counter.classList.toggle("is-ready", words >= 50);
      if (!quizElements.submit.disabled || quizElements.submit.textContent === "Enviar respuesta") {
        quizElements.submit.hidden = words < 50;
      }
    };
    quizElements.textarea.addEventListener("input", () => {
      updateQuizCounter();
      if (quizElements.status.dataset.type === "error") setQuizStatus("");
    });
    quizDialog.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target && (target.closest("[data-quiz-close]") || target === quizDialog)) quizDialog.close();
    });
    quizElements.form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const respuesta = String(quizElements.textarea.value || "").trim();
      const palabras = countQuizWords(respuesta);
      if (palabras < 50) {
        setQuizStatus(`La respuesta debe tener al menos 50 palabras. Llevas ${palabras}.`, "error");
        quizElements.textarea.focus();
        return;
      }
      const profile = typeof window.Cumulo.getCurrentProfile === "function"
        ? window.Cumulo.getCurrentProfile()
        : null;
      if (!profile || !profile.email) {
        setQuizStatus("Inicia sesión para enviar tu respuesta.", "error");
        return;
      }
      if (activeQuiz && typeof activeQuiz.checkEligibility === "function") {
        const eligibility = activeQuiz.checkEligibility();
        if (eligibility && eligibility.allowed === false) {
          setQuizStatus(eligibility.message || "Aún no puedes enviar tu respuesta.", "error");
          return;
        }
      }
      const originalLabel = quizElements.submit.textContent;
      quizElements.submit.disabled = true;
      quizElements.submit.textContent = "Enviando…";
      setQuizStatus("Enviando respuesta.", "info");
      try {
        const result = await submitQuizResponse({
          email: profile.email,
          usuario: profile.username || profile.nombre || "",
          tipo: activeQuiz && activeQuiz.kind || "",
          referencia: activeQuiz && activeQuiz.referenceId || "",
          titulo: activeQuiz && activeQuiz.referenceTitle || "",
          respuesta
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "No se pudo enviar la respuesta.");
        }
        setQuizStatus("Respuesta enviada. La evaluaremos.", "success");
        quizElements.submit.textContent = "Respuesta enviada";
        quizElements.textarea.readOnly = true;
        if (activeQuiz && typeof activeQuiz.onSubmitted === "function") activeQuiz.onSubmitted(result);
      } catch (error) {
        setQuizStatus(error && error.message ? error.message : "No se pudo enviar la respuesta.", "error");
        quizElements.submit.disabled = false;
        quizElements.submit.textContent = originalLabel;
      }
    });
    return quizDialog;
  };
  const openQuizDialog = (options = {}) => {
    const dialog = ensureQuizDialog();
    activeQuiz = options;
    quizElements.title.textContent = options.title || "Responde el cuestionario";
    quizElements.question.textContent = options.question || "";
    quizElements.warning.textContent = options.warning || "Tu respuesta se evaluará y si notamos que es trampa te quitaremos los puntos.";
    quizElements.textarea.value = "";
    quizElements.textarea.readOnly = false;
    quizElements.submit.disabled = false;
    quizElements.submit.textContent = "Enviar respuesta";
    quizElements.counter.textContent = "0/50";
    quizElements.counter.classList.remove("is-ready");
    quizElements.submit.hidden = true;
    setQuizStatus("");
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => quizElements.textarea.focus(), 30);
  };

  window.Cumulo = {
    CONFIG,
    fetchEvents,
    fetchEventMedia,
    fetchUpcomingEvents,
    fetchSheet,
    fetchPassport,
    fetchPoints,
    registerPoint,
    requestAdminCode,
    verifyAdminCode,
    requestRedemptionCode,
    redeemPointsByCode,
    submitErrorReport,
    submitDonationReceipt,
    submitQuizResponse,
    openQuizDialog,
    uploadEventPhoto,
    updateContent,
    createContent,
    createCalendarEvent,
    updateCalendarEvent,
    submitRegistration,
    submitAttendance,
    getEventTypeOptions,
    getEventCategoryConfig,
    getEventSubcategoryOptions,
    getEventTagOptions,
    resolveEventType,
    resolveEventSubcategory,
    normalizeEventTags,
    normalizeEvent,
    uploadContentImage,
    deleteContentImage,
    uploadYouTubeThumbnail,
    escapeHTML,
    normalizeImageSrc,
    getImageCandidates,
    handleImageError,
    advanceImageVariant,
    whatsappUrl,
    renderState,
    renderSkeletons,
    observeReveals,
    icons
  };

  renderSocialLinks();
  initNavigation();
  initFileUploadLabels();
  initContactPrompt();
  initLayoutToggles();
  initYear();
  observeReveals();
})();
