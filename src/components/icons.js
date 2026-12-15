const ICONS = {
  waves: `<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>`,
  scale: `<path d="M12 3v18"/><path d="M5 7h14"/><path d="M7 7 4 14a3 3 0 0 0 6 0L7 7Z"/><path d="M17 7l-3 7a3 3 0 0 0 6 0l-3-7Z"/><path d="M8 21h8"/>`,
  euro: `<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>`,
  building: `<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>`,
  users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
  shell: `<path d="M12 19c-4.5 0-8-2.8-8-7.5C4 6.8 7.6 3 12 3s8 3.8 8 8.5c0 4.7-3.5 7.5-8 7.5Z"/><path d="M8 21h8l-1-2H9l-1 2Z"/><path d="M12 3v16"/><path d="M12 19 7.5 6.5"/><path d="M12 19l4.5-12.5"/>`,
  fish: `<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/>`,
  algae: `<path d="M4 21h16"/><path d="M10.5 21C8.8 17 11.2 13.5 9.5 9.5c-.9-2.5.7-5 2.5-6.5 1.8 1.8.4 4.5 1.8 7.5 1.4 3.5-1.3 7-.3 10.5"/><path d="M7 21c-2.2-3 .5-6.5-1.8-10.5"/><path d="M17 21c2.2-2.8-.4-5.8 1.5-9"/><circle cx="17.8" cy="7.5" r="1.2"/><circle cx="6.2" cy="6" r="0.9"/>`,
  map: `<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0Z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>`,
  trending: `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`,
  alert: `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>`,
  award: `<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>`,
  chart: `<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>`,
  tag: `<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>`,
  briefcase: `<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>`,
  percent: `<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>`,
  download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>`
};

function svgMarkup(name, size, color) {
  const path = ICONS[name] ?? ICONS.chart;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function icon(name, { size = 20, color = "#0b4f6c", badge = false } = {}) {
  const span = document.createElement("span");
  span.className = badge ? "icon-badge" : "icon-inline";
  span.style.setProperty("--ic-color", color);
  span.innerHTML = svgMarkup(name, size, color);
  return span;
}

export function kpiCard({ titre, valeur, sous = "", icone = "chart", couleur = "#0b4f6c" }) {
  const div = document.createElement("div");
  div.className = "card kpi-card";
  div.style.setProperty("--ic-color", couleur);
  div.innerHTML = `
    <div class="kpi-head">
      <span class="kpi-titre">${titre}</span>
      <span class="icon-badge">${svgMarkup(icone, 19, couleur)}</span>
    </div>
    <div class="kpi-valeur" style="color: ${couleur};">${valeur}</div>
    <div class="kpi-sous">${sous}</div>
  `;
  return div;
}

function echapperCsv(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "number") return String(val).replace(".", ",");
  const str = String(val);
  return /[;"\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function csvButton(source, { nom, label = "CSV", couleur = "#0b4f6c" } = {}) {
  const lignes = Array.isArray(source) ? source : (source?.donnees ?? []);
  const colonnes = Array.isArray(source)
    ? Object.keys(lignes[0] ?? {}).filter((k) => !k.startsWith("_"))
    : (source?.colonnes ?? []);
  const fichier =
    nom ??
    (source?.code
      ? `${source.code.toLowerCase()}_2025.csv`
      : "donnees_aquaculture_2025.csv");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-csv";
  btn.style.setProperty("--ic-color", couleur);
  btn.title = `Télécharger les données au format CSV (${fichier})`;
  btn.setAttribute("aria-label", `Télécharger ${fichier}`);
  btn.innerHTML = `${svgMarkup("download", 15, couleur)}<span>${label}</span>`;

  btn.addEventListener("click", () => {
    const entete = colonnes.map(echapperCsv).join(";");
    const corps = lignes.map((ligne) =>
      colonnes.map((col) => echapperCsv(ligne[col])).join(";")
    );
    const contenu = "\uFEFF" + [entete, ...corps].join("\r\n");
    const blob = new Blob([contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = fichier;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  return btn;
}