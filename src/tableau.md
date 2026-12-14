---
title: Explorateur des tableaux
toc: false
---

# Explorateur des 53 tableaux — Enquête Aquaculture 2025

```js
const aqua = await FileAttachment("data/aquaculture.json").json();
const codes = Object.keys(aqua);

const codeChoisi = view(
  Inputs.select(codes, {
    label: "Tableau à afficher",
    format: (k) => `${k} — ${aqua[k].titre}`
  })
);
```

```js
const tableau = aqua[codeChoisi];
```

### ${tableau.titre}

```js
if (tableau.uniteGlobale) {
  display(html`<p><em>Unité : ${tableau.uniteGlobale}</em></p>`);
}

const lignesFiltrees = view(
  Inputs.search(tableau.donnees, {
    placeholder: "Rechercher une espèce, une région, une tranche..."
  })
);
```

```js
display(
  Inputs.table(lignesFiltrees, {
    columns: tableau.colonnes,
    rows: 20
  })
);
```

<details class="note-agreste" open>
  <summary>Notes et source (${tableau.code})</summary>
  <p>${tableau.meta.lecture ?? ""}</p>
  <p style="white-space: pre-line;">${tableau.meta.note ?? ""}</p>
  <p><strong>${tableau.meta.source ?? ""}</strong> — ${tableau.meta.champ ?? ""}</p>
</details>