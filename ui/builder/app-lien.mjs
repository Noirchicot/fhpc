/* ══ D'OÙ L'ON VIENT, OÙ L'ON EST — lot 403 ════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12, mot pour mot : *« Toute la zone builder c'est soulreach […]. C'est pour ça que je te demande de garder
   cette identité graphique distincte. Il serait bien d'avoir un point de retour vers le site FH »* · *« et de pouvoir
   transformer en app »*.

   Le builder vit à trois endroits : un onglet, la fenêtre que le site ouvre (`fhpc-builder`), et le cadre du même nom
   dans l'app (`ui/app/`). Ce module dit lequel, et ce que ça change : le lien de retour, et le chemin vers Dropbox.
   ⛔ Il ne pose aucun nœud ; `universe-step.mjs` dessine le lien qu'il rend. */

import { FH_WEB } from "./liens-fh.mjs?v=970";
import { PAGE_DES_FICHES } from "./sheet-hub.mjs?v=970";

/** Le nom de fenêtre du builder (fh-phb, `fh-widget.js`), et celui de la fiche. */
const FENETRE = "fhpc-builder", FICHE = "fh-sheet";
/** L'adresse de l'app, vue du builder ; `#licence` y montre l'attribution du SRD en entier. */
export const APP = "../app/";
export const LICENCE_DU_SRD = `${APP}#licence`;

/** L'app qui tient ce builder, ou `null`. ⚠️ Un cadre d'une autre origine refuse qu'on le regarde. */
export function lApp(fenetre) {
  try {
    return (fenetre && fenetre.name === FENETRE && fenetre.parent !== fenetre && fenetre.parent.sowlreach) || null;
  } catch { return null; }
}

/** LE POINT DE RETOUR, en tête du Menu.
 *  · dans l'app : la liste des fiches, qui porte à son tour le lien vers le site ; ⛔ pas « My characters », la porte du
 *    même nom, plus bas sur R, ouvre celle du builder ;
 *  · dans la fenêtre que le site a ouverte : le site, dans un onglet — la petite fenêtre reste le builder ;
 *  · dans un onglet : le site, à la place.
 *  @returns {{mot:string, href:string, cible:string|null}} */
export function pointDeRetour(fenetre) {
  if (lApp(fenetre)) return { mot: "Sheets", href: `${PAGE_DES_FICHES}#characters`, cible: FICHE };
  return { mot: "Fate’s Hand", href: `${FH_WEB}/`, cible: fenetre && fenetre.name === FENETRE ? "_blank" : null };
}

/** PARTIR CHEZ DROPBOX depuis l'app : sa page refuse d'être dans un cadre, c'est donc l'app entière qui y va. */
export const fenetreQuiPart = (fenetre) => (lApp(fenetre) ? fenetre.parent : fenetre);

/** ET EN REVENIR : Dropbox rend la main à cette page, seule, dans la fenêtre de l'app (l'app a laissé sa note dans la
 *  visite). On lui repasse la réponse, déjà retirée de l'adresse ; elle rouvre ses deux cadres et la tend au builder.
 *  @param {{code:string|null, etat:string|null, erreur:string|null}} retour  ce que `retirerLeRetour` a rendu
 *  @returns {string|null} l'adresse où aller */
export function retourVersLApp(fenetre, retour) {
  try {
    if (fenetre.parent !== fenetre || !fenetre.sessionStorage.getItem("sowlreach")) return null;
    const q = new URLSearchParams({ state: retour.etat || "", ...(retour.erreur ? { error: retour.erreur } : { code: retour.code || "" }) });
    return `${APP}?${q}`;
  } catch { return null; }
}
