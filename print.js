import { $, esc, STATUS } from "./common.js";

// Baut das Fallblatt auf und öffnet den Druckdialog ("Als PDF speichern")
export async function printCase(c, images, { FIRMA, LOGOS, created }) {
  const row = (t, v) => `<tr><th>${t}</th><td>${esc(v || "–")}</td></tr>`;
  const block = (t, v) => `<h3>${t}</h3><p class="text">${esc(v || "–")}</p>`;
  const area = $("#printarea");
  area.innerHTML = `
    <div class="plogos">${LOGOS.map((s, i) => `<div class="logo">LOGO ${i + 1}<img src="${esc(s)}" alt=""></div>`).join("")}</div>
    <h1>${esc(FIRMA.name)}</h1>
    <p>${esc([FIRMA.anschrift, FIRMA.telefon, FIRMA.email].filter(Boolean).join(" · "))}</p>
    <h2>IT-Notfallprotokoll</h2>
    <p class="pid">Case-ID: ${esc(c.id)}</p>
    <table>
      ${row("Gemeldet am", created)}${row("Status", STATUS[c.status])}${row("Priorität", c.prio)}${row("Art", c.typ)}
      ${row("Name", c.name)}${row("Firma", c.firma)}${row("Telefon", c.telefon)}${row("E-Mail", c.email)}
      ${row("Anschrift", c.anschrift)}${row("Gerät / System", c.geraet)}${row("Zeitpunkt", c.zeitpunkt && new Date(c.zeitpunkt).toLocaleString("de-DE"))}
    </table>
    ${block("Beschreibung", c.beschreibung)}${block("Bereits unternommen", c.massnahmen)}
    ${block("Interne Notizen", c.notizen)}${block("Durchgeführte Lösung", c.loesung)}
    ${block("Verlauf", (c.verlauf || []).join("\n"))}
    <div class="sign"><span>Datum, Unterschrift Kunde</span><span>Datum, Unterschrift Techniker</span></div>
    ${images.length ? '<h3 class="newpage">Bildanhang – ' + esc(c.id) + "</h3>" + images.map((d, n) => `<figure><img src="${d}"><figcaption>Bild ${n + 1}</figcaption></figure>`).join("") : ""}`;
  await Promise.all([...area.querySelectorAll("img")].map(img => img.decode()
    .then(() => { if (img.parentElement.classList.contains("logo")) img.parentElement.replaceChildren(img); })
    .catch(() => img.remove())));
  const old = document.title;
  document.title = c.id;
  window.print();
  document.title = old;
}
