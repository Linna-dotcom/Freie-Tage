const SUPABASE_URL = "https://gssoqxpjqlnleesmirpn.supabase.co";
const SUPABASE_KEY = "sb_publishable_8UKm0Qcpi84RoPF2mGOqog_u_R5iRLp";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);

let user = null;
let dates = [];
let registerMode = false;
let language = localStorage.getItem("freeDaysLanguage") || "en";

const translations = {
  en: {
    language: "Language",
    options: ["English", "German", "French"],
    subtitleLogin: "Sign in to your account.",
    subtitleRegister: "Create your personal account.",
    email: "Email address",
    password: "Password",
    login: "Sign in",
    register: "Create account",
    switchRegister: "Don't have an account? Sign up",
    switchLogin: "Already have an account? Sign in",
    logout: "Log out",
    add: "Add a date",
    calendar: "Sync Calendar",
    calendarPlaceholder: "Paste calendar link",
    calendarHeading: "Available Days",
    dateHeading: "Add a date",
    empty: "You haven't added any free days yet.",
    invalidDate: "Please choose a valid future date.",
    duplicate: "This date already exists.",
    saved: "Date saved.",
    loading: "Loading calendar ...",
    calendarError: "Calendar could not be loaded. Apple may block browser access (CORS).",
    invalidLink: "Please check your calendar link.",
    noLink: "Please paste a calendar link first.",
    found: "available days found.",
    signupSuccess: "Account created. Please confirm your email using the link in your inbox.",
    loginLoading: "Signing in ...",
    signupLoading: "Creating account ...",
    dateError: "Error saving date: ",
    loadError: "Error loading dates: ",
    deleteError: "Error deleting date: ",
    day: "Day",
    month: "Month",
    year: "Year",
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ]
  },

  de: {
    language: "Sprache",
    options: ["Englisch", "Deutsch", "Französisch"],
    subtitleLogin: "Melde dich bei deinem Account an.",
    subtitleRegister: "Erstelle deinen persönlichen Account.",
    email: "E-Mail-Adresse",
    password: "Passwort",
    login: "Anmelden",
    register: "Account erstellen",
    switchRegister: "Noch keinen Account? Registrieren",
    switchLogin: "Du hast schon einen Account? Anmelden",
    logout: "Abmelden",
    add: "Datum hinzufügen",
    calendar: "Kalender synchronisieren",
    calendarPlaceholder: "Kalender-Link einfügen",
    calendarHeading: "Freie Tage im Kalender",
    dateHeading: "Datum hinzufügen",
    empty: "Du hast noch keine freien Tage hinzugefügt.",
    invalidDate: "Bitte wähle ein gültiges Datum in der Zukunft.",
    duplicate: "Dieses Datum gibt es bereits.",
    saved: "Datum gespeichert.",
    loading: "Kalender wird geladen ...",
    calendarError: "Kalender konnte nicht geladen werden. Möglicherweise blockiert Apple den Browserzugriff (CORS).",
    invalidLink: "Bitte überprüfe deinen Kalender-Link.",
    noLink: "Bitte füge zuerst einen Kalender-Link ein.",
    found: "freie Tage gefunden.",
    signupSuccess: "Account erstellt. Bitte bestätige deine E-Mail-Adresse über den Link in deinem Postfach.",
    loginLoading: "Anmeldung läuft ...",
    signupLoading: "Account wird erstellt ...",
    dateError: "Fehler beim Speichern: ",
    loadError: "Fehler beim Laden: ",
    deleteError: "Fehler beim Löschen: ",
    day: "Tag",
    month: "Monat",
    year: "Jahr",
    months: [
      "Januar", "Februar", "März", "April", "Mai", "Juni",
      "Juli", "August", "September", "Oktober", "November", "Dezember"
    ]
  },

  fr: {
    language: "Langue",
    options: ["Anglais", "Allemand", "Français"],
    subtitleLogin: "Connecte-toi à ton compte.",
    subtitleRegister: "Crée ton compte personnel.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    login: "Se connecter",
    register: "Créer un compte",
    switchRegister: "Pas encore de compte ? S'inscrire",
    switchLogin: "Déjà un compte ? Se connecter",
    logout: "Déconnexion",
    add: "Ajouter une date",
    calendar: "Synchroniser le calendrier",
    calendarPlaceholder: "Insérer le lien du calendrier",
    calendarHeading: "Jours libres dans le calendrier",
    dateHeading: "Ajouter une date",
    empty: "Tu n'as pas encore ajouté de jours libres.",
    invalidDate: "Choisis une date future valide.",
    duplicate: "Cette date existe déjà.",
    saved: "Date enregistrée.",
    loading: "Chargement du calendrier ...",
    calendarError: "Impossible de charger le calendrier. Apple bloque peut-être l'accès du navigateur (CORS).",
    invalidLink: "Vérifie le lien de ton calendrier.",
    noLink: "Insère d'abord un lien de calendrier.",
    found: "jours libres trouvés.",
    signupSuccess: "Compte créé. Confirme ton adresse e-mail avec le lien reçu.",
    loginLoading: "Connexion ...",
    signupLoading: "Création du compte ...",
    dateError: "Erreur lors de l'enregistrement : ",
    loadError: "Erreur lors du chargement : ",
    deleteError: "Erreur lors de la suppression : ",
    day: "Jour",
    month: "Mois",
    year: "Année",
    months: [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ]
  }
};

if (!translations[language]) {
  language = "en";
}

const t = key => translations[language][key];


/* SPRACHE */

function updateLanguageOptions() {
  const select = $("languageSelect");
  const names = translations[language].options;

  ["en", "de", "fr"].forEach((code, index) => {
    select.options[index].value = code;
    select.options[index].textContent = names[index];
  });

  select.value = language;
  $("languageLabel").textContent = t("language");
}

function applyLanguage() {
  const d = translations[language];

  document.documentElement.lang = language;

  updateLanguageOptions();

  $("authSubtitle").textContent =
    registerMode ? d.subtitleRegister : d.subtitleLogin;

  $("email").placeholder = d.email;
  $("password").placeholder = d.password;

  $("authSubmit").textContent =
    registerMode ? d.register : d.login;

  $("toggleAuth").textContent =
    registerMode ? d.switchLogin : d.switchRegister;

  $("logoutButton").textContent = d.logout;
  $("dateHeading").textContent = d.dateHeading;
  $("availableHeading").textContent = d.calendarHeading;
  $("calendarUrl").placeholder = d.calendarPlaceholder;
  $("connectCalendar").textContent = d.calendar;

  $("day").setAttribute("aria-label", d.day);
  $("month").setAttribute("aria-label", d.month);
  $("year").setAttribute("aria-label", d.year);

  $("plusButton").setAttribute("aria-label", d.add);
  $("confirmDate").setAttribute("aria-label", d.add);

  fillDateSelectors();
  renderDates();
}

$("languageSelect").addEventListener("change", event => {
  language = event.target.value;
  localStorage.setItem("freeDaysLanguage", language);
  applyLanguage();
});

$("toggleAuth").addEventListener("click", () => {
  registerMode = !registerMode;
  $("authStatus").textContent = "";
  applyLanguage();
});


/* ANMELDUNG UND REGISTRIERUNG */

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("email").value.trim();
  const password = $("password").value;

  $("authSubmit").disabled = true;
  $("authStatus").textContent =
    registerMode ? t("signupLoading") : t("loginLoading");

  try {
    if (registerMode) {
      const { error } = await db.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "https://linna-dotcom.github.io/Freie-Tage/"
        }
      });

      if (error) throw error;

      $("authStatus").textContent = t("signupSuccess");

    } else {
      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      clearLoginFields();
      $("authStatus").textContent = "";
    }

  } catch (error) {
    $("authStatus").textContent = translateAuthError(error.message);

  } finally {
    $("authSubmit").disabled = false;
  }
});

function translateAuthError(message) {
  const text = message.toLowerCase();

  if (language === "de") {
    if (text.includes("invalid login credentials")) {
      return "E-Mail-Adresse oder Passwort ist falsch.";
    }
    if (text.includes("email not confirmed")) {
      return "Bitte bestätige zuerst deine E-Mail-Adresse.";
    }
    if (text.includes("user already registered")) {
      return "Für diese E-Mail-Adresse gibt es bereits einen Account.";
    }
    if (text.includes("password")) {
      return "Das Passwort muss mindestens 6 Zeichen lang sein.";
    }
    return "Ein Fehler ist aufgetreten. Bitte versuche es erneut.";
  }

  if (language === "fr") {
    if (text.includes("invalid login credentials")) {
      return "Adresse e-mail ou mot de passe incorrect.";
    }
    if (text.includes("email not confirmed")) {
      return "Confirme d'abord ton adresse e-mail.";
    }
    if (text.includes("user already registered")) {
      return "Un compte existe déjà avec cette adresse e-mail.";
    }
    if (text.includes("password")) {
      return "Le mot de passe doit contenir au moins 6 caractères.";
    }
    return "Une erreur s'est produite. Réessaie.";
  }

  return message;
}


/* LOGIN-FELDER LEEREN */

function clearLoginFields() {
  $("email").value = "";
  $("password").value = "";
  $("authForm").reset();

  // Verhindert, dass ein alter Anmeldestatus stehen bleibt.
  $("authStatus").textContent = "";
}


/* ABMELDEN */

$("logoutButton").addEventListener("click", async () => {
  clearLoginFields();

  $("calendarUrl").value = "";
  $("calendarStatus").textContent = "";

  const { error } = await db.auth.signOut({ scope: "local" });

  if (error) {
    $("authStatus").textContent = error.message;
  }
});


/* BENUTZERSTATUS */

function setUser(nextUser) {
  user = nextUser;

  $("authScreen").hidden = !!user;
  $("app").hidden = !user;

  if (user) {
    clearLoginFields();

    $("dateMenu").hidden = true;
    $("plusButton").setAttribute("aria-expanded", "false");

    loadDates();

  } else {
    dates = [];

    $("dateList").replaceChildren();
    $("availableDates").replaceChildren();

    $("availableSection").hidden = true;
    $("dateMenu").hidden = true;

    $("plusButton").setAttribute("aria-expanded", "false");

    clearLoginFields();

    $("calendarStatus").textContent = "";
    $("calendarUrl").value = "";
  }
}

db.auth.onAuthStateChange((_event, session) => {
  setUser(session?.user || null);
});

db.auth.getSession().then(({ data, error }) => {
  if (error) {
    $("authStatus").textContent = error.message;
    return;
  }

  setUser(data.session?.user || null);
});


/* DATUMSFUNKTIONEN */

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function todayKey() {
  return dateKey(new Date());
}

function formatDate(value) {
  const date = new Date(value + "T12:00:00");

  const locales = {
    en: "en-GB",
    de: "de-DE",
    fr: "fr-FR"
  };

  return date.toLocaleDateString(locales[language], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}


/* DATUMSAUSWAHL */

function fillDateSelectors() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  $("day").replaceChildren();
  $("month").replaceChildren();
  $("year").replaceChildren();

  for (let i = 1; i <= 31; i++) {
    $("day").add(
      new Option(String(i).padStart(2, "0"), i)
    );
  }

  t("months").forEach((name, i) => {
    $("month").add(new Option(name, i));
  });

  const currentYear = new Date().getFullYear();

  for (let i = currentYear; i <= currentYear + 10; i++) {
    $("year").add(new Option(i, i));
  }

  $("day").value = tomorrow.getDate();
  $("month").value = tomorrow.getMonth();
  $("year").value = tomorrow.getFullYear();
}


/* FREIE TAGE LADEN */

async function loadDates() {
  if (!user) return;

  const currentUserId = user.id;

  const { data, error } = await db
    .from("Free Days")
    .select("date")
    .eq("user_id", currentUserId)
    .order("date", { ascending: true });

  if (error) {
    if (user?.id === currentUserId) {
      $("calendarStatus").textContent =
        t("loadError") + error.message;
    }
    return;
  }

  if (!user || user.id !== currentUserId) return;

  dates = data
    .map(row => row.date)
    .filter(date => date > todayKey());

  renderDates();
}


/* FREIE TAGE ANZEIGEN */

function renderDates() {
  const list = $("dateList");
  list.replaceChildren();

  dates = [...new Set(dates)]
    .filter(date => date > todayKey())
    .sort();

  if (!dates.length) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = t("empty");
    list.append(empty);
    return;
  }

  dates.forEach(value => {
    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.setAttribute("aria-label", t("add"));

    checkbox.addEventListener("change", () => {
      deleteDate(value);
    });

    const label = document.createElement("span");
    label.className = "date-text";
    label.textContent = formatDate(value);

    item.append(checkbox, label);
    list.append(item);
  });
}


/* DATUM HINZUFÜGEN */

$("confirmDate").addEventListener("click", async () => {
  if (!user) return;

  const selectedDay = Number($("day").value);
  const selectedMonth = Number($("month").value);
  const selectedYear = Number($("year").value);

  const d = new Date(selectedYear, selectedMonth, selectedDay);
  const value = dateKey(d);

  const valid =
    d.getFullYear() === selectedYear &&
    d.getMonth() === selectedMonth &&
    d.getDate() === selectedDay;

  if (!valid || value <= todayKey()) {
    $("calendarStatus").textContent = t("invalidDate");
    return;
  }

  if (dates.includes(value)) {
    $("calendarStatus").textContent = t("duplicate");
    return;
  }

  const { error } = await db
    .from("Free Days")
    .insert({
      date: value,
      user_id: user.id
    });

  if (error) {
    $("calendarStatus").textContent =
      t("dateError") + error.message;
    return;
  }

  dates.push(value);
  renderDates();

  $("calendarStatus").textContent = t("saved");
  closeDateMenu();
});


/* DATUM LÖSCHEN */

async function deleteDate(value) {
  if (!user) return;

  const currentUserId = user.id;

  const { error } = await db
    .from("Free Days")
    .delete()
    .eq("date", value)
    .eq("user_id", currentUserId);

  if (error) {
    alert(t("deleteError") + error.message);
    await loadDates();
    return;
  }

  dates = dates.filter(date => date !== value);
  renderDates();
}


/* PLUS-MENÜ */

function closeDateMenu() {
  $("dateMenu").hidden = true;
  $("plusButton").setAttribute("aria-expanded", "false");
}

$("plusButton").addEventListener("click", () => {
  const open = $("dateMenu").hidden;

  $("dateMenu").hidden = !open;
  $("plusButton").setAttribute("aria-expanded", String(open));

  if (open) {
    fillDateSelectors();
    $("calendarStatus").textContent = "";
  }
});


/* KALENDER-IMPORT */

function normalizeCalendarUrl(value) {
  return value.trim()
    .replace(/^webcal:\/\//i, "https://")
    .replace(/^webcals:\/\//i, "https://");
}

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

function parseICS(ics) {
  const lines = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const busy = new Set();

  let start = null;
  let end = null;

  function addEvent() {
    if (!start) return;

    const last = end || start;
    const exclusiveEnd = end && end > start;

    for (
      let d = new Date(start);
      d <= last && d.getTime() < start.getTime() + 366 * 86400000;
      d.setDate(d.getDate() + 1)
    ) {
      if (exclusiveEnd && d >= end) break;
      busy.add(dateKey(d));
    }
  }

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      start = null;
      end = null;
    }

    if (line.startsWith("DTSTART")) {
      start = parseICSDate(line);
    }

    if (line.startsWith("DTEND")) {
      end = parseICSDate(line);
    }

    if (line === "END:VEVENT") {
      addEvent();
    }
  }

  return busy;
}


/* VERFÜGBARE KALENDER-TAGE */

function showAvailableDates(busy) {
  const container = $("availableDates");
  container.replaceChildren();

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

      const label = document.createElement("span");
      label.className = "date-text";
      label.textContent = formatDate(value);

      item.append(label);
      container.append(item);
    }
  }

  $("availableCount").textContent = count + " " + t("found");
  $("availableSection").hidden = false;
}


/* KALENDER SYNCHRONISIEREN */

$("connectCalendar").addEventListener("click", async () => {
  const original = $("calendarUrl").value.trim();

  if (!original) {
    $("calendarStatus").textContent = t("noLink");
    return;
  }

  let url;

  try {
    url = new URL(normalizeCalendarUrl(original));

    if (url.protocol !== "https:") {
      throw new Error();
    }

  } catch {
    $("calendarStatus").textContent = t("invalidLink");
    return;
  }

  $("connectCalendar").disabled = true;
  $("calendarStatus").textContent = t("loading");

  try {
    const response = await fetch(url.href, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const ics = await response.text();

    if (!ics.includes("BEGIN:VCALENDAR")) {
      throw new Error("Invalid calendar");
    }

    showAvailableDates(parseICS(ics));

  } catch (error) {
    console.error(error);
    $("calendarStatus").textContent = t("calendarError");

  } finally {
    $("connectCalendar").disabled = false;
  }
});


/* START */

applyLanguage();
fillDateSelectors();const SUPABASE_URL = "https://gssoqxpjqlnleesmirpn.supabase.co";
const SUPABASE_KEY = "sb_publishable_8UKm0Qcpi84RoPF2mGOqog_u_R5iRLp";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);

let user = null;
let dates = [];
let registerMode = false;
let language = localStorage.getItem("freeDaysLanguage") || "en";

const translations = {
  en: {
    language: "Language",
    options: ["English", "German", "French"],
    subtitleLogin: "Sign in to your account.",
    subtitleRegister: "Create your personal account.",
    email: "Email address",
    password: "Password",
    login: "Sign in",
    register: "Create account",
    switchRegister: "Don't have an account? Sign up",
    switchLogin: "Already have an account? Sign in",
    logout: "Log out",
    add: "Add a date",
    calendar: "Sync Calendar",
    calendarPlaceholder: "Paste calendar link",
    calendarHeading: "Available Days",
    dateHeading: "Add a date",
    empty: "You haven't added any free days yet.",
    invalidDate: "Please choose a valid future date.",
    duplicate: "This date already exists.",
    saved: "Date saved.",
    loading: "Loading calendar ...",
    calendarError: "Calendar could not be loaded. Apple may block browser access (CORS).",
    invalidLink: "Please check your calendar link.",
    noLink: "Please paste a calendar link first.",
    found: "available days found.",
    signupSuccess: "Account created. Please confirm your email using the link in your inbox.",
    loginLoading: "Signing in ...",
    signupLoading: "Creating account ...",
    dateError: "Error saving date: ",
    loadError: "Error loading dates: ",
    deleteError: "Error deleting date: ",
    day: "Day",
    month: "Month",
    year: "Year",
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ]
  },

  de: {
    language: "Sprache",
    options: ["Englisch", "Deutsch", "Französisch"],
    subtitleLogin: "Melde dich bei deinem Account an.",
    subtitleRegister: "Erstelle deinen persönlichen Account.",
    email: "E-Mail-Adresse",
    password: "Passwort",
    login: "Anmelden",
    register: "Account erstellen",
    switchRegister: "Noch keinen Account? Registrieren",
    switchLogin: "Du hast schon einen Account? Anmelden",
    logout: "Abmelden",
    add: "Datum hinzufügen",
    calendar: "Kalender synchronisieren",
    calendarPlaceholder: "Kalender-Link einfügen",
    calendarHeading: "Freie Tage im Kalender",
    dateHeading: "Datum hinzufügen",
    empty: "Du hast noch keine freien Tage hinzugefügt.",
    invalidDate: "Bitte wähle ein gültiges Datum in der Zukunft.",
    duplicate: "Dieses Datum gibt es bereits.",
    saved: "Datum gespeichert.",
    loading: "Kalender wird geladen ...",
    calendarError: "Kalender konnte nicht geladen werden. Möglicherweise blockiert Apple den Browserzugriff (CORS).",
    invalidLink: "Bitte überprüfe deinen Kalender-Link.",
    noLink: "Bitte füge zuerst einen Kalender-Link ein.",
    found: "freie Tage gefunden.",
    signupSuccess: "Account erstellt. Bitte bestätige deine E-Mail-Adresse über den Link in deinem Postfach.",
    loginLoading: "Anmeldung läuft ...",
    signupLoading: "Account wird erstellt ...",
    dateError: "Fehler beim Speichern: ",
    loadError: "Fehler beim Laden: ",
    deleteError: "Fehler beim Löschen: ",
    day: "Tag",
    month: "Monat",
    year: "Jahr",
    months: [
      "Januar", "Februar", "März", "April", "Mai", "Juni",
      "Juli", "August", "September", "Oktober", "November", "Dezember"
    ]
  },

  fr: {
    language: "Langue",
    options: ["Anglais", "Allemand", "Français"],
    subtitleLogin: "Connecte-toi à ton compte.",
    subtitleRegister: "Crée ton compte personnel.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    login: "Se connecter",
    register: "Créer un compte",
    switchRegister: "Pas encore de compte ? S'inscrire",
    switchLogin: "Déjà un compte ? Se connecter",
    logout: "Déconnexion",
    add: "Ajouter une date",
    calendar: "Synchroniser le calendrier",
    calendarPlaceholder: "Insérer le lien du calendrier",
    calendarHeading: "Jours libres dans le calendrier",
    dateHeading: "Ajouter une date",
    empty: "Tu n'as pas encore ajouté de jours libres.",
    invalidDate: "Choisis une date future valide.",
    duplicate: "Cette date existe déjà.",
    saved: "Date enregistrée.",
    loading: "Chargement du calendrier ...",
    calendarError: "Impossible de charger le calendrier. Apple bloque peut-être l'accès du navigateur (CORS).",
    invalidLink: "Vérifie le lien de ton calendrier.",
    noLink: "Insère d'abord un lien de calendrier.",
    found: "jours libres trouvés.",
    signupSuccess: "Compte créé. Confirme ton adresse e-mail avec le lien reçu.",
    loginLoading: "Connexion ...",
    signupLoading: "Création du compte ...",
    dateError: "Erreur lors de l'enregistrement : ",
    loadError: "Erreur lors du chargement : ",
    deleteError: "Erreur lors de la suppression : ",
    day: "Jour",
    month: "Mois",
    year: "Année",
    months: [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ]
  }
};

if (!translations[language]) {
  language = "en";
}

const t = key => translations[language][key];


/* SPRACHE */

function updateLanguageOptions() {
  const select = $("languageSelect");
  const names = translations[language].options;

  ["en", "de", "fr"].forEach((code, index) => {
    select.options[index].value = code;
    select.options[index].textContent = names[index];
  });

  select.value = language;
  $("languageLabel").textContent = t("language");
}

function applyLanguage() {
  const d = translations[language];

  document.documentElement.lang = language;

  updateLanguageOptions();

  $("authSubtitle").textContent =
    registerMode ? d.subtitleRegister : d.subtitleLogin;

  $("email").placeholder = d.email;
  $("password").placeholder = d.password;

  $("authSubmit").textContent =
    registerMode ? d.register : d.login;

  $("toggleAuth").textContent =
    registerMode ? d.switchLogin : d.switchRegister;

  $("logoutButton").textContent = d.logout;
  $("dateHeading").textContent = d.dateHeading;
  $("availableHeading").textContent = d.calendarHeading;
  $("calendarUrl").placeholder = d.calendarPlaceholder;
  $("connectCalendar").textContent = d.calendar;

  $("day").setAttribute("aria-label", d.day);
  $("month").setAttribute("aria-label", d.month);
  $("year").setAttribute("aria-label", d.year);

  $("plusButton").setAttribute("aria-label", d.add);
  $("confirmDate").setAttribute("aria-label", d.add);

  fillDateSelectors();
  renderDates();
}

$("languageSelect").addEventListener("change", event => {
  language = event.target.value;
  localStorage.setItem("freeDaysLanguage", language);
  applyLanguage();
});

$("toggleAuth").addEventListener("click", () => {
  registerMode = !registerMode;
  $("authStatus").textContent = "";
  applyLanguage();
});


/* ANMELDUNG UND REGISTRIERUNG */

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("email").value.trim();
  const password = $("password").value;

  $("authSubmit").disabled = true;
  $("authStatus").textContent =
    registerMode ? t("signupLoading") : t("loginLoading");

  try {
    if (registerMode) {
      const { error } = await db.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "https://linna-dotcom.github.io/Freie-Tage/"
        }
      });

      if (error) throw error;

      $("authStatus").textContent = t("signupSuccess");

    } else {
      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      clearLoginFields();
      $("authStatus").textContent = "";
    }

  } catch (error) {
    $("authStatus").textContent = translateAuthError(error.message);

  } finally {
    $("authSubmit").disabled = false;
  }
});

function translateAuthError(message) {
  const text = message.toLowerCase();

  if (language === "de") {
    if (text.includes("invalid login credentials")) {
      return "E-Mail-Adresse oder Passwort ist falsch.";
    }
    if (text.includes("email not confirmed")) {
      return "Bitte bestätige zuerst deine E-Mail-Adresse.";
    }
    if (text.includes("user already registered")) {
      return "Für diese E-Mail-Adresse gibt es bereits einen Account.";
    }
    if (text.includes("password")) {
      return "Das Passwort muss mindestens 6 Zeichen lang sein.";
    }
    return "Ein Fehler ist aufgetreten. Bitte versuche es erneut.";
  }

  if (language === "fr") {
    if (text.includes("invalid login credentials")) {
      return "Adresse e-mail ou mot de passe incorrect.";
    }
    if (text.includes("email not confirmed")) {
      return "Confirme d'abord ton adresse e-mail.";
    }
    if (text.includes("user already registered")) {
      return "Un compte existe déjà avec cette adresse e-mail.";
    }
    if (text.includes("password")) {
      return "Le mot de passe doit contenir au moins 6 caractères.";
    }
    return "Une erreur s'est produite. Réessaie.";
  }

  return message;
}


/* LOGIN-FELDER LEEREN */

function clearLoginFields() {
  $("email").value = "";
  $("password").value = "";
  $("authForm").reset();

  // Verhindert, dass ein alter Anmeldestatus stehen bleibt.
  $("authStatus").textContent = "";
}


/* ABMELDEN */

$("logoutButton").addEventListener("click", async () => {
  clearLoginFields();

  $("calendarUrl").value = "";
  $("calendarStatus").textContent = "";

  const { error } = await db.auth.signOut({ scope: "local" });

  if (error) {
    $("authStatus").textContent = error.message;
  }
});


/* BENUTZERSTATUS */

function setUser(nextUser) {
  user = nextUser;

  $("authScreen").hidden = !!user;
  $("app").hidden = !user;

  if (user) {
    clearLoginFields();

    $("dateMenu").hidden = true;
    $("plusButton").setAttribute("aria-expanded", "false");

    loadDates();

  } else {
    dates = [];

    $("dateList").replaceChildren();
    $("availableDates").replaceChildren();

    $("availableSection").hidden = true;
    $("dateMenu").hidden = true;

    $("plusButton").setAttribute("aria-expanded", "false");

    clearLoginFields();

    $("calendarStatus").textContent = "";
    $("calendarUrl").value = "";
  }
}

db.auth.onAuthStateChange((_event, session) => {
  setUser(session?.user || null);
});

db.auth.getSession().then(({ data, error }) => {
  if (error) {
    $("authStatus").textContent = error.message;
    return;
  }

  setUser(data.session?.user || null);
});


/* DATUMSFUNKTIONEN */

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function todayKey() {
  return dateKey(new Date());
}

function formatDate(value) {
  const date = new Date(value + "T12:00:00");

  const locales = {
    en: "en-GB",
    de: "de-DE",
    fr: "fr-FR"
  };

  return date.toLocaleDateString(locales[language], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}


/* DATUMSAUSWAHL */

function fillDateSelectors() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  $("day").replaceChildren();
  $("month").replaceChildren();
  $("year").replaceChildren();

  for (let i = 1; i <= 31; i++) {
    $("day").add(
      new Option(String(i).padStart(2, "0"), i)
    );
  }

  t("months").forEach((name, i) => {
    $("month").add(new Option(name, i));
  });

  const currentYear = new Date().getFullYear();

  for (let i = currentYear; i <= currentYear + 10; i++) {
    $("year").add(new Option(i, i));
  }

  $("day").value = tomorrow.getDate();
  $("month").value = tomorrow.getMonth();
  $("year").value = tomorrow.getFullYear();
}


/* FREIE TAGE LADEN */

async function loadDates() {
  if (!user) return;

  const currentUserId = user.id;

  const { data, error } = await db
    .from("Free Days")
    .select("date")
    .eq("user_id", currentUserId)
    .order("date", { ascending: true });

  if (error) {
    if (user?.id === currentUserId) {
      $("calendarStatus").textContent =
        t("loadError") + error.message;
    }
    return;
  }

  if (!user || user.id !== currentUserId) return;

  dates = data
    .map(row => row.date)
    .filter(date => date > todayKey());

  renderDates();
}


/* FREIE TAGE ANZEIGEN */

function renderDates() {
  const list = $("dateList");
  list.replaceChildren();

  dates = [...new Set(dates)]
    .filter(date => date > todayKey())
    .sort();

  if (!dates.length) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = t("empty");
    list.append(empty);
    return;
  }

  dates.forEach(value => {
    const item = document.createElement("div");
    item.className = "date-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.setAttribute("aria-label", t("add"));

    checkbox.addEventListener("change", () => {
      deleteDate(value);
    });

    const label = document.createElement("span");
    label.className = "date-text";
    label.textContent = formatDate(value);

    item.append(checkbox, label);
    list.append(item);
  });
}


/* DATUM HINZUFÜGEN */

$("confirmDate").addEventListener("click", async () => {
  if (!user) return;

  const selectedDay = Number($("day").value);
  const selectedMonth = Number($("month").value);
  const selectedYear = Number($("year").value);

  const d = new Date(selectedYear, selectedMonth, selectedDay);
  const value = dateKey(d);

  const valid =
    d.getFullYear() === selectedYear &&
    d.getMonth() === selectedMonth &&
    d.getDate() === selectedDay;

  if (!valid || value <= todayKey()) {
    $("calendarStatus").textContent = t("invalidDate");
    return;
  }

  if (dates.includes(value)) {
    $("calendarStatus").textContent = t("duplicate");
    return;
  }

  const { error } = await db
    .from("Free Days")
    .insert({
      date: value,
      user_id: user.id
    });

  if (error) {
    $("calendarStatus").textContent =
      t("dateError") + error.message;
    return;
  }

  dates.push(value);
  renderDates();

  $("calendarStatus").textContent = t("saved");
  closeDateMenu();
});


/* DATUM LÖSCHEN */

async function deleteDate(value) {
  if (!user) return;

  const currentUserId = user.id;

  const { error } = await db
    .from("Free Days")
    .delete()
    .eq("date", value)
    .eq("user_id", currentUserId);

  if (error) {
    alert(t("deleteError") + error.message);
    await loadDates();
    return;
  }

  dates = dates.filter(date => date !== value);
  renderDates();
}


/* PLUS-MENÜ */

function closeDateMenu() {
  $("dateMenu").hidden = true;
  $("plusButton").setAttribute("aria-expanded", "false");
}

$("plusButton").addEventListener("click", () => {
  const open = $("dateMenu").hidden;

  $("dateMenu").hidden = !open;
  $("plusButton").setAttribute("aria-expanded", String(open));

  if (open) {
    fillDateSelectors();
    $("calendarStatus").textContent = "";
  }
});


/* KALENDER-IMPORT */

function normalizeCalendarUrl(value) {
  return value.trim()
    .replace(/^webcal:\/\//i, "https://")
    .replace(/^webcals:\/\//i, "https://");
}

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

function parseICS(ics) {
  const lines = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const busy = new Set();

  let start = null;
  let end = null;

  function addEvent() {
    if (!start) return;

    const last = end || start;
    const exclusiveEnd = end && end > start;

    for (
      let d = new Date(start);
      d <= last && d.getTime() < start.getTime() + 366 * 86400000;
      d.setDate(d.getDate() + 1)
    ) {
      if (exclusiveEnd && d >= end) break;
      busy.add(dateKey(d));
    }
  }

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      start = null;
      end = null;
    }

    if (line.startsWith("DTSTART")) {
      start = parseICSDate(line);
    }

    if (line.startsWith("DTEND")) {
      end = parseICSDate(line);
    }

    if (line === "END:VEVENT") {
      addEvent();
    }
  }

  return busy;
}


/* VERFÜGBARE KALENDER-TAGE */

function showAvailableDates(busy) {
  const container = $("availableDates");
  container.replaceChildren();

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

      const label = document.createElement("span");
      label.className = "date-text";
      label.textContent = formatDate(value);

      item.append(label);
      container.append(item);
    }
  }

  $("availableCount").textContent = count + " " + t("found");
  $("availableSection").hidden = false;
}


/* KALENDER SYNCHRONISIEREN */

$("connectCalendar").addEventListener("click", async () => {
  const original = $("calendarUrl").value.trim();

  if (!original) {
    $("calendarStatus").textContent = t("noLink");
    return;
  }

  let url;

  try {
    url = new URL(normalizeCalendarUrl(original));

    if (url.protocol !== "https:") {
      throw new Error();
    }

  } catch {
    $("calendarStatus").textContent = t("invalidLink");
    return;
  }

  $("connectCalendar").disabled = true;
  $("calendarStatus").textContent = t("loading");

  try {
    const response = await fetch(url.href, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const ics = await response.text();

    if (!ics.includes("BEGIN:VCALENDAR")) {
      throw new Error("Invalid calendar");
    }

    showAvailableDates(parseICS(ics));

  } catch (error) {
    console.error(error);
    $("calendarStatus").textContent = t("calendarError");

  } finally {
    $("connectCalendar").disabled = false;
  }
});


/* START */

applyLanguage();
fillDateSelectors();