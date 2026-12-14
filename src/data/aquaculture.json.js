import { readFileSync } from "node:fs";
import XLSX from "xlsx";

const fichier = new URL("./cd2026-12_Aquaculture2025.xlsx", import.meta.url);
const classeur = XLSX.read(readFileSync(fichier));

const resultat = {};

for (const nomFeuille of classeur.SheetNames) {
  if (nomFeuille === "SOMMAIRE") continue;

  const feuille = classeur.Sheets[nomFeuille];
  const lignes = XLSX.utils.sheet_to_json(feuille, { header: 1, defval: null });

  // Propagation des cellules fusionnées uniquement dans le corps du tableau (à partir de la ligne 5)
  for (const m of feuille["!merges"] ?? []) {
    if (m.s.r < 4) continue;
    const valeur = lignes[m.s.r]?.[m.s.c] ?? null;
    for (let r = m.s.r; r <= m.e.r; r++) {
      for (let c = m.s.c; c <= m.e.c; c++) {
        if (lignes[r]) lignes[r][c] = valeur;
      }
    }
  }

  const titre = String(lignes[0]?.[0] ?? nomFeuille).trim();

  // Détection des 2 structures présentes dans le classeur Agreste
  const l2NonVides = (lignes[2] ?? []).filter((c) => c !== null && String(c).trim() !== "");
  const estUniteGlobale =
    l2NonVides.length === 1 && String(l2NonVides[0]).trim().startsWith("en ");

  let colonnes = [];
  let unites = {};
  let uniteGlobale = null;

  if (estUniteGlobale) {
    uniteGlobale = String(l2NonVides[0]).trim();
    colonnes = (lignes[3] ?? [])
      .map((c) => (c === null ? "" : String(c).trim()))
      .filter(Boolean);
  } else {
    colonnes = (lignes[2] ?? [])
      .map((c) => (c === null ? "" : String(c).trim()))
      .filter(Boolean);
    colonnes.forEach((col, i) => {
      const u = lignes[3]?.[i];
      if (u !== null && String(u).trim() !== "") {
        unites[col] = String(u).trim();
      }
    });
  }

  const donnees = [];
  const meta = { lecture: null, note: null, source: null, champ: null };
  let finTableau = false;

  for (const ligne of lignes.slice(4)) {
    const valeurs = ligne.slice(0, colonnes.length);
    const estVide = valeurs.every((c) => c === null || String(c).trim() === "");
    const premiereCellule = ligne[0] === null ? "" : String(ligne[0]);
    const premiereNettoyee = premiereCellule.trim();

    if (estVide) {
      finTableau = true;
      continue;
    }

    if (
      finTableau ||
      /^(Lecture|Note|Source|Champ)\s*:/.test(premiereNettoyee)
    ) {
      if (premiereNettoyee.startsWith("Lecture")) meta.lecture = premiereNettoyee;
      else if (premiereNettoyee.startsWith("Note")) meta.note = premiereNettoyee;
      else if (premiereNettoyee.startsWith("Source")) meta.source = premiereNettoyee;
      else if (premiereNettoyee.startsWith("Champ")) meta.champ = premiereNettoyee;
      continue;
    }

    const objet = { _sousCategorie: /^\s+/.test(premiereCellule) };
    colonnes.forEach((col, i) => {
      const val = ligne[i];
      if (typeof val === "number") {
        objet[col] = val;
      } else if (val === null) {
        objet[col] = null;
      } else {
        objet[col] = String(val).trim();
      }
    });
    donnees.push(objet);
  }

  resultat[nomFeuille] = {
    code: nomFeuille,
    titre,
    colonnes,
    uniteGlobale,
    unites,
    donnees,
    meta
  };
}

process.stdout.write(JSON.stringify(resultat));