/* ══ LA RECHERCHE DE WARES — lot 441, 2027-01-02 (NORMES `equipement-wares-recherche`) ═══════
   ⚖️ Eric, sur la photo de la boutique : *« quand le carrousel est à droite, option search possible, clic popup search avec qq options »*. */
import test from "node:test";
import assert from "node:assert/strict";
import { createTestDocument } from "./dom-stub.mjs";

globalThis.document = createTestDocument();
const { trouver, rechercheNeuve, popupDeRecherche, PAR_PAGE_RECHERCHE } = await import("../ui/builder/recherche-wares.mjs");
const { construireLesWares } = await import("../ui/builder/wares-ecran.mjs");

const O = (nom, rayon, etagere, prix, plus = {}) => ({ ref: nom, nom, rayon, etagere, prix, prixTexte: prix === null ? "" : `${prix} cp`, payable: prix !== null && prix <= 1000, plan: false, ...plus });
const TOUT = [O("Rope", "Adventuring", "Camp", 100), O("Longsword", "Armory", "Martial", 1500), O("Dagger", "Armory", "Simple", 200),
  O("Antitoxin", "Apothecary", "Potions", 5000), O("Potion of Healing", "Apothecary", "Potions", 5000), O("Wand", "Arcana", "Wands", null, { plan: true })];
const noms = (o) => trouver(TOUT, { ...rechercheNeuve(), ...o }).map((x) => x.nom);

test("1 · sans réglage, tout le catalogue, par nom", () => {
  assert.deepEqual(noms({}), ["Antitoxin", "Dagger", "Longsword", "Potion of Healing", "Rope", "Wand"]);
});
test("2 · un mot se cherche dans le nom, puis dans l'étagère ; tous les mots comptent ; ni casse ni accent", () => {
  assert.deepEqual(noms({ mot: "pótion" }), ["Potion of Healing", "Antitoxin"]);
  assert.deepEqual(noms({ mot: "healing POTION" }), ["Potion of Healing"]);
  assert.deepEqual(noms({ mot: "zzz" }), []);
});
test("3 · la catégorie, la bourse et les plans filtrent ; par prix, ce qui n'en a pas est à la fin", () => {
  assert.deepEqual(noms({ rayon: "Armory", tri: "prix" }), ["Dagger", "Longsword"]);
  assert.deepEqual(noms({ bourse: true }), ["Dagger", "Rope"]);
  assert.deepEqual(noms({ plans: true }), ["Wand"]);
  assert.equal(noms({ tri: "prix" }).at(-1), "Wand");
});
test("4 · le popup : taper filtre, feuilleter avance, toucher rend l'objet et la liste", () => {
  const etat = rechercheNeuve(); let rendu = null, ferme = 0;
  const v = popupDeRecherche({ objets: TOUT, rayons: ["Adventuring", "Armory"], etat, surChoix: (o, l) => { rendu = [o.nom, l.length]; }, surFermer: () => { ferme += 1; } });
  const lignes = () => [...v.querySelectorAll(".wares-recherche-objet")].map((b) => b.dataset.ref);
  assert.equal(lignes().length, PAR_PAGE_RECHERCHE);
  const pas = [...v.querySelectorAll(".wares-recherche-pas")];
  assert.equal(pas[0].disabled, true);
  pas[1].click();
  assert.deepEqual(lignes(), ["Wand"]);
  const champ = v.querySelector(".wares-recherche-champ");
  champ.value = "sword"; champ.dispatchEvent(new Event("input"));
  assert.deepEqual(lignes(), ["Longsword"]);
  assert.deepEqual([etat.mot, etat.page], ["sword", 0], "⛔ la recherche se retrouve en rouvrant, sur sa première page");
  v.querySelector(".wares-recherche-objet").click();
  assert.deepEqual(rendu, ["Longsword", 1]);
  v.querySelector('[data-porte="fermer-recherche"]').click();
  assert.equal(ferme, 1);
});
test("5 · le bouton vit dans le vide à gauche du premier cran, et s'efface ailleurs", () => {
  const C = { categories: [{ nom: "A" }, { nom: "B" }], sousCategories: [{ nom: "a" }], objets: [] };
  const au = (categorie, plus = {}) => construireLesWares({ ...C, categorie, surRecherche: () => {}, ...plus }).noeud.querySelector(".wares-chercher");
  const b = au(0);
  assert.equal(b.parentNode.className, "roue-cale");
  assert.notEqual(b.parentNode.getAttribute("aria-hidden"), "true", "⛔ un bouton dans un vide muet ne se lit pas");
  assert.equal(b.dataset.loin, "non");
  /* ⚖️ lot 442 — « juste une loupe discrète et de petite taille » */
  assert.equal(b.textContent.trim(), "");
  assert.equal(b.getAttribute("aria-label"), "Search Wares");
  assert.equal(b.querySelectorAll("svg").length, 1);
  assert.equal(au(1).dataset.loin, "oui");
  assert.equal(au(0, { surRecherche: null }), null);
});
