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

  // Only mount a player when requested. Replacing the iframe stops the previous stream.
  const player = $(".player");
  const mount = $(".embed");
  const services = all("[data-service]");
  const externalLinks = all("[data-external]");
  const spotifyArtist = $('[data-external="spotify"]').href;
  let returnTo;

  function loadMusic(service) {
    if (mount.dataset.playing === service && mount.firstElementChild) return;
    const frame = document.createElement("iframe");
    if (service === "spotify") {
      frame.title = "The Silent Archive on Spotify";
      frame.src = spotifyArtist.replace("/artist/", "/embed/artist/") + "?utm_source=generator&theme=0";
      frame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      frame.allowFullscreen = true;
    } else {
      frame.title = "Fold and No Vacancy by The Silent Archive on Bandcamp";
      frame.src = mount.dataset.src;
      frame.allow = "autoplay";
    }
    services.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.service === service)),
    );
    externalLinks.forEach((link) => (link.hidden = link.dataset.external !== service));
    mount.dataset.playing = service;
    mount.replaceChildren(frame);
  }

  services.forEach((button) => button.addEventListener("click", () => loadMusic(button.dataset.service)));
  all("[data-listen]").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (!player?.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      returnTo = link.closest("#studio") ? $('[data-tape="studio"]') : link;
      document.dispatchEvent(new Event("open-studio-dialog"));
      loadMusic("spotify");
      player.showModal();
    }),
  );
  player.addEventListener("close", () => {
    mount.replaceChildren();
    returnTo?.focus({ preventScroll: true });
  });

  // Use the full, original images for the lightbox. Links still work without JS.
  const links = all("[data-photo], [data-poster]");
  const photoURL = (link) => link.href || link.querySelector("img").src;
  // The shows section and the tape shelf share the same tour poster.
  const gallery = Array.from(new Map(links.map((link) => [photoURL(link), link])).values());
  const prints = gallery.filter((link) => !link.classList.contains("photo-link"));
  let collection = gallery;
  const viewer = $(".viewer");
  const fullSize = $(".viewer img");
  let selected = 0;
  function showImage(index) {
    selected = (index + collection.length) % collection.length;
    const link = collection[selected];
    const title = link.querySelector("img")?.alt || "Winter shows — Hitchin, Camden and St Albans";
    fullSize.classList.toggle("stage-image", link.classList.contains("photo-link"));
    fullSize.src = photoURL(link);
    fullSize.alt = title;
    // Show just the counter for artwork. Keep image descriptions in the alt text.
    const counter = collection.length > 1 ? selected + 1 + " / " + collection.length : "";
    $(".viewer figcaption").textContent = link.classList.contains("photo-link")
      ? [counter, title].filter(Boolean).join("  —  ")
      : counter;
  }
  links.forEach((link) =>
    link.addEventListener("click", (event) => {
      if (!viewer?.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      // Keep the print numbers consistent when enlarging the artwork.
      collection = link.classList.contains("photo-link") ? gallery : prints;
      showImage(collection.findIndex((item) => photoURL(item) === photoURL(link)));
      viewer.showModal();
    }),
  );
  viewer.addEventListener("close", () => {
    document.dispatchEvent(new CustomEvent("return-to-print", { detail: photoURL(collection[selected]) }));
  });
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
