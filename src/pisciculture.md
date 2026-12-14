---
title: Pisciculture
toc: false
---

# Pisciculture en 2025

```js
const aqua = await FileAttachment("data/aquaculture.json").json();
const regions = await FileAttachment("data/regions.geojson").json();

const fmt = (n, dec = 0) =>
  typeof n === "number"
    ? n.toLocaleString("fr-FR", { maximumFractionDigits: dec })
    : "s (secret)";
```

## 1. Chiffre d'affaires régional de la pisciculture

```js
const caParRegion = new Map(
  aqua.PISCI_CA_REGION.donnees
    .filter((d) => d["Région du siège de l'entreprise"] !== "Total")
    .map((d) => [d["Région du siège de l'entreprise"], d])
);

const drom = ["Martinique", "Guadeloupe", "La Réunion"].map((nom) => ({
  nom,
  ...(caParRegion.get(nom) ?? {})
}));
```

<div class="grid grid-cols-2">
  <div class="card">

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 450,
      projection: {
        type: "conic-conformal",
        parallels: [44, 49],
        rotate: [-3, 0],
        domain: regions
      },
      color: {
        type: "sqrt",
        scheme: "GnBu",
        legend: true,
        label: "Chiffre d'affaires (en milliers d'euros)",
        unknown: "#e2e8f0"
      },
      marks: [
        Plot.geo(regions.features, {
          fill: (f) => {
            const r = caParRegion.get(f.properties.nom);
            return r && typeof r["Valeur"] === "number" ? r["Valeur"] : null;
          },
          stroke: "#ffffff",
          strokeWidth: 1,
          channels: {
            Région: (f) => f.properties.nom,
            "Chiffre d'affaires (k€)": (f) => {
              const r = caParRegion.get(f.properties.nom);
              return r ? fmt(r["Valeur"]) : "n.d.";
            },
            "Entreprises productrices": (f) => {
              const r = caParRegion.get(f.properties.nom);
              return r ? fmt(r["Entreprises productrices"]) : "n.d.";
            }
          },
          tip: { format: { fill: false } }
        })
      ]
    })
  )
);
```
  <p class="kpi-sous">Les régions grisées (Corse) sont couvertes par le secret statistique (<code>s</code>).<br/>
  <strong>DROM :</strong> ${drom.map((d) => `${d.nom} : ${d["Valeur"] === "s" ? "s" : fmt(d["Valeur"]) + " k€"} (${fmt(d["Entreprises productrices"])} entr.)`).join(" · ")}</p>
  </div>

  <div class="card">
    <h3>Top des régions productrices (k€)</h3>

```js
const topRegions = aqua.PISCI_CA_REGION.donnees
  .filter(
    (d) =>
      d["Région du siège de l'entreprise"] !== "Total" &&
      typeof d["Valeur"] === "number"
  );

display(
  resize((width) =>
    Plot.plot({
      width,
      height: 400,
      marginLeft: 175,
      marginRight: 75,
      x: { label: "Chiffre d'affaires (k€)", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(topRegions, {
          x: "Valeur",
          y: "Région du siège de l'entreprise",
          fill: "#2a9d8f",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(topRegions, {
          x: "Valeur",
          y: "Région du siège de l'entreprise",
          text: (d) => `${fmt(d["Valeur"])} k€`,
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

---

## 2. Production par espèce et destination

```js
const optionsDest = [
  { col: "Valeur", label: "Valeur (k€)" },
  { col: "Volume", label: "Volume (tonnes)" }
];

const metriqueDest = view(
  Inputs.radio(optionsDest, {
    label: "Indicateur",
    format: (d) => d.label,
    value: optionsDest[0]
  })
);
```

```js
const destData = aqua.PISCI_VENTES_DESTINATION.donnees.filter(
  (d) => typeof d[metriqueDest.col] === "number"
);
```

<div class="card">

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 330,
      marginLeft: 270,
      x: { label: metriqueDest.label, grid: true },
      y: { label: null },
      color: {
        legend: true,
        range: ["#0b4f6c", "#2a9d8f", "#e9c46a", "#e76f51", "#6c757d"]
      },
      marks: [
        Plot.barX(destData, {
          x: metriqueDest.col,
          y: "Espèce",
          fill: "Destination",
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

---

## 3. Dispersion régionale des prix de la truite arc-en-ciel portion (- 500 g)

```js
const optionsStade = [
  { code: "PISCI_PRIX_TAC_VIVANTES", label: "Vivante (sortie bassin)" },
  { code: "PISCI_PRIX_TAC_ABATTU", label: "Abattue / éviscérée" }
];

const stadePrix = view(
  Inputs.radio(optionsStade, {
    label: "Présentation",
    format: (d) => d.label,
    value: optionsStade[0]
  })
);
```

```js
const prixTac = aqua[stadePrix.code].donnees.map((d) => ({
  region: d["Région du siège de l'entreprise"],
  n: d["Nombre d'entreprises"],
  d10: d["10 % des entreprises ont un prix inférieur à"],
  q1: d["25 % des entreprises ont un prix inférieur à"],
  med: d["Médiane : la moitié des entreprises ont un prix inférieur à"],
  q3: d["25 % des entreprises ont un prix supérieur à"],
  d90: d["10 % des entreprises ont un prix supérieur à"]
}));
```

<div class="card">

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 360,
      marginLeft: 265,
      x: { label: "Prix de vente (€/kg) — Trait fin : D10–D90 | Barre épaisse : Q1–Q3 | Point : Médiane", grid: true },
      y: { label: null },
      marks: [
        Plot.link(prixTac, {
          x1: "d10",
          x2: "d90",
          y1: "region",
          y2: "region",
          stroke: "#94a3b8",
          strokeWidth: 2
        }),
        Plot.link(prixTac, {
          x1: "q1",
          x2: "q3",
          y1: "region",
          y2: "region",
          stroke: "#0b4f6c",
          strokeWidth: 8,
          strokeLinecap: "round"
        }),
        Plot.dot(prixTac, {
          x: "med",
          y: "region",
          fill: "#e76f51",
          stroke: "white",
          strokeWidth: 1.5,
          r: 5.5,
          sort: { y: "-x" },
          channels: {
            Région: "region",
            Entreprises: "n",
            "D10 (€/kg)": "d10",
            "Q1 (€/kg)": "q1",
            "Médiane (€/kg)": "med",
            "Q3 (€/kg)": "q3",
            "D90 (€/kg)": "d90"
          },
          tip: { format: { x: false, y: false } }
        })
      ]
    })
  )
);
```

</div>