/* ══ LA RECHERCHE DE WARES — LE POPUP ═════════════════════════════════════════
   Lot 441. ⚖️ Eric, 2027-01-02, sur sa photo de la boutique : *« Cf photo quand le carrousel est à droite, option search possible, clic
   popup search avec qq options »* (NORMES `equipement-wares-recherche`). Le bouton vit dans le vide à gauche du premier cran ; il ouvre
   ceci : un mot, une catégorie, l'ordre, ce que la bourse paie, les plans. Un résultat touché mène à l'objet.

   ⭐ MODULE FEUILLE : il PEINT et il TRIE ce qu'on lui donne, et rend un choix. ⛔ Il ne sait ni d'où vient le catalogue, ni ce que tient la
   bourse, ni ce qu'« ouvrir » veut dire : le builder et la fiche le lui disent chacun à sa façon. */

function el(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** les résultats d'une page : ce qui tient sous les réglages sans défiler, la dalle faisant 495 */
export const PAR_PAGE_RECHERCHE = 5;

/** ⭐ L'ÉTAT D'UNE RECHERCHE — tenu par l'appelant, qui la retrouve telle quelle en rouvrant. */
export const rechercheNeuve = () => ({ mot: "", rayon: "", tri: "nom", bourse: false, plans: false, page: 0 });

const plat = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** LES OBJETS QUI RÉPONDENT, dans l'ordre. ⭐ Tous les mots tapés doivent s'y trouver ; un nom qui répond passe avant une étagère qui répond
 *  (« potion » rend d'abord les objets qui le disent, puis le reste de l'étagère Potions). Par prix, ce qui n'en a pas ferme la marche.
 *  @param {{ nom: string, rayon: string, etagere: string, prix: number | null, payable: boolean, plan: boolean }[]} objets */
export function trouver(objets, etat) {
  const mots = plat(etat.mot).split(/\s+/).filter(Boolean);
  const rang = (o) => {
    const nom = plat(o.nom);
    if (mots.every((m) => nom.includes(m))) return 0;
    const tout = `${nom} ${plat(o.etagere)} ${plat(o.rayon)}`;
    return mots.every((m) => tout.includes(m)) ? 1 : 2;
  };
  const prix = (o) => (typeof o.prix === "number" ? o.prix : Infinity);
  const parNom = (a, b) => a.o.nom.localeCompare(b.o.nom, "en", { numeric: true });
  return objets.filter((o) => (!etat.rayon || o.rayon === etat.rayon) && (!etat.bourse || o.payable) && (!etat.plans || o.plan))
    .map((o) => ({ o, r: rang(o) })).filter((x) => x.r < 2)
    .sort(etat.tri === "prix" ? (a, b) => (prix(a.o) === prix(b.o) ? parNom(a, b) : prix(a.o) < prix(b.o) ? -1 : 1) : (a, b) => a.r - b.r || parNom(a, b))
    .map((x) => x.o);
}

/** @param {object} o
 *   `objets` — [{ ref, nom, rayon, etagere, prix, prixTexte, payable, plan }] ; `rayons` — les catégories, dans l'ordre de la boutique ;
 *   `etat` — celui de `rechercheNeuve`, ÉCRIT ici ; `surChoix(objet, liste)` · `surFermer()`. */
export function popupDeRecherche({ objets = [], rayons = [], etat = rechercheNeuve(), surChoix = null, surFermer = null } = {}) {
  const voile = el("div", "gear-voile wares-recherche-voile");
  voile.dataset.organe = "recherche-voile";
  const fermer = () => { if (surFermer) surFermer(); };
  const p = el("div", "wares-recherche");
  p.setAttribute("role", "dialog");
  p.setAttribute("aria-label", "Search Wares");

  const geste = (classe, mot, nom, agir) => {
    const b = el("button", classe, mot);
    b.type = "button";
    b.setAttribute("aria-label", nom);
    b.addEventListener("click", agir);
    return b;
  };
  const change = (o) => { Object.assign(etat, o, { page: 0 }); peindre(); };

  const champ = el("input", "wares-recherche-champ");
  champ.type = "search";
  champ.value = etat.mot;
  champ.placeholder = "Search by name…";
  champ.setAttribute("aria-label", "Search by name");
  champ.setAttribute("autocomplete", "off");
  champ.addEventListener("input", () => change({ mot: champ.value }));
  /* ⭐ Entrée range le clavier du téléphone, qui couvre les résultats */
  champ.addEventListener("keydown", (e) => { if (e && e.key === "Enter") { e.preventDefault(); if (typeof champ.blur === "function") champ.blur(); } });

  const choix = (nom, paires, valeur, agir) => {
    const s = el("select", "wares-recherche-choix");
    s.setAttribute("aria-label", nom);
    for (const [v, mot] of paires) {
      const q = el("option", null, mot);
      q.value = v;
      if (v === valeur) q.selected = true;
      s.append(q);
    }
    s.value = valeur;
    s.addEventListener("change", () => agir(s.value));
    return s;
  };
  const bascule = (clef, mot) => {
    const b = geste("wares-recherche-bascule", mot, mot, () => { change({ [clef]: !etat[clef] }); b.setAttribute("aria-pressed", String(etat[clef])); });
    b.dataset.clef = clef;
    b.setAttribute("aria-pressed", String(Boolean(etat[clef])));
    return b;
  };
  if (etat.rayon && !rayons.includes(etat.rayon)) etat.rayon = "";
  const reglages = el("div", "wares-recherche-reglages");
  reglages.append(
    choix("Category", [["", "All categories"], ...rayons.map((r) => [r, r])], etat.rayon, (v) => change({ rayon: v })),
    choix("Sort", [["nom", "By name"], ["prix", "By price"]], etat.tri, (v) => change({ tri: v })),
    bascule("bourse", "I can afford it"), bascule("plans", "Blueprints"));

  const liste = el("div", "wares-recherche-liste");
  liste.setAttribute("role", "list");
  const compte = el("p", "wares-recherche-compte");
  compte.setAttribute("aria-live", "polite");
  const avant = geste("wares-recherche-pas", "‹", "Previous results", () => { etat.page -= 1; peindre(); });
  const apres = geste("wares-recherche-pas", "›", "Next results", () => { etat.page += 1; peindre(); });

  function peindre() {
    const trouves = trouver(objets, etat), pages = Math.max(1, Math.ceil(trouves.length / PAR_PAGE_RECHERCHE));
    etat.page = Math.max(0, Math.min(etat.page | 0, pages - 1));
    avant.disabled = etat.page === 0;
    apres.disabled = etat.page >= pages - 1;
    compte.textContent = trouves.length ? `${trouves.length} ${trouves.length > 1 ? "items" : "item"}, ${etat.page + 1}/${pages}` : "No item";
    liste.textContent = "";
    if (!trouves.length) liste.append(el("p", "wares-recherche-vide", "Nothing matches. Try another word or category."));
    for (const o of trouves.slice(etat.page * PAR_PAGE_RECHERCHE, (etat.page + 1) * PAR_PAGE_RECHERCHE)) {
      const b = geste("wares-recherche-objet", undefined, `Open ${o.nom}`, () => { if (surChoix) surChoix(o, trouves); });
      b.dataset.ref = o.ref;
      const qui = el("span", "wares-recherche-qui");
      qui.append(el("span", "wares-recherche-nom", o.nom), el("span", "wares-recherche-ou", o.etagere === o.rayon ? o.rayon : `${o.rayon}, ${o.etagere}`));
      b.append(qui, el("span", "wares-recherche-prix", o.prixTexte || (o.plan ? "Blueprint" : "No price")));
      const ligne = el("div", "wares-recherche-ligne");
      ligne.setAttribute("role", "listitem");
      ligne.append(b);
      liste.append(ligne);
    }
  }
  peindre();

  const pied = el("div", "wares-recherche-pied");
  const fini = el("button", "gear-porte", "Close");
  fini.type = "button";
  fini.dataset.porte = "fermer-recherche";
  fini.addEventListener("click", fermer);
  const pas = el("div", "wares-recherche-pages");
  pas.append(avant, compte, apres);
  pied.append(pas, fini);

  p.append(champ, reglages, liste, pied);
  voile.addEventListener("click", (e) => { if (!e || e.target === voile) fermer(); });
  voile.append(p);
  return voile;
}
