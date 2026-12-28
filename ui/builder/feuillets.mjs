/* ══ LES FEUILLETS — L'ORGANE, SANS SON ÉCRAN — lot 409 ══════════════════════════════════════════════════
   ⚖️ Eric, 28/12, devant quatre captures du builder : *« Pas de scroll dans le builder »*. Un texte plus long que sa
   fenêtre ne défile plus : il se lit en FEUILLETS, que deux chevrons tournent, avec leur compte (`2/4`).
   ⭐ LA FENÊTRE NE CHANGE PAS DE TAILLE, et l'écran ne sait rien du nombre de lignes : le texte coule en colonnes de la
   largeur de la fenêtre (`column-count: 1`, hauteur bornée : ce qui ne tient pas part dans une colonne de plus, à
   droite), et tourner un feuillet décale la colonne suivante sous la fenêtre. Une ligne n'est jamais coupée en deux
   (`break-inside: avoid`, dans la feuille).
   ⚠️ POURQUOI CE N'EST PAS DU CSS SEUL : aucune règle ne sait dire « combien de colonnes ce texte a pris ». Il faut
   mesurer, donc du code ; le code ne fait que COMPTER et AMENER la colonne lue sous la fenêtre (`scrollLeft`, sur une
   boîte que le doigt ne fait pas défiler : `overflow: hidden`). ⛔ Aucun style en ligne (garde 7) : la feuille garde tout
   le dessin, et la hauteur de la fenêtre vient du GABARIT — le même texte, en flux, invisible et inerte, qui donne à la
   fenêtre la hauteur naturelle du texte tant qu'elle tient, et la laisse se réduire à ce qui reste de l'écran sinon.
   ⛔ CE MODULE N'IMPORTE RIEN, comme `defilement-chevrons.mjs`, l'organe qu'il remplace là où l'on ne défile plus. */

function el(tag, className, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children || []) node.append(child);
  return node;
}

/** Combien de feuillets : `largeur` de la fenêtre, `coulee` du texte en colonnes, `gouttiere` entre deux colonnes.
 *  ⛔ Jamais zéro : une fenêtre pas encore mise en page (largeur 0) a UN feuillet, et les chevrons restent cachés. */
export function nombreDeFeuillets(largeur, coulee, gouttiere = 0) {
  if (!(largeur > 0) || !(coulee > 0)) return 1;
  return Math.max(1, Math.round((coulee + gouttiere) / (largeur + gouttiere)));
}

/** Met `contenu` en feuillets. `gabarit` est le MÊME texte, rendu une seconde fois par l'écran (jamais un clone : un nœud
 *  rendu porte ses écouteurs, un gabarit n'en veut aucun) ; sans lui la fenêtre prend ce que l'écran lui laisse.
 *  Rend `{ cadre, tourne }` : la fenêtre à poser là où le texte défilait, et la paire de chevrons avec son compte, à poser
 *  où l'écran a de la place (la tête de l'item : elle ne coûte aucune ligne). `tourne` reste invisible tant qu'il n'y a
 *  qu'un feuillet (`data-seul`). */
export function enFeuillets(contenu, gabarit, { avant = "Previous page", apres = "Next page" } = {}) {
  const page = el("div", "feuillets-page", [contenu]);
  const cadre = el("div", "feuillets", [page]);
  if (gabarit) {
    const fantome = el("div", "feuillets-gabarit", [gabarit]);
    fantome.setAttribute("aria-hidden", "true");
    fantome.setAttribute("inert", "");
    cadre.append(fantome);
  }
  const compte = el("span", "grille-compte", []);
  let k = 0, n = 1, pas = 0;
  const dis = () => {
    compte.textContent = `${k + 1}/${n}`;
    gauche.disabled = k === 0;
    droite.disabled = k === n - 1;
    tourne.dataset.seul = String(n < 2);
  };
  const va = (i) => {
    k = Math.max(0, Math.min(i, n - 1));
    page.scrollLeft = k * pas;
    dis();
  };
  const fleche = (signe, nom, sens) => {
    const b = el("button", "grille-fleche", [document.createTextNode(signe)]);
    b.type = "button";
    b.setAttribute("aria-label", nom);
    b.addEventListener("click", () => va(k + sens));
    return b;
  };
  const gauche = fleche("‹", avant, -1), droite = fleche("›", apres, 1);
  const tourne = el("div", "feuillets-tourne", [gauche, compte, droite]);
  /* ⚠️ RIEN N'EST MESURABLE AVANT LA MISE EN PAGE (voir `defilement-chevrons.mjs`) : une lecture à la première image,
     et l'observateur pour ce qui bouge après (la largeur du panneau, un item voisin qui se règle).
     📏 La gouttière se LIT dans la feuille (`column-gap`), elle ne s'écrit pas ici : un pas de colonne est la largeur de
     la fenêtre plus elle. */
  const relire = () => {
    const gouttiere = typeof getComputedStyle === "function" ? parseFloat(getComputedStyle(page).columnGap) || 0 : 0;
    pas = page.clientWidth + gouttiere;
    n = nombreDeFeuillets(page.clientWidth, page.scrollWidth, gouttiere);
    va(k);
  };
  /* ⌨️ Un lien d'un feuillet caché qui prend le focus au clavier amène sa colonne sous la fenêtre : le compte suit. */
  page.addEventListener("scroll", () => {
    if (!(pas > 0)) return;
    const vu = Math.max(0, Math.min(Math.round(page.scrollLeft / pas), n - 1));
    if (vu !== k) { k = vu; dis(); }
  }, { passive: true });
  dis();
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(relire);
  if (typeof ResizeObserver === "function") new ResizeObserver(relire).observe(cadre);
  return { cadre, tourne, relire };
}
