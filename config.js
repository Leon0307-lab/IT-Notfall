// ===== HIER ANPASSEN =====
export const firebaseConfig = {
  apiKey: "AIzaSyAR2QvCkL4IIk91NAfCCwGSlppKOAb56pc",
  authDomain: "avdija-it-notfall.firebaseapp.com",
  projectId: "avdija-it-notfall",
  appId: "1:1089476470115:web:0c4382eef0f074cec55f56"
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
