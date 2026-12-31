(() => {
  "use strict";

  const { escapeHTML, updateContent, createContent } = window.Cumulo;
  const cards = new Map();
  let enabled = false;
  let activeRecord = null;
  let pendingDeletedPhotos = [];
  let pendingEventImageDeletes = [];
  const getGalleryPhotos = (values) => {
    const rawPhotos = Array.isArray(values && values.fotos)
      ? values.fotos
      : String(values && values.fotos || "").split(/[;\n]+/).map((value) => value.trim()).filter(Boolean);
    return rawPhotos.filter((url) => typeof url === "string" && url);
  };
  const getEventTypeLabels = () => (
    typeof window.Cumulo.getEventTypeOptions === "function" ? window.Cumulo.getEventTypeOptions() : []
  );
  const getEventSubcategoryLabels = (category = "") => (
    typeof window.Cumulo.getEventSubcategoryOptions === "function"
      ? window.Cumulo.getEventSubcategoryOptions(category).map((option) => option.label)
      : []
  );
  const getEventTagLabels = () => (
    typeof window.Cumulo.getEventTagOptions === "function" ? window.Cumulo.getEventTagOptions() : []
  );

  const fieldsBySheet = {
    actividades: [
      { name: "titulo", label: "Título", required: true },
      { name: "descripcion", label: "Descripción", type: "textarea", required: true },
      { name: "duracion", label: "Duración" }
    ],
    youtube: [
      { name: "titulo", label: "Título", required: true },
      { name: "fecha", label: "Fecha que se muestra en la ficha", type: "date" },
      { name: "descripcion", label: "Descripción del video", type: "textarea" },
      { name: "categoria", label: "Categoría", type: "select", options: ["Conferencias", "Astrolecturas", "VIP"], required: true },
      { name: "coleccion", label: "Colección", type: "select", emptyLabel: "Sin colección", options: ["Domo", "Momentos", "Tutoriales", "Otros", "Astronomía para dummies", "Terror y astronomía", "Navidad y astronomía", "Otras lecturas"] }
    ],
    astrochaza: [
      { name: "nombre", label: "Nombre", required: true },
      { name: "precio", label: "Precio (COP)", type: "number", min: 0, required: true },
      { name: "descripcion", label: "Descripción", type: "textarea", required: true },
      { name: "caracteristicas", label: "Características", type: "textarea" }
    ],
    eventos: [
      { name: "nombre", label: "Título", required: true },
      { name: "fecha", label: "Fecha", type: "date", required: true },
      { name: "categoria", label: "Categoría", type: "select", options: getEventTypeLabels(), required: true },
      { name: "subcategoria", label: "Subcategoría", type: "select", options: [], dependsOn: "categoria", required: true },
      { name: "etiquetas", label: "Etiquetas", type: "checkboxes", options: getEventTagLabels() },
      { name: "ciudad", label: "Ciudad", required: true },
      { name: "lugar", label: "Lugar", required: true },
      { name: "descripcion", label: "Descripción", type: "textarea" }
    ],
    calendario: [
      { name: "title", label: "Título", required: true },
      { name: "date", label: "Fecha", type: "date", required: true },
      { name: "startTime", label: "Hora de inicio", type: "time" },
      { name: "endTime", label: "Hora de finalización", type: "time" },
      { name: "categoria", label: "Categoría", type: "select", options: getEventTypeLabels(), required: true },
      { name: "subcategoria", label: "Subcategoría", type: "select", options: [], dependsOn: "categoria", required: true },
      { name: "etiquetas", label: "Etiquetas", type: "checkboxes", options: getEventTagLabels() },
      { name: "ciudad", label: "Ciudad", required: true },
      { name: "lugar", label: "Lugar", required: true },
      { name: "description", label: "Descripción", type: "textarea", required: true },
      { name: "cupos", label: "Cupos disponibles (opcional)", type: "number", min: 1, required: false }
    ]
  };
  const imageUploadSheets = new Set(["actividades", "astrochaza", "eventos", "calendario"]);

  const getFieldValue = (record, field) => {
    if ((field.name === "fecha" || field.name === "date") &&
        (record.fechaTexto !== undefined || record.eventDate !== undefined)) {
      const text = String(record.fechaTexto || record.eventDate || "").trim();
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
    if (["startTime", "endTime"].includes(field.name)) {
      const value = record[field.name];
      if (!value) return "";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "America/Bogota",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).format(date);
    }
    const value = record[field.name];
    if (field.type === "checkboxes") {
      return Array.isArray(value)
        ? value.map((item) => String(item || "").trim()).filter(Boolean)
        : String(value || "").split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);
    }
    return Array.isArray(value) ? value.join(field.name === "etiquetas" ? "; " : ", ") : String(value == null ? "" : value);
  };

  const renderField = (record, field) => {
    const value = getFieldValue(record, field);
    const required = field.required ? " required" : "";
    if (field.type === "checkboxes") {
      const selected = new Set(Array.isArray(value) ? value : []);
      return `<fieldset class="profile-form__field profile-form__categories">
        <legend>${escapeHTML(field.label)}</legend>
        <div class="profile-form__checks">${field.options.map((option) => `
          <label class="profile-check">
            <input type="checkbox" name="${escapeHTML(field.name)}" value="${escapeHTML(option)}"${selected.has(option) ? " checked" : ""}>
            <span>${escapeHTML(option)}</span>
          </label>
        `).join("")}</div>
      </fieldset>`;
    }
    if (field.type === "textarea") {
      return `<label class="profile-form__field">${escapeHTML(field.label)}<textarea name="${field.name}"${required}>${escapeHTML(value)}</textarea></label>`;
    }
    if (field.type === "select") {
      const fieldOptions = field.dependsOn
        ? getEventSubcategoryLabels(record[field.dependsOn] || "")
        : (field.options || []);
      const emptyOption = field.dependsOn
        ? `<option value=""${value === "" ? " selected" : ""}>Selecciona una subcategoría</option>`
        : field.emptyLabel
          ? `<option value=""${value === "" ? " selected" : ""}>${escapeHTML(field.emptyLabel)}</option>`
          : "";
      const dependsAttr = field.dependsOn ? ` data-depends-on="${escapeHTML(field.dependsOn)}"` : "";
      return `<label class="profile-form__field">${escapeHTML(field.label)}<select name="${escapeHTML(field.name)}"${dependsAttr}${required}>${emptyOption}${fieldOptions.map((option) => `<option value="${escapeHTML(option)}"${option === value ? " selected" : ""}>${escapeHTML(option)}</option>`).join("")}</select></label>`;
    }
    const type = field.type || "text";
    const min = field.min === undefined ? "" : ` min="${field.min}"`;
    return `<label class="profile-form__field">${escapeHTML(field.label)}<input name="${field.name}" type="${type}" value="${escapeHTML(value)}"${min}${required}></label>`;
  };

  const renderEventImagesUpload = (record) => {
    const values = record.values || {};
    const imageAlt = values.nombre || "el evento";
    const aficheUrl = values.afiche || "";
    const principalUrl = values.fotoPrincipal !== undefined ? values.fotoPrincipal : (values.imagen || "");
    const trashIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
    const renderItem = (kind, title, url, inputName, addLabel, changeLabel) => {
      const label = url ? changeLabel : addLabel;
      return `<div class="content-editor__event-image-item">
        <span>${title}</span>
        <div class="content-editor__image-frame">
          <img data-content-editor-event-image="${kind}" data-original-src="${escapeHTML(url)}" src="${escapeHTML(url)}" alt="${title} de ${escapeHTML(imageAlt)}"${url ? "" : " hidden"}>
          <button class="content-editor__image-delete" type="button" data-delete-event-image="${kind}" aria-label="Eliminar ${title.toLowerCase()}" title="Eliminar ${title.toLowerCase()}"${url ? "" : " hidden"}>${trashIcon}</button>
        </div>
        <label class="btn btn--ghost btn--sm file-upload">
          <input name="${inputName}" type="file" accept="image/*">
          <span data-file-upload-label data-default-label="${escapeHTML(label)}">${escapeHTML(label)}</span>
        </label>
      </div>`;
    };
    return `<div class="content-editor__thumbnail content-editor__image-upload content-editor__event-images">
      <span>${record.create ? "Imágenes del evento" : "Imágenes"}</span>
      <div class="content-editor__event-image-grid">
        ${renderItem("afiche", "Afiche", aficheUrl, "contentAfiche", "Agregar afiche", "Cambiar afiche")}
        ${renderItem("principal", "Foto principal", principalUrl, "contentPrincipal", "Agregar foto principal", "Cambiar foto principal")}
      </div>
    </div>`;
  };

  const renderImageUpload = (record) => {
    if (!imageUploadSheets.has(record.sheet)) return "";
    if (record.sheet === "eventos") return renderEventImagesUpload(record);
    const values = record.values || {};
    const isEvent = record.sheet === "eventos";
    const isProduct = record.sheet === "astrochaza";
    const imageUrl = values.imagen || values.afiche || values.posterUrl || "";
    const imageAlt = values.nombre || values.titulo || values.title || "la ficha";
    const imagePreview = `<img data-content-editor-image data-original-src="${escapeHTML(imageUrl)}" src="${escapeHTML(imageUrl)}" alt="${isEvent ? "Afiche" : "Imagen"} de ${escapeHTML(imageAlt)}"${imageUrl ? "" : " hidden"}>`;
    if (isProduct && !record.create) {
      const photos = getGalleryPhotos(values);
      const extraPreviews = photos.map((url, index) => (
        `<img src="${escapeHTML(url)}" data-existing-photo-url="${escapeHTML(url)}" alt="Imagen adicional ${index + 1} de ${escapeHTML(imageAlt)}"${index === photos.length - 1 ? ' class="is-selected"' : ""}>`
      )).join("");
      return `<div class="content-editor__thumbnail content-editor__image-upload">
        <span>Imágenes</span>
        <div class="content-editor__photo-grid" data-content-editor-photo-grid>${imagePreview}${extraPreviews}</div>
        <div class="content-editor__image-actions">
          <label class="btn btn--ghost btn--sm file-upload">
            <input name="contentPhotos" type="file" accept="image/*" multiple>
            <span data-file-upload-label data-default-label="Subir más imágenes">Subir más imágenes</span>
          </label>
          <button class="btn btn--ghost btn--sm" type="button" data-delete-product-photo${photos.length ? "" : " disabled"}>Eliminar una imagen</button>
        </div>
      </div>`;
    }
    const label = isEvent
      ? (imageUrl ? "Cambiar afiche" : "Agregar afiche")
      : (imageUrl ? "Cambiar imagen" : "Subir imagen");
    return `<div class="content-editor__thumbnail content-editor__image-upload">
      ${record.create ? "" : `<span>${isEvent ? "Afiche" : "Imagen"}</span>`}
      <div class="content-editor__photo-grid">${imagePreview}</div>
      <label class="btn btn--ghost btn--sm file-upload">
        <input name="contentImage" type="file" accept="image/*">
        <span data-file-upload-label data-default-label="${escapeHTML(label)}">${escapeHTML(label)}</span>
      </label>
    </div>`;
  };

  const renderAdditionalPhotosUpload = (record) => {
    if (record.sheet !== "eventos") return "";
    const values = record.values || {};
    const photos = getGalleryPhotos(values);
    const previews = photos.map((url, index) => (
      `<img src="${escapeHTML(url)}" alt="Foto adicional ${index + 1} de ${escapeHTML(values.nombre || "la ficha")}">`
    )).join("");
    const label = "Agregar fotografías";
    return `<div class="content-editor__thumbnail content-editor__extra-photos">
      <span>Fotografías</span>
      <div class="content-editor__photo-grid" data-content-editor-photo-grid${photos.length ? "" : " hidden"}>${previews}</div>
      <label class="btn btn--ghost btn--sm file-upload">
        <input name="contentPhotos" type="file" accept="image/*" multiple>
        <span data-file-upload-label data-default-label="${escapeHTML(label)}">${escapeHTML(label)}</span>
      </label>
    </div>`;
  };

  const bindImagePreview = () => {
    const imageInput = form.querySelector('[name="contentImage"]');
    const imagePreview = form.querySelector("[data-content-editor-image]");
    if (imageInput && imagePreview) {
      imageInput.addEventListener("change", () => {
        const file = imageInput.files && imageInput.files[0];
        if (imagePreview.dataset.objectUrl) URL.revokeObjectURL(imagePreview.dataset.objectUrl);
        delete imagePreview.dataset.objectUrl;
        if (!file) {
          const original = imagePreview.dataset.originalSrc || "";
          imagePreview.src = original;
          imagePreview.hidden = !original;
          return;
        }
        imagePreview.dataset.objectUrl = URL.createObjectURL(file);
        imagePreview.src = imagePreview.dataset.objectUrl;
        imagePreview.hidden = false;
      });
    }
    const bindEventImageInput = (kind, inputName) => {
      const input = form.querySelector(`[name="${inputName}"]`);
      const preview = form.querySelector(`[data-content-editor-event-image="${kind}"]`);
      const deleteButton = form.querySelector(`[data-delete-event-image="${kind}"]`);
      if (!input || !preview) return;
      const updateDeleteVisibility = () => {
        if (deleteButton) deleteButton.hidden = !preview.dataset.originalSrc || !preview.hidden;
      };
      input.addEventListener("change", () => {
        const file = input.files && input.files[0];
        if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
        delete preview.dataset.objectUrl;
        pendingEventImageDeletes = pendingEventImageDeletes.filter((item) => item.kind !== kind);
        if (!file) {
          const original = preview.dataset.originalSrc || "";
          preview.src = original;
          preview.hidden = !original;
          updateDeleteVisibility();
          return;
        }
        preview.dataset.objectUrl = URL.createObjectURL(file);
        preview.src = preview.dataset.objectUrl;
        preview.hidden = false;
        if (deleteButton) deleteButton.hidden = true;
      });
      if (deleteButton) {
        deleteButton.addEventListener("click", () => {
          const existing = preview.dataset.originalSrc || "";
          if (!existing) return;
          if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
          delete preview.dataset.objectUrl;
          input.value = "";
          pendingEventImageDeletes = pendingEventImageDeletes.filter((item) => item.kind !== kind);
          pendingEventImageDeletes.push({ kind, imageUrl: existing });
          preview.dataset.originalSrc = "";
          preview.src = "";
          preview.hidden = true;
          deleteButton.hidden = true;
          const label = input.closest(".content-editor__event-image-item")?.querySelector("[data-file-upload-label]");
          if (label) {
            const fallback = kind === "afiche" ? "Agregar afiche" : "Agregar foto principal";
            label.dataset.defaultLabel = fallback;
            label.textContent = fallback;
          }
        });
      }
      updateDeleteVisibility();
    };
    bindEventImageInput("afiche", "contentAfiche");
    bindEventImageInput("principal", "contentPrincipal");
    const photosInput = form.querySelector('[name="contentPhotos"]');
    const photosGrid = form.querySelector("[data-content-editor-photo-grid]");
    if (photosInput && photosGrid) {
      photosInput.addEventListener("change", () => {
        photosGrid.querySelectorAll("[data-new-photo-preview]").forEach((preview) => {
          if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
          preview.remove();
        });
        const files = Array.from(photosInput.files || []);
        if (!files.length) {
          photosGrid.hidden = !photosGrid.querySelector("img");
          return;
        }
        photosGrid.hidden = false;
        files.forEach((file) => {
          const objectUrl = URL.createObjectURL(file);
          const preview = document.createElement("img");
          preview.dataset.newPhotoPreview = "true";
          preview.dataset.objectUrl = objectUrl;
          preview.src = objectUrl;
          preview.alt = "Fotografía seleccionada";
          photosGrid.appendChild(preview);
        });
      });
    }
    const deleteProductPhotoButton = form.querySelector("[data-delete-product-photo]");
    if (deleteProductPhotoButton && photosGrid) {
      const selectExtraPhoto = (image) => {
        photosGrid.querySelectorAll("[data-existing-photo-url]").forEach((item) => {
          item.classList.toggle("is-selected", item === image);
        });
        deleteProductPhotoButton.disabled = !image;
      };
      photosGrid.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const image = target ? target.closest("[data-existing-photo-url]") : null;
        if (!image) return;
        selectExtraPhoto(image);
      });
      deleteProductPhotoButton.addEventListener("click", () => {
        const selected = photosGrid.querySelector("[data-existing-photo-url].is-selected");
        if (!selected) return;
        const imageUrl = selected.dataset.existingPhotoUrl || "";
        if (imageUrl && !pendingDeletedPhotos.includes(imageUrl)) pendingDeletedPhotos.push(imageUrl);
        selected.remove();
        const remaining = Array.from(photosGrid.querySelectorAll("[data-existing-photo-url]"));
        selectExtraPhoto(remaining.length ? remaining[remaining.length - 1] : null);
      });
      selectExtraPhoto(photosGrid.querySelector("[data-existing-photo-url].is-selected"));
    }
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
      : record.sheet === "calendario"
        ? "Editar próximo evento"
        : record.sheet === "eventos"
          ? "Editar evento"
          : "Editar ficha";
    note.hidden = true;
    pendingDeletedPhotos = [];
    pendingEventImageDeletes = [];
    const currentThumbnail = record.values.miniatura || (record.values.id ? `https://i.ytimg.com/vi/${encodeURIComponent(record.values.id)}/hqdefault.jpg` : "");
    const thumbnailLabel = currentThumbnail ? "Cambiar imagen" : "Subir imagen";
    const thumbnail = record.sheet === "youtube"
      ? `<div class="content-editor__thumbnail content-editor__image-upload">
          <span>Miniatura</span>
          <div class="content-editor__photo-grid">
            <img data-content-editor-thumbnail data-original-src="${escapeHTML(currentThumbnail)}" src="${escapeHTML(currentThumbnail)}" alt="Miniatura de ${escapeHTML(record.values.titulo || "la grabación")}">
          </div>
          <label class="btn btn--ghost btn--sm file-upload">
            <input name="youtubeThumbnail" type="file" accept="image/*">
            <span data-file-upload-label data-default-label="${escapeHTML(thumbnailLabel)}">${escapeHTML(thumbnailLabel)}</span>
          </label>
          <small>JPG o PNG, máximo 2 MB.</small>
        </div>`
      : "";
    editorFields.innerHTML = thumbnail + renderImageUpload(record) + renderAdditionalPhotosUpload(record) + record.fields.map((field) => renderField(record.values, field)).join("");
    const thumbnailInput = form.querySelector('[name="youtubeThumbnail"]');
    const thumbnailPreview = form.querySelector("[data-content-editor-thumbnail]");
    if (thumbnailInput && thumbnailPreview) {
      thumbnailInput.addEventListener("change", () => {
        if (thumbnailPreview.dataset.objectUrl) URL.revokeObjectURL(thumbnailPreview.dataset.objectUrl);
        delete thumbnailPreview.dataset.objectUrl;
        const file = thumbnailInput.files && thumbnailInput.files[0];
        if (!file) {
          thumbnailPreview.src = thumbnailPreview.dataset.originalSrc || "";
          return;
        }
        thumbnailPreview.dataset.objectUrl = URL.createObjectURL(file);
        thumbnailPreview.src = thumbnailPreview.dataset.objectUrl;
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
    note.textContent = "";
    note.hidden = true;
    pendingDeletedPhotos = [];
    pendingEventImageDeletes = [];
    editorFields.innerHTML = renderImageUpload(activeRecord) + renderAdditionalPhotosUpload(activeRecord) + activeRecord.fields.map((field) => renderField(activeRecord.values, field)).join("");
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
    }
  });

  form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || target.name !== "categoria") return;
    const subcategorySelect = form.querySelector('select[name="subcategoria"]');
    if (!subcategorySelect) return;
    const previous = subcategorySelect.value;
    const options = getEventSubcategoryLabels(target.value);
    subcategorySelect.innerHTML = `<option value="">Selecciona una subcategoría</option>` +
      options.map((option) => `<option value="${escapeHTML(option)}">${escapeHTML(option)}</option>`).join("");
    if (options.includes(previous)) subcategorySelect.value = previous;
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
    const formData = new FormData(form);
    if (["eventos", "calendario"].includes(activeRecord.sheet)) {
      const categoria = String(formData.get("categoria") || "").trim();
      const subcategoria = String(formData.get("subcategoria") || "").trim();
      const allowedSubcategories = getEventSubcategoryLabels(categoria);
      if (!getEventTypeLabels().includes(categoria) || !allowedSubcategories.includes(subcategoria)) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
        setStatus("Selecciona una categoría y una subcategoría válidas.");
        return;
      }
      if (!String(formData.get("ciudad") || "").trim() || !String(formData.get("lugar") || "").trim()) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
        setStatus("Completa la ciudad y el lugar.");
        return;
      }
      const selectedTags = formData.getAll("etiquetas").map((value) => String(value).trim());
      if (selectedTags.some((tag) => !getEventTagLabels().includes(tag))) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
        setStatus("Selecciona únicamente las etiquetas disponibles.");
        return;
      }
    }
    if (activeRecord.sheet === "calendario" &&
        Boolean(formData.get("startTime")) !== Boolean(formData.get("endTime"))) {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
      setStatus("Completa ambas horas o déjalas vacías para un evento de todo el día.");
      return;
    }
    fields.forEach((field) => {
      const rawFieldValue = formData.get(field.name);
      const nextValue = field.type === "checkboxes"
        ? formData.getAll(field.name).map((value) => String(value).trim())
        : field.name === "precio"
          ? Number(rawFieldValue)
          : field.name === "cupos"
            ? (String(rawFieldValue || "").trim() === "" ? "" : Number(rawFieldValue))
            : String(rawFieldValue || "").trim();
      const currentValue = activeRecord.create ? "" : getFieldValue(activeRecord.values, field);
      const comparableNext = Array.isArray(nextValue) ? nextValue.slice().sort().join(", ") : String(nextValue);
      const comparableCurrent = Array.isArray(currentValue) ? currentValue.slice().sort().join(", ") : String(currentValue);
      if (activeRecord.create || comparableNext !== comparableCurrent) updates[field.name] = nextValue;
    });
    const imageInput = form.querySelector('[name="contentImage"]');
    const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;
    const photosInput = form.querySelector('[name="contentPhotos"]');
    const photoFiles = ["astrochaza", "eventos"].includes(activeRecord.sheet) && photosInput && photosInput.files
      ? Array.from(photosInput.files)
      : [];
    const youtubeThumbnailInput = form.querySelector('[name="youtubeThumbnail"]');
    const youtubeThumbnailFile = activeRecord.sheet === "youtube" && youtubeThumbnailInput && youtubeThumbnailInput.files
      ? youtubeThumbnailInput.files[0]
      : null;
    const aficheInput = form.querySelector('[name="contentAfiche"]');
    const aficheFile = aficheInput && aficheInput.files ? aficheInput.files[0] : null;
    const principalInput = form.querySelector('[name="contentPrincipal"]');
    const principalFile = principalInput && principalInput.files ? principalInput.files[0] : null;
    const deletedPhotoUrls = pendingDeletedPhotos.slice();
    const eventImageDeletes = pendingEventImageDeletes.slice();
    if (!activeRecord.create && !Object.keys(updates).length && !imageFile && !aficheFile && !principalFile &&
        !photoFiles.length && !youtubeThumbnailFile && !deletedPhotoUrls.length && !eventImageDeletes.length) {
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
      } else if (activeRecord.sheet === "calendario" && Object.keys(updates).length) {
        const result = await window.Cumulo.updateCalendarEvent({
          eventId: activeRecord.eventId,
          values: updates,
          token
        });
        if (!result || result.ok !== true) throw new Error("Apps Script no confirmó los cambios del evento.");
        activeRecord.values = { ...activeRecord.values, ...updates };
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
      for (const deletion of eventImageDeletes) {
        const result = await window.Cumulo.deleteContentImage({
          sheet: "eventos",
          row: activeRecord.row,
          identity: activeRecord.identity,
          imageUrl: deletion.imageUrl,
          kind: deletion.kind,
          token
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó la eliminación de la imagen.");
        }
        if (deletion.kind === "afiche") activeRecord.values.afiche = "";
        else if (deletion.kind === "principal") {
          activeRecord.values.imagen = "";
          activeRecord.values.fotoPrincipal = "";
        }
        pendingEventImageDeletes = pendingEventImageDeletes.filter((item) => (
          item.kind !== deletion.kind || item.imageUrl !== deletion.imageUrl
        ));
        changesSaved = true;
      }
      if (imageFile) {
        const result = await window.Cumulo.uploadContentImage({
          sheet: activeRecord.sheet,
          row: activeRecord.row,
          identity: activeRecord.identity,
          eventId: activeRecord.eventId || activeRecord.values.eventId || "",
          file: imageFile,
          token
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó la imagen.");
        }
        changesSaved = true;
      }
      if (aficheFile) {
        const result = await window.Cumulo.uploadContentImage({
          sheet: "eventos",
          row: activeRecord.row,
          identity: activeRecord.identity,
          file: aficheFile,
          token,
          kind: "afiche"
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó el afiche.");
        }
        if (result.imageUrl) activeRecord.values.afiche = result.imageUrl;
        changesSaved = true;
      }
      if (principalFile) {
        const result = await window.Cumulo.uploadContentImage({
          sheet: "eventos",
          row: activeRecord.row,
          identity: activeRecord.identity,
          file: principalFile,
          token,
          kind: "principal"
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó la foto principal.");
        }
        if (result.imageUrl) {
          activeRecord.values.imagen = result.imageUrl;
          activeRecord.values.fotoPrincipal = result.imageUrl;
        }
        changesSaved = true;
      }
      for (const photoFile of photoFiles) {
        let result;
        if (activeRecord.sheet === "eventos") {
          result = await window.Cumulo.uploadEventPhoto({
            row: activeRecord.row,
            file: photoFile,
            token
          });
          if (!result || result.ok !== true) {
            throw new Error(result && result.error ? result.error : "Apps Script no confirmó la fotografía del evento.");
          }
          const currentPhotos = Array.isArray(activeRecord.values.fotos)
            ? activeRecord.values.fotos.slice()
            : String(activeRecord.values.fotos || "").split(/[;\n]+/).map((value) => value.trim()).filter(Boolean);
          if (result.imageUrl && !currentPhotos.includes(result.imageUrl)) currentPhotos.push(result.imageUrl);
          activeRecord.values.fotos = currentPhotos;
        } else {
          result = await window.Cumulo.uploadContentImage({
            sheet: activeRecord.sheet,
            row: activeRecord.row,
            identity: activeRecord.identity,
            eventId: activeRecord.eventId || activeRecord.values.eventId || "",
            file: photoFile,
            token,
            additional: true
          });
          if (!result || result.ok !== true) {
            throw new Error(result && result.error ? result.error : "Apps Script no confirmó la foto adicional.");
          }
        }
        changesSaved = true;
      }
      for (const photoUrl of deletedPhotoUrls) {
        const result = await window.Cumulo.deleteContentImage({
          sheet: activeRecord.sheet,
          row: activeRecord.row,
          identity: activeRecord.identity,
          imageUrl: photoUrl,
          token
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó la eliminación de la imagen.");
        }
        activeRecord.values.fotos = getGalleryPhotos(activeRecord.values)
          .filter((url) => url !== photoUrl);
        pendingDeletedPhotos = pendingDeletedPhotos.filter((url) => url !== photoUrl);
        changesSaved = true;
      }
      if (youtubeThumbnailFile) {
        const result = await window.Cumulo.uploadYouTubeThumbnail({
          id: activeRecord.values.id,
          file: youtubeThumbnailFile,
          token
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó la miniatura de YouTube.");
        }
        if (result.miniatura) {
          activeRecord.values.miniatura = result.miniatura;
        }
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
        setStatus(`Los demás cambios se guardaron, pero no se completaron las imágenes: ${error.message || "error desconocido"}`, "error");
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
    form.querySelectorAll("[data-content-editor-image], [data-content-editor-event-image], [data-content-editor-thumbnail], [data-new-photo-preview]").forEach((preview) => {
      if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
    });
    pendingDeletedPhotos = [];
    pendingEventImageDeletes = [];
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
