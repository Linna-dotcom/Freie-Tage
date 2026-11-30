
const dateList = document.getElementById("dateList");
const availableDates = document.getElementById("availableDates");
const dateMenu = document.getElementById("dateMenu");
const plusButton = document.getElementById("plusButton");

const day = document.getElementById("day");
const month = document.getElementById("month");
const year = document.getElementById("year");

const calendarUrl = document.getElementById("calendarUrl");
const calendarStatus = document.getElementById("calendarStatus");
const connectCalendar = document.getElementById("connectCalendar");

let dates = [];

try {
  const saved = JSON.parse(localStorage.getItem("freeDates") || "[]");
  dates = Array.isArray(saved) ? saved : [];
} catch {
  dates = [];
}

// Datum formatieren

function dateKey(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function todayKey() {
  return dateKey(new Date());
}

function formatDate(value) {
  const d = new Date(value + "T12:00:00");

  return d.toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Datumsregler erstellen

for (let i = 1; i <= 31; i++) {
  day.add(new Option(String(i).padStart(2, "0"), i));
}

const months = [
  "Januar", "Februar", "März", "April",
  "Mai", "Juni", "Juli", "August",
  "September", "Oktober", "November", "Dezember"
];

months.forEach((name, i) => {
  month.add(new Option(name, i));
});

const currentYear = new Date().getFullYear();

for (let i = currentYear; i <= currentYear + 10; i++) {
  year.add(new Option(i, i));
}

// Morgen vorauswählen

function setTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  day.value = tomorrow.getDate();
  month.value = tomorrow.getMonth();
  year.value = tomorrow.getFullYear();
}

setTomorrow();

// Plus-Menü öffnen und schließen

plusButton.addEventListener("click", () => {
  dateMenu.hidden = !dateMenu.hidden;

  plusButton.setAttribute(
    "aria-expanded",
    String(!dateMenu.hidden)
  );

  if (!dateMenu.hidden) {
    setTomorrow();
  }
});

// Datum hinzufügen

document.getElementById("confirmDate")
  .addEventListener("click", () => {

    const selectedDay = Number(day.value);
    const selectedMonth = Number(month.value);
    const selectedYear = Number(year.value);

    const d = new Date(
      selectedYear,
      selectedMonth,
      selectedDay
    );

    const valid =
      d.getFullYear() === selectedYear &&
      d.getMonth() === selectedMonth &&
      d.getDate() === selectedDay;

    if (!valid || dateKey(d) <= todayKey()) {
      calendarStatus.textContent =
        "Bitte wähle ein gültiges zukünftiges Datum.";
      return;
    }

    const value = dateKey(d);

    if (!dates.includes(value)) {
      dates.push(value);
    }

    saveDates();
    renderDates();

    dateMenu.hidden = true;
    plusButton.setAttribute("aria-expanded", "false");
  });

// Daten speichern

function saveDates() {
  localStorage.setItem("freeDates", JSON.stringify(dates));
}

// Termine anzeigen

function renderDates() {
  dates = [...new Set(dates)]
    .filter(value =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      value > todayKey()
    )
    .sort();

  saveDates();
  dateList.replaceChildren();

  dates.forEach(value => {
    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.setAttribute("aria-label", "Termin abhaken");

    checkbox.addEventListener("change", () => {
      dates = dates.filter(x => x !== value);
      saveDates();
      renderDates();
    });

    const text = document.createElement("div");
    text.className = "date-text";
    text.textContent = formatDate(value);

    item.append(checkbox, text);
    dateList.append(item);
  });
}

// Apple-Webcal-Link in HTTPS umwandeln

function normalizeCalendarUrl(url) {
  return url
    .trim()
    .replace(/^webcal:\/\//i, "https://")
    .replace(/^webcals:\/\//i, "https://");
}

// ICS-Datum auslesen

function parseICSDate(line) {
  const value = line.substring(line.indexOf(":") + 1).trim();

  const match = value.match(/^(\d{4})(\d{2})(\d{2})/);

  if (!match) return null;

  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
}

// ICS-Kalender auslesen

function parseICS(ics) {
  const unfolded = ics.replace(/\r?\n[ \t]/g, "");
  const lines = unfolded.split(/\r?\n/);

  const busyDates = new Set();

  let eventStart = null;
  let eventEnd = null;

  function addEvent() {
    if (!eventStart) return;

    const start = eventStart;
    const end = eventEnd || new Date(start);

    for (
      let d = new Date(start);
      d <= end && d.getTime() < start.getTime() + 366 * 86400000;
      d.setDate(d.getDate() + 1)
    ) {
      // Bei ganztägigen Terminen ist DTEND exklusiv.
      if (
        eventEnd &&
        eventEnd.getTime() > start.getTime() &&
        d.getTime() >= eventEnd.getTime()
      ) {
        break;
      }

      busyDates.add(dateKey(d));
    }
  }

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      eventStart = null;
      eventEnd = null;
    }

    if (line.startsWith("DTSTART")) {
      eventStart = parseICSDate(line);
    }

    if (line.startsWith("DTEND")) {
      eventEnd = parseICSDate(line);
    }

    if (line === "END:VEVENT") {
      addEvent();
    }
  }

  return busyDates;
}

// Freie Tage anzeigen

function showAvailableDates(busyDates) {
  availableDates.replaceChildren();
  availableDates.hidden = false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let count = 0;

  for (let i = 1; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);

    const value = dateKey(d);

    if (!busyDates.has(value)) {
      count++;

      const item = document.createElement("div");
      item.className = "date-item";

      const text = document.createElement("div");
      text.className = "date-text";
      text.textContent = formatDate(value);

      item.append(text);
      availableDates.append(item);
    }
  }

  calendarStatus.textContent =
    count + " freie Tage gefunden.";
}

// Kalender synchronisieren

connectCalendar.addEventListener("click", async () => {
  const originalUrl = calendarUrl.value.trim();

  if (!originalUrl) {
    calendarStatus.textContent =
      "Bitte füge zuerst einen Kalender-Link ein.";
    return;
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(normalizeCalendarUrl(originalUrl));

    if (parsedUrl.protocol !== "https:") {
      throw new Error("Ungültiges Protokoll");
    }
  } catch {
    calendarStatus.textContent =
      "Bitte überprüfe deinen Kalender-Link.";
    return;
  }

  connectCalendar.disabled = true;
  calendarStatus.textContent = "Kalender wird geladen ...";

  try {
    const response = await fetch(parsedUrl.href, {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const ics = await response.text();

    if (!ics.includes("BEGIN:VCALENDAR")) {
      throw new Error("Ungültiges Kalenderformat");
    }

    const busyDates = parseICS(ics);

    showAvailableDates(busyDates);

  } catch (error) {
    console.error("Kalenderfehler:", error);

    calendarStatus.textContent =
      "Kalender konnte nicht geladen werden. " +
      "Möglicherweise blockiert Apple den Browserzugriff (CORS).";

  } finally {
    connectCalendar.disabled = false;
  }
});

// Beim Start

renderDates();
