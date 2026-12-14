// Shared controls for the two pages. No build step or web server required.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  $("[data-year]").textContent = new Date().getFullYear();

  const menuButton = $(".menu-toggle");
  const header = $(".masthead");
  function toggleMenu(open) {
    header.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuButton.addEventListener("click", (event) => {
    const opening = !header.classList.contains("menu-open");
    toggleMenu(opening);
    if (opening && event.detail === 0) $("#main-menu a").focus();
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target) || event.target.closest("a")) toggleMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      toggleMenu(false);
      menuButton.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleMenu(false);
  });

  // The B side leads to the live set and its song chapters.
  const cassette = $(".mixtape");
  if (cassette) {
    const play = $("#play");
    const release = play.href;
    cassette.addEventListener("click", () => {
      const live = cassette.getAttribute("aria-pressed") !== "true";
      cassette.setAttribute("aria-pressed", String(live));
      cassette.setAttribute(
        "aria-label",
        live ? "Flip cassette to side A, Fold and No Vacancy" : "Flip cassette to side B, live at Club 85",
      );
      $("#play-text").textContent = live ? "Watch live" : "Listen now";
      $("#flip-label").textContent = live ? "Flip back!" : "Flip me!";
      $("#tape-status").textContent = live
        ? "Side B. Live at Club 85. Watch live is now available."
        : "Side A. Fold and No Vacancy. Select Listen now to hear the record.";
      play.href = live ? "archive.html#live-set" : release;
      play.target = live ? "_self" : "_blank";
      play.toggleAttribute("data-listen", !live);
      if (live) play.removeAttribute("aria-haspopup");
      else play.setAttribute("aria-haspopup", "dialog");
    });
  }

  // Wait for an explicit click before contacting Bandcamp. Stop audio on close.
  const player = $(".player");
  const mount = $(".embed");
  all("[data-listen]").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (
        !link.hasAttribute("data-listen") ||
        !player?.showModal ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      event.preventDefault();
      const frame = document.createElement("iframe");
      frame.title = "Fold and No Vacancy by The Silent Archive on Bandcamp";
      frame.src = mount.dataset.src;
      frame.allow = "autoplay";
      mount.replaceChildren(frame);
      player.showModal();
    }),
  );
  player?.addEventListener("close", () => mount.replaceChildren());

  // Use the full, original images for the lightbox. Links still work without JS.
  const gallery = all("[data-photo], [data-poster]");
  const viewer = $(".viewer");
  const fullSize = $(".viewer img");
  let selected = 0;
  function showImage(index) {
    selected = (index + gallery.length) % gallery.length;
    const link = gallery[selected];
    const title = link.querySelector("img")?.alt || "Winter shows — Hitchin, Camden and St Albans";
    fullSize.src = link.href;
    fullSize.alt = title;
    $(".viewer figcaption").textContent =
      (gallery.length > 1 ? selected + 1 + " / " + gallery.length + "  —  " : "") + title;
  }
  gallery.forEach((link, index) =>
    link.addEventListener("click", (event) => {
      if (!viewer?.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      showImage(index);
      viewer.showModal();
    }),
  );
  if (gallery.length > 1) {
    $(".previous").addEventListener("click", () => showImage(selected - 1));
    $(".next").addEventListener("click", () => showImage(selected + 1));
    viewer.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") showImage(selected + 1);
      if (event.key === "ArrowLeft") showImage(selected - 1);
    });
    let start = null;
    fullSize.addEventListener(
      "touchstart",
      (event) => {
        start = event.touches.length === 1 ? event.touches[0].clientX : null;
      },
      { passive: true },
    );
    fullSize.addEventListener(
      "touchend",
      (event) => {
        if (start === null) return;
        const dx = event.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 55) showImage(selected + (dx < 0 ? 1 : -1));
        start = null;
      },
      { passive: true },
    );
  }
  all("dialog").forEach((dialog) => {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outside || dialog === viewer) dialog.close();
    });
  });
})();
