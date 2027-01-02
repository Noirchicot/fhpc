/* ══ LOT 440 — LE NOM D'UN OBJET EST TOUJOURS ENTIER (NORMES `equipement-nom-entier`) ══
   ⚖️ Eric, 2027-01-02 : « Je veux les noms entiers, quitte à réduire la taille des icônes elles aussi de 10% », et la veille « tout en
   maintenant la taille des caractères ». ⭐ La mesure elle-même se fait dans un navigateur (le banc) ; ici, ce que le module promet. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder");
const N = await import("../ui/builder/nom-entier.mjs");
const source = stripComments(fs.readFileSync(path.join(UI, "nom-entier.mjs"), "utf8"));
const shell = stripComments(fs.readFileSync(path.join(UI, "shell.css"), "utf8"));

test("1 — ⚖️ le nom ne quitte pas sa place : sous la bande, et juste sous les marques s'il a trois lignes ; ⛔ jamais centré, jamais par-dessus", () => {
  /* Eric, 02/01, 00:54 : « Le texte reste toujours placé comme avant » */
  assert.deepEqual(N.ESSAIS[0], [1, 0, false], "le premier essai est le dessin, tel quel");
  assert.ok(N.ESSAIS.every((e) => e.length === 3 && typeof e[2] === "boolean"), "deux places et pas une de plus");
  assert.ok(N.ESSAIS.every((e) => e[0] >= 0.87 && e[0] <= 1), "jamais d'interligne où deux lignes se touchent");
  assert.ok(N.ESSAIS.findIndex((e) => e[1] > 1) > N.ESSAIS.findIndex((e) => e[0] === 0.87), "les lettres ne se serrent beaucoup qu'en dernier");
});

test("2 — ⛔ il ne touche ni au caractère ni au texte : des attributs, et une règle par valeur", () => {
  assert.doesNotMatch(source, /font-size|fontSize|\.style\b|textContent\s*=|ellipsis/, "⛔ aucune taille, aucun style en ligne, aucun texte récrit");
  const f = N.feuilleDuNom();
  for (const [l, s] of N.ESSAIS) {
    assert.ok(f.includes(`[data-nom-ligne="${l}"]{--nom-ligne:${l}}`), `interligne ${l}`);
    if (s) assert.ok(f.includes(`[data-nom-serre="${s}"]{`), `serré ${s}`);
  }
  /* ⚖️ lot 442 — Eric, 02/01, 17:00 : « juste tu coupes pour pas que ça dépasse » : trop long pour trois lignes, et seulement alors */
  assert.equal(N.LIGNES_MAX, 3);
  assert.match(shell, /\.jeton-nom \{[^}]*-webkit-line-clamp:\s*3;[^}]*overflow:\s*hidden/, "la coupe du jeton");
  assert.doesNotMatch(/\[data-nom="coupe"\] > \.jeton-nom \{([^}]*)\}/.exec(shell)[1], /display|overflow|line-clamp/, "⛔ le nom coupé garde cette coupe");
  assert.match(shell, /\[data-nom="entier"\] > \.jeton-nom \{[^}]*overflow:\s*visible/, "le nom mesuré ne se coupe plus");
  for (const v of ["--nom-haut", "--nom-ligne", "--nom-serre", "--nom-cote"]) assert.ok(shell.includes(`var(${v},`), `${v} a son repli dans la feuille`);
});

test("3 — seuls les jetons d'objet des trois écrans : ⛔ ni le craft, ni une case vide", () => {
  assert.match(N.JETONS_NOMMES, /\.gear-emplacement\[data-occupe\]/);
  assert.match(N.JETONS_NOMMES, /\.sac-case\[data-occupe\]/);
  assert.match(N.JETONS_NOMMES, /\.wares-jeton:not\(\.x5-sort\):not\(\.x5-jeton\)/);
});

test("4 — sans moteur de mise en page, il se tait ; et la coquille l'appelle une fois l'écran en page", () => {
  const avant = globalThis.document;
  globalThis.document = createTestDocument();
  try { assert.doesNotThrow(() => N.ajusterLesNoms(globalThis.document)); } finally { globalThis.document = avant; }
  const coquille = stripComments(fs.readFileSync(path.join(UI, "shell.mjs"), "utf8"));
  assert.match(coquille, /ajusterLesNoms\(frame\.stage\)/, "l'écran");
  assert.match(coquille, /ajusterLesNoms\(passif\.stage\)/, "et son voisin, en double écran");
});
