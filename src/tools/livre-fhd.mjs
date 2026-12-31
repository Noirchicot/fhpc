/* ══ LE LIVRE FHD, POUR LES GÉNÉRATEURS — lot 432 ══════════════════════════
   Le contenu Fate's Hand (ce qu'on choisit, possède, lance) a UNE source : `livre-fhd/lignes/` du dépôt du site (fh-phb), écrite
   ligne par ligne. `python3 livre-fhd/livre.py verse <fhpc>`, là-bas, écrit les couches d'ici ET `livre-fhd.json`, à côté de ce
   module : ce que le livre dit des trois couches qu'un générateur refait (espèces, trainings, gemmes).

   🔴 POURQUOI UNE COPIE COMMITÉE : relancer un générateur aurait effacé, sans un mot, ce qui a été corrigé au livre. Et les
   suites ne lisent pas le dépôt voisin (`fh-changes.test.mjs`). ⛔ Le fichier ne se retouche pas à la main.

   ⭐ LE LIVRE FAIT FOI, ET IL LE DIT : une ligne que la source d'ici dirait autrement prend le texte du livre, et le générateur la
   NOMME. Une ligne du livre que le générateur ne produit pas JETTE : elle aurait disparu en silence. */
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

export const LIVRE = JSON.parse(readFileSync(new URL("./livre-fhd.json", import.meta.url), "utf8"));

/** Pose sur une couche générée ce que le livre dit de ses lignes. Rend la liste des ids que la source disait autrement.
 *  @param {{id:string, records:object}} layer  modifiée sur place
 *  @param {object} [livre] un argument, pour que la suite puisse en tendre un faux */
export function poserLeLivre(layer, livre = LIVRE) {
  const autres = [];
  for (const [genre, lignes] of Object.entries(livre[layer.id] || {})) for (const [id, dit] of Object.entries(lignes)) {
    const ici = layer.records[genre];
    if (!ici || !Object.hasOwn(ici, id)) throw new Error(`livre-fhd : « ${id} » est au livre, et la couche « ${layer.id} » ne la produit pas.`);
    if (!isDeepStrictEqual(ici[id], dit)) { ici[id] = structuredClone(dit); autres.push(id); }
  }
  return autres;
}
/** Le même, qui le dit à voix haute : ce que les générateurs appellent. */
export function poserEtDire(layer) {
  const autres = poserLeLivre(layer);
  if (autres.length) console.warn(`${layer.id} : le livre FHD fait foi pour ${autres.join(", ")}`);
}
