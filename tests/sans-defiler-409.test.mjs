/* ══ LOT 409 — À LA CRÉATION NON PLUS, RIEN NE DÉFILE ══════════════════════════════════════════════════
   ⚖️ Eric, 28/12, devant quatre captures du builder : *« Pas de scroll dans le builder »*.
   Ce que ce fichier tient :
     1. l'organe `feuillets.mjs` compte ses feuillets, tourne, s'arrête aux deux bouts, et cache ses chevrons s'il n'y a
        qu'un feuillet ;
     2. il n'écrit aucun style en ligne et ne clone rien : le gabarit est un second rendu ;
     3. le résumé d'un item SANS PORTE passe par lui, ses chevrons dans la tête de l'item ; un item à porte n'en a pas ;
     4. la feuille : la fenêtre de `Granted automatically` ne défile plus, la page des feuillets ne se balaie pas au doigt,
        une ligne ne se coupe pas, la cible des chevrons garde `--touch` ;
     5. Skills : cinq lignes visibles, des feuillets de quatre au-delà (le détail vit dans `skills-step.test.mjs`). */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();

const { enFeuillets, nombreDeFeuillets } = await import("../ui/builder/feuillets.mjs");
const { LIGNES_VISIBLES } = await import("../ui/builder/skills-step.mjs");

const lis = (f) => fs.readFileSync(new URL(`../ui/builder/${f}`, import.meta.url), "utf8");
const css = stripComments(lis("shell.css"));
const noeud = (classe) => { const n = document.createElement("div"); n.className = classe; return n; };

test("1 — 🔢 le compte des feuillets : la largeur coulée sur la largeur de la fenêtre, gouttière comprise, jamais zéro", () => {
  assert.equal(nombreDeFeuillets(300, 300), 1, "le texte tient : un feuillet");
  assert.equal(nombreDeFeuillets(300, 900), 3, "trois colonnes sans gouttière");
  assert.equal(nombreDeFeuillets(300, 300 * 4 + 16 * 3, 16), 4, "quatre colonnes et leurs trois gouttières");
  assert.equal(nombreDeFeuillets(299, 299 * 4 + 16 * 3 + 1, 16), 4, "un arrondi de la largeur ne fait pas un feuillet de plus");
  assert.equal(nombreDeFeuillets(0, 0), 1, "⛔ pas encore mise en page : un feuillet, les chevrons restent cachés");
  assert.equal(nombreDeFeuillets(300, 0), 1);
});

test("2 — 📄 l'organe tourne ses feuillets : le compte suit, les bouts s'éteignent, un seul feuillet cache les chevrons", () => {
  const texte = noeud("texte"), gabarit = noeud("texte");
  const f = enFeuillets(texte, gabarit, { avant: "Previous lines", apres: "More lines" });
  const page = f.cadre.querySelectorAll(".feuillets-page")[0], fantome = f.cadre.querySelectorAll(".feuillets-gabarit")[0];
  assert.ok(page && fantome, "la fenêtre porte la page, puis le gabarit");
  assert.equal(fantome.getAttribute("aria-hidden"), "true", "le gabarit ne se lit pas");
  assert.equal(fantome.getAttribute("inert"), "", "et ne se touche pas");
  const [gauche, droite] = f.tourne.querySelectorAll(".grille-fleche"), compte = f.tourne.querySelectorAll(".grille-compte")[0];
  assert.equal(gauche.getAttribute("aria-label"), "Previous lines"); assert.equal(droite.getAttribute("aria-label"), "More lines");
  assert.equal(f.tourne.dataset.seul, "true", "avant toute mesure : un feuillet, pas de chevrons");
  page.clientWidth = 300; page.scrollWidth = 900; f.relire();
  assert.equal(compte.textContent, "1/3"); assert.equal(f.tourne.dataset.seul, "false");
  assert.equal(gauche.disabled, true, "au premier feuillet, « précédent » est éteint"); assert.equal(droite.disabled, false);
  droite.click(); assert.equal(compte.textContent, "2/3"); assert.equal(page.scrollLeft, 300, "la deuxième colonne vient sous la fenêtre");
  droite.click(); droite.click(); assert.equal(compte.textContent, "3/3", "⛔ on ne tourne pas au-delà du dernier"); assert.equal(droite.disabled, true);
  gauche.click(); assert.equal(compte.textContent, "2/3");
  /* la fenêtre s'élargit : le texte tient en deux colonnes, le feuillet lu est ramené dans le compte */
  page.clientWidth = 450; page.scrollWidth = 900; f.relire(); assert.equal(compte.textContent, "2/2");
  page.clientWidth = 900; page.scrollWidth = 900; f.relire();
  assert.equal(compte.textContent, "1/1"); assert.equal(f.tourne.dataset.seul, "true", "tout tient : les chevrons se cachent"); assert.equal(page.scrollLeft, 0);
});

test("3 — 🧼 l'organe n'écrit aucun style en ligne, ne clone rien et n'importe rien", () => {
  const source = stripComments(lis("feuillets.mjs"));
  assert.ok(!/\.style\b/.test(source), "⛔ garde 7 : la hauteur vient du gabarit, la colonne lue de `scrollLeft`");
  assert.ok(!/cloneNode|innerHTML/.test(source), "⛔ le gabarit est un second rendu de l'écran, pas un clone");
  assert.ok(!/^\s*import\b/m.test(source), "un organe sans import, comme `defilement-chevrons.mjs`");
  assert.ok(!/getBoundingClientRect/.test(source), "aucun rectangle : des largeurs lues sur la même boîte ne dépendent pas du zoom");
});

test("4 — 🚪 seul un item SANS PORTE se lit en feuillets, et ses chevrons vivent dans sa tête", () => {
  const source = stripComments(lis("parcours-ecrans.mjs"));
  assert.match(source, /if \(ligne\.dataset\.sansPorte === "true"\) \{\s*const f = enFeuillets\(resume, resumeDe\(item\), \{[^}]*\}\);\s*tete\.append\(f\.tourne\);\s*ligne\.append\(el\("div", "parcours-resume", \[f\.cadre\]\)\);\s*\} else ligne\.append\(el\("div", "parcours-resume", \[resume\]\)\);/,
    "le résumé rendu deux fois (le texte, son gabarit), les chevrons dans la tête ; un item à porte garde son résumé tel quel");
});

test("5 — 🎨 la feuille : plus de défilement dans `Granted automatically`, une page que le doigt ne balaie pas, des lignes entières", () => {
  const fenetre = /\.parcours-item\[data-sans-porte="true"\] > \.parcours-resume \{([^}]*)\}/.exec(css)[1];
  assert.ok(!/overflow-y:\s*auto|overflow:\s*auto|scroll/.test(fenetre), "⛔ le « texte en scroll » du 26/08 est parti");
  assert.match(fenetre, /overflow:\s*hidden/); assert.match(fenetre, /display:\s*flex;\s*flex-direction:\s*column/, "la fenêtre se laisse réduire : son cadre est un enfant flex");
  const page = /\.feuillets-page \{([^}]*)\}/.exec(css)[1];
  assert.match(page, /overflow:\s*hidden/, "⛔ ni `auto` ni `scroll` : seuls les chevrons tournent");
  assert.match(page, /column-count:\s*1/); assert.match(page, /column-fill:\s*auto/, "la hauteur bornée fait les colonnes, pas l'équilibrage");
  assert.match(page, /column-width:\s*1px/, "🔴 Safari ne crée aucune colonne de trop avec `column-count: 1` seul : la dernière ligne était coupée, sans chevrons");
  assert.match(css, /\.feuillets-page :is\([^)]*\.bilan-ligne[^)]*\) \{\s*break-inside:\s*avoid/, "une ligne ne se coupe pas d'un feuillet à l'autre");
  assert.match(css, /\.feuillets-gabarit \{\s*visibility:\s*hidden/, "le gabarit donne sa hauteur sans se montrer");
  assert.match(css, /\.feuillets-tourne\[data-seul="true"\] \{\s*visibility:\s*hidden/, "⛔ `visibility` : la tête ne bouge pas quand les chevrons se cachent");
  assert.match(css, /\.feuillets-tourne > \.grille-fleche::after \{[^}]*inline-size:\s*var\(--touch\);\s*block-size:\s*var\(--touch\)/, "le dessin se resserre, la cible garde `--touch`");
  assert.match(css, /\.feuillets-tourne > \.grille-fleche:last-child::after \{\s*inset-inline:\s*auto 0/, "🔴 la cible de droite reste dans la tête : dix points au-delà, et la liste défilait en largeur");
});

test("6 — 📚 Skills : cinq lignes visibles, et le pagineur a la hauteur d'une ligne", () => {
  assert.equal(LIGNES_VISIBLES, 5, "« les skills ne sont jamais coupés » (07/09) : cinq lignes entières");
  assert.match(css, /\.skills-pager \{\s*height:\s*var\(--skills-ligne\)/, "les chevrons prennent la cinquième place, à la hauteur d'une ligne");
  const source = stripComments(lis("skills-step.mjs"));
  assert.match(source, /if \(lignes\.length <= LIGNES_VISIBLES\)/, "une page de cinq lignes ou moins se montre entière, sans chevrons");
  assert.match(source, /const par = LIGNES_VISIBLES - 1/, "au-delà : des feuillets de quatre lignes");
});
