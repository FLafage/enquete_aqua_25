---
title: Algoculture
toc: false
---

# Culture d'algues et de cyanobactéries en 2025

```js
const aqua = await FileAttachment("data/aquaculture.json").json();
const regions = await FileAttachment("data/regions.geojson").json();

const fmt = (n, dec = 0) =>
  typeof n === "number"
    ? n.toLocaleString("fr-FR", { maximumFractionDigits: dec })
    : "s (secret)";

const prodEnsemble = aqua.ALGO_PROD_ADULTE.donnees.find((d) => d["Espèce"] === "Ensemble");
const prodSpiru = aqua.ALGO_PROD_ADULTE.donnees.find((d) => d["Espèce"] === "Spiruline");
const prodMacro = aqua.ALGO_PROD_ADULTE.donnees.find((d) => d["Espèce"] === "Macro-algues");
const prodMicro = aqua.ALGO_PROD_ADULTE.donnees.find((d) => d["Espèce"] === "Micro-algues");
```

<div class="grid grid-cols-4">
  <div class="card">
    <h2>Production totale</h2>
    <div class="kpi-valeur">${fmt(prodEnsemble["Volume"], 1)} t</div>
    <div class="kpi-sous">Tonnes poids vif (hors semences)</div>
  </div>
  <div class="card">
    <h2>Chiffre d'affaires</h2>
    <div class="kpi-valeur">${fmt(prodEnsemble["Valeur"] / 1000, 2)} M€</div>
    <div class="kpi-sous">Dont ${fmt(prodSpiru["Valeur"])} k€ en spiruline (${fmt((prodSpiru["Valeur"] / prodEnsemble["Valeur"]) * 100, 0)} %)</div>
  </div>
  <div class="card">
    <h2>Entreprises productrices</h2>
    <div class="kpi-valeur">${fmt(prodEnsemble["Entreprises productrices"])}</div>
    <div class="kpi-sous">${fmt(prodSpiru["Entreprises productrices"])} spiruline · ${fmt(prodMacro["Entreprises productrices"])} macro · ${fmt(prodMicro["Entreprises productrices"])} micro</div>
  </div>
  <div class="card">
    <h2>Prix moyen pondéré</h2>
    <div class="kpi-valeur">${fmt(prodEnsemble["Prix moyen"], 1)} €/kg</div>
    <div class="kpi-sous">Macro : ${fmt(prodMacro["Prix moyen"], 2)} € · Spiru. : ${fmt(prodSpiru["Prix moyen"], 2)} € · Micro : ${fmt(prodMicro["Prix moyen"], 2)} €</div>
  </div>
</div>

---

## 1. Implantation régionale de la spiruline

```js
const optionsSpiru = [
  { col: "Valeur", label: "Valeur (k€)", dec: 0 },
  { col: "Volume", label: "Volume (tonnes poids vif)", dec: 1 },
  { col: "Entreprises productrices", label: "Entreprises productrices", dec: 0 }
];

const metriqueSpiru = view(
  Inputs.radio(optionsSpiru, {
    label: "Indicateur affiché",
    format: (d) => d.label,
    value: optionsSpiru[0]
  })
);
```

```js
const spiruReg = aqua.ALGO_PROD_ADULTE_REG.donnees.filter(
  (d) => d["Espèce"] === "Spiruline"
);
const spiruMap = new Map(spiruReg.map((d) => [d["Région"], d]));
const spiruRegroupe = spiruMap.get("Centre-Val de Loire + La Réunion");
const macroReg = aqua.ALGO_PROD_ADULTE_REG.donnees.filter(
  (d) => d["Espèce"] === "Macro-algues"
);
```

<div class="grid grid-cols-2">
  <div class="card">

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 440,
      projection: {
        type: "conic-conformal",
        parallels: [44, 49],
        rotate: [-3, 0],
        domain: regions
      },
      color: {
        scheme: "YlGn",
        legend: true,
        label: metriqueSpiru.label,
        unknown: "#e2e8f0"
      },
      marks: [
        Plot.geo(regions.features, {
          fill: (f) => {
            const r = spiruMap.get(f.properties.nom);
            return r && typeof r[metriqueSpiru.col] === "number"
              ? r[metriqueSpiru.col]
              : null;
          },
          stroke: "#ffffff",
          strokeWidth: 1,
          channels: {
            Région: (f) => f.properties.nom,
            [metriqueSpiru.label]: (f) => {
              const r = spiruMap.get(f.properties.nom);
              if (r) return fmt(r[metriqueSpiru.col], metriqueSpiru.dec);
              if (f.properties.nom === "Centre-Val de Loire")
                return "Regroupée avec La Réunion";
              return "Absence de données";
            },
            "Prix moyen (€/kg)": (f) => {
              const r = spiruMap.get(f.properties.nom);
              return r ? fmt(r["Prix moyen"], 2) : "—";
            }
          },
          tip: { format: { fill: false } }
        })
      ]
    })
  )
);
```
  <p class="kpi-sous">
    <strong>Regroupement statistique :</strong> Centre-Val de Loire + La Réunion totalisent ${fmt(spiruRegroupe["Valeur"])} k€ (${fmt(spiruRegroupe["Volume"], 2)} t, ${fmt(spiruRegroupe["Entreprises productrices"])} entreprises).<br/>
    <strong>Macro-algues :</strong> concentrées sur Bretagne + Pays de la Loire (${fmt(macroReg[0]["Volume"], 1)} t, ${fmt(macroReg[0]["Valeur"])} k€) et Nouvelle-Aquitaine (${fmt(macroReg[1]["Volume"], 1)} t, ${fmt(macroReg[1]["Valeur"])} k€). Les données régionales de micro-algues sont sous secret (<code>s</code>).
  </p>
  </div>

  <div class="card">
    <h3>Classement régional — Spiruline (${metriqueSpiru.label})</h3>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 410,
      marginLeft: 215,
      marginRight: 65,
      x: { label: metriqueSpiru.label, grid: true },
      y: { label: null },
      marks: [
        Plot.barX(spiruReg, {
          x: metriqueSpiru.col,
          y: "Région",
          fill: "#6a994e",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(spiruReg, {
          x: metriqueSpiru.col,
          y: "Région",
          text: (d) => fmt(d[metriqueSpiru.col], metriqueSpiru.dec),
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
  <summary>Note de lecture et source (ventes régionales d'algues)</summary>
  <p>${aqua.ALGO_PROD_ADULTE_REG.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${aqua.ALGO_PROD_ADULTE_REG.meta.note ?? ""}</p>
  <p><strong>${aqua.ALGO_PROD_ADULTE_REG.meta.source ?? ""}</strong> — ${aqua.ALGO_PROD_ADULTE_REG.meta.champ ?? ""}</p>
</details>

---

## 2. Débouchés et modes de conditionnement (CA en k€)

```js
const especeAlgo = view(
  Inputs.radio(["Spiruline", "Macro-algues", "Micro-algues"], {
    label: "Filière algocole",
    value: "Spiruline"
  })
);
```

```js
// Destinations détaillées (sous-catégories)
const destAlgoBrut = aqua.ALGO_CA_DESTI_VENTES.donnees.filter(
  (d) => d._sousCategorie && d["Destination des ventes"] !== "Ensemble"
);
const destAlgoValides = destAlgoBrut.filter(
  (d) => typeof d[especeAlgo] === "number" && d[especeAlgo] > 0
);
const destAlgoSecrets = destAlgoBrut
  .filter((d) => d[especeAlgo] === "s")
  .map((d) => d["Destination des ventes"]);

// Conditionnement / transformation
const condiBrut = aqua.ALGO_CA_CONDI_TRANSFO.donnees.filter(
  (d) => d["Mode de conditionnement / transformation"] !== "Ensemble"
);
const condiValides = condiBrut.filter(
  (d) => typeof d[especeAlgo] === "number" && d[especeAlgo] > 0
);
const condiSecrets = condiBrut
  .filter((d) => d[especeAlgo] === "s")
  .map((d) => d["Mode de conditionnement / transformation"]);
```

<div class="grid grid-cols-2">
  <div class="card">
    <h3>Destination des ventes — ${especeAlgo}</h3>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 310,
      marginLeft: 235,
      marginRight: 65,
      x: { label: "Chiffre d'affaires (k€)", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(destAlgoValides, {
          x: especeAlgo,
          y: "Destination des ventes",
          fill: "#0b4f6c",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(destAlgoValides, {
          x: especeAlgo,
          y: "Destination des ventes",
          text: (d) => `${fmt(d[especeAlgo])} k€`,
          dx: 6,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">${destAlgoSecrets.length > 0 ? `Postes sous secret statistique (s) : ${destAlgoSecrets.join(", ")}.` : "Aucun poste sous secret statistique."}</p>
  </div>

  <div class="card">
    <h3>Conditionnement / transformation — ${especeAlgo}</h3>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 310,
      marginLeft: 130,
      marginRight: 65,
      x: { label: "Chiffre d'affaires (k€)", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(condiValides, {
          x: especeAlgo,
          y: "Mode de conditionnement / transformation",
          fill: "#2a9d8f",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(condiValides, {
          x: especeAlgo,
          y: "Mode de conditionnement / transformation",
          text: (d) => `${fmt(d[especeAlgo])} k€`,
          dx: 6,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">${condiSecrets.length > 0 ? `Postes sous secret statistique (s) : ${condiSecrets.join(", ")}.` : "Aucun poste sous secret statistique."}</p>
  </div>
</div>

---

## 3. Labels de qualité et événements exceptionnels

```js
const labelsLong = [];
for (const l of aqua.ALGO_VENTES_LABELS.donnees) {
  for (const lab of ["Agriculture biologique", "Ecocert"]) {
    if (typeof l[lab] === "number") {
      labelsLong.push({ espece: l["Espèce"], label: lab, pct: l[lab] });
    }
  }
}

const aleasSpiru = aqua.ALGO_EVENEMENTS_EXCEP.donnees
  .filter(
    (d) =>
      d["Évènements exceptionnels"] !== "Pas d'évènement exceptionnel" &&
      typeof d["Spiruline"] === "number"
  );
```

<div class="grid grid-cols-2">
  <div class="card">
    <h3>Part des ventes en valeur sous label (%)</h3>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 280,
      y: { label: "% des ventes en valeur", domain: [0, 100], grid: true },
      fx: { label: null },
      x: { label: null, axis: null },
      color: {
        legend: true,
        domain: ["Agriculture biologique", "Ecocert"],
        range: ["#6a994e", "#2a9d8f"]
      },
      marks: [
        Plot.barY(labelsLong, {
          fx: "espece",
          x: "label",
          y: "pct",
          fill: "label",
          tip: true
        }),
        Plot.text(labelsLong, {
          fx: "espece",
          x: "label",
          y: "pct",
          text: (d) => `${d.pct} %`,
          dy: -8
        }),
        Plot.ruleY([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">Les labels peuvent se cumuler (une même production pouvant être à la fois AB et Ecocert). Micro-algues : sous secret statistique (<code>s</code>).</p>
  </div>

  <div class="card">
    <h3>Événements exceptionnels déclarés en spiruline (% d'entreprises)</h3>

```js
display(
  resize((width) =>
    Plot.plot({
      width,
      height: 280,
      marginLeft: 230,
      marginRight: 45,
      x: { label: "% d'entreprises de spiruline", grid: true },
      y: { label: null },
      marks: [
        Plot.barX(aleasSpiru, {
          x: "Spiruline",
          y: "Évènements exceptionnels",
          fill: "#e76f51",
          sort: { y: "-x" },
          tip: true
        }),
        Plot.text(aleasSpiru, {
          x: "Spiruline",
          y: "Évènements exceptionnels",
          text: (d) => `${d["Spiruline"]} %`,
          dx: 6,
          textAnchor: "start"
        }),
        Plot.ruleX([0])
      ]
    })
  )
);
```
  <p class="kpi-sous">74 % des producteurs de spiruline déclarent n'avoir subi aucun événement exceptionnel en 2025.</p>
  </div>
</div>