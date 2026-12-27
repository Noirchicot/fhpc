/* ══ LA FENÊTRE DE SOWLREACH — sa taille, sa place ═════════════════════════
   Lot 403, 27/12. Eric : *« pouvoir transformer en app pour pouvoir réduire la fiche latéralement. Que ça
   prenne peu d'espace en largeur par défaut »*, puis *« De base elle est à droite de l'écran, à l'ouverture
   du volet droit je l'imagine glisser vers la gauche en se déployant »*.

   Rien ici ne touche au navigateur : des nombres entrent, des nombres sortent (`tests/app-fenetre-403.test.mjs`).
   `app.mjs` les porte à la vraie fenêtre.

   LE DESSIN EST CELUI DE LA FICHE (fh-phb, `sheet.js`, `layout`) : un écran de 560, deux de 1132, 836 de haut
   et jusqu'à 940 quand la fenêtre a la place. Étroite, elle garde 4 de marge de chaque côté ; large, 8. */

const UN = 560, DEUX = 1132, HAUT = 940, MARGE_ETROITE = 8, MARGE_LARGE = 16;

/** Le plancher d'une app installée : Chrome refuse moins de 500 de large (mesuré, Chrome 159). Une fenêtre
 *  ouverte par un clic n'a pas ce plancher, elle s'ouvre donc plus étroite. */
export const LARGEUR_APP = 500;
export const LARGEUR_FENETRE = 420;
/** Au-dessous, la fiche ne montre pas deux écrans lisibles. */
export const PLANCHER_DEUX = 720;

const borne = (n, bas, haut) => Math.max(bas, Math.min(haut, n));

/** La hauteur que la fiche remplit à cette largeur, dans ce que l'écran offre. */
export const hauteurPour = (largeur, offerte) => Math.min(offerte, Math.round((HAUT * (largeur - MARGE_ETROITE)) / UN + MARGE_LARGE));

/** Calée à droite, en haut. `cadre` : ce que la fenêtre ajoute autour de la page (bords, barre de titre).
 *  @returns {{x:number,y:number,l:number,h:number}} la place et la taille EXTÉRIEURES */
export function caleeADroite({ ecran, cadre, largeur }) {
  const dedans = borne(largeur, 0, ecran.l - cadre.l), l = dedans + cadre.l;
  const h = Math.min(ecran.h, hauteurPour(dedans, ecran.h - cadre.h) + cadre.h);
  return { x: ecran.x + ecran.l - l, y: ecran.y, l, h };
}

/** Dépliée : la fiche garde sa taille à l'écran, le second écran prend sa place à droite, la fenêtre gagne
 *  donc vers la GAUCHE. Le bord droit ne bouge pas, sauf quand l'écran n'a plus de place à gauche. */
export function depliee({ ecran, cadre, fenetre }) {
  const echelle = (fenetre.l - cadre.l - MARGE_ETROITE) / UN;
  const l = Math.min(ecran.l, Math.max(PLANCHER_DEUX, Math.round(DEUX * echelle + MARGE_LARGE)) + cadre.l);
  return { ...fenetre, l, x: borne(fenetre.x + fenetre.l - l, ecran.x, ecran.x + ecran.l - l) };
}

/** Repliée : la largeur d'avant, le bord droit où il est. */
export function repliee({ ecran, cadre, fenetre, largeur }) {
  const l = Math.min(ecran.l, largeur + cadre.l);
  return { ...fenetre, l, x: borne(fenetre.x + fenetre.l - l, ecran.x, ecran.x + ecran.l - l) };
}

/** Touche-t-elle le bord droit ? Quelques pixels d'écart sont ceux de l'ombre ou d'un geste à la main. */
export const auBordDroit = ({ ecran, fenetre }) => Math.abs(ecran.x + ecran.l - (fenetre.x + fenetre.l)) <= 12;

/** Ce que `window.open` demande : la fenêtre étroite, déjà à droite (le cadre se mesure une fois ouverte). */
export function motsDOuverture({ ecran, largeur }) {
  const h = hauteurPour(largeur, ecran.h);
  return `popup,width=${largeur},height=${h},left=${Math.round(ecran.x + ecran.l - largeur)},top=${Math.round(ecran.y)}`;
}
