// The dates and venue details live in shows.js.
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
      "LOCATION:" + escapeField(show.venue + ", " + show.address),
      "DESCRIPTION:" + escapeField(show.info || ""),
      "URL:" + (show.tickets || show.website),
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
    copy.append(element("p", "show-address", show.address));

    const links = element("div", "show-links");
    const location = encodeURIComponent(show.venue + ", " + show.address);
    if (show.tickets && !isPast) links.append(link("Tickets", show.tickets));
    if (show.video) links.append(link("Watch the set", show.video));
    links.append(link("Map", "https://www.google.com/maps/search/?api=1&query=" + location));
    links.append(link("Venue", show.website));
    if (!isPast) links.append(calendarLink(show));

    details.append(copy, links);
    row.append(summary, details);
    return row;
  }

  function render(isPast) {
    upcoming.setAttribute("aria-pressed", String(!isPast));
    past.setAttribute("aria-pressed", String(isPast));
    const today = ukDay.format(new Date());
    const dates = shows.filter((show) => show.date < today === isPast);
    dates.sort((a, b) => a.date.localeCompare(b.date));
    if (isPast) dates.reverse();
    list.replaceChildren(...dates.map((show) => showRow(show, isPast)));

    if (!dates.length) {
      const empty = element("p", "show-empty");
      if (isPast) {
        empty.textContent = "No past shows yet.";
      } else {
        empty.append(
          "For new dates, follow us on ",
          link("Instagram", "https://www.instagram.com/thesilentarchiveofficial/"),
          ".",
        );
      }
      list.append(empty);
    }
  }

  upcoming.addEventListener("click", () => render(false));
  past.addEventListener("click", () => render(true));
  render(false);
})();
