/* 🔄 AMENDÉ AU LOT 407 (2026-12-28) — l'encart d'explications est remplacé par UNE LIGNE qui dit ce que la section
   sous le viseur est (`motDeLaSection`), parce que les poignées disent désormais leur geste en toutes lettres.
   ⚖️ Eric, 27/12 : *« De pouvoir éditer les saccoches dans équipement est très pratique. Certes ma version était
   ultra moche. »* · 28/12 : *« Tu peux aussi modif ça dans le builder »*. Le budget de 358 du lot 381 n'a plus
   d'objet ; ce fichier garde la question du lot — la ligne TIENT dans sa boîte, et rien d'utile n'est perdu.
   L'en-tête d'origine suit, pour l'histoire.

   ══ LOT 381 — L'ENCART DU MODE ÉDITION DU SAC TIENT À 375, SANS RIEN PERDRE ═══════════════════════════════
   Mandat : vault `FH-WEB/FHPC/FHPC lot 381 encart.md` (ARCHI 35, 30/09), tiré du relevé du lot 380 : à 375,
   l'encart débordait (387 pour 358) et sa DERNIÈRE ligne — ce qui ne s'efface ni ne se renomme — était coupée.
   ⚖️ Eric, 20/09, le contenu : *« légendes des 4 poignées, explication des couleurs, ce qui s'efface ce qui ne
   s'efface pas »*. ⛔ On ne coupe rien de ce qu'il a dicté ; on cherche ce qui est EN TROP, jamais un défilement.

   ⚠️ CE QUE CE FICHIER NE PEUT PAS FAIRE, ET IL LE DIT : Node n'a pas de mise en page. La garde est donc un BUDGET,
   en deux parts nommées :
     · la STRUCTURE est lue dans le code — le nombre de lignes de la liste (le DOM que l'écran construit), les
       écarts (les jetons de la feuille), les marges des `dd` (les règles de la feuille) ;
     · les hauteurs de TEXTE, qui dépendent des retours à la ligne, sont MESURÉES au banc (30/09, 375 × 812, le
       navigateur du Mac, v933) — une mesure datée, ⛔ pas une déduction.
   📏 Et le budget redonne les DEUX mesures du banc : 386,7 avant le lot, 350,7 après. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const UI = path.join(ROOT, "ui", "builder");
const feuille = stripComments(fs.readFileSync(path.join(UI, "shell.css"), "utf8"));
const jetons = fs.readFileSync(path.join(UI, "tokens.css"), "utf8");

const { construireLeSac, motDeLaSection } = await import("../ui/builder/sac-ecran.mjs");
const PLAN = await import("../ui/builder/sac-disposition.mjs");

/** La valeur d'un jeton d'écart (`--sp-N`), lue dans tokens.css. */
const sp = (n) => Number(new RegExp(`--sp-${n}:\\s*([\\d.]+)px`).exec(jetons)[1]);
/** Le corps d'une règle de la feuille, par son sélecteur exact. */
const regle = (sel) => {
  const b = [...feuille.matchAll(/([^{}]*)\{([^{}]*)\}/g)].map(([, s, c]) => ({ s: s.trim().replace(/\s+/g, " "), c })).find((x) => x.s === sel);
  return b ? b.c : null;
};
const t1 = Number(/--t1:\s*(?:calc\()?([\d.]+)px/.exec(jetons)[1]);
const rendu = (sections, section = 0) => construireLeSac({ sections, section, edition: true, objets: [], poids: {}, destinations: [] }).noeud;

test("E1 — 📏 LA LIGNE TIENT DANS SA BOÎTE : deux lignes de T1 au plus, entre les créations et les portes", () => {
  const o = PLAN.ORGANES.find((x) => x.nom === "ENCART"), notice = PLAN.ORGANES.find((x) => x.nom === "NOTICE");
  assert.equal(o.dans, "NOTICE");
  const corps = regle(".sac-encart");
  assert.ok(corps, "⛔ la ligne n'est plus habillée");
  assert.match(corps, /line-height:\s*1\b/, "l'interligne se compte : 1");
  assert.match(regle(".sac-notice"), /font-size:\s*var\(--t1\)/, "elle s'écrit en T1");
  assert.equal(o.h, 2 * t1, "⚖️ la boîte vaut exactement deux lignes de T1");
  const creation = PLAN.ORGANES.find((x) => x.nom === "AJOUT SAC").cible, portes = PLAN.ORGANES.find((x) => x.nom === "PORTES").edition;
  assert.ok(o.y >= creation.y + creation.h - 2, "⛔ elle ne mord pas sur le corps des créations");
  assert.ok(notice.y + o.y + o.h <= portes.y, "⛔ ni sur la rangée des portes");
  /* 📏 À 375 la boîte fait 359 de large : en T1 (Inter, ~5,2 px par signe mesuré au banc le 28/12), une ligne
     porte ~69 signes. La plus longue phrase que les drapeaux peuvent produire doit tenir en DEUX lignes. */
  const toutes = [];
  for (const genre of [{}, { dehors: true }, { depot: true }, { party: true }])
    for (const fige of [undefined, true])
      for (const renommable of [undefined, false]) toutes.push(motDeLaSection({ nom: "X", ...genre, fige, renommable }));
  const longue = Math.max(...toutes.map((m) => m.length));
  assert.ok(longue <= 2 * 60, `⛔ une phrase de ${longue} signes ne tient pas en deux lignes`);
});

test("E2 — ✂️ RIEN D'UTILE N'EST PERDU : chaque geste est écrit sur son bouton, et la ligne dit ce que la section est", () => {
  const n = rendu([{ nom: "A" }, { nom: "B" }]);
  const mots = Object.fromEntries(["editer", "reculer", "avancer", "effacer"].map((k) => [k, n.querySelector(`[data-organe="${k}"]`)])
    .map(([k, b]) => [k, [b.textContent, b.getAttribute("aria-label")]]));
  assert.deepEqual(mots, {
    editer: ["Rename", "Rename this section"], reculer: ["←", "Move this section left"],
    avancer: ["→", "Move this section right"], effacer: ["Delete", "Delete this section"]
  }, "⭐ le geste est sur le bouton : plus besoin de légende");
  /* les trois créations disent où et quoi, sur deux étages, comme avant */
  assert.deepEqual(["ajout-sac", "ajout-dehors", "ajout-party"].map((k) => n.querySelector(`[data-organe="${k}"]`).textContent),
    ["+BackpackStorage", "+ExternalStorage", "+PartyStorage"] /* 🔄 01/01, lot 436 — une création par catégorie */);
  /* l'explication des couleurs (20/09) : la verte se porte, la dorée est ailleurs — dite par la ligne, sur la section */
  assert.match(motDeLaSection({ nom: "S" }), /Carried on you.*Encumbrance/);
  assert.match(motDeLaSection({ nom: "S", dehors: true }), /Kept away.*never weighs/);
  /* ce qui ne s'efface ni ne se renomme (20/09) : dit là où le bouton s'éteint */
  assert.match(motDeLaSection({ nom: "P", party: true, fige: true, renommable: false }), /send to the party.*cannot be renamed or deleted/);
  assert.match(motDeLaSection({ nom: "D", depot: true, fige: true, renommable: false }), /All you send.*cannot be renamed or deleted/);
  assert.match(motDeLaSection({ nom: "D", depot: true, renommable: false }), /cannot be renamed\.$/);
  assert.match(motDeLaSection({ nom: "D", fige: true }), /cannot be deleted\.$/);
  /* et l'ancien encart est parti du DOM comme de la feuille */
  assert.equal(n.querySelector(".sac-notice-liste"), null);
  for (const sel of [".sac-notice-liste", ".sac-encart-deux", ".sac-encart-fige", ".sac-notice-signe"])
    assert.equal(feuille.includes(sel), false, `⛔ ${sel} survit à l'encart qu'il habillait`);
});

test("E3 — 🔭 LA LIGNE SUIT LE VISEUR, comme les poignées : elle est vivante, et annoncée", () => {
  const sections = [{ nom: "Backpack", depot: true, fige: true, renommable: false }, { nom: "Horse", dehors: true }];
  const n = rendu(sections, 0), ligne = n.querySelector('[data-organe="encart"]');
  assert.equal(ligne.textContent, motDeLaSection(sections[0]));
  assert.equal(ligne.getAttribute("aria-live"), "polite", "un lecteur d'écran entend la section changer");
  assert.equal(rendu(sections, 1).querySelector('[data-organe="encart"]').textContent, motDeLaSection(sections[1]));
});
