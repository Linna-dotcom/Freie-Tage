
const dateList = document.getElementById("dateList");
const dateMenu = document.getElementById("dateMenu");

const day = document.getElementById("day");
const month = document.getElementById("month");
const year = document.getElementById("year");

let dates = JSON.parse(localStorage.getItem("freeDates") || "[]");

function todayKey() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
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

// Standarddatum: morgen

function setTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  day.value = tomorrow.getDate();
  month.value = tomorrow.getMonth();
  year.value = tomorrow.getFullYear();
}

setTomorrow();

// Plus-Button

document.getElementById("plusButton")
  .addEventListener("click", () => {
    dateMenu.hidden = !dateMenu.hidden;

    if (!dateMenu.hidden) {
      setTomorrow();
    }
  });

// Haken-Button

document.getElementById("confirmDate")
  .addEventListener("click", () => {

    const d = new Date(
      Number(year.value),
      Number(month.value),
      Number(day.value)
    );

    const selected =
      d.getFullYear() === Number(year.value) &&
      d.getMonth() === Number(month.value) &&
      d.getDate() === Number(day.value);

    if (!selected || d <= new Date(new Date().setHours(0, 0, 0, 0))) {
      return;
    }

    const value = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");

    if (!dates.includes(value)) {
      dates.push(value);
    }

    saveDates();
    renderDates();
    dateMenu.hidden = true;
  });

// Speichern

function saveDates() {
  localStorage.setItem("freeDates", JSON.stringify(dates));
}

// Termine anzeigen

function renderDates() {
  dates = dates
    .filter(value => value > todayKey())
    .sort();

  saveDates();
  dateList.replaceChildren();

  dates.forEach(value => {
    const d = new Date(value + "T12:00:00");

    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";

    checkbox.addEventListener("change", () => {
      dates = dates.filter(x => x !== value);
      saveDates();
      renderDates();
    });

    const text = document.createElement("div");
    text.className = "date-text";

    text.textContent = d.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    item.append(checkbox, text);
    dateList.append(item);
  });
}

// Kalender verbinden

document.getElementById("connectCalendar")
  .addEventListener("click", async () => {

    const url = document.getElementById("calendarUrl").value.trim();
    const status = document.getElementById("calendarStatus");

    if (!url) {
      status.textContent = "Bitte einen Kalender-Link eingeben.";
      return;
    }

    status.textContent = "Kalender wird geladen ...";

    try {
      const response = await fetch(url);

      if (!response.ok) throw new Error();

      const ics = await response.text();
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

        for (let d = new Date(first); d < last; d.setDate(d.getDate() + 1)) {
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

      const available = document.getElementById("availableDates");
      available.replaceChildren();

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
          text.textContent = d.toLocaleDateString("de-DE", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          });

          item.append(text);
          available.append(item);
        }
      }

      status.textContent = count + " freie Tage gefunden.";

    } catch (error) {
      status.textContent =
        "Kalender konnte nicht geladen werden. Prüfe den öffentlichen ICS-Link.";
    }
  });

function dateKey(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

renderDates();
