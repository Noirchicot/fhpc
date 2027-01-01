/* ══ LA DERNIÈRE ÉTAPE : ET APRÈS LE NIVEAU 1 ? — lot 417 ═══════════════════════════════════════
   ⚖️ Eric, 2026-12-30, mot pour mot : *« Retire du builder lvl 1 tout ce qui a été rajouté pour monter en lvl. Par contre mets une
   dernière étape dans le fil qui explique que pour monter plus haut en niveau il faut aller dans l'expert »*.
   « L'expert » est l'écran de la fiche qui s'appelait `Manage character` ; 🔄 LOT 439 — Eric, 1/1/2027 : *« On va appeler ce mode expert
   désormais »*. Le joueur lit partout `Expert mode`, jamais `Expert` seul : c'est déjà un palier de compétence. Le code dit encore Manage.

   ⛔ CET ÉCRAN NE CHOISIT RIEN ET N'ÉCRIT RIEN : il dit où la suite se passe, et y mène. La coquille range le personnage puis ouvre
   sa fiche sur Manage (`versManage`) ; un personnage à qui il manque un choix n'a pas encore de fiche, et la porte le dit. */

export const MOTS_DE_LA_SUITE = Object.freeze({
  titre: "Higher levels",
  ici: "This builder creates your character at level 1. Everything it asked for is behind you.",
  suite: "To go higher, open your sheet and its Expert mode: each new level is taken there, with its choices, and the earlier ones can be changed.",
  porte: "Expert mode",
  pasEncore: "Your character needs its sheet first: finish the steps before this one."
});

function eld(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** @param {{pret:boolean}} ctx  `pret` : la création est complète, la fiche existe
 *  @param {(action:{kind:string}) => void} onAction */
export function renderSuiteStep(ctx, onAction) {
  const section = eld("section", "suite-step dalle-intermediaire");
  section.append(eld("h2", "guide-titre", MOTS_DE_LA_SUITE.titre), eld("p", "suite-mot", MOTS_DE_LA_SUITE.ici), eld("p", "suite-mot", MOTS_DE_LA_SUITE.suite));
  const porte = eld("button", "fiche-action suite-porte", MOTS_DE_LA_SUITE.porte);
  porte.type = "button";
  porte.disabled = !ctx.pret;
  porte.addEventListener("click", () => onAction({ kind: "versManage" }));
  section.append(porte);
  if (!ctx.pret) section.append(eld("p", "suite-mot suite-attente", MOTS_DE_LA_SUITE.pasEncore));
  return section;
}
