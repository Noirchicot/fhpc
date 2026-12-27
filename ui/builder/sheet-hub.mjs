/* ══ 🃏 SHEET — au bout du menu, la fiche du personnage — lot 398 ═════════════════════════════════════
   ⚖️ Eric, 27/12, mot pour mot : *« Au bout de menu défilant il y a sheet. C'est notre nouvelle fiche de perso. Dans la
   fiche de perso y'a un bouton avec une enclume »* · *« Et connecte au builder »*.

   ⭐ CE N'EST PAS UNE COPIE : c'est la page « My characters » du site (fh-phb, `docs/characters`), servie par la même
   origine, donc avec les mêmes personnages, le même compte et le même état de jeu. Le builder range le personnage,
   puis lui tend son adresse ; elle fait le reste.
   ⚖️ LE HUB EST CELUI DU LOT 395 — *« la fiche est réduite de 10 %, ce qui nous laisse de l'espace pour 3 boutons »* —,
   avec ses quatre portes : `List` (ce que Sheet montrait), `Manage` (l'enclume de la fiche), `Live` (la fiche en
   grand, dans sa page), `Export`.
   🗄️ Lot 395 : la place portait une MAQUETTE de la fiche (`fiche-v2-disposition.mjs`), et `Live` la montrait à la place
   du belt. La vraie fiche les remplace toutes les deux.
   ⛔ Ce module ne connaît ni le document ni le magasin : il pose des nœuds et rend des adresses. */

import { swapContent } from "./socle.mjs?v=948";

/** La page du site. ⛔ Sans hôte : même origine que le builder, ou ce n'est pas le même magasin. */
export const PAGE_DES_FICHES = "/fh-phb/characters/";
/** @param {{dedans?:boolean, enclume?:boolean, niveaux?:boolean}} [o]  `dedans` : dans le builder ; `enclume` : son popup déjà
 *   ouvert ; `niveaux` : en coulisse, pour les écrans de niveau (`niveaux.mjs`, lot 399) */
export const adresseDeLaFiche = (id, { dedans = false, enclume = false, niveaux = false } = {}) =>
  `${PAGE_DES_FICHES}#open=${encodeURIComponent(id)}${dedans ? "&builder" : ""}${enclume ? "&anvil" : ""}${niveaux ? "&levels" : ""}`;

/** LA GÉOMÉTRIE DU LOT 395, en blg : l'aperçu à 0,9 dans la scène de 375 × 500, puis la rangée dans ce qui reste (35,6) —
 *  des cases de 30, alignées sur les bords de l'aperçu ; leur cible est la rangée entière. */
export const SCENE = Object.freeze({ l: 375, h: 500 });
export const APERCU = Object.freeze({ echelle: 0.9, x: 18.75, y: 0, l: 337.5, h: 464.4 });
const RANGEE = Object.freeze({ y: APERCU.h, h: SCENE.h - APERCU.h, dessin: 30, l: 78.375, pas: 86.375 });
export const PORTES_DU_HUB = Object.freeze([["liste", "List"], ["manage", "Manage"], ["live", "Live"], ["export", "Export"]]);
export const MOTS_DE_SHEET = Object.freeze({
  arrive: "Opening the sheet…",
  /* ⚠️ brouillons anglais à Eric */
  absente: "The sheet opens on the site, and it did not answer. List shows this character here.",
  sansMagasin: "This browser keeps nothing between visits, so the sheet cannot open. List shows this character here."
});

function eld(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}
const px = (v) => `${Math.round(v * 1000) / 1000}px`;

/** ⛔ Le garde 7 interdit `.style` : les cotes sortent dans une feuille construite. */
export function feuilleDuHub() {
  const boite = (x, y, l, h) => `left:${px(x)};top:${px(y)};width:${px(l)};height:${px(h)}`;
  const creux = (RANGEE.h - RANGEE.dessin) / 2;
  return [
    `.sheet-hub > .sheet-hub-liste{${boite(0, APERCU.y, SCENE.l, APERCU.h)}}`,
    `.sheet-hub > .sheet-hub-fiche{${boite(APERCU.x, APERCU.y, APERCU.l, APERCU.h)}}`,
    `.sheet-hub-fiche > iframe{width:${px(APERCU.l / APERCU.echelle)};height:${px(APERCU.h / APERCU.echelle)};scale:${APERCU.echelle}}`,
    ...PORTES_DU_HUB.map(([id], i) => `.sheet-hub > [data-hub="${id}"]{${boite(APERCU.x + i * RANGEE.pas, RANGEE.y, RANGEE.l, RANGEE.h)};border-width:${px(creux)} 0}`)
  ].join("\n");
}

/** LE HUB — la fiche (ou la liste), puis les quatre portes. ⭐ `List` est un interrupteur : touché encore, la fiche revient.
 *  @param {{vue:"fiche"|"liste", liste?:HTMLElement, clef?:string, nom?:string, surBouton:(id:string)=>void}} o
 *   `clef` : quel personnage, dans quel état — la coquille ne repeint pas une fiche qui montre déjà le bon. */
export function construireLeHubSheet(o) {
  const hub = eld("section", "sheet-hub");
  hub.dataset.vue = o.vue === "liste" ? "liste" : "fiche";
  const feuille = eld("style", "", feuilleDuHub());
  feuille.setAttribute("data-fhpc", "sheet-hub");
  hub.append(feuille);
  if (hub.dataset.vue === "liste") {
    const liste = eld("div", "sheet-hub-liste");
    if (o.liste) liste.append(o.liste);
    hub.append(liste);
  } else {
    const place = eld("div", "sheet-hub-fiche");
    place.dataset.clef = o.clef || "";
    place.dataset.nom = o.nom || "";
    place.append(eld("p", "sheet-hub-mot", MOTS_DE_SHEET.arrive));
    hub.append(place);
  }
  for (const [id, mot] of PORTES_DU_HUB) {
    const bouton = eld("button", "sheet-hub-porte", mot);
    bouton.type = "button";
    bouton.dataset.hub = id;
    if (id === "liste") bouton.dataset.lit = String(hub.dataset.vue === "liste");
    bouton.addEventListener("click", () => o.surBouton && o.surBouton(id));
    hub.append(bouton);
  }
  return hub;
}

/** La fiche entre dans sa place — le personnage est rangé, la page répond. */
export function poserLaFiche(place, adresse) {
  const cadre = eld("iframe");
  cadre.title = `${place.dataset.nom || "Character"}, character sheet`;
  cadre.src = adresse;
  swapContent(place, [cadre]);
}
export function direSansFiche(place, mot) { swapContent(place, [eld("p", "sheet-hub-mot", mot)]); }
