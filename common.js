import { LOGOS, FIRMA } from "./config.js";
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const isImage = d => typeof d === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d);
export const TYPEN = ["Virus / Trojaner", "Verschlüsselung / Erpressung", "Phishing / verdächtige E-Mail", "Konto gehackt", "Betrugsanruf / Fernzugriff", "Internet / Netzwerk ausgefallen", "Hardware defekt / Wasserschaden", "Datenverlust", "Sonstiges"];
export const PRIOS = ["Kritisch", "Hoch", "Normal", "Niedrig"];
export const STATUS = { neu: "Neu", bearbeitung: "In Bearbeitung", wartet: "Wartet auf Kunde", geloest: "Gelöst", geschlossen: "Geschlossen" };

export function renderLogos(el) {
  LOGOS.forEach((src, i) => {
    const box = document.createElement("div");
    box.className = "logo";
    box.textContent = "LOGO " + (i + 1);
    const img = new Image();
    img.alt = "Logo " + (i + 1);
    img.onload = () => box.replaceChildren(img);
    img.src = src;
    el.append(box);
  });
}
export function renderFooter(el) {
  el.innerHTML = `<span>© ${new Date().getFullYear()} ${esc(FIRMA.name)}</span>` +
    [["Impressum", FIRMA.impressumUrl], ["Datenschutz", FIRMA.datenschutzUrl]]
      .filter(x => x[1]).map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`).join("") +
    `<a href="dashboard.html">Intern</a>`;
}
