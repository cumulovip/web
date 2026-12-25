(() => {
  "use strict";

  const { escapeHTML, updateContent, createContent } = window.Cumulo;
  const cards = new Map();
  let enabled = false;
  let activeRecord = null;

  const fieldsBySheet = {
    actividades: [
      { name: "titulo", label: "Título", required: true },
      { name: "descripcion", label: "Descripción", type: "textarea", required: true },
      { name: "duracion", label: "Duración" }
    ],
    youtube: [
      { name: "titulo", label: "Título", required: true },
      { name: "descripcion", label: "Descripción del video", type: "textarea" },
      { name: "categoria", label: "Categoría", type: "select", options: ["Conferencias", "Astrolecturas", "Divulgación"], required: true },
      { name: "miniatura", label: "URL de la miniatura", type: "url" }
    ],
    astrochaza: [
      { name: "nombre", label: "Nombre", required: true },
      { name: "precio", label: "Precio (COP)", type: "number", min: 0, required: true },
      { name: "descripcion", label: "Descripción", type: "textarea", required: true }
    ],
    eventos: [
      { name: "nombre", label: "Título", required: true },
      { name: "fecha", label: "Fecha", type: "date", required: true },
      { name: "categorias", label: "Categorías (separadas por coma)", type: "textarea", required: true },
      { name: "lugar", label: "Lugar", required: true },
      { name: "descripcion", label: "Descripción", type: "textarea" }
    ],
    eventosProximos: []
  };
  const imageUploadSheets = new Set(["actividades", "astrochaza", "eventos", "eventosProximos"]);

  const getFieldValue = (record, field) => {
    if (field.name === "fecha" && record.fechaTexto !== undefined) {
      const text = String(record.fechaTexto || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
      const yearFirst = /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/.exec(text);
      if (yearFirst) {
        return `${yearFirst[1]}-${String(yearFirst[2]).padStart(2, "0")}-${String(yearFirst[3]).padStart(2, "0")}`;
      }
      const spanishDate = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
      if (spanishDate) {
        const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        const month = monthNames.indexOf(spanishDate[2].toLowerCase());
        if (month >= 0) return `${spanishDate[3]}-${String(month + 1).padStart(2, "0")}-${String(spanishDate[1]).padStart(2, "0")}`;
      }
      return "";
    }
    const value = record[field.name];
    return Array.isArray(value) ? value.join(field.name === "etiquetas" ? "; " : ", ") : String(value == null ? "" : value);
  };

  const renderField = (record, field) => {
    const value = getFieldValue(record, field);
    const required = field.required ? " required" : "";
    if (field.type === "textarea") {
      return `<label class="profile-form__field">${escapeHTML(field.label)}<textarea name="${field.name}"${required}>${escapeHTML(value)}</textarea></label>`;
    }
    if (field.type === "select") {
      return `<label class="profile-form__field">${escapeHTML(field.label)}<select name="${field.name}"${required}>${field.options.map((option) => `<option value="${escapeHTML(option)}"${option === value ? " selected" : ""}>${escapeHTML(option)}</option>`).join("")}</select></label>`;
    }
    const type = field.type || "text";
    const min = field.min === undefined ? "" : ` min="${field.min}"`;
    return `<label class="profile-form__field">${escapeHTML(field.label)}<input name="${field.name}" type="${type}" value="${escapeHTML(value)}"${min}${required}></label>`;
  };

  const renderImageUpload = (record) => {
    if (!imageUploadSheets.has(record.sheet)) return "";
    const values = record.values || {};
    const defaultImages = {
      actividades: "assets/img/actividades/charlas-astronomia.webp",
      astrochaza: "assets/img/astrochaza/astronauta-3d-normal.webp",
      eventos: "assets/img/eventos/charla.webp",
      eventosProximos: "assets/img/eventos/charla.webp"
    };
    const imageUrl = values.imagen || values.posterUrl || defaultImages[record.sheet];
    const imageAlt = values.nombre || values.titulo || values.title || "la ficha";
    return `<div class="content-editor__thumbnail content-editor__image-upload">
      <span>Imagen WebP</span>
      <img data-content-editor-image src="${escapeHTML(imageUrl)}" alt="Imagen de ${escapeHTML(imageAlt)}">
      <label class="profile-form__field">Subir o cambiar imagen
        <input name="contentImage" type="file" accept="image/webp,.webp">
      </label>
      <small>WebP hasta 10 MB. El nombre se asigna automáticamente; el archivo se guarda en Drive y el enlace se actualiza en la hoja.</small>
    </div>`;
  };

  const bindImagePreview = () => {
    const imageInput = form.querySelector('[name="contentImage"]');
    const imagePreview = form.querySelector("[data-content-editor-image]");
    if (!imageInput || !imagePreview) return;
    imageInput.addEventListener("change", () => {
      const file = imageInput.files && imageInput.files[0];
      if (imagePreview.dataset.objectUrl) URL.revokeObjectURL(imagePreview.dataset.objectUrl);
      delete imagePreview.dataset.objectUrl;
      if (!file) return;
      imagePreview.dataset.objectUrl = URL.createObjectURL(file);
      imagePreview.src = imagePreview.dataset.objectUrl;
    });
  };

  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog profile-dialog--editor";
  dialog.setAttribute("aria-labelledby", "contentEditorTitle");
  dialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Modo edición</p>
          <h2 class="profile-dialog__title" id="contentEditorTitle">Editar ficha</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-editor-action="close">×</button>
      </header>
      <p class="profile-dialog__intro" data-content-editor-note hidden></p>
      <form class="profile-form" data-content-edit-form>
        <div data-content-editor-fields></div>
        <p class="profile-dialog__status" id="contentEditorStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar cambios</button>
      </form>
    </div>
  `;
  document.body.appendChild(dialog);
  const form = dialog.querySelector("[data-content-edit-form]");
  const editorFields = dialog.querySelector("[data-content-editor-fields]");
  const title = dialog.querySelector("#contentEditorTitle");
  const status = dialog.querySelector("#contentEditorStatus");
  const note = dialog.querySelector("[data-content-editor-note]");
  const submitButton = form.querySelector('[type="submit"]');

  const setStatus = (message, type = "error") => {
    status.textContent = message;
    status.dataset.type = type;
    status.hidden = !message;
  };

  const setCardButton = (card, key) => {
    let button = card.querySelector(":scope > .admin-edit-trigger");
    if (!enabled) {
      if (button) button.remove();
      return;
    }
    if (button) return;
    button = document.createElement("button");
    button.className = "admin-edit-trigger";
    button.type = "button";
    button.title = "Editar esta ficha";
    button.setAttribute("aria-label", "Editar esta ficha");
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const record = cards.get(key);
      if (record) openEditor(record);
    });
    card.appendChild(button);
  };

  const registerCard = (card, record) => {
    if (!card || !record || !fieldsBySheet[record.sheet]) return;
    const key = `${record.sheet}:${record.row || record.identity}`;
    card.dataset.adminEditorKey = key;
    cards.set(key, { ...record, card, fields: fieldsBySheet[record.sheet] });
    setCardButton(card, key);
  };

  const setEnabled = (value) => {
    enabled = Boolean(value);
    document.body.classList.toggle("admin-editing", enabled);
    cards.forEach((record, key) => {
      if (!record.card || !record.card.isConnected) return;
      setCardButton(record.card, key);
    });
    document.querySelectorAll("[data-admin-editor-key]").forEach((card) => {
      const key = card.dataset.adminEditorKey;
      if (!cards.has(key)) return;
      const record = cards.get(key);
      record.card = card;
      setCardButton(card, key);
    });
    window.dispatchEvent(new CustomEvent("cumulo:admin-mode-changed", { detail: { enabled } }));
  };

  const openEditor = (record) => {
    activeRecord = record;
    title.textContent = record.sheet === "youtube"
      ? "Editar grabación"
      : record.sheet === "eventosProximos"
        ? "Cambiar afiche del próximo evento"
        : "Editar ficha";
    note.hidden = true;
    const thumbnail = record.sheet === "youtube"
      ? `<div class="content-editor__thumbnail">
          <span>Miniatura</span>
          <img data-content-editor-thumbnail src="${escapeHTML(record.values.miniatura || (record.values.id ? `https://i.ytimg.com/vi/${encodeURIComponent(record.values.id)}/hqdefault.jpg` : ""))}" alt="Miniatura de ${escapeHTML(record.values.titulo || "la grabación")}">
          <small>Enlace público directo a una imagen JPG o PNG (máximo 2 MB).</small>
        </div>`
      : "";
    editorFields.innerHTML = thumbnail + renderImageUpload(record) + record.fields.map((field) => renderField(record.values, field)).join("");
    const thumbnailInput = form.querySelector('[name="miniatura"]');
    const thumbnailPreview = form.querySelector("[data-content-editor-thumbnail]");
    if (thumbnailInput && thumbnailPreview) {
      thumbnailInput.addEventListener("input", () => {
        const nextThumbnail = thumbnailInput.value.trim();
        thumbnailPreview.src = nextThumbnail || (record.values.id ? `https://i.ytimg.com/vi/${encodeURIComponent(record.values.id)}/hqdefault.jpg` : "");
      });
    }
    bindImagePreview();
    submitButton.textContent = "Guardar cambios";
    setStatus("");
    if (!dialog.open) dialog.showModal();
    const firstInput = form.querySelector("input, select, textarea");
    if (firstInput) firstInput.focus();
  };

  const openCreateForm = (sheet) => {
    if (!enabled || !["actividades", "astrochaza"].includes(sheet)) return;
    activeRecord = {
      sheet,
      create: true,
      values: {},
      fields: fieldsBySheet[sheet]
    };
    title.textContent = sheet === "actividades" ? "Agregar nuevo servicio" : "Agregar nuevo producto";
    note.textContent = "Puedes seleccionar una imagen WebP; se subirá a la carpeta de Drive y quedará vinculada en la hoja.";
    note.hidden = false;
    editorFields.innerHTML = renderImageUpload(activeRecord) + activeRecord.fields.map((field) => renderField(activeRecord.values, field)).join("");
    bindImagePreview();
    submitButton.textContent = "Crear ficha";
    setStatus("");
    if (!dialog.open) dialog.showModal();
    const firstInput = form.querySelector("input, select, textarea");
    if (firstInput) firstInput.focus();
  };

  dialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest('[data-editor-action="close"]')) {
      dialog.close();
    } else if (event.target === dialog) {
      dialog.close();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!activeRecord || !enabled) return;
    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Guardando…";
    setStatus("");
    const updates = {};
    const fields = fieldsBySheet[activeRecord.sheet] || [];
    new FormData(form).forEach((value, key) => {
      if (key === "contentImage") return;
      const nextValue = key === "precio" ? Number(value) : String(value).trim();
      const field = fields.find((item) => item.name === key);
      const currentValue = activeRecord.create || !field
        ? ""
        : getFieldValue(activeRecord.values, field);
      if (activeRecord.create || String(nextValue) !== String(currentValue)) updates[key] = nextValue;
    });
    const imageInput = form.querySelector('[name="contentImage"]');
    const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;
    if (!activeRecord.create && !Object.keys(updates).length && !imageFile) {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
      setStatus("No hay cambios para guardar.", "success");
      return;
    }
    let changesSaved = false;
    try {
      const token = sessionStorage.getItem("cumulo-admin-token") || "";
      if (activeRecord.create) {
        const result = await createContent({ sheet: activeRecord.sheet, values: updates, token });
        if (!result || result.ok !== true || !result.row) {
          throw new Error("Apps Script no confirmó la creación de la ficha.");
        }
        activeRecord = {
          ...activeRecord,
          create: false,
          row: result.row,
          values: { ...activeRecord.values, ...updates }
        };
        changesSaved = true;
      } else if (Object.keys(updates).length) {
        const result = await updateContent({
          sheet: activeRecord.sheet,
          row: activeRecord.row,
          identity: activeRecord.identity,
          updates,
          preservedValues: activeRecord.sheet === "youtube" && Number(activeRecord.row) < 2
            ? activeRecord.values
            : undefined,
          token
        });
        if (!result || result.ok !== true) throw new Error("Apps Script no confirmó los cambios.");
        activeRecord.values = { ...activeRecord.values, ...updates };
        if (activeRecord.sheet === "eventos" && updates.nombre) {
          activeRecord.identity = updates.nombre;
        }
        changesSaved = true;
      }
      if (imageFile) {
        await window.Cumulo.uploadContentImage({
          sheet: activeRecord.sheet,
          row: activeRecord.row,
          identity: activeRecord.identity,
          eventId: activeRecord.eventId || activeRecord.values.eventId || "",
          file: imageFile,
          token
        });
        changesSaved = true;
      }
      dialog.close();
      if (activeRecord.sheet === "eventos") {
        window.dispatchEvent(new CustomEvent("cumulo:events-updated"));
      }
      window.dispatchEvent(new CustomEvent("cumulo:content-updated", {
        detail: { sheet: activeRecord.sheet }
      }));
    } catch (error) {
      if (changesSaved) {
        if (activeRecord.sheet === "eventos") {
          window.dispatchEvent(new CustomEvent("cumulo:events-updated"));
        }
        window.dispatchEvent(new CustomEvent("cumulo:content-updated", {
          detail: { sheet: activeRecord.sheet }
        }));
        setStatus(`Los demás cambios se guardaron, pero no se completó la imagen: ${error.message || "error desconocido"}`, "error");
      } else {
        setStatus(error.message || "No se pudieron guardar los cambios.", "error");
      }
    } finally {
      if (submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = activeRecord
          ? (activeRecord.create ? originalLabel : "Guardar cambios")
          : originalLabel;
      }
    }
  });

  dialog.addEventListener("close", () => {
    const imagePreview = form.querySelector("[data-content-editor-image]");
    if (imagePreview && imagePreview.dataset.objectUrl) URL.revokeObjectURL(imagePreview.dataset.objectUrl);
    activeRecord = null;
  });

  window.CumuloAdmin = {
    get enabled() {
      return enabled;
    },
    setEnabled,
    registerCard,
    openCreateForm
  };
})();
