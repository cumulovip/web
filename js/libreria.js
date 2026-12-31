(() => {
  "use strict";

  const PDF_URL = "data/Astronom%C3%ADa%20al%20viento.pdf";
  const TURN_MS = 260;
  const MAX_BOOK_WIDTH = 880;

  const canvas = document.getElementById("bookCanvas");
  const stage = document.getElementById("bookStage");
  const viewportEl = document.getElementById("bookViewport");
  const pageLabel = document.getElementById("bookPage");
  const bookFooter = document.getElementById("bookFooter");
  const bookQuiz = document.getElementById("bookQuiz");
  const section = document.getElementById("libreria-virtual");

  if (!canvas || !stage || !viewportEl || !window.pdfjsLib) return;

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  let pdf = null;
  let baseViewport = null;
  let currentPage = 1;
  let busy = false;
  let renderToken = 0;
  let lastStageWidth = 0;
  let reachedLastPage = false;
  let bookDownloaded = false;

  const updateControls = () => {
    if (!pdf) return;
    if (pageLabel) pageLabel.textContent = `${currentPage} / ${pdf.numPages}`;
    if (currentPage >= pdf.numPages) reachedLastPage = true;
    const showQuiz = currentPage > 1;
    if (bookQuiz) bookQuiz.hidden = !showQuiz;
  };

  const computeDisplaySize = () => {
    const measuredWidth = stage.clientWidth;
    const stageWidth = measuredWidth > 0
      ? Math.max(160, measuredWidth)
      : Math.max(200, window.innerWidth - 40);
    const aspect = baseViewport.width / baseViewport.height;

    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.offsetHeight : 76;
    const sectionRect = section ? section.getBoundingClientRect() : null;
    const stageRect = stage.getBoundingClientRect();
    const stageOffset = sectionRect && sectionRect.height > 0
      ? Math.max(0, stageRect.top - sectionRect.top)
      : headerHeight + 220;
    const reservedBelow = 140;
    const maxHeight = Math.max(
      220,
      window.innerHeight - stageOffset - reservedBelow
    );

    let width = Math.min(stageWidth, MAX_BOOK_WIDTH);
    let height = width / aspect;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspect;
    }
    return {
      width: Math.max(160, Math.floor(width)),
      height: Math.max(160, Math.floor(height)),
      scale: width / baseViewport.width
    };
  };

  const renderPage = async (pageNumber) => {
    if (!pdf || !baseViewport) return;
    const token = ++renderToken;
    lastStageWidth = stage.clientWidth;
    try {
      const page = await pdf.getPage(pageNumber);
      if (token !== renderToken) return;

      const { width, height, scale } = computeDisplaySize();
      viewportEl.style.width = `${width}px`;
      viewportEl.style.height = `${height}px`;
      if (bookFooter) bookFooter.style.width = `${width}px`;

      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(width * pixelRatio));
      canvas.height = Math.max(1, Math.floor(height * pixelRatio));

      const pageBase = page.getViewport({ scale: 1 });
      const pageScale = Math.min(width / pageBase.width, height / pageBase.height);
      const renderViewport = page.getViewport({ scale: pageScale * pixelRatio });
      const offsetX = (canvas.width - renderViewport.width) / 2;
      const offsetY = (canvas.height - renderViewport.height) / 2;

      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
      await page.render({
        canvasContext: context,
        viewport: renderViewport,
        transform: (offsetX || offsetY) ? [1, 0, 0, 1, offsetX, offsetY] : null
      }).promise;
    } catch (error) {
      console.warn("No se pudo renderizar la página del libro:", error.message);
    }
  };

  const goToPage = async (target, direction) => {
    if (!pdf || busy) return;
    if (target < 1 || target > pdf.numPages) return;
    if (currentPage === 1 && target > 1) window.CumuloPoints?.awardNavigation?.("libreria_pagina");
    busy = true;
    const turnClass = direction > 0 ? "is-turning-next" : "is-turning-prev";
    stage.classList.remove("is-turning-next", "is-turning-prev");
    void stage.offsetWidth;
    stage.classList.add(turnClass);

    window.setTimeout(async () => {
      currentPage = target;
      updateControls();
      await renderPage(currentPage);
      stage.classList.remove(turnClass);
      busy = false;
    }, TURN_MS);
  };

  const nextPage = () => goToPage(currentPage + 1, 1);
  const prevPage = () => goToPage(currentPage - 1, -1);

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let dragging = false;
  let lastSwipeAt = 0;

  const finishDrag = (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    viewportEl.classList.remove("is-dragging");
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    lastSwipeAt = Date.now();
    if (deltaX < 0) {
      nextPage();
    } else {
      prevPage();
    }
  };

  viewportEl.addEventListener("pointerdown", (event) => {
    if (busy || !pdf || !baseViewport) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    dragging = true;
    viewportEl.classList.add("is-dragging");
    if (viewportEl.setPointerCapture) {
      try {
        viewportEl.setPointerCapture(event.pointerId);
      } catch (error) {
        dragging = false;
        pointerId = null;
      }
    }
  });

  viewportEl.addEventListener("pointerup", finishDrag);
  viewportEl.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    viewportEl.classList.remove("is-dragging");
  });

  viewportEl.addEventListener("click", (event) => {
    if (busy || !pdf || !baseViewport) return;
    if (Date.now() - lastSwipeAt < 350) return;
    const rect = viewportEl.getBoundingClientRect();
    if (!rect.width) return;
    const relativeX = event.clientX - rect.left;
    if (relativeX <= rect.width * 0.35) {
      prevPage();
    } else if (relativeX >= rect.width * 0.65) {
      nextPage();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!section || section.hidden) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextPage();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prevPage();
    }
  });

  document.querySelectorAll("a.book__download").forEach((link) => {
    link.addEventListener("click", () => {
      bookDownloaded = true;
    });
  });

  if (bookQuiz) {
    bookQuiz.addEventListener("click", () => {
      window.Cumulo.openQuizDialog({
        kind: "libro",
        referenceId: "astronomia_al_viento",
        referenceTitle: "Astronomía al viento",
        title: "Cuestionario del libro",
        question: "Escribe a continuación en mínimo 50 palabras qué aprendiste en este libro y cómo lo mencionaron.",
        warning: "Tu respuesta se evaluará y si notamos que es trampa te quitaremos los puntos.",
        checkEligibility: () => {
          if (!reachedLastPage) {
            return { allowed: false, message: "Debes llegar a la última página del libro para enviar tu respuesta." };
          }
          if (!bookDownloaded) {
            return { allowed: false, message: "Debes descargar el libro para enviar tu respuesta." };
          }
          return { allowed: true };
        }
      });
    });
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => {
      if (!pdf || !baseViewport) return;
      const width = stage.clientWidth;
      if (width > 0 && Math.abs(width - lastStageWidth) > 1) {
        renderPage(currentPage);
      }
    });
    observer.observe(stage);
  }

  let resizeTimer = null;
  let lastViewportWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (!pdf || !baseViewport) return;
    if (section && section.hidden) return;
    const nextWidth = window.innerWidth;
    if (nextWidth === lastViewportWidth) return;
    lastViewportWidth = nextWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => renderPage(currentPage), 200);
  });

  const init = async () => {
    try {
      pdf = await window.pdfjsLib.getDocument(PDF_URL).promise;
      const firstPage = await pdf.getPage(1);
      baseViewport = firstPage.getViewport({ scale: 1 });
      updateControls();
      await renderPage(currentPage);
    } catch (error) {
      console.warn("No se pudo cargar el libro:", error.message);
    }
  };

  init();
})();
