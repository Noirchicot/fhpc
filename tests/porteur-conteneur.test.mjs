/* ══ LOT 440 — QUI PORTE CE CONTENEUR (NORMES `equipement-porteur-du-conteneur`) ══
   ⚖️ Eric, 2027-01-01 : « Les party bags auront leur propre poids et qui le porte; Idem pour les External Storage » ; son dessin : un
   portrait et un nom par personnage, puis « Other, fill in, weight not counted ». */
import test from "node:test";
import assert from "node:assert/strict";
import { createTestDocument } from "./dom-stub.mjs";

globalThis.document = createTestDocument();
const { popupDuPorteur, PORTEUR_MAX } = await import("../ui/builder/porteur-conteneur.mjs");
const { cheminDuPorteur, porteursDesSections, motDuPorteur, boitesDehors } = await import("../ui/builder/equipment-step.mjs");
const doc = (...choices) => ({ build: { choices } });

test("1 — le porteur s'écrit au document, un scalaire par conteneur ; vide, personne", () => {
  assert.equal(cheminDuPorteur(5), "backpack.sections[5].porteur");
  const d = doc({ path: cheminDuPorteur(5), value: "Maren Oak" }, { path: cheminDuPorteur(6), value: " " }, { path: "backpack.sections[6].name", value: "Cart" });
  assert.deepEqual([...porteursDesSections(d)], [[5, "Maren Oak"]]);
  assert.deepEqual([...porteursDesSections(null)], []);
});

test("2 — ⛔ un porteur ne change aucun poids : le rangement reste dehors (Eric, 30/12 : « leur propre arithmétique »)", () => {
  const nu = doc({ path: "backpack.sections[5].name", value: "Cart" }, { path: "backpack.sections[5].dehors", value: 1 });
  const porte = doc(...nu.build.choices, { path: cheminDuPorteur(5), value: "Maren Oak" });
  assert.deepEqual([...boitesDehors(porte)], [...boitesDehors(nu)]);
  assert.equal(boitesDehors(porte).size, 1, "témoin : il est bien dehors");
});

test("3 — le mot de l'en-tête, et s'il se choisit ici", () => {
  assert.deepEqual(motDuPorteur({ dehors: true }, "Maren Oak"), { mot: "Carried by Maren Oak", choix: true });
  assert.deepEqual(motDuPorteur({ dehors: true }, undefined), { mot: "Left behind", choix: true });
  assert.equal(motDuPorteur({ party: true }).choix, false, "le groupe se choisit sur la fiche");
  assert.deepEqual(motDuPorteur({}), { mot: "On you", choix: false });
});

test("4 — le popup : un bouton par personnage, le choisi dit, et un nom à écrire", () => {
  const dits = [];
  const p = popupDuPorteur({ titre: "Who carries the cart?", note: "Own weight.", surChoix: (v) => dits.push(v), surFermer: () => dits.push(null),
    gens: [{ valeur: "Maren Oak", nom: "Maren Oak", choisi: true }, { valeur: "", nom: "Nobody", sansPortrait: true }], autre: { valeur: "", sous: "weight not counted" } });
  const qui = [...p.querySelectorAll("button.sac-porteurs-qui")];
  assert.deepEqual(qui.map((b) => b.getAttribute("aria-pressed")), ["true", "false"]);
  assert.equal(qui[0].querySelector(".sac-porteurs-portrait").textContent, "M", "sans image, son initiale");
  assert.equal(qui[1].querySelector(".sac-porteurs-portrait"), null);
  qui[1].click();
  const champ = p.querySelector(".sac-porteurs-champ");
  champ.value = `  ${"x".repeat(40)}`;
  p.querySelector(".sac-porteurs-pied button").click();
  assert.deepEqual(dits, ["", "x".repeat(PORTEUR_MAX)], "le nom écrit est rogné, et Done l'emporte");
  champ.value = "";
  p.querySelector(".sac-porteurs-pied button").click();
  assert.equal(dits.at(-1), null, "rien d'écrit : on ferme sans rien changer");
});
