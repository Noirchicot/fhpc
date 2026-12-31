/* ══ LE LIVRE FHD ET LES COUCHES — lot 432 ═══════════════════════════════
   ⛔ Cette suite ne lit pas le dépôt voisin : elle éprouve la copie commitée (`src/tools/livre-fhd.json`) et ses refus. L'accord avec
   la source elle-même se vérifie là-bas : `python3 livre-fhd/livre.py verifie <fhpc>`. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIVRE, poserLeLivre } from "../src/tools/livre-fhd.mjs";
import { buildLayer as especes, readSrdLayer } from "../src/tools/gen-fh-species-layer.mjs";
import { buildLayer as trainings } from "../src/tools/gen-fh-trainings-layer.mjs";

const couche = (id) => JSON.parse(readFileSync(new URL(`../layers/${id}.layer.json`, import.meta.url), "utf8"));
const compte = (id, genre) => Object.keys(LIVRE[id][genre]).length;

test("LF1 — le livre porte ses lignes, et chaque couche commitée dit mot pour mot ce qu'il dit", () => {
  assert.deepEqual(Object.keys(LIVRE).sort(), ["fh-gems-en", "fh-species-en", "fh-trainings-en"]);
  assert.deepEqual([compte("fh-species-en", "species"), compte("fh-trainings-en", "training"), compte("fh-gems-en", "gem"), compte("fh-gems-en", "shelving")], [4, 13, 27, 27]);
  for (const [id, genres] of Object.entries(LIVRE)) {
    const la = couche(id);
    for (const [genre, lignes] of Object.entries(genres)) for (const [k, dit] of Object.entries(lignes)) assert.deepEqual(la.records[genre][k], dit, k);
  }
});

test("LF2 — un générateur relancé garde ce qui a été corrigé au livre, et nomme la ligne", () => {
  const { layer } = especes({ srd: readSrdLayer() }), avant = structuredClone(layer), faux = structuredClone(LIVRE);
  assert.deepEqual(poserLeLivre(layer), [], "au départ, la source et le livre disent la même chose");
  faux["fh-species-en"].species["fh:species:en:araag"].data.speed_ft = 35;
  assert.deepEqual(poserLeLivre(layer, faux), ["fh:species:en:araag"]);
  assert.equal(layer.records.species["fh:species:en:araag"].data.speed_ft, 35);
  for (const id of Object.keys(avant.records.species)) if (id !== "fh:species:en:araag") assert.deepEqual(layer.records.species[id], avant.records.species[id], `${id} n'a pas bougé`);
  layer.records.species["fh:species:en:araag"].data.speed_ft = 1;
  assert.equal(faux["fh-species-en"].species["fh:species:en:araag"].data.speed_ft, 35, "la couche a sa copie, elle ne touche pas au livre");
});

test("LF3 — ⛔ une ligne du livre que la couche ne produit pas JETTE, en la nommant", () => {
  const { layer } = trainings({ srd: readSrdLayer() }), faux = structuredClone(LIVRE);
  faux["fh-trainings-en"].training["fh:training:en:net"] = { name: "Net", slug: "net", data: {} };
  assert.throws(() => poserLeLivre(layer, faux), /fh:training:en:net/);
});
