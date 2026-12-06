// ===== HIER ANPASSEN =====
export const firebaseConfig = {
  apiKey: "DEIN_API_KEY",
  authDomain: "DEIN_PROJEKT.firebaseapp.com",
  projectId: "DEIN_PROJEKT_ID",
  appId: "DEINE_APP_ID"
};

export const FIRMA = {
  name: "AVDIJA IT & DIGITALSERVICE",
  telefon: "",          // Notfallnummer (öffentlich sichtbar!), leer = ausgeblendet
  email: "",            // Kontakt-E-Mail, leer = ausgeblendet
  anschrift: "",        // erscheint auf der PDF
  impressumUrl: "",     // Link zum Impressum
  datenschutzUrl: ""    // Link zur Datenschutzerklärung
};

// Kostenlose Push-Nachricht über die App "ntfy": genau dieses Thema abonnieren. Leer = aus.
export const NTFY_TOPIC = "avdija-notfall-17b8343933cd5501fbc6";

// Logo-Dateien ins gleiche Verzeichnis hochladen. Fehlt eine, erscheint ein Platzhalter.
export const LOGOS = ["logo1.png", "logo2.png", "logo3.png"];

export const SDK = "https://www.gstatic.com/firebasejs/12.18.0";
