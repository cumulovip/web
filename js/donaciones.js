(() => {
  "use strict";

  const button = document.getElementById("footerDonateButton");
  if (!button) return;

  let dialog = null;
  let fileInput = null;
  let shareButton = null;
  let anonymousInput = null;
  let status = null;

  const getUsername = () => {
    const profile = window.Cumulo && typeof window.Cumulo.getCurrentProfile === "function"
      ? window.Cumulo.getCurrentProfile()
      : null;
    return profile && String(profile.username || profile.nombre || "").trim()
      ? String(profile.username || profile.nombre).trim()
      : "amig@";
  };

  const setStatus = (message, type = "error") => {
    if (!status) return;
    status.textContent = message;
    status.dataset.type = type;
    status.hidden = !message;
  };

  const ensureDialog = () => {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "profile-dialog donation-dialog";
    dialog.setAttribute("aria-labelledby", "donationDialogTitle");
    dialog.innerHTML = `
      <div class="profile-dialog__panel">
        <header class="profile-dialog__header">
          <div>
            <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
            <h2 class="profile-dialog__title" id="donationDialogTitle">Apoya nuestra labor</h2>
          </div>
          <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-donation-close>×</button>
        </header>
        <div class="donation-dialog__body">
          <p>Hola <strong data-donation-username>amig@</strong>. Queremos contarte que Cúmulo es un grupo sin ánimo de lucro, pero la labor de la divulgación requiere mejorar y reparar nuestro equipamiento constantemente o pagar el transporte a diversos lugares. Si quieres apoyarnos puedes enviar el monto que quieras a esta llave <strong>3175557122</strong>, que es de nuestra Tesorería. Queremos ser muy transparentes, por lo que puedes subir tu comprobante aquí, así se le enviará un correo a todos los coordinadores del grupo para que estén enterados.</p>
          <div class="donation-dialog__share">
            <input type="file" accept="image/*,application/pdf" data-donation-file hidden>
            <button class="btn btn--ghost" type="button" data-donation-share>Compartir comprobante</button>
            <label class="profile-check donation-dialog__anonymous">
              <input type="checkbox" data-donation-anonymous>
              <span>Enviar de forma anónima</span>
            </label>
            <p class="profile-dialog__status" data-donation-status role="status" hidden></p>
          </div>
          <p>Puedes estar segur@ de que tu aporte apoyará la labor de llevar la astronomía a cada rincón posible de Colombia. Siempre puedes revisar nuestra hoja de vida, para estar enterad@ de nuestros eventos realizados.</p>
          <div class="donation-dialog__actions">
            <button class="btn btn--ghost" type="button" data-donation-portfolio>Conoce nuestra hoja de vida</button>
          </div>
          <p class="donation-dialog__thanks">¡Muchas gracias por tu apoyo <strong data-donation-username>amig@</strong>!</p>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    fileInput = dialog.querySelector("[data-donation-file]");
    shareButton = dialog.querySelector("[data-donation-share]");
    anonymousInput = dialog.querySelector("[data-donation-anonymous]");
    status = dialog.querySelector("[data-donation-status]");

    dialog.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target === dialog || target.closest("[data-donation-close]")) {
        dialog.close();
        return;
      }
      if (target.closest("[data-donation-portfolio]")) {
        dialog.close();
        window.location.hash = "hoja-de-vida";
      }
    });

    shareButton.addEventListener("click", () => {
      if (!fileInput) return;
      fileInput.value = "";
      fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      shareButton.disabled = true;
      shareButton.textContent = "Enviando…";
      setStatus("Enviando comprobante…", "info");
      try {
        const profile = window.Cumulo && typeof window.Cumulo.getCurrentProfile === "function"
          ? window.Cumulo.getCurrentProfile()
          : null;
        await window.Cumulo.submitDonationReceipt({
          file,
          anonymous: Boolean(anonymousInput && anonymousInput.checked),
          usuario: profile ? profile.username || profile.nombre || "" : "",
          email: profile ? profile.email || "" : ""
        });
        fileInput.value = "";
        setStatus("¡Comprobante enviado! Muchas gracias por tu apoyo.", "success");
      } catch (error) {
        setStatus(error && error.message ? error.message : "No se pudo enviar el comprobante.", "error");
      } finally {
        shareButton.disabled = false;
        shareButton.textContent = "Compartir comprobante";
      }
    });

    return dialog;
  };

  const openDonation = () => {
    const modal = ensureDialog();
    const username = getUsername();
    modal.querySelectorAll("[data-donation-username]").forEach((element) => {
      element.textContent = username;
    });
    if (anonymousInput) anonymousInput.checked = false;
    setStatus("");
    if (!modal.open) modal.showModal();
  };

  button.addEventListener("click", (event) => {
    event.preventDefault();
    openDonation();
  });
})();
