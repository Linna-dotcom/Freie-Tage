// SUPABASE VERBINDUNG

const SUPABASE_URL = "https://gssoqxpjqlnleesmirpn.supabase.co";
const SUPABASE_KEY = "sb_publishable_8UKm0Qcpi84RoPF2mGOqog_u_R5iRLp";

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ELEMENTE

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authSubmit = document.getElementById("authSubmit");
const toggleAuth = document.getElementById("toggleAuth");
const authStatus = document.getElementById("authStatus");
const logoutButton = document.getElementById("logoutButton");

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
let currentUser = null;
let isRegistering = false;

// ANMELDUNG UND REGISTRIERUNG

toggleAuth.addEventListener("click", () => {
  isRegistering = !isRegistering;

  authSubmit.textContent = isRegistering
    ? "Account erstellen"
    : "Anmelden";

  toggleAuth.textContent = isRegistering
    ? "Schon einen Account? Anmelden"
    : "Noch kein Account? Registrieren";

  passwordInput.autocomplete = isRegistering
    ? "new-password"
    : "current-password";

  authStatus.textContent = "";
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  authSubmit.disabled = true;
  authStatus.textContent = "Bitte warten ...";

  try {
    if (isRegistering) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            "https://linna-dotcom.github.io/Freie-Tage/"
        }
      });

      if (error) throw error;

      authStatus.textContent =
        "Registrierung gestartet! Bitte bestätige deine E-Mail-Adresse.";

    } else {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      authStatus.textContent = "Anmeldung erfolgreich.";
    }

  } catch (error) {
    authStatus.textContent =
      "Fehler: " + error.message;

  } finally {
    authSubmit.disabled = false;
  }
});

// ABMELDEN

logoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Abmelden fehlgeschlagen: " + error.message);
  }
});

// BENUTZERSTATUS

function updateScreen() {
  const loggedIn = Boolean(currentUser);

  authSection.hidden = loggedIn;
  appSection.hidden = !loggedIn;

  if (!loggedIn) {
    dates = [];
    dateList.replaceChildren();
    availableDates.replaceChildren();
    availableDates.hidden = true;
    dateMenu.hidden = true;
  }
}

supabase.auth.onAuthStateChange((event, session) => {
  currentUser = session?.user || null;

  updateScreen();

  if (currentUser) {
    loadDates();
  }
});

// DATUM FORMATIEREN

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

// DATUMSREGLER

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

function setTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  day.value = tomorrow.getDate();
  month.value = tomorrow.getMonth();
  year.value = tomorrow.getFullYear();
}

setTomorrow();

// PLUS-MENÜ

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

// DATEN AUS SUPABASE LADEN

async function loadDates() {
  if (!currentUser) return;

  calendarStatus.textContent = "Lade deine freien Tage ...";

  const { data, error } = await supabase
    .from("Free Days")
    .select("date")
    .order("date", { ascending: true });

  if (error) {
    calendarStatus.textContent =
      "Fehler beim Laden: " + error.message;
    return;
  }

  dates = (data || [])
    .map(item => item.date)
    .filter(value => value > todayKey());

  renderDates();
  calendarStatus.textContent = "";
}

// DATUM HINZUFÜGEN

document.getElementById("confirmDate")
  .addEventListener("click", async () => {

    if (!currentUser) return;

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

    if (dates.includes(value)) {
      calendarStatus.textContent =
        "Dieses Datum ist bereits gespeichert.";
      return;
    }

    const { error } = await supabase
      .from("Free Days")
      .insert({
        date: value,
        user_id: currentUser.id
      });

    if (error) {
      calendarStatus.textContent =
        "Fehler beim Speichern: " + error.message;
      return;
    }

    await loadDates();

    dateMenu.hidden = true;
    plusButton.setAttribute("aria-expanded", "false");
  });

// TERMINE ANZEIGEN

function renderDates() {
  dates = [...new Set(dates)]
    .filter(value =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      value > todayKey()
    )
    .sort();

  dateList.replaceChildren();

  dates.forEach(value => {
    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.setAttribute("aria-label", "Termin entfernen");

    checkbox.addEventListener("change", async () => {
      checkbox.disabled = true;

      const { error } = await supabase
        .from("Free Days")
        .delete()
        .eq("date", value);

      if (error) {
        checkbox.checked = false;
        checkbox.disabled = false;

        calendarStatus.textContent =
          "Fehler beim Löschen: " + error.message;
        return;
      }

      await loadDates();
    });

    const text = document.createElement("div");
    text.className = "date-text";
    text.textContent = formatDate(value);

    item.append(checkbox, text);
    dateList.append(item);
  });
}

// KALENDER-LINK NORMALISIEREN

function normalizeCalendarUrl(url) {
  return url
    .trim()
    .replace(/^webcal:\/\//i, "https://")
    .replace(/^webcals:\/\//i, "https://");
}

// ICS-DATUM AUSLESEN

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

// ICS-KALENDER AUSLESEN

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

// FREIE TAGE AUS KALENDER ANZEIGEN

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

// KALENDER SYNCHRONISIEREN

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