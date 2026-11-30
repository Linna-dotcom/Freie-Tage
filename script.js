
const dateList = document.getElementById("dateList");
const availableDates = document.getElementById("availableDates");
const dateMenu = document.getElementById("dateMenu");
const plusButton = document.getElementById("plusButton");

const day = document.getElementById("day");
const month = document.getElementById("month");
const year = document.getElementById("year");

const calendarUrl = document.getElementById("calendarUrl");
const calendarStatus = document.getElementById("calendarStatus");

let dates = JSON.parse(localStorage.getItem("freeDates") || "[]");

// Datum im Format YYYY-MM-DD
function dateKey(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

// Heutiges Datum
function todayKey() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return dateKey(d);
}

// Auswahlfelder erstellen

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

// Morgen als Vorauswahl

function setTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  day.value = tomorrow.getDate();
  month.value = tomorrow.getMonth();
  year.value = tomorrow.getFullYear();
}

setTomorrow();

// Plus-Button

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
      calendarStatus.textContent = "";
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

// Speichern

function saveDates() {
  localStorage.setItem("freeDates", JSON.stringify(dates));
}

// Datum formatieren

function formatDate(value) {
  const d = new Date(value + "T12:00:00");

  return d.toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Termine anzeigen

function renderDates() {
  dates = dates
    .filter(value => value > todayKey())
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

// Kalender synchronisieren

document.getElementById("connectCalendar")
  .addEventListener("click", async () => {

    const url = calendarUrl.value.trim();

    if (!url) {
      calendarStatus.textContent =
        "Bitte einen Kalender-Link eingeben.";
      return;
    }

    calendarStatus.textContent =
      "Kalender wird geladen ...";

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Kalender nicht erreichbar");
      }

      const ics = await response.text();

      if (!ics.includes("BEGIN:VCALENDAR")) {
        throw new Error("Ungültiges Kalenderformat");
      }

      const busy = new Set();

      const lines = ics
        .replace(/\r?\n[ \t]/g, "")
        .split(/\r?\n/);

      let start = null;
      let end = null;

      function parseDate(value) {
        const match = value.match(/^(\d{4})(\d{2})(\d{2})/);

        if (!match) return null;

        return new Date(
          Number(match[1]),
          Number(match[2]) - 1,
          Number(match[3])
        );
      }

      function addBusyDays() {
        const first = parseDate(start || "");
        const last = parseDate(end || "");

        if (!first) return;

        if (!last) {
          busy.add(dateKey(first));
          return;
        }

        for (
          let d = new Date(first);
          d < last;
          d.setDate(d.getDate() + 1)
        ) {
          busy.add(dateKey(d));
        }
      }

      for (const line of lines) {
        if (line.startsWith("BEGIN:VEVENT")) {
          start = null;
          end = null;
        }

        if (line.startsWith("DTSTART")) {
          start = line.split(":").pop();
        }

        if (line.startsWith("DTEND")) {
          end = line.split(":").pop();
        }

        if (line.startsWith("END:VEVENT")) {
          addBusyDays();
        }
      }

      // Freie Tage für die nächsten 365 Tage suchen

      availableDates.replaceChildren();

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let count = 0;

      for (let i = 1; i <= 365; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + i);

        const value = dateKey(d);

        if (!busy.has(value)) {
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

    } catch (error) {
      calendarStatus.textContent =
        "Kalender konnte nicht geladen werden. Prüfe deinen öffentlichen ICS-Link.";
    }
  });

// Beim Laden der Website

renderDates();
