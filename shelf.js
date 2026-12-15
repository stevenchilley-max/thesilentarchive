// The links still go to their destinations when scripting is disabled.
(() => {
  const rack = document.querySelector(".rack");
  const cases = [...rack.querySelectorAll("[data-tape]")];
  const panes = [...rack.querySelectorAll(".pane")];
  const eject = rack.querySelector(".eject");
  const player = rack.querySelector("#shelf-player");
  const art = rack.querySelector("#prints");
  const slides = [...art.querySelectorAll(".art-slide")];
  const status = rack.querySelector("#tape-status");
  let current = null;
  let slide = 0;

  // Fit the Bandcamp player to the actual space, including narrow VS Code previews.
  function playRecord() {
    const space = document.getElementById("studio");
    const source = document.querySelector(".embed").dataset.src;
    const frame = document.createElement("iframe");
    frame.title = "Fold and No Vacancy on Bandcamp";
    let src = source;
    let height = 208;
    if (space.clientHeight < 321 || player.clientWidth < 380) {
      src = source.replace("artwork=none", "tracklist=false/artwork=none");
      height = 120;
    }
    if (space.clientHeight < 230 || player.clientWidth < 335) {
      src = source
        .replace("size=large", "size=small")
        .replace("artwork=none", "tracklist=false/artwork=none");
      height = 42;
    }
    frame.height = height;
    frame.src = src;
    player.replaceChildren(frame);
  }

  function showPrint(next) {
    slide = (next + slides.length) % slides.length;
    slides.forEach((image, index) => (image.hidden = index !== slide));
    art.querySelector("output").textContent = slide + 1 + " / " + slides.length;
    status.textContent = slides[slide].querySelector("img").alt;
  }

  function selectTape(selected) {
    current = selected;
    const id = selected?.dataset.tape || "show-photo";
    player.replaceChildren();
    cases.forEach((tape) => tape.setAttribute("aria-pressed", String(tape === selected)));
    panes.forEach((panel) => (panel.hidden = panel.id !== id));
    if (selected) rack.dataset.active = id;
    else delete rack.dataset.active;
    eject.hidden = !selected;
    if (id === "studio") playRecord();
    if (id === "prints") showPrint(slide);
    status.textContent = selected
      ? selected.textContent.trim() + " tape selected. Choose it again to eject."
      : "Showing the live photo.";
  }
  for (const tape of cases) {
    tape.setAttribute("role", "button");
    tape.setAttribute("aria-pressed", "false");
    tape.addEventListener("keydown", (event) => {
      if (event.key === " ") {
        event.preventDefault();
        tape.click();
      }
    });
    tape.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      selectTape(tape === current ? null : tape);
      if (current && event.detail === 0) {
        const panel = document.getElementById(tape.dataset.tape);
        panel.querySelector("a:not([hidden]), iframe, button")?.focus({ preventScroll: true });
      }
      const frame = rack.querySelector(".print-holder");
      if (frame.getBoundingClientRect().top < 0) {
        rack.scrollIntoView({ block: "center" });
      }
    });
  }
  function unload() {
    const previous = current;
    selectTape(null);
    previous?.focus({ preventScroll: true });
  }
  eject.addEventListener("click", unload);
  rack.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && current) unload();
    if (current?.dataset.tape !== "prints") return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPrint(slide + (event.key === "ArrowLeft" ? -1 : 1));
      if (document.activeElement === document.body) slides[slide].focus({ preventScroll: true });
    }
  });
  // Never leave a second audio stream running behind the main Listen dialog.
  document.addEventListener("open-studio-dialog", () => {
    if (current?.dataset.tape === "studio") selectTape(null);
  });
  document.addEventListener("return-to-print", ({ detail }) => {
    if (current?.dataset.tape !== "prints") return;
    const index = slides.findIndex((link) => link.href === detail);
    if (index < 0 || index === slide) return;
    const restoreFocus = slides.includes(document.activeElement);
    showPrint(index);
    if (restoreFocus) slides[slide].focus({ preventScroll: true });
  });
  art.querySelector(".before").addEventListener("click", () => showPrint(slide - 1));
  art.querySelector(".after").addEventListener("click", () => showPrint(slide + 1));
  let touch;
  art.addEventListener(
    "touchstart",
    (event) => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  art.addEventListener(
    "touchend",
    (event) => {
      if (!touch) return;
      const dx = event.changedTouches[0].clientX - touch.clientX;
      const dy = event.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) showPrint(slide + (dx < 0 ? 1 : -1));
      touch = null;
    },
    { passive: true },
  );
})();
