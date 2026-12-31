/* ══ LOT 426 — LES RETOURS DU 31/12 (Eric, quatre captures d'iPad) ═══════════════════════════════════
   Trois retouches demandées, trois gardes :
     A. Identity — *« name character [devoir l'effacer] avant d'écrire le nom = chiant »* : le nom de
        naissance n'est plus une valeur à effacer, c'est une invite dans un encart vide ;
     B. Origin feat — *« outil de recherche au dessus pour filtrer les feats serait bien »* ;
     C. Abilities — *« Juste remplir le fond du collecteur en bleu pas un gros rectangle bleu qui
        dépasse inutilement trop = moche »*.
   « On teste la FONCTION, pas la page » (tests/dom-stub.mjs) ; la peinture se lit dans la feuille. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";
globalThis.document = createTestDocument();

const { renderConceptStep } = await import("../ui/builder/concept-step.mjs");
const { renderChoixGlisses, eteindreLeDeplacement } = await import("../ui/builder/glisser.mjs");
const { NOM_DU_PERSONNAGE_NEUF } = await import("../ui/builder/universe-step.mjs");

const lis = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const css = stripComments(lis("ui/builder/shell.css"));

/* ── A — IDENTITY ─────────────────────────────────────────────────────── */
const perso = (name) => ({
  schema: "fh-char/1", id: "retours-3112", name, lang: "en", units: { distance: "ft", weight: "lb" },
  created: "2026-12-31T00:00:00Z", modified: "2026-12-31T00:00:00Z",
  build: { layers: [], choices: [], budgets: {}, overrides: [] }
});
const champDuNom = (node) => node.querySelectorAll(".doc-field-input")[0];
const frappe = (champ, texte) => { champ.value = texte; champ.dispatchEvent({ type: "change", target: champ }); };

test("A1 — un personnage neuf : l'encart du nom est VIDE, et « Name character » n'y est qu'une invite", () => {
  const node = renderConceptStep({ document: perso(NOM_DU_PERSONNAGE_NEUF), fieldErrors: {}, nomNeuf: NOM_DU_PERSONNAGE_NEUF }, () => {});
  const champ = champDuNom(node);
  assert.equal(champ.value, "", "⛔ rien à effacer avant d'écrire");
  assert.equal(champ.placeholder, "Name character", "le mot d'Eric (10/09) reste lu, en invite");
  assert.equal(champ.getAttribute("aria-label"), "Name", "à l'oreille, le champ garde son nom");
});

test("A2 — le nom tapé part tel quel ; un encart resté vide ne demande rien et ne refuse rien", () => {
  const actions = [];
  const node = renderConceptStep({ document: perso(NOM_DU_PERSONNAGE_NEUF), fieldErrors: {}, nomNeuf: NOM_DU_PERSONNAGE_NEUF }, (a) => actions.push(a));
  frappe(champDuNom(node), "   ");
  frappe(champDuNom(node), "");
  assert.deepEqual(actions, [], "⛔ un nom jamais donné n'est pas un nom vide à refuser");
  frappe(champDuNom(node), "Yog");
  assert.deepEqual(actions, [{ kind: "rename", name: "Yog" }]);
});

test("A3 — un personnage NOMMÉ montre son nom, et le vider reste le refus du lot 54", () => {
  const actions = [];
  const node = renderConceptStep({ document: perso("Yog"), fieldErrors: {}, nomNeuf: NOM_DU_PERSONNAGE_NEUF }, (a) => actions.push(a));
  assert.equal(champDuNom(node).value, "Yog");
  frappe(champDuNom(node), "");
  assert.deepEqual(actions, [{ kind: "rename", name: "" }], "la coquille le refuse, mot pour mot comme avant");
});

test("A4 — sans `nomNeuf` (un banc), rien ne change : l'encart montre le nom du document et l'invite « Name »", () => {
  const node = renderConceptStep({ document: perso(NOM_DU_PERSONNAGE_NEUF), fieldErrors: {} }, () => {});
  assert.equal(champDuNom(node).value, NOM_DU_PERSONNAGE_NEUF);
  assert.equal(champDuNom(node).placeholder, "Name");
});

test("A5 — la coquille DONNE le nom de naissance à Identity ; Identity n'importe pas universe-step", () => {
  assert.match(stripComments(lis("ui/builder/shell.mjs")), /renderConceptStep\(\{[^}]*nomNeuf: NOM_DU_PERSONNAGE_NEUF,/);
  assert.doesNotMatch(stripComments(lis("ui/builder/concept-step.mjs")), /universe-step/);
});

/* ── B — LA RECHERCHE D'UN VIVIER ─────────────────────────────────────── */
const DONS = ["alert", "crafter", "healer", "lucky", "magic-initiate", "musician", "savage-attacker", "skilled", "tavern-brawler", "tough"];
const TEXTES = { alert: "You gain a bonus to Initiative.", healer: "Reroll a healing die.", "magic-initiate": "Two cantrips and a level 1 spell.", tough: "Your Hit Point maximum increases." };
const NOMS = Object.fromEntries(DONS.map((d) => [d, d.split("-").map((m) => m[0].toUpperCase() + m.slice(1)).join(" ")]));
let serie = 0;
/* le livre de chaque don, en trois lettres — ici, à la main ; à l'écran, `sourceDe` (cartes.mjs) */
const LIVRES = { alert: "PHB", crafter: "PHB", healer: "PHB", lucky: "PHB", "magic-initiate": "PHB", musician: "PHB", "savage-attacker": "SRD", skilled: "SRD", "tavern-brawler": "XGE*", tough: "FHD" };
function vivier({ parPage = 6, recherche = { invite: "Search", annonce: "Search feats", rien: "No feat matches.", motLivre: "Any source", texteDe: (id) => TEXTES[id] || "", livreDe: (id) => LIVRES[id] || "" }, options = DONS } = {}) {
  eteindreLeDeplacement();
  serie += 1;
  const chemin = `essai${serie}.originFeat[0]`;   // une clef neuve par essai : la mémoire du mot est au module
  const plan = { path: chemin, status: "pending", answered: 0, expected: 1 };
  const node = renderChoixGlisses({
    plan, slots: [{ path: chemin, index: 0, options, selected: [] }], titre: null, mot: "Feat",
    refKind: "feat", labelOf: (id) => NOMS[id] || id, onAction: () => {}, parPage, recherche
  });
  return { node, chemin, plan };
}
const champDe = (n) => n.querySelector(".glisse-recherche");
const montres = (n) => n.querySelectorAll(".glisse-jeton").map((j) => j.textContent);
const taper = (n, mot) => { const c = champDe(n); c.value = mot; c.dispatchEvent({ type: "input", target: c }); };
const comptes = (n) => n.querySelectorAll(".grille-compte").map((c) => c.textContent);

test("B1 — l'outil est AU-DESSUS du vivier, et seulement quand la liste tourne des pages", () => {
  const { node } = vivier();
  const enfants = node.children.map((c) => c.className);
  assert.ok(champDe(node), "dix dons, six par page : l'outil paraît");
  assert.ok(enfants.indexOf("glisse-outil") >= 0 && enfants.indexOf("glisse-outil") < enfants.indexOf("grille-rang"), "au-dessus de la grille");
  assert.equal(node.querySelector(".glisse-outil").getAttribute("role"), "search");
  assert.equal(champDe(node).type, "search");
  assert.equal(champDe(node).placeholder, "Search", "le mot de l'outil de Manage");
  assert.equal(champDe(node).getAttribute("aria-label"), "Search feats", "son nom : l'identité que repeint.mjs relit");
  assert.equal(champDe(vivier({ options: DONS.slice(0, 3) }).node), null, "⛔ trois jetons sous les yeux ne se cherchent pas");
  assert.equal(champDe(vivier({ recherche: null }).node), null, "⛔ un vivier qui ne la déclare pas ne change pas");
});

test("B2 — le nom d'abord, puis ce que le don accorde ; le compte et les pages suivent", () => {
  const { node } = vivier();
  assert.deepEqual(comptes(node), ["10", "1/4"], "six par page moins la rangée rendue au champ : trois");
  taper(node, "ou");
  assert.deepEqual(montres(node), ["Tough"], "deux lettres : le nom seul");
  taper(node, "init");
  assert.deepEqual(montres(node), ["Magic Initiate", "Alert"], "le nom trouvé passe devant le texte trouvé");
  assert.deepEqual(comptes(node), ["2", "1/1"]);
  assert.deepEqual(node.querySelectorAll(".grille-fleche").map((f) => f.disabled), [true, true], "une seule page : les chevrons s'éteignent, à leur place");
  taper(node, "HEAL");
  assert.deepEqual(montres(node), ["Healer"], "sans casse ; « heal » commence « healing », mais Healer est déjà pris par son nom");
  taper(node, "ell");
  assert.deepEqual(montres(node), [], "⛔ dans le texte, le mot doit COMMENCER un mot (« spell » ne répond pas à « ell »)");
  assert.equal(node.querySelector(".glisse-vivier-vide").textContent, "No feat matches.", "rien ne répond : le vivier le dit");
  taper(node, "");
  assert.deepEqual(comptes(node), ["10", "1/4"], "le mot effacé rend la liste entière");
  assert.deepEqual(node.querySelectorAll(".grille-fleche").map((f) => f.disabled), [false, false]);
});

test("B3 — chercher ramène à la première page, et le mot survit au repeint de la carte", () => {
  const { node, chemin, plan } = vivier();
  node.querySelectorAll(".grille-fleche")[1].click();
  assert.deepEqual(comptes(node), ["10", "2/4"]);
  taper(node, "t");
  assert.equal(comptes(node)[1], "1/2", "page 1 du filtre, pas la page 2 d'avant");
  eteindreLeDeplacement();
  const repeint = renderChoixGlisses({
    plan, slots: [{ path: chemin, index: 0, options: DONS, selected: [] }], titre: null, mot: "Feat",
    refKind: "feat", labelOf: (id) => NOMS[id] || id, onAction: () => {}, parPage: 6,
    recherche: { invite: "Search", texteDe: () => "" }
  });
  assert.equal(champDe(repeint).value, "t", "un don posé repeint tout : le mot cherché n'est pas à retaper");
  assert.deepEqual(montres(repeint), montres(node));
});

test("B3 bis — le champ prend la place d'une rangée : douze par page au lieu de quinze, et la page ne défile pas", () => {
  /* 📏 Mesuré par le fil de mise en ligne avec les 39 dons de la table d'Eric : cinq rangées PLUS le champ poussaient
     Cancel et Done hors de l'écran (515 dans 500). ⛔ « Pas de scroll dans le builder » (Eric). */
  const trenteNeuf = Array.from({ length: 39 }, (_, i) => `don-${String(i).padStart(2, "0")}`);
  const cherche = vivier({ parPage: null, options: trenteNeuf }).node;
  assert.equal(montres(cherche).length, 12, "quatre rangées de trois sous le champ");
  assert.deepEqual(comptes(cherche), ["39", "1/4"]);
  const sans = vivier({ parPage: null, options: trenteNeuf, recherche: null }).node;
  assert.equal(montres(sans).length, 15, "⛔ un vivier qui ne se cherche pas garde ses cinq rangées (NORMES §5)");
  assert.equal(champDe(vivier({ parPage: null, options: trenteNeuf.slice(0, 15) }).node), null, "quinze dons tiennent en une page : pas de champ, pas de rangée rendue");
  assert.match(stripComments(lis("ui/builder/glisser.mjs")),
    /const parPageVue = cherche \? Math\.max\(RANGEE_DU_VIVIER_PAGINE, \(parPage \|\| LISTE_PAR_PAGE\) - RANGEE_DU_VIVIER_PAGINE\) : parPage;/);
});

test("B4 — seuls les dons d'origine la déclarent, et le texte cherché vient du record", () => {
  const don = stripComments(lis("ui/builder/inheritance-step.mjs"));
  assert.match(don, /recherche: \{ invite: "Search", annonce: "Search feats", rien: "No feat matches\.", motLivre: "Any source",\s*texteDe: \(id\) => texteDuDon\(ctx\.query, id\),\s*livreDe: ctx\.livreDe \? \(id\) => ctx\.livreDe\("feat", id\) : null \}/);
  /* le livre est celui que la CARTE du don cite : la coquille le prête, ⛔ l'écran n'importe pas le module de carte (cartes.test, 3) */
  assert.doesNotMatch(don, /cartes\.mjs/);
  assert.match(stripComments(lis("ui/builder/shell.mjs")),
    /renderFeatGlisse\(\{ \.\.\.ctx, livreDe: \(kind, id\) => \{ const s = sourceDe\(ctx\.query\(\{ kind, id \}\)\); return s\.src \|\| s\.srcNom \|\| ""; \} \}, act\)/);
  assert.match(don, /return \[data\.blurb, data\.description\]\.filter\(\(t\) => typeof t === "string"\)\.join\(" "\);/);
  const ailleurs = fs.readdirSync(new URL("../ui/builder/", import.meta.url)).filter((f) => f.endsWith(".mjs") && !["glisser.mjs", "inheritance-step.mjs"].includes(f))
    .filter((f) => /\brecherche: \{/.test(stripComments(lis(`ui/builder/${f}`))));
  assert.deepEqual(ailleurs, [], "une déviation DÉCLARÉE : un second écran qui la prend passe par ici");
  assert.match(css, /\.glisse-recherche \{[^}]*font-size: var\(--t4\);/, "16 : sous ce corps, iOS zoome sur le champ");
  assert.match(css, /\.glisse-outil \{[^}]*max-inline-size: calc\(3 \* var\(--glisse-case\) \+ 2 \* var\(--sp-8\)\);[^}]*display: flex;/, "une ligne, sur la colonne des trois jetons qu'elle filtre");
});

/* ── B bis — LE MENU DES LIVRES (Eric, 31/12 : « utilise les filtres de recherches déjà utilisés, search + livre ») ── */
const menuDe = (n) => n.querySelector(".glisse-livre-menu");
const lignesDuMenu = (n) => menuDe(n).querySelectorAll("option").map((o) => o.textContent);
const choisirLeLivre = (n, livre) => { const m = menuDe(n); m.value = livre; m.dispatchEvent({ type: "change", target: m }); };

test("B5 — à côté du champ, sur la même ligne : le menu des livres, en trois lettres, chacun avec son compte", () => {
  const { node } = vivier();
  const outil = node.querySelector(".glisse-outil").children.map((c) => c.className);
  assert.deepEqual(outil, ["glisse-recherche", "glisse-livre"], "le champ, puis le menu : une ligne");
  assert.equal(menuDe(node).getAttribute("aria-label"), "Any source");
  assert.deepEqual(lignesDuMenu(node), ["Any source (10)", "FHD (1)", "PHB (6)", "SRD (2)", "XGE* (1)"]);
  assert.equal(menuDe(vivier({ recherche: { invite: "Search", texteDe: () => "" } }).node), null, "⛔ sans `livreDe`, pas de menu");
  assert.equal(menuDe(vivier({ recherche: { invite: "Search", livreDe: () => "PHB" } }).node), null, "⛔ un seul livre ne se filtre pas");
});

test("B6 — choisir un livre filtre, se croise avec le mot, et les comptes suivent le mot", () => {
  const { node } = vivier();
  choisirLeLivre(node, "SRD");
  assert.deepEqual(montres(node), ["Savage Attacker", "Skilled"]);
  assert.deepEqual(comptes(node), ["2", "1/1"]);
  assert.equal(menuDe(node).dataset.actif, "oui");
  taper(node, "sk");
  assert.deepEqual(montres(node), ["Skilled"], "le livre ET le mot");
  assert.deepEqual(lignesDuMenu(node), ["Any source (1)", "FHD (0)", "PHB (0)", "SRD (1)", "XGE* (0)"], "chaque compte dit ce que le mot laisse dans ce livre");
  choisirLeLivre(node, "FHD");
  assert.deepEqual(montres(node), [], "rien dans ce livre pour ce mot");
  assert.equal(node.querySelector(".glisse-vivier-vide").textContent, "No feat matches.");
  choisirLeLivre(node, "");
  taper(node, "");
  assert.deepEqual(comptes(node), ["10", "1/4"]);
  assert.equal(menuDe(node).dataset.actif, "non");
});

test("B7 — le livre choisi survit au repeint, comme le mot", () => {
  const { node, chemin, plan } = vivier();
  choisirLeLivre(node, "PHB"); taper(node, "a");
  eteindreLeDeplacement();
  const repeint = renderChoixGlisses({
    plan, slots: [{ path: chemin, index: 0, options: DONS, selected: [] }], titre: null, mot: "Feat",
    refKind: "feat", labelOf: (id) => NOMS[id] || id, onAction: () => {}, parPage: 6,
    recherche: { invite: "Search", texteDe: () => "", livreDe: (id) => LIVRES[id] || "" }
  });
  assert.equal(menuDe(repeint).value, "PHB");
  assert.equal(champDe(repeint).value, "a");
  assert.deepEqual(montres(repeint), montres(node));
});

/* ── C — LE BLEU D'UNE CARACTÉRISTIQUE TIENT DANS SA CASE ─────────────── */
test("C1 — la colonne d'une caractéristique ne se peint plus : ni en destination, ni visée", () => {
  assert.match(css, /\.choix-glisse \.glisse-creneau\.ability-creneau\[data-destination="oui"\],\s*\.choix-glisse \.glisse-creneau\.ability-creneau\[data-vise="true"\] \{ background-image: none; \}/);
  assert.doesNotMatch(css, /\.ability-creneau\[data-vise="true"\] \{ background-image: linear-gradient/, "⛔ le grand rectangle du lot 417 est parti");
  /* et la règle qui l'éteint vient APRÈS celles qui allument tout collecteur (même poids : la dernière gagne) */
  assert.ok(css.indexOf('.choix-glisse .glisse-creneau.ability-creneau[data-vise="true"] { background-image: none; }')
    > css.indexOf('.choix-glisse .glisse-creneau[data-destination="oui"][data-vise="true"] { background-image'));
});

test("C2 — le bleu remplit la DÉPRESSION (discret en destination, franc quand on la vise), ou la cellule du dé qu'on échange", () => {
  assert.match(css, /\.ability-creneau\[data-destination="oui"\] \.glisse-cible-vide::before \{ background: var\(--destination-fond\); \}/);
  assert.match(css, /\.ability-creneau\[data-vise="true"\] \.glisse-cible-vide::before \{ background: var\(--destination-visee\); \}/);
  assert.match(css, /\.ability-creneau\[data-vise="true"\]\[data-rempli="true"\] > \.ability-de-garde \{\s*background-image: linear-gradient\(var\(--destination-visee\), var\(--destination-visee\)\);\s*border-radius: var\(--radius-sm\);\s*\}/);
  /* ⛔ toujours un fond, jamais un contour (Eric, 28/09 et 06/09) */
  assert.match(css, /\.ability-creneau\[data-vise="true"\] \.glisse-cible-vide::before \{ border-color: transparent; \}/);
  /* les autres collecteurs sont leur propre case : la règle du lot 342 et celle du lot 417 tiennent pour eux */
  assert.match(css, /\[data-destination="oui"\]\[data-vise="true"\],\s*\.choix-glisse \.glisse-creneau\[data-destination="oui"\]\[data-vise="true"\] \{ background-image: linear-gradient\(var\(--destination-visee\), var\(--destination-visee\)\); \}/);
});
