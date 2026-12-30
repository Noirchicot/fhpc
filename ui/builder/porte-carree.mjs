/* ══ LA PORTE CARRÉE — les trois portes à image du pied d'Équipement — lot 311, 2026-09-27 ══
   ⚖️ Eric, 27/09, mot pour mot : *« Parfait je valide les 3. Dans les 3 écrans. Tu gardes le
   bouton send toujours centré. Tu dégages le livre qui n'a pas d'utilité dans équipement. Tu
   places les 3 carrés répartis équitablement à gauche de send »*, puis *« Quand on est sur
   l'écran en question le bouton est grisé »*, amendé le soir : *« Plutôt que de griser on essaye le
   halo autour de la fenêtre active »*. NORMES `equipement-portes-carrees`.

   ⛔ MODULE FEUILLE : aucun import, aucune cote, aucune couleur. Il ne sait pas sur quel écran
   il est posé, et c'est la condition pour que les trois écrans d'Équipement (Gear, le sac,
   Wares) portent LE MÊME organe. Sa matière (le relief, l'image en masque, le mot T0 italique)
   vit au socle, dans `shell.css` (`.porte-carree`) ; ses images dans `tokens.css`
   (`--porte-image-*`) ; ses cotes au plan de chaque écran (sorte `porte-carree`).
   ⭐ LA DOCTRINE DU JETON (`jeton-objet.mjs`), APPLIQUÉE UNE FOIS DE PLUS : un organe que
   plusieurs écrans portent descend dans un module feuille, sous un nom neutre.

   ⚖️ LE CARRÉ DE L'ÉCRAN COURANT (Gear sur Gear, Pack sur le sac, Wares sur Wares) ne mène nulle
   part : il porte `aria-current="page"`, et le socle l'entoure du HALO de l'actif (`shell.css`,
   `.porte-carree[aria-current="page"]`). Eric, 27/09 : *« Plutôt que de griser on essaye le halo
   autour de la fenêtre active »* — 🗄️ il était grisé (`disabled`) depuis le matin même.
   ⛔ Il n'est donc PAS `disabled` : c'est l'attribut `aria-current`, et lui seul, qui le désigne.
   ⛔ Il ne reçoit AUCUN écouteur : un clic sur l'écran où l'on est serait un clic qui ment.
   ⛔ Et il n'est pas retiré : Eric veut les trois, partout, au même endroit. */

/** Les trois carrés, DANS L'ORDRE DU PIED — le même sur les trois écrans.
 *  ⚖️ Eric, 27/09 au soir : *« Modifie l'ordre de gauche à droite Gear/pack/ wares »*.
 *  · `id` : la porte (`data-porte`), celle que l'écran publie par `surPorte` — la même clef
 *    que l'ancien bouton à mot, donc le même geste ;
 *  · `mot` : ce qui est écrit sur l'image (Eric, 27/09 : `Backpack`, trop large, devient `Pack`) ;
 *  · `nom` : le nom accessible — l'écran où la porte mène. */
export const PORTES_CARREES = Object.freeze([
  Object.freeze({ id: "gear", mot: "Gear", nom: "Gear" }),
  Object.freeze({ id: "backpack", mot: "Pack", nom: "Backpack" }),
  Object.freeze({ id: "wares", mot: "Wares", nom: "Wares" }),
]);

function el(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** UNE porte carrée.
 *  @param {{id:string, mot:string, nom:string}} porte  une entrée de `PORTES_CARREES`
 *  @param {{courant?:string, surPorte?:(id:string)=>void}} [options]
 *  @returns {HTMLButtonElement} */
export function porteCarree(porte, options = {}) {
  const b = el("button", "porte-carree");
  b.type = "button";
  b.dataset.porte = porte.id;
  b.setAttribute("aria-label", porte.nom);
  /* l'image est un FILIGRANE peint en masque : on ne la lit pas, le mot et le nom suffisent */
  const image = el("span", "porte-carree-image");
  image.setAttribute("aria-hidden", "true");
  b.append(image, el("span", "porte-carree-mot", porte.mot));
  if (porte.id === options.courant) {
    b.setAttribute("aria-current", "page");
  } else {
    b.addEventListener("click", () => options.surPorte && options.surPorte(porte.id));
  }
  return b;
}

/** 🔄 30/12, LOT 424 — LE CARRÉ À MENU (NORMES `equipement-double-ecran-carre`). Eric : *« Le double screen va être à gauche
 *  des bouton de navigation interne il devient carré »*. ⭐ Le MÊME organe (classe, image en masque, mot), mais une BOÎTE et
 *  non un bouton : elle porte un contrôle natif (`menu`, un `<select>`) posé par-dessus, invisible — c'est lui qu'on tape,
 *  et c'est le menu du système qui s'ouvre. ⛔ Un `<button>` ne peut pas contenir un contrôle : le doigt n'y arriverait pas.
 *  ⛔ Toujours un module feuille : il ne sait ni ce que le menu propose ni sur quel écran il est posé.
 *  @param {{ id: string, mot: string }} porte   `id` choisit l'image et la teinte au socle (`data-porte`)
 *  @param {HTMLElement} menu                    le contrôle natif, déjà nommé (`aria-label`) par qui le fabrique
 *  @param {{ actif?: boolean }} [options]       `actif` : le halo de l'actif (ce que le menu commande est ouvert) */
export function carreAMenu(porte, menu, options = {}) {
  const b = el("div", "porte-carree porte-double");
  b.dataset.porte = porte.id;
  if (options.actif) b.dataset.actif = "true";
  const image = el("span", "porte-carree-image");
  image.setAttribute("aria-hidden", "true");
  /* le mot est un dessin pour l'œil : le contrôle porte déjà son nom (⛔ pas lu deux fois) */
  const mot = el("span", "porte-carree-mot", porte.mot);
  mot.setAttribute("aria-hidden", "true");
  b.append(image, mot, menu);
  return b;
}

/** LE GROUPE DES TROIS, dans l'ordre du pied. ⭐ La grille du pied (`shell.css`) le pose dans
 *  la cellule de gauche et le répartit ; l'écran n'a qu'à le mettre avant `Send`.
 *  @param {{courant?:string, surPorte?:(id:string)=>void}} [options]
 *  @returns {HTMLElement} */
export function portesCarrees(options = {}) {
  const g = el("div", "portes-carrees");
  /* 🔄 30/12, LOT 424 — `avant` : un carré de plus, EN TÊTE (le carré à menu du double écran) ; la boîte les répartit tous
     au même pas. ⛔ Le module ne sait pas ce que c'est : on le lui donne. */
  if (options.avant) g.append(options.avant);
  for (const porte of PORTES_CARREES) g.append(porteCarree(porte, options));
  return g;
}
