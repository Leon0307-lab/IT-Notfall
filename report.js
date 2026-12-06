import { firebaseConfig, FIRMA, SDK, NTFY_TOPIC } from "./config.js";
import { $, $$, esc, TYPEN, PRIOS, renderLogos, renderFooter } from "./common.js";

renderLogos($("#logos"));
renderFooter($("#footer"));
if (FIRMA.telefon) {
  const c = $("#call"); c.hidden = false;
  c.href = "tel:" + FIRMA.telefon.replace(/[^+\d]/g, "");
  c.textContent = "📞 Dringend? " + FIRMA.telefon;
}

// ---------- Animierte Anweisungen ----------
const STEPS = [
  ["calm", "Ruhe bewahren", "Nicht hektisch klicken. Notiere, was du gerade gesehen und getan hast."],
  ["unplug", "Verbindung trennen", "WLAN ausschalten und Netzwerkkabel ziehen. Gerät möglichst eingeschaltet lassen. Bei Wasserschaden dagegen: Strom sicher trennen und nicht wieder einschalten."],
  ["stop", "Nichts bezahlen, nichts löschen", "Kein Lösegeld, keine Anhänge öffnen, keine Nummern aus Warnfenstern anrufen. Fernzugriff sofort beenden."],
  ["camera", "Fotos machen", "Fehlermeldungen und Warnfenster mit dem Handy fotografieren. Du kannst die Bilder gleich hochladen."],
  ["key", "Passwörter sichern", "Nur von einem anderen, sauberen Gerät ändern: zuerst E-Mail, dann Banking. Zwei-Faktor-Schutz aktivieren."],
  ["bank", "Geld in Gefahr?", "Bank sofort informieren. Sperr-Notruf für Karten und Online-Banking: 116 116. Bei Betrug Anzeige bei der Polizei erstatten."]
];
const ICONS = {
  calm: '<circle class="breathe" cx="60" cy="60" r="38"/><path d="M42 68q18 16 36 0M45 48h6M69 48h6"/>',
  unplug: '<g class="left"><path d="M10 60h28M38 45h15v30H38zM53 52h8M53 68h8"/></g><g class="right"><path d="M110 60H82M82 45H67v30h15z"/></g>',
  stop: '<g class="shake"><path d="M42 15h36l27 27v36l-27 27H42L15 78V42z"/><path d="M43 43l34 34M77 43L43 77"/></g>',
  camera: '<path d="M15 38h23l8-12h28l8 12h23v56H15z"/><circle cx="60" cy="65" r="18"/><circle class="flash" cx="92" cy="49" r="4"/>',
  key: '<g class="turn"><circle cx="38" cy="60" r="20"/><path d="M58 60h48M90 60v18M106 60v14"/></g>',
  bank: '<g class="breathe"><path d="M15 45L60 18l45 27zM25 52v36M48 52v36M72 52v36M95 52v36M15 98h90"/></g>'
};
let i = 0;
function show() {
  const [icon, title, text] = STEPS[i];
  $("#slide").innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">${ICONS[icon]}</svg><h2>${esc(title)}</h2><p>${esc(text)}</p>`;
  $("#count").textContent = `Schritt ${i + 1} von ${STEPS.length}`;
  $("#bar").style.width = ((i + 1) / STEPS.length * 100) + "%";
  $("#back").disabled = i === 0;
  $("#next").textContent = i === STEPS.length - 1 ? "Zum Formular" : "Verstanden, weiter";
}
function openForm() { $("#guide").hidden = true; $("#form").hidden = false; scrollTo({ top: 0, behavior: "smooth" }); }
$("#next").onclick = () => { if (i < STEPS.length - 1) { i++; show(); } else openForm(); };
$("#back").onclick = () => { if (i > 0) { i--; show(); } };
$("#skip").onclick = openForm;
show();

// ---------- Formular ----------
const form = $("#form");
const opts = list => '<option value="">Bitte wählen</option>' + list.map(t => `<option>${esc(t)}</option>`).join("");
form.typ.innerHTML = opts(TYPEN);
form.prio.innerHTML = opts(PRIOS);

let images = [];
// Verkleinert Bilder im Browser, damit sie in ein Firestore-Dokument passen (Limit 1 MiB)
async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let max = 1600, q = 0.8, data;
    do {
      const f = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      data = c.toDataURL("image/jpeg", q);
      max *= 0.85; q = Math.max(0.5, q - 0.07);
    } while (data.length > 700000);
    return data;
  } finally { URL.revokeObjectURL(url); }
}
function thumbs() {
  $("#thumbs").innerHTML = images.map((d, n) => `<figure><img src="${d}" alt="Bild ${n + 1}"><button type="button" data-n="${n}" aria-label="Bild entfernen">×</button></figure>`).join("");
  $$("#thumbs button").forEach(b => b.onclick = () => { images.splice(+b.dataset.n, 1); thumbs(); });
}
let busy = 0;
$("#files").onchange = async e => {
  const list = [...e.target.files];
  e.target.value = "";
  $("#error").textContent = "";
  busy++; $("#send").disabled = true;
  for (const f of list) {
    if (images.length >= 5) { $("#error").textContent = "Maximal 5 Bilder."; break; }
    try { const d = await compress(f); if (images.length < 5) images.push(d); }
    catch { $("#error").textContent = `„${f.name}“ konnte nicht gelesen werden. Bitte als JPG oder PNG hochladen.`; }
  }
  thumbs();
  if (--busy === 0) $("#send").disabled = false;
};

function newCaseId() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const d = new Date();
  const day = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return `IT-${day}-` + [...crypto.getRandomValues(new Uint8Array(6))].map(b => abc[b % abc.length]).join("");
}

// Push aufs Handy. Bewusst ohne Kundendaten, da der Dienst nicht zu Firebase gehört.
function notify(id, prio) {
  if (!NTFY_TOPIC) return;
  fetch("https://ntfy.sh/", { method: "POST", keepalive: true, body: JSON.stringify({
    topic: NTFY_TOPIC, title: "Neuer IT-Notfall (" + prio + ")", message: id,
    priority: prio === "Kritisch" ? 5 : 3, click: new URL("dashboard.html", location.href).href
  }) }).catch(console.error); // Fall ist auch ohne Push gespeichert
}

form.onsubmit = async e => {
  e.preventDefault();
  if (form.website.value) return; // Spam-Falle
  const btn = $("#send");
  btn.disabled = true; btn.textContent = "Wird gesendet …";
  $("#error").textContent = "";
  try {
    const [{ initializeApp }, A, F] = await Promise.all([
      import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`)]);
    const app = initializeApp(firebaseConfig, "melder");
    const auth = A.getAuth(app), db = F.getFirestore(app);
    const { user } = await A.signInAnonymously(auth);
    const data = {};
    for (const k of ["name", "firma", "telefon", "email", "anschrift", "typ", "prio", "geraet", "zeitpunkt", "beschreibung", "massnahmen"])
      data[k] = form.elements[k].value.trim();
    const id = newCaseId();
    await F.setDoc(F.doc(db, "cases", id), { ...data, status: "neu", bildAnzahl: images.length, ownerUid: user.uid, createdAt: F.serverTimestamp() });
    let failed = 0;
    for (let n = 0; n < images.length; n++) {
      btn.textContent = `Bild ${n + 1} von ${images.length} …`;
      try { await F.setDoc(F.doc(db, "cases", id, "images", String(n + 1)), { data: images[n] }); }
      catch (err) { console.error(err); failed++; }
    }
    notify(id, data.prio);
    $("#caseid").textContent = id;
    if (failed) $("#doneinfo").textContent = `Achtung: ${failed} Bild(er) konnten nicht übertragen werden. Der Fall ist trotzdem gespeichert.`;
    form.hidden = true; $("#done").hidden = false; scrollTo(0, 0);
  } catch (err) {
    console.error(err);
    $("#error").textContent = "Senden fehlgeschlagen. Bitte Internet prüfen (ggf. mit dem Handy) oder anrufen. " + (err.code || "");
    btn.disabled = false; btn.textContent = "Notfall absenden";
  }
};
