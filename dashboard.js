import { firebaseConfig, FIRMA, LOGOS, SDK } from "./config.js";
import { $, $$, esc, isImage, TYPEN, PRIOS, STATUS, renderLogos } from "./common.js";
import { printCase } from "./print.js";

renderLogos($("#logos"));
const options = (select, pairs) => select.innerHTML = pairs.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
const edit = $("#edit");
options(edit.status, Object.entries(STATUS));
options(edit.prio, PRIOS.map(x => [x, x]));
options(edit.typ, TYPEN.map(x => [x, x]));
options($("#filter"), [["offen", "Alle offenen"], ["alle", "Alle"], ...Object.entries(STATUS)]);

const [{ initializeApp }, A, F] = await Promise.all([
  import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`)]);
const app = initializeApp(firebaseConfig);
const auth = A.getAuth(app), db = F.getFirestore(app);

const FIELDS = ["status", "prio", "typ", "name", "firma", "telefon", "email", "anschrift", "geraet", "zeitpunkt", "beschreibung", "massnahmen", "notizen", "loesung"];
let cases = [], current = null, currentImages = [], stop = null, known = null;
const when = t => t?.toDate ? t.toDate().toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "–";

$("#login").onsubmit = async e => {
  e.preventDefault();
  $("#loginerr").textContent = "";
  try { await A.signInWithEmailAndPassword(auth, e.target.email.value, e.target.pw.value); e.target.reset(); }
  catch (err) { $("#loginerr").textContent = "Anmeldung fehlgeschlagen. " + (err.code || ""); }
};
$("#logout").onclick = () => A.signOut(auth);

A.onAuthStateChanged(auth, user => {
  const ok = !!user && !user.isAnonymous;
  $("#login").hidden = ok; $("#app").hidden = !ok;
  if (stop) { stop(); stop = null; }
  if (!ok) { cases = []; known = null; $("#list").innerHTML = ""; $("#detail").close(); $("#printarea").innerHTML = ""; return; }
  $("#listerr").textContent = "";
  stop = F.onSnapshot(F.query(F.collection(db, "cases"), F.orderBy("createdAt", "desc")), snap => {
    cases = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (known && cases.some(c => !known.has(c.id))) alarm();
    known = new Set(cases.map(c => c.id));
    render();
  }, err => $("#listerr").textContent = "Kein Zugriff. Steht deine UID in der Sammlung „admins“? " + err.code);
});

function alarm() {
  document.title = "🔴 NEUER FALL – Dashboard";
  try {
    const ctx = new AudioContext(), o = ctx.createOscillator();
    o.connect(ctx.destination); o.frequency.value = 880; o.start(); o.stop(ctx.currentTime + 0.4);
  } catch { /* Ton vom Browser blockiert */ }
}
addEventListener("focus", () => document.title = "Dashboard – " + FIRMA.name);

function render() {
  const open = c => !["geloest", "geschlossen"].includes(c.status);
  $("#stats").innerHTML = [["Neu", cases.filter(c => c.status === "neu").length], ["Offen", cases.filter(open).length],
    ["Kritisch offen", cases.filter(c => open(c) && c.prio === "Kritisch").length], ["Gesamt", cases.length]]
    .map(([t, n]) => `<div><b>${n}</b><span>${t}</span></div>`).join("");
  const f = $("#filter").value, q = $("#search").value.toLowerCase();
  const rows = cases.filter(c => (f === "alle" || (f === "offen" ? open(c) : c.status === f)) &&
    [c.id, c.name, c.firma, c.telefon, c.typ].join(" ").toLowerCase().includes(q));
  $("#list").innerHTML = rows.map(c => `<button class="case p-${esc(c.prio)}" data-id="${esc(c.id)}">
    <span><b>${esc(c.id)}</b> <em class="badge s-${esc(c.status)}">${esc(STATUS[c.status] || c.status)}</em></span>
    <span>${esc(c.typ)} · ${esc(c.prio)}</span>
    <span class="muted">${esc(c.name)} · ${esc(c.telefon)} · ${when(c.createdAt)}${c.bildAnzahl ? " · 📷 " + Number(c.bildAnzahl) : ""}</span></button>`).join("")
    || '<p class="muted center">Keine Fälle.</p>';
  $$(".case").forEach(b => b.onclick = () => openCase(b.dataset.id));
}
$("#search").oninput = render;
$("#filter").onchange = render;

function history() {
  $("#history").innerHTML = [`${when(current.createdAt)} – Fall gemeldet`, ...(current.verlauf || [])].map(v => `<li>${esc(v)}</li>`).join("");
}
async function openCase(id) {
  current = { ...cases.find(c => c.id === id) };
  currentImages = [];
  $("#dtitle").textContent = id;
  $("#editerr").textContent = "";
  FIELDS.forEach(k => edit.elements[k].value = current[k] || "");
  history();
  $("#dimages").textContent = "Lädt …";
  $("#print").disabled = true;
  $("#detail").showModal();
  try {
    const snap = await F.getDocs(F.collection(db, "cases", id, "images"));
    if (current.id !== id) return;
    currentImages = snap.docs.map(d => d.data().data).filter(isImage);
    $("#dimages").innerHTML = currentImages.map((d, n) => `<a href="${d}" download="${esc(id)}-Bild${n + 1}.jpg"><img src="${d}" alt="Bild ${n + 1}"></a>`).join("") || "Keine Bilder.";
    $("#print").disabled = false;
  } catch (err) { $("#dimages").textContent = "Bilder konnten nicht geladen werden: " + err.code + " (PDF enthält dann keine Bilder)"; $("#print").disabled = false; }
}
$("#close").onclick = () => $("#detail").close();

async function save() {
  const changes = {};
  FIELDS.forEach(k => { const v = edit.elements[k].value; if (v !== (current[k] || "")) changes[k] = v; });
  if (!Object.keys(changes).length) return true;
  const entry = `${new Date().toLocaleString("de-DE")} – ` + (changes.status ? `Status: ${STATUS[changes.status]}` : "Fall bearbeitet");
  try {
    await F.updateDoc(F.doc(db, "cases", current.id), { ...changes, verlauf: F.arrayUnion(entry), updatedAt: F.serverTimestamp() });
    Object.assign(current, changes, { verlauf: [...(current.verlauf || []), entry] });
    history();
    $("#editerr").textContent = "Gespeichert ✓";
    return true;
  } catch (err) { $("#editerr").textContent = "Speichern fehlgeschlagen: " + err.code; return false; }
}
edit.onsubmit = e => { e.preventDefault(); save(); };
$("#print").onclick = () => {
  const c = { ...current };
  FIELDS.forEach(k => c[k] = edit.elements[k].value);
  save(); // nicht abwarten: iOS erlaubt Drucken nur direkt nach dem Tipp
  printCase(c, currentImages, { FIRMA, LOGOS, created: when(current.createdAt) });
};
$("#del").onclick = async () => {
  if (!confirm(`Fall ${current.id} samt Bildern endgültig löschen?`)) return;
  try {
    const snap = await F.getDocs(F.collection(db, "cases", current.id, "images"));
    const batch = F.writeBatch(db);
    snap.docs.forEach(d => batch.delete(d.ref));
    batch.delete(F.doc(db, "cases", current.id));
    await batch.commit();
    $("#detail").close();
  } catch (err) { $("#editerr").textContent = "Löschen fehlgeschlagen: " + err.code; }
};
