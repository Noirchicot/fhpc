/* ══ LE GARDE DES CLIGNOTEMENTS ET DES TRANSPARENCES — lot 400 ═════════════════════════════════════
   ⚖️ Eric, 27/12, mot pour mot : *« Profites en pour corriger les glitch du builder au passage, Notemment sur les drag and
   drop. Les des un peu trop transparent à l'arrivée, Des flickr à certains endroits etc »*.

   ── CE QUE CES GARDES TIENNENT (NORMES `geste-ce-qui-se-glisse-est-plein`, `socle-une-image-arrive-avec-son-ecran`) ──
   1. le dé posé est plein ;
   2. le dé qui arrive est plein tôt dans sa chute, et son animation ne garde pas sa dernière image ;
   3. le fantôme est plein, et sa matière est opaque ;
   4. un remplacement de contenu décode ses images avec lui ;
   5. les portraits se demandent d'avance, une fois ; une absence se retient ;
   6. la carte de Destiny porte ses cotes ;
   🗄️ 7 (les niveaux ouverts en coulisse) est parti avec les niveaux du builder, lot 417. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { reglesDeLaFeuille, stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();
const lis = (f) => fs.readFileSync(new URL(`../ui/builder/${f}`, import.meta.url), "utf8");
const CSS = stripComments(lis("shell.css")), REGLES = reglesDeLaFeuille(CSS);
const { swapContent } = await import("../ui/builder/socle.mjs");
const I = await import("../ui/builder/images.mjs");

test("1 — 🎲 un dé posé est plein : aucune règle ne le pâlit parce qu'il est pris", () => {
  const pales = REGLES.filter((r) => /data-pris/.test(r.sel) && /opacity/.test(r.corps));
  assert.deepEqual(pales.map((r) => r.sel), []);
});

test("2 — 🎲 le dé qui arrive est plein au quart de sa chute, et rend la main à la feuille", () => {
  const chute = CSS.match(/@keyframes ability-se-poser \{([\s\S]*?)\n\}/)[1], plein = chute.match(/(\d+)%\s*\{\s*opacity: 1;/);
  assert.ok(plein && Number(plein[1]) <= 30, "⛔ un fondu qui dure toute la chute laisse voir le tapis au travers");
  const regle = CSS.match(/animation: ability-se-poser [^;]+;/)[0];
  assert.match(regle, /backwards;$/, "⛔ `both` garde la dernière image : la place d'origine ne pâlit plus au premier glisser");
});

test("3 — 👻 le fantôme est plein, et sa matière ne laisse rien passer", () => {
  const f = REGLES.filter((r) => r.sel.split(",").some((s) => s.trim() === ".glisse-fantome")).map((r) => r.corps).join(";");
  assert.match(f, /opacity: 1;/);
  assert.match(f, /--jeton-teinte: var\(--jeton-teinte-pleine\)/);
  assert.match(stripComments(lis("tokens.css")), /--jeton-teinte-pleine: color-mix\(in srgb, var\(--accent\) 20%, var\(--surface\)\);/,
    "la même part d'accent que `--jeton-teinte`, sur la surface au lieu du vide");
});

test("4 — 🖼️ une image arrive avec son écran, sauf celle qui a dit autre chose", () => {
  const hote = document.createElement("div"), page = document.createElement("section"), nue = document.createElement("img"), lente = document.createElement("img");
  lente.decoding = "async"; page.append(nue, lente);
  swapContent(hote, [page]);
  assert.deepEqual([nue.decoding, lente.decoding], ["sync", "async"]);
});

test("5 — 🖼️ un portrait se demande d'avance, une seule fois ; un absent se retient", () => {
  const vues = [], fenetre = { Image: class { constructor() { vues.push(this); } addEventListener(t, f) { this[t] = f; } }, requestIdleCallback: (f) => f() };
  I.prechauffer(["a.webp", "b.webp"], fenetre); I.prechauffer(["b.webp", "c.webp"], fenetre);
  assert.deepEqual(vues.map((i) => i.src), ["a.webp", "b.webp", "c.webp"]);
  assert.equal(I.estAbsente("b.webp"), false);
  vues[1].error();
  assert.equal(I.estAbsente("b.webp"), true);
  I.prechauffer(["d.webp"], null);   /* pas de fenêtre : rien ne jette */
  assert.match(stripComments(lis("catalogue.mjs")), /estAbsente\(image\) \? imageSecours : image/, "⛔ la fiche redemande un fichier qu'on sait absent");
});

test("6 — 🃏 la carte de Destiny tient sa place avant d'arriver", () => {
  const pas = stripComments(lis("destiny-step.mjs")), [, l, h] = pas.match(/"card-final-img";\s*img\.width = (\d+);\s*img\.height = (\d+);/).map(Number);
  /* les cotes écrites sont celles du fichier : l'en-tête VP8 porte les siennes */
  const f = fs.readFileSync(new URL("../ui/builder/assets/arcana/the-hermit.webp", import.meta.url));
  assert.deepEqual([l, h], [f.readUInt16LE(26) & 0x3fff, f.readUInt16LE(28) & 0x3fff]);
});
