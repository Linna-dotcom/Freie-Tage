
const dateList = document.getElementById("dateList");
const dateMenu = document.getElementById("dateMenu");

const day = document.getElementById("day");
const month = document.getElementById("month");
const year = document.getElementById("year");

let dates = JSON.parse(localStorage.getItem("freeDates") || "[]");

const today = new Date();
today.setHours(0, 0, 0, 0);

// Tag-Regler
for (let i = 1; i <= 31; i++) {
  day.add(new Option(i, i));
}

// Monat-Regler
const months = [
  "Januar", "Februar", "März", "April",
  "Mai", "Juni", "Juli", "August",
  "September", "Oktober", "November", "Dezember"
];

months.forEach((name, i) => {
  month.add(new Option(name, i));
});

// Jahr-Regler
for (let i = today.getFullYear(); i <= today.getFullYear() + 10; i++) {
  year.add(new Option(i, i));
}

day.value = today.getDate();
month.value = today.getMonth();
year.value = today.getFullYear();

// Plus-Button
document.getElementById("plusButton").onclick = () => {
  dateMenu.hidden = !dateMenu.hidden;
};

// Datum bestätigen
document.getElementById("confirmDate").onclick = () => {
  const d = new Date(
    Number(year.value),
    Number(month.value),
    Number(day.value)
  );

  if (
    d.getDate() !== Number(day.value) ||
    d.getMonth() !== Number(month.value) ||
    d.getFullYear() !== Number(year.value) ||
    d <= today
  ) return;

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
};

// Speichern
function saveDates() {
  localStorage.setItem("freeDates", JSON.stringify(dates));
}

// Anzeigen
function renderDates() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  dates = dates.filter(
    value => new Date(value + "T00:00:00") > now
  );

  dates.sort();
  saveDates();
  dateList.replaceChildren();

  dates.forEach(value => {
    const d = new Date(value + "T12:00:00");

    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";

    checkbox.onchange = () => {
      dates = dates.filter(x => x !== value);
      saveDates();
      renderDates();
    };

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
document.getElementById("connectCalendar").onclick =
async () => {
  const url = document.getElementById("calendarUrl").value;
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

    const lines = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);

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
      if (!start) return;

      const first = parseDate(start);
      const last = end ? parseDate(end) : new Date(first);

      if (!first || !last) return;

      for (
        let d = new Date(first);
        d < last;
        d.setDate(d.getDate() + 1)
      ) {
        busy.add(
          d.getFullYear() + "-" +
          String(d.getMonth() + 1).padStart(2, "0") + "-" +
          String(d.getDate()).padStart(2, "0")
        );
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

    const free = [];
    const current = new Date();
    current.setHours(0, 0, 0, 0);

    for (let i = 1; i <= 365; i++) {
      const d = new Date(current);
      d.setDate(d.getDate() + i);

      const value =
        d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");

      if (!busy.has(value)) free.push(value);
    }

    dates = [...new Set([...dates, ...free])];

    saveDates();
    renderDates();

    status.textContent = free.length + " freie Tage gefunden.";

  } catch (error) {
    status.textContent =
      "Kalender konnte nicht geladen werden. Prüfe den öffentlichen ICS-Link.";
  }
};

renderDates();
