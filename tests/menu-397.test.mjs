/* LOT 397 — LE MENU SANS LE FIL DE CRÉATION, ET `Sign out`. Eric, 27/12, devant R : « Je ne vois pas l'intérêt d'être
   déjà dans le fil de création dans la rubrique menu » · « ai je la possibilité de me déloguer ? ». */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { creerCarnet, popupQuitter, CLEF_CARNET, CLEF_CAMPAGNE } from "../ui/builder/campagne.mjs";

const lire = (f) => fs.readFileSync(new URL(`../ui/builder/${f}`, import.meta.url), "utf8");
const memoire = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test("1 — sur le Menu, la piste et ses chevrons s'effacent, leur place reste ; un seul écrivain", () => {
  const shell = lire("shell.mjs"), css = lire("shell.css");
  assert.equal(shell.split('belt.racine.dataset.seuil = "true"').length, 2, "`paintBelt`, et lui seul");
  assert.match(shell, /STEPS\[state\.step\]\.id === "universe" && !\(enDouble && !enDeuxPages\(\)\)/, "deux écrans : l'autre panneau est une étape");
  assert.match(css, /\.belt\[data-seuil\] > :is\(\.belt-track, \.belt-chevron\) \{ visibility: hidden; \}/);
});

test("2 — 🔴 SE DÉCONNECTER OUBLIE LA CLÉ DU MJ, et rien d'autre", () => {
  const m = memoire(), carnet = creerCarnet(m);
  carnet.retenir({ role: "player", code: "AUTRE", name: "Maren", title: "Autre" });
  carnet.retenir({ role: "dm", code: "TEST", name: "Meneur", title: "Essai", key: "clef-d-essai" });
  carnet.entrer({ role: "dm", code: "TEST", name: "Meneur" });
  carnet.deconnecter(carnet.courante());
  assert.equal(m.getItem(CLEF_CAMPAGNE), null, "on n'est plus dans la campagne");
  assert.equal(carnet.courante(), null);
  assert.deepEqual(carnet.lignes().map((x) => x.code), ["AUTRE"], "l'autre campagne reste au carnet");
  assert.doesNotMatch(m.getItem(CLEF_CARNET), /clef-d-essai/);
  carnet.deconnecter(null);
  assert.equal(carnet.lignes().length, 1, "sans campagne, rien ne part");
});

test("3 — la question dit ce que l'appareil oublie, et que rien n'est effacé", () => {
  const gestes = [], p = (role) => popupQuitter({ titre: "Essai", role, quitter: () => gestes.push("quitter"), annuler: () => gestes.push("annuler") });
  assert.match(p("dm").texte, /forgets the DM key/);
  assert.match(p("player").texte, /forgets the code and your name/);
  assert.match(p("dm").texte, /Nothing is deleted/);
  assert.deepEqual(p("dm").actions.map((a) => a.mot), ["Cancel", "Sign out"]);
  p("dm").actions[1].faire();
  assert.deepEqual(gestes, ["quitter"]);
});
