/* ══ LE JETON D'UN OBJET POSSÉDÉ — son corps et ses quatre marques ═══════════
   ⛔ MODULE FEUILLE : aucun import, aucune cote, aucune couleur. Il ne sait pas
   sur quel écran il est posé, et c'est la condition pour qu'il y en ait deux.

   🔴 POURQUOI IL EXISTE, ET C'EST UNE LEÇON PAYÉE. Eric, 17/09, sur l'interrupteur
   du menu que j'étais en train de recopier au lieu de le reprendre : *« t'es pas
   foutu de récupérer le bouton du menu et de le mettre ici, bordel ! »*. Le même
   piège attendait ici : le sac (lot 214) allait redessiner la tuile de R.
   ⭐ LA DOCTRINE, APPLIQUÉE POUR LA TROISIÈME FOIS *(l'interrupteur, les chevrons
   de Destiny, ce jeton)* : un organe que DEUX écrans portent descend dans un
   module feuille, et il prend un nom NEUTRE. `gear-objet` disait l'écran qui
   l'avait porté le premier ; `jeton-nom` dit ce que c'est.

   ⚖️ CE QU'IL DESSINE — le croquis d'Eric du 17/09, et rien d'autre :
     · le NOM, sur trois lignes au plus ;
     · une BANDE de quatre marques qu'il ne touche jamais — verrou à gauche,
       quantité encadrée au centre, cercle d'encre à droite, et le rond violet
       qui remplit le centre de ce cercle.
   ⛔ LES COTES VIVENT DANS `tokens.css` (`--jeton-marque`, `--jeton-bande`) et
   la feuille les lit. Ce module ne pose AUCUN nombre. */

/** Les trois états, dans l'ordre où le croquis les lit : verrou, porté, harmonisé.
 *  ⭐ La table voyage avec l'organe — personne n'a à se rappeler que `harmonise`
 *  lit `attuned`. */
const MARQUES = Object.freeze([
  ["verrou", "locked"], ["equipe", "equipped"], ["harmonise", "attuned"]
]);

/* ⚖️ 02/01/2027, LOT 441 — LES TROIS DESSINS SONT DE VRAIS TRACÉS, ⛔ PLUS DES MASQUES. Photo de l'iPad d'Eric, 01:54 UTC : cadenas, maillons
   et coche illisibles, une pastille coupée net à droite. WebKit peint un masque `url(svg)` en une image de 8,4 px, PUIS l'agrandit avec
   l'écran ; un tracé posé dans la page, lui, se dessine à la taille vue (NORMES `jeton-marques-dans-un-cercle`).
   ⛔ Aucune couleur ici : chaque forme dit son RÔLE (`disque`, `trait`, `plein`), la feuille a l'encre. Boîte 24 × 24. */
const SVG = "http://www.w3.org/2000/svg";
const DISQUE = ["circle", "disque", { cx: 12, cy: 12, r: 12 }];
const DESSINS = Object.freeze({
  verrou: [["rect", "plein", { x: 7, y: 11, width: 10, height: 7, rx: 1.2 }], ["path", "trait", { d: "M8.8 11 V8.8 a3.2 3.2 0 0 1 6.4 0 V11", "stroke-width": 1.9 }]],
  equipe: [["path", "trait", { d: "M6.8 12.6 L10.6 16.2 L17.2 8.4", "stroke-width": 2.6 }]],
  harmonise: [["path", "trait", { d: "M10.4 8.8 H8.2 a3.2 3.2 0 0 0 0 6.4 H10.4 M13.6 8.8 H15.8 a3.2 3.2 0 0 1 0 6.4 H13.6 M9.6 12 H14.4", "stroke-width": 1.9, transform: "rotate(-45 12 12)" }]]
});
function dessin(marque) {
  const noeud = document.createElementNS(SVG, "svg");
  noeud.setAttribute("viewBox", "0 0 24 24");
  for (const [forme, role, cotes] of [DISQUE, ...DESSINS[marque]]) {
    const n = document.createElementNS(SVG, forme);
    n.setAttribute("class", `jeton-marque-${role}`);
    for (const [k, v] of Object.entries(cotes)) n.setAttribute(k, String(v));
    noeud.append(n);
  }
  return noeud;
}

function el(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** Le corps d'un jeton posé : le nom, puis la bande des marques.
 *  @param {{nom:string, qte?:number, equipped?:boolean, attuned?:boolean, locked?:boolean}} pose
 *  @returns {HTMLElement[]} les nœuds, dans l'ordre — l'appelant les append où il veut.
 *
 *  ⚖️ LA QUANTITÉ EST UNE MARQUE, PLUS UN MORCEAU DU NOM — Eric, 17/09 : *« la
 *  quantité encadrée ou pas, avec un x99 en T0 »*. ⛔ Elle suivait le nom sur sa
 *  ligne et lui mangeait des caractères : un nom long perdait sa fin pour afficher
 *  « ×2 ». ⭐ Et elle reste MUETTE au lecteur d'écran — le nom accessible de la
 *  case la dit déjà, une fois et en toutes lettres (`motDuJeton`). */
export function corpsDuJeton(pose) {
  const noeuds = [el("span", "jeton-nom", pose.nom)];
  /* ⚖️ LA DIAGONALE DE LA RECETTE — Eric, 2026-09-23 : *« une diagonale de bas
     en haut, moitié inférieure droite bleue »*.
     ⛔ CE N'EST PAS UNE CINQUIÈME MARQUE : les quatre marques vivent dans la
     bande haute de 12 (`jeton-quatre-marques-de-la-bande`), et ce fond n'y
     entre pas. Il ne déplace pas le nom et ne prend aucune des quatre places.
     ⭐ ET IL EST DESSINÉ ICI, dans l'organe, pas dans les écrans qui l'appellent :
     ils portent le MÊME jeton, et deux copies divergeraient à la première marque
     ajoutée (doctrine du lot 214).
     🔴 ILS SONT TROIS, ET CE COMMENTAIRE EN DISAIT DEUX — « R et le sac ». Wares
     appelle `corpsDuJeton` comme eux (`wares-ecran.mjs`), et c'est justement lui
     qui ne posait pas `recette` : les kits du catalogue n'ont porté aucune
     diagonale entre le lot qui l'a créée et le lot 256, sans qu'aucun garde
     rougisse. ⛔ UNE LISTE PAR NOM EST INCOMPLÈTE PAR CONSTRUCTION — et celle-ci
     vivait dans la phrase qui expliquait de ne pas se répéter. La liste qui fait
     foi est `grep -l corpsDuJeton ui/builder/*.mjs`, pas celle-ci ; si tu ajoutes
     un quatrième écran, c'est LUI qui doit apprendre la pose.
     ⛔ MUET AU LECTEUR D'ÉCRAN : `motDuJeton` dit déjà « recipe » en toutes
     lettres — une couleur que rien ne prononce est une information réservée
     aux voyants. */
  if (pose.recette === true) {
    const fond = el("span", "jeton-recette");
    fond.setAttribute("aria-hidden", "true");
    /* 🔴 CE NŒUD NE PEINT PLUS RIEN (lot 264) : il est la MARQUE que l'hôte lit
       par `:has(> .jeton-recette)`, et c'est l'hôte qui peint la diagonale dans
       son propre fond (`shell.css`). ⛔ L'ancien commentaire disait « l'ordre du
       DOM suffit » : faux — un enfant positionné se peint devant tout contenu en
       flux, et le bleu recouvrait la seconde ligne du nom. Il reste en tête par
       habitude, ⛔ plus par nécessité. */
    noeuds.unshift(fond);
  }
  const marques = el("span", "jeton-marques");
  if (pose.qte > 1) {
    const q = el("span", "jeton-qte", `×${pose.qte}`);
    q.setAttribute("aria-hidden", "true");
    marques.append(q);
  }
  for (const [marque, clef] of MARQUES) {
    const m = el("span", "jeton-marque");
    m.dataset.marque = marque;
    m.dataset.etat = pose[clef] === true ? "oui" : "non";
    m.setAttribute("aria-hidden", "true");
    if (pose[clef] === true) m.append(dessin(marque));
    marques.append(m);
  }
  noeuds.push(marques);
  return noeuds;
}

/** Ce que le lecteur d'écran entend d'un jeton posé, à la suite du nom de sa place.
 *  ⭐ LES TROIS ÉTATS SE DISENT, pas seulement le port : une marque visible que rien
 *  ne prononce est une information réservée aux voyants. */
export function motDuJeton(pose) {
  return `${pose.nom}${pose.qte > 1 ? ` ×${pose.qte}` : ""}`
    + `${pose.recette ? ", recipe" : ""}`
    + `${pose.equipped ? ", equipped" : ""}`
    + `${pose.attuned ? ", attuned" : ""}`
    + `${pose.locked ? ", locked" : ""}`;
}
