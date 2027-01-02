/* ══ LE JETON D'ÉQUIPEMENT ET SES QUATRE MARQUES ═══════════════════════════════

   🔴 CE GARDE EXISTE À CAUSE D'UNE SOIRÉE PRÉCISE — le 2026-09-17. La bande des
   marques valait 10 dans `shell.css` pendant que les marques en demandaient 12 :
   elles se recouvraient de 2 avec le nom. Personne ne rougissait, parce que la
   cote était écrite à DEUX endroits et qu'aucun dessin ne pouvait les départager.
   Eric l'a vu à l'œil, puis a demandé : *« y a-t-il un dessin et des cotes du
   token equipement quelque part ? »* — il n'y en avait pas.

   ⭐ IL Y EN A UN MAINTENANT, ET CE FICHIER EST SA CONTRE-PARTIE DANS LE DÉPÔT :
   `Plan-jeton/jeton_gen.py` (vault) produit `jeton_cotes.json` — recopié ici en
   fixture — et `jeton_figure.svg`, que l'artefact montre. Ce garde vérifie que
   `tokens.css` et `shell.css` disent LA MÊME CHOSE que le plan.
   ⛔ Il ne redécrit aucune cote : il les LIT des deux côtés et les compare. Une
   cote écrite ici serait une troisième source, donc une troisième divergence.

   📌 SA LIMITE, ET IL LA DIT : il compare des DÉCLARATIONS, pas des pixels. Que
   `--jeton-bande` vaille 14 ne prouve pas que le nom commence à 14 — c'est la
   page rendue qui le prouve, et elle a été regardée (NORMES §0). */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cranTypo } from "./source-scan.mjs";
import { createTestDocument } from "./dom-stub.mjs";
import { corpsDuJeton } from "../ui/builder/jeton-objet.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const UI = path.join(ICI, "..", "ui", "builder");
const PLAN = JSON.parse(fs.readFileSync(path.join(ICI, "fixtures", "jeton-cotes.json"), "utf8"));
const tokens = fs.readFileSync(path.join(UI, "tokens.css"), "utf8");
const feuille = fs.readFileSync(path.join(UI, "shell.css"), "utf8");

/** la valeur d'un jeton de `tokens.css`, en px — la PREMIÈRE déclaration, celle
 *  du thème clair ; les thèmes ne redéclarent que des couleurs. */
function px(nom) {
  /* Un cran typo (t0…t7) se lit à travers sa compensation du 20/09. */
  const cran = cranTypo(tokens, `--${nom}`);
  if (cran) return Number(cran.replace("px", ""));
  const m = new RegExp(`--${nom}:\\s*(-?[\\d.]+)px`).exec(tokens);
  assert.ok(m, `\`--${nom}\` manque à tokens.css`);
  return Number(m[1]);
}
/** le corps d'une règle de `shell.css`, sélecteur donné tel qu'il est écrit. */
function regle(selecteur) {
  const i = feuille.indexOf("\n" + selecteur + " {");
  assert.ok(i >= 0, `la règle \`${selecteur}\` manque à shell.css`);
  return feuille.slice(i, feuille.indexOf("}", i));
}
const marque = (nom) => PLAN.marques.find((m) => m.nom === nom);

test("1 — le plan est cohérent avec lui-même : les cotes se déduisent, elles ne se posent pas", () => {
  assert.equal(PLAN.interieur.l, PLAN.tuile.l - 2 * PLAN.lisere, "83 = 87 − 2 × 2");
  assert.equal(PLAN.interieur.h, PLAN.tuile.h - 2 * PLAN.lisere, "44 = 48 − 2 × 2");
  assert.equal(PLAN.bande, PLAN.garde + PLAN.marque, "la bande = la garde + la marque");
  assert.equal(PLAN.nom.h, PLAN.nom.lignes * PLAN.nom.interligne, "trois lignes de 10");
  assert.equal(PLAN.nom.y + PLAN.nom.h, PLAN.interieur.h,
    "⭐ LA COTE QUI A TOUT DÉCIDÉ : 14 + 30 = 44, le nom finit EXACTEMENT au bord");
  assert.equal(marque("DISQUE").l, PLAN.marque - 2 * PLAN.encre,
    "« le attuned remplit le transparent » : 12 − 2 × 2 = 8, au blg près");
  for (const m of PLAN.marques) {
    assert.ok(m.y >= PLAN.garde && m.y + m.h <= PLAN.bande, `${m.nom} tient dans la bande`);
    assert.ok(m.x >= 0 && m.x + m.l <= PLAN.interieur.l, `${m.nom} tient dans la largeur`);
    assert.ok(m.y + m.h <= PLAN.nom.y, `⛔ ${m.nom} ne descend pas dans le nom`);
  }
});

test("2 — `tokens.css` porte les cotes du plan, au chiffre près", () => {
  assert.equal(px("glisse-case"), PLAN.tuile.l);
  assert.equal(px("glisse-h"), PLAN.tuile.h);
  assert.equal(px("creneau-lisere-rempli"), PLAN.lisere);
  assert.equal(px("jeton-marque"), PLAN.marque, "la hauteur COMMUNE aux quatre marques");
  assert.equal(px("jeton-bande"), PLAN.bande, "là où le nom commence");
  assert.equal(px("sp-2"), PLAN.encre, "l'encre de l'anneau EST --sp-2 ; le plan ne l'invente pas");
  assert.equal(px("t1"), PLAN.nom.interligne, "l'interligne du nom est sa taille : 3 × 10 = 30");
});

test("3 — `shell.css` pose la bande, et le nom commence dessous", () => {
  assert.match(regle('.gear-emplacement[data-occupe]'), /padding-top:\s*var\(--nom-haut, var\(--jeton-bande\)\)/,
    "⛔ jamais un calc recopié : la bande a UN nom, et quatre organes le lisent");
  const nom = regle(".jeton-nom");
  assert.match(nom, /line-height:\s*1\b/,
    "⭐ l'interligne paie la bande : à 1.1 les trois lignes débordent de 3");
  assert.match(nom, new RegExp(`-webkit-line-clamp:\\s*${PLAN.nom.lignes}`),
    "les trois lignes d'Eric (16/09) tiennent toujours");
  /* ⛔ ET LE COLLECTEUR N'A PAS DE BANDE — « il n'y a pas de token dans le
     collecteur, juste le nom » : son mot ne descend pas de 4 pour rien. */
  assert.doesNotMatch(regle('.gear-collecteur[data-occupe]'), /var\(--jeton-bande\)/);
});

test("4 — ⚖️ LOT 440 : trois pastilles, chacune un disque de `--jeton-marque`, et la quantité de la même famille", () => {
  /* 🔄 02/01/2027 — Eric : « Des icônes de petite taille qui tiennent dans un cercle, pour bound locked equiped, pour les quantités, elles ne
     doivent jamais toucher le bord sup ni le texte ». 🗄️ Jusque-là : le verrou, l'anneau d'encre, et le disque violet dans l'anneau. */
  const toutes = regle(".jeton-marque");
  assert.match(toutes, /top:\s*var\(--jeton-garde\);\s*width:\s*var\(--jeton-marque\);\s*height:\s*var\(--jeton-marque\)/);
  assert.match(toutes, /color:\s*var\(--text\)/, "l'encre du thème, jamais --positive");
  assert.match(regle('.jeton-marque[data-marque="harmonise"]'), /color:\s*var\(--magie\)/, "« bound » reste violet");
  /* 🔄 LOT 441 — de vrais tracés : WebKit peint un masque `url(svg)` à 8,4 px puis l'agrandit, flou et coupé (iPad d'Eric, 02/01). */
  assert.doesNotMatch(feuille.slice(feuille.indexOf("\n.jeton-marque {"), feuille.indexOf("\n.jeton-marques .jeton-qte")), /mask/, "⛔ plus aucun masque sur une pastille");
  globalThis.document = createTestDocument();
  const marques = corpsDuJeton({ nom: "Axe", locked: true, attuned: true, equipped: false }).at(-1).children;
  const de = (nom) => [...marques].find((m) => m.dataset.marque === nom);
  for (const nom of ["verrou", "harmonise"]) {
    const [disque, ...traits] = de(nom).children[0].children;
    assert.deepEqual([disque.getAttribute("class"), disque.getAttribute("r")], ["jeton-marque-disque", "12"], `${nom} : un disque plein`);
    assert.ok(traits.length && traits.every((t) => /^jeton-marque-(trait|plein)$/.test(t.getAttribute("class"))), `${nom} : et son dessin dessus`);
  }
  assert.equal(de("equipe").children.length, 0, "un état absent ne dessine rien");
  const qte = regle(".jeton-marques .jeton-qte");
  assert.match(qte, /height:\s*var\(--jeton-marque\)/, "la quantité fait la hauteur des trois autres");
  assert.match(qte, /font-size:\s*var\(--t0\)/, "« un x99 en t0 »");
});

test("4 bis — ⚖️ le jeton d'objet : la maison moins 10 %, et ses marques ne touchent ni le bord ni le texte", () => {
  const d = (nom) => Number(new RegExp(`--${nom}:\\s*([\\d.]+)px`).exec(tokens)[1]);
  assert.deepEqual([d("objet-case"), d("objet-h")], [78.3, 43.2]);
  const bas = d("objet-garde") + d("objet-marque");
  assert.ok(d("objet-garde") >= 2, "⛔ sous l'arête et son reflet, 2 d'air au moins");
  assert.ok(bas + 0.5 <= d("objet-bande-serree") && d("objet-bande-serree") < d("objet-bande"), "⛔ et le nom commence sous elles, même sur trois lignes");
  assert.match(feuille, /\n\.gear-emplacement,\n\.sac-case,\n\.gear-collecteur:not\(\.x5-collecteur\),\n\.wares-jeton:not\(\.x5-sort, \.x5-jeton\) \{\n\s*--glisse-case: var\(--objet-case\)/);
});

test("5 — la fixture est la COPIE du plan, pas une seconde table", () => {
  /* ⚔️ Le jour où quelqu'un corrige une cote ici plutôt que dans le générateur,
     les deux divergent en silence — c'est exactement ce qui est arrivé au croquis
     de R (`ARM/HANDS` avec S a survécu deux jours dans l'artefact). Le plan porte
     donc sa provenance, et ce garde la vérifie. */
  assert.deepEqual(Object.keys(PLAN).sort(),
    ["bande", "encre", "garde", "interieur", "lisere", "marque", "marques", "nom", "tuile"],
    "la forme de la table du générateur — un champ de plus ici serait une invention locale");
  assert.equal(PLAN.marques.length, 4, "quatre marques, pas une de plus (Eric, 17/09)");
  assert.deepEqual(PLAN.marques.map((m) => m.dit), ["locked", "qty > 1", "equipped", "attuned"]);
});
