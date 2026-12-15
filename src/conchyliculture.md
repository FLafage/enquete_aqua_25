---
title: Conchyliculture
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

const conchVentes = aqua.AQUA_VENTES_PROD.donnees.find((d) => d["Espèce"] === "Coquillages et crustacés");
const huitresVentes = aqua.AQUA_VENTES_PROD.donnees.find((d) => d["Espèce"] === "Huîtres");
const moulesVentes = aqua.AQUA_VENTES_PROD.donnees.find((d) => d["Espèce"] === "Moules");
const conchEmploi = aqua.EMPLOI_GLOBAL.donnees.find(
  (d) => d["Activité principale"] === "Conchyliculture et élevage de crustacés"
);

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

<h1 class="titre-page">${icon("shell", { size: 24, color: "#0b4f6c", badge: true })} Conchyliculture et élevage de crustacés en 2025</h1>

<div class="grid grid-cols-4">
  ${kpiCard({
    titre: "Ventes finales (volume)",
    valeur: `${fmt(conchVentes["Volume"])} t`,
    sous: `Huîtres : ${fmt(huitresVentes["Volume"])} t · Moules : ${fmt(moulesVentes["Volume"])} t`,
    icone: "scale",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Valeur ventes finales",
    valeur: `${fmt(conchVentes["Valeur"] / 1000, 1)} M€`,
    sous: `Prix moyen : ${fmt(conchVentes["Prix unitaire"], 2)} €/kg`,
    icone: "euro",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Entreprises conchylicoles",
    valeur: fmt(conchEmploi["Nombre d'entreprises"]),
    sous: `${fmt(conchVentes["Entreprises avec des ventes à la consommation"])} avec ventes finales`,
    icone: "building",
    couleur: "#2a9d8f"
  })}
  ${kpiCard({
    titre: "Emploi conchylicole",
    valeur: `${fmt(conchEmploi["ETP"])} ETP`,
    sous: `${fmt(conchEmploi["Effectif total"])} personnes (${fmt(conchEmploi["ETP moyen par entreprise"], 2)} ETP/entr.)`,
    icone: "users",
    couleur: "#6a994e"
  })}
</div>

---

<h2 class="titre-section">${icon("map", { size: 20, color: "#0b4f6c" })} 1. Carte des ventes par bassin conchylicole (stade adulte)</h2>

```js
const espece = view(
  Inputs.radio(["Huîtres", "Moules", "Autres coquillages"], {
    label: "Espèce",
    value: "Huîtres"
  })
);

const destination = view(
  Inputs.radio(["Consommateur", "Autre conchyliculteur"], {
    label: "Destination",
    value: "Consommateur"
  })
);

const optionsMetrique = [
  { col: "Valeur", label: "Valeur (k€)", dec: 0 },
  { col: "Volume", label: "Volume (tonnes)", dec: 0 },
  { col: "Entreprises avec des ventes", label: "Entreprises", dec: 0 }
];

const metrique = view(
  Inputs.radio(optionsMetrique, {
    label: "Taille des cercles",
    format: (d) => d.label,
    value: optionsMetrique[0]
  })
);
```

```js
const donneesCarte = Object.entries(coordsBassins).map(([bassin, coords]) => {
  const ligne = aqua.CONCH_VENTES_REGION_CONCH.donnees.find(
    (d) =>
      d["Région conchylicole"] === bassin &&
      d["Espèce"] === espece &&
      d["Stade d'élevage"] === "Adulte" &&
      d["Destination"] === destination
  );
  const brut = ligne ? ligne[metrique.col] : null;
  const estSecret = brut === "s";
  const valNum = typeof brut === "number" ? brut : null;
  return {
    bassin,
    ...coords,
    valeur: valNum,
    estSecret,
    prix: ligne ? ligne["Prix moyen"] : null,
    entreprises: ligne ? ligne["Entreprises avec des ventes"] : null
  };
});

const pointsValides = donneesCarte.filter((d) => d.valeur !== null);
const pointsSecrets = donneesCarte.filter((d) => d.estSecret);
```

<div class="grid grid-cols-2">
  <div class="card">
    <div class="card-head">
      <h3>Carte côtière (${espece} — ${destination})</h3>
      ${csvButton(aqua.CONCH_VENTES_REGION_CONCH)}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 460,
      projection: {
        type: "conic-conformal",
        parallels: [44, 49],
        rotate: [-3, 0],
        domain: regions
      },
      r: { range: [5, 34] },
      marks: [
        Plot.geo(regions, {
          fill: "#f1f5f9",
          stroke: "#cbd5e1",
          strokeWidth: 0.8
        }),
        Plot.dot(pointsValides, {
          x: "lon",
          y: "lat",
          r: "valeur",
          fill: "#0b4f6c",
          fillOpacity: 0.65,
          stroke: "#0b4f6c",
          strokeWidth: 1.5,
          channels: {
            Bassin: "bassin",
            [metrique.label]: (d) => fmt(d.valeur, metrique.dec),
            "Prix moyen (€/kg)": (d) => fmt(d.prix, 2),
            Entreprises: (d) => fmt(d.entreprises)
          },
          tip: { format: { x: false, y: false, r: false } }
        }),
        Plot.dot(pointsSecrets, {
          x: "lon",
          y: "lat",
          r: 6,
          symbol: "times",
          stroke: "#64748b",
          strokeWidth: 2,
          channels: {
            Bassin: "bassin",
            Statut: () => "Secret statistique (s)"
          },
          tip: { format: { x: false, y: false } }
        }),
        Plot.text(donneesCarte.filter((d) => d.valeur !== null || d.estSecret), {
          x: "lon",
          y: "lat",
          text: "bassin",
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
```
  <p class="kpi-sous">Les croix grises (×) signalent les bassins soumis au secret statistique (<code>s</code>).</p>
  </div>

  <div class="card">
    <div class="card-head">
      <h3>Classement des bassins (${espece} — ${destination})</h3>
      ${csvButton(aqua.CONCH_VENTES_REGION_CONCH)}
    </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 360,
      marginLeft: 155,
      marginRight: 75,
      x: { label: metrique.label, grid: true },
      y: { label: null },
      marks: [
        Plot.barX(pointsValides, {
          x: "valeur",
          y: "bassin",
          fill: "#0b4f6c",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(pointsValides, {
          x: "valeur",
          y: "bassin",
          text: (d) => fmt(d.valeur, metrique.dec),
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
  <summary>Note de lecture et source (ventes par région conchylicole)</summary>
  <p>${aqua.CONCH_VENTES_REGION_CONCH.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.CONCH_VENTES_REGION_CONCH.meta.note ?? ""}</p>
  <p><strong>${aqua.CONCH_VENTES_REGION_CONCH.meta.source ?? ""}</strong> — ${aqua.CONCH_VENTES_REGION_CONCH.meta.champ ?? ""}</p>
</details>

---

<h2 class="titre-section">${icon("trending", { size: 20, color: "#0b4f6c" })} 2. Évolution du captage de naissains (2018–2024)</h2>

```js
const optionsCaptage = [
  { col: "Volume", label: "Volume capté (tonnes)" },
  { col: "Valeur", label: "Valeur (k€)" },
  { col: "Prix moyen", label: "Prix moyen (€/kg)" }
];

const varCaptage = view(
  Inputs.radio(optionsCaptage, {
    label: "Série affichée",
    format: (d) => d.label,
    value: optionsCaptage[0]
  })
);
```

```js
const serieCaptage = aqua.CONCH_CAPTAGE_HISTORIQUE.donnees.filter(
  (d) => typeof d[varCaptage.col] === "number"
);
```

<div class="card">
  <div class="card-head">
    <h3>Naissains de captage (2018–2024) — ${varCaptage.label}</h3>
    ${csvButton(aqua.CONCH_CAPTAGE_HISTORIQUE)}
  </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 320,
      x: { label: "Année", tickFormat: "d" },
      y: { label: varCaptage.label, grid: true, zero: true },
      color: {
        legend: true,
        domain: ["Huîtres", "Moules"],
        range: ["#0b4f6c", "#2a9d8f"]
      },
      marks: [
        Plot.lineY(serieCaptage, {
          x: "Année",
          y: varCaptage.col,
          stroke: "Espèce",
          strokeWidth: 2.5
        }),
        Plot.dot(serieCaptage, {
          x: "Année",
          y: varCaptage.col,
          fill: "Espèce",
          r: 4,
          tip: true
        })
      ]
    })
  )
);
```

<details class="note-agreste">
  <summary>Note de lecture et source (captage 2018–2024)</summary>
  <p>${aqua.CONCH_CAPTAGE_HISTORIQUE.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.CONCH_CAPTAGE_HISTORIQUE.meta.note ?? ""}</p>
  <p><strong>${aqua.CONCH_CAPTAGE_HISTORIQUE.meta.source ?? ""}</strong> — ${aqua.CONCH_CAPTAGE_HISTORIQUE.meta.champ ?? ""}</p>
</details>
</div>

---

<h2 class="titre-section">${icon("alert", { size: 20, color: "#e76f51" })} 3. Événements exceptionnels déclarés par bassin (% d'entreprises)</h2>

```js
const colonnesAleas = aqua.CONCH_EVENEMENTS_EXCEP.colonnes.filter(
  (c) =>
    c !== "Région conchylicole du siège de l'entreprise" &&
    c !== "Pas d'évènement exceptionnel"
);

const matriceAleas = [];
for (const ligne of aqua.CONCH_EVENEMENTS_EXCEP.donnees) {
  const bassin = ligne["Région conchylicole du siège de l'entreprise"];
  if (bassin === "Hors conchyliculture") continue;
  for (const alea of colonnesAleas) {
    const val = ligne[alea];
    matriceAleas.push({
      bassin,
      alea: alea.length > 26 ? alea.slice(0, 25) + "…" : alea,
      aleaComplet: alea,
      pct: typeof val === "number" ? val : null,
      brut: val
    });
  }
}
```

<div class="card">
  <div class="card-head">
    <h3>Matrice des événements exceptionnels par bassin</h3>
    ${csvButton(aqua.CONCH_EVENEMENTS_EXCEP, { couleur: "#e76f51" })}
  </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 340,
      marginLeft: 160,
      marginBottom: 95,
      x: { label: null, tickRotate: -28 },
      y: { label: null },
      color: {
        scheme: "YlOrRd",
        legend: true,
        label: "% d'entreprises concernées",
        unknown: "#e2e8f0"
      },
      marks: [
        Plot.cell(matriceAleas, {
          x: "alea",
          y: "bassin",
          fill: "pct",
          inset: 1.5,
          channels: {
            Bassin: "bassin",
            Événement: "aleaComplet",
            "Part (%)": (d) =>
              d.brut === "s" ? "Secret statistique (s)" : `${d.brut} %`
          },
          tip: { format: { x: false, y: false, fill: false } }
        }),
        Plot.text(matriceAleas, {
          x: "alea",
          y: "bassin",
          text: (d) => (d.brut === "s" ? "s" : `${d.brut}`),
          fill: (d) => (d.pct >= 15 ? "white" : "#0f172a"),
          fontSize: 11
        })
      ]
    })
  )
);
```

<details class="note-agreste">
  <summary>Note de lecture et source (événements exceptionnels)</summary>
  <p>${aqua.CONCH_EVENEMENTS_EXCEP.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.CONCH_EVENEMENTS_EXCEP.meta.note ?? ""}</p>
  <p><strong>${aqua.CONCH_EVENEMENTS_EXCEP.meta.source ?? ""}</strong> — ${aqua.CONCH_EVENEMENTS_EXCEP.meta.champ ?? ""}</p>
</details>
</div>