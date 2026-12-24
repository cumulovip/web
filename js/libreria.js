(() => {
  "use strict";

  const PDF_URL = "data/Astronom%C3%ADa%20al%20viento.pdf";
  const TURN_MS = 260;
  const MAX_BOOK_WIDTH = 760;

  const canvas = document.getElementById("bookCanvas");
  const stage = document.getElementById("bookStage");
  const viewportEl = document.getElementById("bookViewport");
  const prevButton = document.getElementById("bookPrev");
  const nextButton = document.getElementById("bookNext");
  const pageLabel = document.getElementById("bookPage");
  const bookFooter = document.getElementById("bookFooter");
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

  const updateControls = () => {
    if (!pdf) return;
    if (pageLabel) pageLabel.textContent = `${currentPage} / ${pdf.numPages}`;
    if (prevButton) prevButton.disabled = currentPage <= 1;
    if (nextButton) nextButton.disabled = currentPage >= pdf.numPages;
  };

  const computeDisplaySize = () => {
    const arrowWidth = (prevButton ? prevButton.offsetWidth : 42) + (nextButton ? nextButton.offsetWidth : 42);
    const arrowSpace = arrowWidth + 24;
    const measuredWidth = stage.clientWidth;
    const stageWidth = measuredWidth > 0
      ? Math.max(160, measuredWidth - arrowSpace)
      : Math.max(200, window.innerWidth - 40 - arrowSpace);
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

  if (prevButton) prevButton.addEventListener("click", prevPage);
  if (nextButton) nextButton.addEventListener("click", nextPage);

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let dragging = false;

  const finishDrag = (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    viewportEl.classList.remove("is-dragging");
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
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
  window.addEventListener("resize", () => {
    if (!pdf || !baseViewport) return;
    if (section && section.hidden) return;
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
