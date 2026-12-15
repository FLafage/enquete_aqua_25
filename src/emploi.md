---
title: Emploi et dirigeants
toc: false
---

```js
import { icon, kpiCard, csvButton } from "./components/icons.js";

const aqua = await FileAttachment("data/aquaculture.json").json();
const regions = await FileAttachment("data/regions.geojson").json();

const fmt = (n, dec = 0) =>
  typeof n === "number"
    ? n.toLocaleString("fr-FR", { maximumFractionDigits: dec })
    : "s (secret)";

const emploiTotal = aqua.EMPLOI_GLOBAL.donnees.find((d) => d["Activité principale"] === "Total");
const femmesTotal = aqua.EMPLOI_PART_FEMMES.donnees.find((d) => d["Activité principale"] === "Total");

const coordsBassins = {
  "Normandie-Mer du Nord": { lon: -1.2, lat: 49.45 },
  "Bretagne-Nord": { lon: -2.6, lat: 48.65 },
  "Bretagne-Sud": { lon: -3.0, lat: 47.58 },
  "Pays de la Loire": { lon: -2.15, lat: 46.95 },
  "Charente-Maritime": { lon: -1.18, lat: 45.88 },
  "Arcachon-Aquitaine": { lon: -1.16, lat: 44.68 },
  "Méditerranée": { lon: 3.65, lat: 43.42 }
};
```

<h1 class="titre-page">${icon("users", { size: 24, color: "#0b4f6c", badge: true })} Emploi et profil des dirigeants en 2025</h1>

<div class="grid grid-cols-4">
  ${kpiCard({
    titre: "Emploi total (ETP)",
    valeur: `${fmt(emploiTotal["ETP"])} ETP`,
    sous: `Moyenne : ${fmt(emploiTotal["ETP moyen par entreprise"], 2)} · Médiane : ${fmt(emploiTotal["ETP médian par entreprise"], 2)}`,
    icone: "users",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Effectif total",
    valeur: fmt(emploiTotal["Effectif total"]),
    sous: `${fmt(emploiTotal["Effectif permanent"])} permanents · ${fmt(emploiTotal["Effectif occasionnel"])} occasionnels`,
    icone: "briefcase",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Entreprises aquacoles",
    valeur: fmt(emploiTotal["Nombre d'entreprises"]),
    sous: "74 % conchyliculture · 19 % pisciculture · 7 % algues",
    icone: "building",
    couleur: "#2a9d8f"
  })}
  ${kpiCard({
    titre: "Part des femmes (ETP)",
    valeur: `${fmt(femmesTotal["Proportion de femmes dans les ETP de l'entreprise"], 1)} %`,
    sous: `${fmt(femmesTotal["Proportion de femmes parmi les dirigeants"], 1)} % des dirigeants · ${fmt(femmesTotal["Proportion de femmes parmi les employés permanents"], 1)} % des permanents`,
    icone: "percent",
    couleur: "#6a994e"
  })}
</div>

---

<h2 class="titre-section">${icon("map", { size: 20, color: "#0b4f6c" })} 1. Répartition territoriale de l'emploi par filière</h2>

```js
const optionsFiliereGeo = [
  { id: "conch_bassin", label: "Conchyliculture (bassins côtiers)", sheet: "EMPLOI_CONCH_REG_CONCH", colGeo: "Région conchylicole", couleur: "#0b4f6c", scheme: "Blues" },
  { id: "conch_reg", label: "Conchyliculture (régions)", sheet: "EMPLOI_CONCH_REG_ADMIN", colGeo: "Région administrative", couleur: "#0b4f6c", scheme: "Blues" },
  { id: "pisci_reg", label: "Pisciculture (régions)", sheet: "EMPLOI_PISCI_REG_ADMIN", colGeo: "Région administrative", couleur: "#2a9d8f", scheme: "GnBu" },
  { id: "algo_reg", label: "Algoculture (régions)", sheet: "EMPLOI_ALGO_REG_ADMIN", colGeo: "Région administrative", couleur: "#6a994e", scheme: "YlGn" }
];

const filiereGeo = view(
  Inputs.radio(optionsFiliereGeo, {
    label: "Filière",
    format: (d) => d.label,
    value: optionsFiliereGeo[0]
  })
);

const optionsMetriqueEmploi = [
  { col: "etp", label: "ETP" },
  { col: "Effectif total", label: "Effectif total (personnes)" },
  { col: "Effectif permanent", label: "Effectif permanent" },
  { col: "Effectif occasionnel", label: "Effectif occasionnel" },
  { col: "Nombre d'entreprises", label: "Nombre d'entreprises" }
];

const metriqueEmploi = view(
  Inputs.radio(optionsMetriqueEmploi, {
    label: "Indicateur",
    format: (d) => d.label,
    value: optionsMetriqueEmploi[0]
  })
);
```

```js
const lignesGeo = aqua[filiereGeo.sheet].donnees
  .filter((d) => d[filiereGeo.colGeo] !== "Total" && d[filiereGeo.colGeo] !== "Hors conchyliculture")
  .map((d) => ({
    ...d,
    zone: d[filiereGeo.colGeo],
    etp: d["ETP"] ?? d["ETP total"]
  }));

const mapGeo = new Map(lignesGeo.map((d) => [d.zone, d]));
const regroupementsGeo = lignesGeo.filter((d) => d.zone.includes("+"));
```

<div class="grid grid-cols-2">
  <div class="card">
    <div class="card-head">
      <h3>${filiereGeo.id === "algo_reg" ? "Permanents vs occasionnels (Algoculture)" : `Carte — ${filiereGeo.label}`}</h3>
      ${csvButton(aqua[filiereGeo.sheet], { couleur: filiereGeo.couleur })}
    </div>

```js
if (filiereGeo.id === "conch_bassin") {
  const pts = lignesGeo
    .filter((d) => coordsBassins[d.zone])
    .map((d) => ({ ...d, ...coordsBassins[d.zone] }));

  display(
    resize((width) =>
      Plot.plot({
        width,
        height: 440,
        projection: { type: "conic-conformal", parallels: [44, 49], rotate: [-3, 0], domain: regions },
        r: { range: [6, 32] },
        marks: [
          Plot.geo(regions, { fill: "#f1f5f9", stroke: "#cbd5e1", strokeWidth: 0.8 }),
          Plot.dot(pts, {
            x: "lon",
            y: "lat",
            r: metriqueEmploi.col,
            fill: filiereGeo.couleur,
            fillOpacity: 0.65,
            stroke: filiereGeo.couleur,
            strokeWidth: 1.5,
            channels: {
              Bassin: "zone",
              [metriqueEmploi.label]: (d) => fmt(d[metriqueEmploi.col]),
              "ETP moyen / entr.": (d) => fmt(d["ETP moyen par entreprise"], 2),
              Entreprises: (d) => fmt(d["Nombre d'entreprises"])
            },
            tip: { format: { x: false, y: false, r: false } }
          }),
          Plot.text(pts, {
            x: "lon",
            y: "lat",
            text: "zone",
            dy: -16,
            fontSize: 10.5,
            fontWeight: 600,
            fill: "#0f172a",
            stroke: "white",
            strokeWidth: 3
          })
        ]
      })
    )
  );
} else if (filiereGeo.id === "algo_reg") {
  const empLong = lignesGeo.flatMap((d) => [
    { zone: d.zone, statut: "Permanents", effectif: d["Effectif permanent"] },
    { zone: d.zone, statut: "Occasionnels", effectif: d["Effectif occasionnel"] }
  ]);
  display(
    resize((width) =>
      Plot.plot({
        width,
        height: 360,
        marginLeft: 225,
        x: { label: "Nombre de personnes", grid: true },
        y: { label: null },
        color: { legend: true, domain: ["Permanents", "Occasionnels"], range: ["#6a994e", "#b5c99a"] },
        marks: [
          Plot.barX(empLong, {
            x: "effectif",
            y: "zone",
            fill: "statut",
            sort: { y: "-x" },
            tip: true
          }),
          Plot.ruleX([0])
        ]
      })
    )
  );
  display(html`<p class="kpi-sous">Plusieurs régions étant regroupées pour secret statistique en algoculture, la représentation en barres est privilégiée par rapport à une carte.</p>`);
} else {
  display(
    resize((width) =>
      Plot.plot({
        width,
        height: 440,
        projection: { type: "conic-conformal", parallels: [44, 49], rotate: [-3, 0], domain: regions },
        color: {
          type: "sqrt",
          scheme: filiereGeo.scheme,
          legend: true,
          label: metriqueEmploi.label,
          unknown: "#e2e8f0"
        },
        marks: [
          Plot.geo(regions.features, {
            fill: (f) => {
              const r = mapGeo.get(f.properties.nom);
              return r && typeof r[metriqueEmploi.col] === "number" ? r[metriqueEmploi.col] : null;
            },
            stroke: "#ffffff",
            strokeWidth: 1,
            channels: {
              Région: (f) => f.properties.nom,
              [metriqueEmploi.label]: (f) => {
                const r = mapGeo.get(f.properties.nom);
                return r ? fmt(r[metriqueEmploi.col]) : "Regroupée / non présentée";
              },
              "ETP moyen / entr.": (f) => {
                const r = mapGeo.get(f.properties.nom);
                return r ? fmt(r["ETP moyen par entreprise"], 2) : "—";
              }
            },
            tip: { format: { fill: false } }
          })
        ]
      })
    )
  );
  if (regroupementsGeo.length > 0) {
    display(
      html`<p class="kpi-sous"><strong>Regroupement statistique (hors carte) :</strong> ${regroupementsGeo
        .map((r) => `${r.zone} : ${fmt(r[metriqueEmploi.col])} (${metriqueEmploi.label})`)
        .join(" · ")}</p>`
    );
  }
}
```
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Classement — ${filiereGeo.label}</h3>${csvButton(aqua[filiereGeo.sheet], { couleur: filiereGeo.couleur })}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 400,
      marginLeft: 215,
      marginRight: 65,
      x: { label: metriqueEmploi.label, grid: true },
      y: { label: null },
      marks: [
        Plot.barX(lignesGeo, {
          x: metriqueEmploi.col,
          y: "zone",
          fill: filiereGeo.couleur,
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(lignesGeo, {
          x: metriqueEmploi.col,
          y: "zone",
          text: (d) => fmt(d[metriqueEmploi.col]),
          dx: 6,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  </div>
</div>

<details class="note-agreste">
  <summary>Note de lecture et source (${aqua[filiereGeo.sheet].code})</summary>
  <p>${aqua[filiereGeo.sheet].meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua[filiereGeo.sheet].meta.note ?? ""}</p>
  <p><strong>${aqua[filiereGeo.sheet].meta.source ?? ""}</strong> — ${aqua[filiereGeo.sheet].meta.champ ?? ""}</p>
</details>

---

<h2 class="titre-section">${icon("chart", { size: 20, color: "#0b4f6c" })} 2. Structure de l'emploi et taille des entreprises par filière</h2>

```js
const filieresEmploi = aqua.EMPLOI_GLOBAL.donnees.filter(
  (d) => d["Activité principale"] !== "Total"
);

const permOccas = filieresEmploi.flatMap((d) => [
  { activite: d["Activité principale"], statut: "Permanents", personnes: d["Effectif permanent"] },
  { activite: d["Activité principale"], statut: "Occasionnels", personnes: d["Effectif occasionnel"] }
]);

const tailleEntr = filieresEmploi.flatMap((d) => [
  { activite: d["Activité principale"], indicateur: "ETP moyen", valeur: d["ETP moyen par entreprise"] },
  { activite: d["Activité principale"], indicateur: "ETP médian", valeur: d["ETP médian par entreprise"] }
]);
```

<div class="grid grid-cols-2">
  <div class="card">
    <div class="card-head">
      <h3>Effectifs permanents et occasionnels</h3>
      ${csvButton(aqua.EMPLOI_GLOBAL)}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 300,
      marginLeft: 235,
      x: { label: "Nombre de personnes", grid: true },
      y: { label: null },
      color: { legend: true, domain: ["Permanents", "Occasionnels"], range: ["#0b4f6c", "#74b3ce"] },
      marks: [
        Plot.barX(permOccas, {
          x: "personnes",
          y: "activite",
          fill: "statut",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Taille des entreprises : ETP moyen vs médian</h3>
      ${csvButton(aqua.EMPLOI_GLOBAL)}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 300,
      marginLeft: 235,
      x: { label: "ETP par entreprise", grid: true, zero: true },
      y: { label: null },
      color: { legend: true, domain: ["ETP médian", "ETP moyen"], range: ["#2a9d8f", "#e76f51"] },
      marks: [
        Plot.link(filieresEmploi, {
          x1: "ETP médian par entreprise",
          x2: "ETP moyen par entreprise",
          y1: "Activité principale",
          y2: "Activité principale",
          stroke: "#94a3b8",
          strokeWidth: 2
        }),
        Plot.dot(tailleEntr, {
          x: "valeur",
          y: "activite",
          fill: "indicateur",
          r: 5.5,
          sort: { y: "-x" },
          tip: true
        })
      ]
    })
  )
);
```
  <p class="kpi-sous">En micro-algues et en pisciculture marine, quelques grandes structures tirent la moyenne bien au-dessus de la médiane.</p>
  </div>
</div>

---

<h2 class="titre-section">${icon("percent", { size: 20, color: "#2a9d8f" })} 3. Place des femmes dans les entreprises aquacoles (%)</h2>

```js
const colsFemmes = [
  { col: "Proportion de femmes parmi les dirigeants", label: "Dirigeants" },
  { col: "Proportion de femmes dans les ETP de l'entreprise", label: "Ensemble des ETP" },
  { col: "Proportion de femmes parmi les employés permanents", label: "Employés permanents" },
  { col: "Proportion de femmes parmi les employés occasionnels", label: "Employés occasionnels" }
];

const femmesLong = aqua.EMPLOI_PART_FEMMES.donnees.flatMap((d) =>
  colsFemmes.map((c) => ({
    activite: d["Activité principale"],
    categorie: c.label,
    pct: d[c.col]
  }))
);
```

<div class="card">
  <div class="card-head">
    <h3>Part des femmes selon le statut et l'activité principale</h3>
    ${csvButton(aqua.EMPLOI_PART_FEMMES, { couleur: "#2a9d8f" })}
  </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 320,
      marginLeft: 245,
      x: { label: "Part des femmes (%)", domain: [0, 75], grid: true },
      y: { label: null },
      color: {
        legend: true,
        domain: ["Dirigeants", "Ensemble des ETP", "Employés permanents", "Employés occasionnels"],
        range: ["#0b4f6c", "#2a9d8f", "#e9c46a", "#e76f51"]
      },
      marks: [
        Plot.ruleX([50], { stroke: "#cbd5e1", strokeDasharray: "4,4" }),
        Plot.dot(femmesLong, {
          x: "pct",
          y: "activite",
          fill: "categorie",
          r: 6,
          channels: {
            Activité: "activite",
            Catégorie: "categorie",
            "Part des femmes": (d) => `${d.pct} %`
          },
          tip: { format: { x: false, y: false, fill: false } }
        })
      ]
    })
  )
);
```

<details class="note-agreste">
  <summary>Note de lecture et source (part des femmes)</summary>
  <p>${aqua.EMPLOI_PART_FEMMES.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.EMPLOI_PART_FEMMES.meta.note ?? ""}</p>
  <p><strong>${aqua.EMPLOI_PART_FEMMES.meta.source ?? ""}</strong> — ${aqua.EMPLOI_PART_FEMMES.meta.champ ?? ""}</p>
</details>
</div>

---

<h2 class="titre-section">${icon("briefcase", { size: 20, color: "#0b4f6c" })} 4. Profil des dirigeants et projets de transmission à 5 ans</h2>

```js
const filieresDir = [
  "Conchyliculture et élevage de crustacés",
  "Pisciculture en eau douce hors étangs",
  "Pisciculture en étangs",
  "Pisciculture marine",
  "Culture d'algues et de cyanobactéries"
];

const filiereDir = view(
  Inputs.select(filieresDir, {
    label: "Activité principale",
    value: filieresDir[0]
  })
);
```

```js
const ageBrut = aqua.EMPLOI_DIRIGEANTS_AGE.donnees;
const ageIndet = ageBrut.find((d) => d["Classe d'âge"] === "Indéterminé")?.[filiereDir];
const ageTotal = ageBrut.find((d) => d["Classe d'âge"] === "Total")?.[filiereDir];
const ageData = ageBrut.filter(
  (d) =>
    d["Classe d'âge"] !== "Indéterminé" &&
    d["Classe d'âge"] !== "Total" &&
    typeof d[filiereDir] === "number"
);
const ageSecrets = ageBrut
  .filter((d) => d[filiereDir] === "s")
  .map((d) => d["Classe d'âge"]);

const diplomeData = aqua.EMPLOI_DIRIGEANTS_DIPLOME.donnees.filter(
  (d) => d["Diplôme"] !== "Total" && typeof d[filiereDir] === "number"
);

const regimeData = aqua.EMPLOI_DIRIGEANTS_REGIME.donnees.filter(
  (d) => d["Régime social"] !== "Total" && typeof d[filiereDir] === "number"
);

const transBrut = aqua.AQUA_PROJET_TRANSMISSION.donnees.filter(
  (d) => d["Projet de transmission"] !== "Total"
);
const transData = transBrut.filter((d) => typeof d[filiereDir] === "number");
const transSecrets = transBrut
  .filter((d) => d[filiereDir] === "s")
  .map((d) => d["Projet de transmission"]);
```

<div class="grid grid-cols-2">
  <div class="card">
    <div class="card-head">
      <h3>Pyramide des âges des dirigeants</h3>
      ${csvButton(aqua.EMPLOI_DIRIGEANTS_AGE)}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 290,
      marginLeft: 120,
      marginRight: 50,
      x: { label: "Nombre de dirigeants", grid: true },
      y: { label: null, domain: ageData.map((d) => d["Classe d'âge"]) },
      marks: [
        Plot.barX(ageData, {
          x: filiereDir,
          y: "Classe d'âge",
          fill: "#0b4f6c",
          tip: true
        }),
        Plot.text(ageData, {
          x: filiereDir,
          y: "Classe d'âge",
          text: (d) => fmt(d[filiereDir]),
          dx: 5,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">Hors ${fmt(ageIndet)} dirigeants d'âge indéterminé sur ${fmt(ageTotal)} au total.${ageSecrets.length > 0 ? ` Classes sous secret (s) : ${ageSecrets.join(", ")}.` : ""}</p>
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Niveau de diplôme des dirigeants</h3>
      ${csvButton(aqua.EMPLOI_DIRIGEANTS_DIPLOME, { couleur: "#2a9d8f" })}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 290,
      marginLeft: 165,
      marginRight: 50,
      x: { label: "Nombre de dirigeants", grid: true },
      y: { label: null, domain: diplomeData.map((d) => d["Diplôme"]) },
      marks: [
        Plot.barX(diplomeData, {
          x: filiereDir,
          y: "Diplôme",
          fill: "#2a9d8f",
          tip: true
        }),
        Plot.text(diplomeData, {
          x: filiereDir,
          y: "Diplôme",
          text: (d) => fmt(d[filiereDir]),
          dx: 5,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Régime social des dirigeants</h3>
      ${csvButton(aqua.EMPLOI_DIRIGEANTS_REGIME, { couleur: "#6a994e" })}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 240,
      marginLeft: 125,
      marginRight: 55,
      x: { label: "Nombre de dirigeants", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(regimeData, {
          x: filiereDir,
          y: "Régime social",
          fill: "#6a994e",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(regimeData, {
          x: filiereDir,
          y: "Régime social",
          text: (d) => fmt(d[filiereDir]),
          dx: 5,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Projet de transmission ou cessation dans les 5 ans</h3>
      ${csvButton(aqua.AQUA_PROJET_TRANSMISSION, { couleur: "#e76f51" })}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 240,
      marginLeft: 235,
      marginRight: 55,
      x: { label: "Nombre d'entreprises", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(transData, {
          x: filiereDir,
          y: "Projet de transmission",
          fill: "#e76f51",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(transData, {
          x: filiereDir,
          y: "Projet de transmission",
          text: (d) => fmt(d[filiereDir]),
          dx: 5,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">${transSecrets.length > 0 ? `Modalités sous secret statistique (s) : ${transSecrets.join(", ")}.` : "Source : Agreste — Enquête Aquaculture 2025."}</p>
  </div>
</div>