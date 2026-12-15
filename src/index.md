---
title: Vue d'ensemble
toc: false
---

```js
import { icon, kpiCard, csvButton } from "./components/icons.js";

const aqua = await FileAttachment("data/aquaculture.json").json();

const fmt = (n, dec = 0) =>
  typeof n === "number"
    ? n.toLocaleString("fr-FR", { maximumFractionDigits: dec })
    : "s (secret)";

const ventesToutes = aqua.AQUA_VENTES_PROD.donnees.find((d) => d["Espèce"] === "Toutes");
const emploiTotal = aqua.EMPLOI_GLOBAL.donnees.find((d) => d["Activité principale"] === "Total");
```

<h1 class="titre-page">${icon("waves", { size: 24, color: "#0b4f6c", badge: true })} Aquaculture en France — Chiffres clés 2025</h1>

<div class="grid grid-cols-4">
  ${kpiCard({
    titre: "Ventes finales (volume)",
    valeur: `${fmt(ventesToutes["Volume"])} t`,
    sous: "Tonnes poids vif",
    icone: "scale",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Valeur ventes finales",
    valeur: `${fmt(ventesToutes["Valeur"] / 1000, 1)} M€`,
    sous: `Prix moyen : ${fmt(ventesToutes["Prix unitaire"], 2)} €/kg`,
    icone: "euro",
    couleur: "#0b4f6c"
  })}
  ${kpiCard({
    titre: "Entreprises aquacoles",
    valeur: fmt(emploiTotal["Nombre d'entreprises"]),
    sous: `${fmt(ventesToutes["Entreprises avec des ventes à la consommation"])} avec ventes finales`,
    icone: "building",
    couleur: "#2a9d8f"
  })}
  ${kpiCard({
    titre: "Emploi total",
    valeur: `${fmt(emploiTotal["ETP"])} ETP`,
    sous: `${fmt(emploiTotal["Effectif total"])} personnes (${fmt(emploiTotal["Effectif permanent"])} perm.)`,
    icone: "users",
    couleur: "#6a994e"
  })}
</div>

---

<h2 class="titre-section">${icon("chart", { size: 20, color: "#0b4f6c" })} Ventes finales par espèce</h2>

```js
const indicateurs = [
  { col: "Valeur", label: "Valeur (en milliers d'euros)", dec: 0 },
  { col: "Volume", label: "Volume (en tonnes poids vif)", dec: 0 },
  { col: "Prix unitaire", label: "Prix moyen unitaire (en €/kg)", dec: 2 }
];

const metrique = view(
  Inputs.radio(indicateurs, {
    label: "Indicateur affiché",
    value: indicateurs[0],
    format: (d) => d.col
  })
);
```

```js
let filiereCourante = "";
const especes = [];
for (const ligne of aqua.AQUA_VENTES_PROD.donnees) {
  if (ligne["Espèce"] === "Toutes") continue;
  if (!ligne._sousCategorie) {
    filiereCourante = ligne["Espèce"];
  } else {
    especes.push({ ...ligne, filiere: filiereCourante });
  }
}
```

<div class="card">
  <div class="card-head">
    <h3>Ventes finales des produits de l'aquaculture — ${metrique.col}</h3>
    ${csvButton(aqua.AQUA_VENTES_PROD)}
  </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      marginLeft: 270,
      marginRight: 75,
      x: { label: metrique.label, grid: true },
      y: { label: null },
      color: {
        legend: true,
        domain: [
          "Coquillages et crustacés",
          "Poissons",
          "Culture d'algues et de cyanobactéries"
        ],
        range: ["#0b4f6c", "#2a9d8f", "#6a994e"]
      },
      marks: [
        Plot.barX(especes, {
          x: metrique.col,
          y: "Espèce",
          fill: "filiere",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(especes, {
          x: metrique.col,
          y: "Espèce",
          text: (d) => fmt(d[metrique.col], metrique.dec),
          dx: 6,
          textAnchor: "start",
          fill: "currentColor"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```

<details class="note-agreste">
  <summary>Note de lecture et méthodologie Agreste</summary>
  <p>${aqua.AQUA_VENTES_PROD.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.AQUA_VENTES_PROD.meta.note ?? ""}</p>
  <p><strong>${aqua.AQUA_VENTES_PROD.meta.source ?? ""}</strong> — ${aqua.AQUA_VENTES_PROD.meta.champ ?? ""}</p>
</details>
</div>

---

<h2 class="titre-section">${icon("users", { size: 20, color: "#0b4f6c" })} Emploi par activité principale (ETP)</h2>

```js
const emploiFilieres = aqua.EMPLOI_GLOBAL.donnees.filter(
  (d) => d["Activité principale"] !== "Total"
);
```

<div class="card">
  <div class="card-head">
    <h3>Équivalents temps plein (ETP) par filière</h3>
    ${csvButton(aqua.EMPLOI_GLOBAL)}
  </div>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      marginLeft: 250,
      marginRight: 75,
      x: { label: "Équivalents temps plein (ETP)", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(emploiFilieres, {
          x: "ETP",
          y: "Activité principale",
          fill: "#0b4f6c",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(emploiFilieres, {
          x: "ETP",
          y: "Activité principale",
          text: (d) => `${fmt(d["ETP"])} ETP`,
          dx: 6,
          textAnchor: "start",
          fill: "currentColor"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```

</div>