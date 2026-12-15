// Upcoming listings come from Bandsintown. Poster dates and the archive live in shows.js.
(() => {
  const list = document.getElementById("show-list");
  if (!list) return;

  const upcoming = document.getElementById("upcoming");
  const past = document.getElementById("past");
  const ukDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London" });
  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

  function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(label, href) {
    const a = element("a", "", label);
    a.href = href;
    if (href.startsWith("https://")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }

  // iCalendar uses UTC timestamps, CRLF line endings and folded UTF-8 lines.
  function utcStamp(date) {
    return date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z$/, "Z");
  }

  function escapeField(text) {
    return text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  }

  function foldLine(line) {
    const encoder = new TextEncoder();
    let result = "";
    let bytes = 0;
    for (const character of line) {
      const length = encoder.encode(character).length;
      if (bytes + length > 75) {
        result += "\r\n ";
        bytes = 1;
      }
      result += character;
      bytes += length;
    }
    return result;
  }

  function calendarLink(show) {
    // Without a confirmed doors time, save the day as an all-day reminder.
    const start = show.doors
      ? "DTSTART:" + utcStamp(new Date(show.date + "T" + show.doors))
      : "DTSTART;VALUE=DATE:" + show.date.replaceAll("-", "");
    const slug = show.venue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const event = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//The Silent Archive//Live dates//EN",
      "BEGIN:VEVENT",
      "UID:tsa-" + show.date + "-" + slug + "@thesilentarchive.bandcamp.com",
      "DTSTAMP:" + utcStamp(new Date()),
      start,
      "SUMMARY:" + escapeField("The Silent Archive at " + show.venue),
      "LOCATION:" + escapeField(show.venue + ", " + (show.address || show.city)),
      "DESCRIPTION:" + escapeField(show.info || ""),
      "URL:" + (show.tickets || show.eventURL || show.website || profile),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ]
      .map(foldLine)
      .join("\r\n");

    const download = link(
      "Add to calendar",
      "data:text/calendar;charset=utf-8," + encodeURIComponent(event),
    );
    download.download = "The-Silent-Archive-" + show.date + ".ics";
    return download;
  }

  function showRow(show, isPast) {
    const row = element("details", "show");
    row.setAttribute("name", "gigs");
    const summary = element("summary");
    const date = new Date(show.date + "T00:00:00Z");
    const time = element("time", "show-date");
    time.dateTime = show.date;
    time.setAttribute("aria-label", dateLabel.format(date));
    const monthYear = element("span");
    monthYear.append(
      element("span", "", monthLabel.format(date)),
      element("span", "", show.date.slice(0, 4)),
    );
    time.append(element("b", "", show.date.slice(-2)), monthYear);

    const toggle = element("span", "show-toggle");
    const plus = element("i");
    plus.setAttribute("aria-hidden", "true");
    toggle.append(element("span", "", "Show info"), plus);
    summary.append(
      time,
      element("span", "show-venue", show.venue),
      element("span", "show-city", show.city),
      toggle,
    );

    const details = element("div", "show-details");
    const copy = element("div");
    const doors = show.doors && !isPast ? " · Doors " + show.doors.slice(0, 5) : "";
    copy.append(element("p", "", dateLabel.format(date) + doors));
    const info = isPast ? (show.pastInfo ?? show.info) : show.info;
    if (info) copy.append(element("p", "", info));
    if (show.address) copy.append(element("p", "show-address", show.address));

    const links = element("div", "show-links");
    const mapQuery = encodeURIComponent(show.venue + ", " + (show.address || show.city));
    if (!isPast) {
      // The public event page also provides the box office and reminder controls
      // when the widget uses JavaScript buttons instead of ordinary links.
      const ticket = show.tickets;
      const rsvp = show.rsvp;
      if (ticket) addAction(links, "Tickets", ticket);
      if (rsvp && rsvp !== ticket) addAction(links, "RSVP", rsvp, true);
      if (show.eventURL && !ticket && !rsvp) addAction(links, "Tickets & RSVP", show.eventURL);
      else if (show.eventURL && !rsvp && show.eventURL !== ticket)
        addAction(links, "RSVP", show.eventURL, true);
      else if (show.eventURL && !ticket && show.eventURL !== rsvp)
        addAction(links, "Tickets", show.eventURL);
      if (!ticket && !rsvp && !show.eventURL && show.live) links.append(link("Bandsintown", profile));
    }
    if (show.video) links.append(link("Watch the set", show.video));
    links.append(link("Map", "https://www.google.com/maps/search/?api=1&query=" + mapQuery));
    if (show.website) links.append(link("Venue", show.website));
    if (!isPast) links.append(calendarLink(show));
    details.append(copy, links);
    row.append(summary, details);
    return row;
  }

  function addAction(links, label, href, outline = false) {
    const action = link(label, href);
    action.className = outline ? "box-office rsvp" : "box-office";
    links.append(action);
  }

  // Share one set of rows with the saved gigs. From the widget we need only
  // the visible event information and the public HTTPS destinations.
  const feed = document.getElementById("tour-feed");
  const profile = document.querySelector(".tour-links a").href;
  const eventBase = "https://www.bandsintown.com/e/";
  const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const dayPattern =
    /\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[,]?\s*(20\d{2})/i;
  const compact = (text) => (text || "").replace(/\s+/g, " ").trim();
  const venueKey = (name) =>
    name
      .toLowerCase()
      .replace(/^the\s+/, "")
      .replace(/[^\p{L}\p{N}]/gu, "");
  const rowKey = (show) => show.date + "/" + venueKey(show.venue);
  const eventId = (url) => url?.match(/\/e\/(\d+)/)?.[1];

  function readDate(text) {
    const match = text.match(dayPattern);
    if (!match) return "";
    const [, day, month, year] = match;
    const index = months.indexOf(month.toLowerCase());
    const value = new Date(Date.UTC(+year, index, +day));
    if (value.getUTCMonth() !== index) return "";
    return value.toISOString().slice(0, 10);
  }

  function readListing(root) {
    const date = readDate(root.textContent);
    if (!date) return null;
    const read = (selector) => compact(root.querySelector(selector)?.textContent?.replace(dayPattern, ""));
    const anchors = [...root.querySelectorAll("a[href]")];
    if (root.matches("a[href]")) anchors.unshift(root);
    const links = anchors.filter(
      (a) => a.protocol === "https:" && /^https:\/\//i.test(a.getAttribute("href")),
    );
    const event = links.find((a) => /(^|\.)bandsintown\.com$/i.test(a.hostname) && eventId(a.href));
    const findLink = (pattern) =>
      links.find(
        (a) => a !== event && pattern.test(compact(a.textContent) || a.getAttribute("aria-label") || ""),
      )?.href;

    // v3 can switch to compact markup on phones. Fall back to the individual
    // text labels if a particular field no longer has its own class.
    const labels = [];
    const parts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (parts.nextNode()) {
      const node = parts.currentNode;
      if (node.parentElement.closest("style,script,svg")) continue;
      const label = compact(node.textContent.replace(dayPattern, ""));
      if (
        label &&
        !/^(rsvp|tickets?|buy tickets|get tickets|remind me|notify me|sold out|share|more info|details|vip)$/i.test(
          label,
        )
      )
        labels.push(label);
    }
    const [first, second] = labels.join(" · ").split(/\s*[·|]\s*/);
    const venue = read(".bit-venue-name") || read(".bit-venue, [itemprop='name']") || first;
    const city = read(".bit-location, .bit-city, [itemprop='addressLocality']") || second || "";
    if (!venue || venue.length > 180) return null;
    return {
      date,
      venue,
      city,
      live: true,
      eventURL: event?.href,
      tickets: findLink(/^(?:buy |get )?tickets?$/i),
      rsvp: findLink(/^(rsvp|remind me)$/i),
    };
  }

  function widgetListings() {
    const roots = new Set(feed.querySelectorAll(".bit-event, .bit-event-list-item"));
    if (!roots.size) {
      // Find a whole listing around a date without depending on the desktop
      // class names. Avoid swallowing the next show or the widget header.
      const walker = document.createTreeWalker(feed, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!readDate(node.textContent) || node.parentElement.closest("style,script,svg")) continue;
        let root = node.parentElement;
        while (root.parentElement !== feed) {
          const parent = root.parentElement;
          if (
            !parent ||
            parent.querySelector(".bit-widget-initializer") ||
            parent.textContent.match(new RegExp(dayPattern.source, "ig"))?.length > 1
          )
            break;
          if (root.querySelector("a,button,[role='button']") && /tickets|rsvp/i.test(root.textContent))
            break;
          root = parent;
        }
        roots.add(root);
      }
    }
    return [...roots].map(readListing).filter(Boolean);
  }

  function liveDates(today) {
    const dates = new Map();
    for (const show of shows) {
      if (show.date < today) continue;
      dates.set(rowKey(show), {
        ...show,
        eventURL: show.bandsintown ? eventBase + show.bandsintown : undefined,
      });
    }
    for (const live of widgetListings()) {
      const id = eventId(live.eventURL);
      const foundByID = id && [...dates.values()].find((item) => eventId(item.eventURL) === id);
      // A new day for a known event supersedes the poster's date and time.
      if (foundByID && foundByID.date !== live.date) dates.delete(rowKey(foundByID));
      if (live.date < today) continue;
      const key = foundByID?.date === live.date ? rowKey(foundByID) : rowKey(live);
      const saved = dates.get(key);
      if (!saved) {
        dates.set(key, live);
        continue;
      }
      dates.set(key, {
        ...saved,
        live: true,
        tickets: live.tickets || saved.tickets,
        rsvp: live.rsvp || saved.rsvp,
        eventURL: live.eventURL || saved.eventURL,
      });
    }
    return [...dates.values()];
  }

  let pastView = false;
  let previous = "";
  function render() {
    const today = ukDay.format(new Date());
    const dates = pastView ? shows.filter((show) => show.date < today) : liveDates(today);
    dates.sort((a, b) => a.date.localeCompare(b.date));
    if (pastView) dates.reverse();
    const state = JSON.stringify([pastView, dates]);
    if (state === previous) return;
    previous = state;
    const openKey = list.querySelector("details[open]")?.dataset.key;
    const focus = document.activeElement;
    const focusKey = focus?.closest("#show-list .show")?.dataset.key;
    const rows = dates.map((show) => {
      const row = showRow(show, pastView);
      row.dataset.key = rowKey(show);
      row.open = row.dataset.key === openKey;
      return row;
    });
    if (!rows.length)
      rows.push(
        element(
          "p",
          "show-empty",
          pastView ? "No past shows yet." : "Follow us on Bandsintown for new gig announcements.",
        ),
      );
    list.replaceChildren(...rows);
    if (focusKey) {
      const row = rows.find((row) => row.dataset.key === focusKey);
      const target =
        row &&
        ([...row.querySelectorAll("a")].find((a) => a.textContent === focus.textContent) ||
          row.querySelector("summary"));
      target?.focus({ preventScroll: true });
    }
  }

  function switchView(pastSelected) {
    pastView = pastSelected;
    upcoming.setAttribute("aria-pressed", String(!pastView));
    past.setAttribute("aria-pressed", String(pastView));
    render();
  }

  upcoming.addEventListener("click", () => switchView(false));
  past.addEventListener("click", () => switchView(true));
  // Render immediately, then merge any asynchronous feed updates. When the
  // feed is unavailable the local poster rows and their calendars still work.
  render();
  let pending;
  new MutationObserver(() => {
    clearTimeout(pending);
    if (!pastView) pending = setTimeout(render, 80);
  }).observe(feed, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href"],
  });
})();
