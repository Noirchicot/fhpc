/* ══ X5 — LES TROIS ORGANES D'UN VIVIER DE JETONS — lot 402 ═══════════════════════════
   La GRILLE de jetons qu'on choisit, la rangée des PAGES, et le COLLECTEUR qui reçoit le choix.
   ⭐ Ils sont nés dans `x5-parchemin.mjs` (lots 285 → 361) ; les pièces du Soulforge
   (`x5-soulforge.mjs`) en ont besoin à l'identique. ⛔ Deux copies divergeraient au premier geste
   réglé : ils vivent donc ici, et chaque fiche ne dit que ce qui lui est propre (ses jetons, le
   nom de son créneau, ce qui s'ouvre au tap).

   ⚖️ LES GESTES SONT CEUX DE LA MAISON (NORMES `geste-armer-puis-poser`) :
     · VOIR = tap (doigt) · clic droit (souris) → la fiche du jeton ;
     · ARMER = clic gauche (souris) · appui long immobile (doigt) → le collecteur s'allume ;
     · POSER = clic ou tap sur lui, ou glisser.
   🔴 LOT 334 — PAS DE PÉAGE SUR UN VIVIER : Eric, 27/09, « Le drag and drop pour les parchemins ne
   fonctionne pas ». Le glisser part au mouvement (lot 355).

   ⛔ AUCUNE COTE ICI : la feuille de X5 pose la boîte de chaque organe depuis sa table. */
import { corpsDuJeton } from "./jeton-objet.mjs?v=959";
import { armerJeton, fantome, MAINTIEN_EQUIPEMENT_MS } from "./glisser.mjs?v=959";
/* 🧭 LOT 330 — l'astrolabe : la molette de la souris sur les chevrons horizontaux */
import { armerEngrenage } from "./engrenage.mjs?v=959";

function elx(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}
export const borne = (n, min, max) => Math.max(min, Math.min(max, n));

/** La page à montrer : celle qu'on demande ; ⭐ sans demande, celle du jeton choisi. */
export function pageCourante({ offerts, choisi, page, parPage }) {
  const pages = Math.max(1, Math.ceil(offerts.length / parPage));
  const voulue = Number.isInteger(page) ? page : (choisi ? Math.floor(offerts.indexOf(choisi) / parPage) : 0);
  return { pages, page: borne(voulue, 0, pages - 1) };
}

/** ⚖️ LA GRILLE — un jeton par choix, le corps de tous les jetons (`corpsDuJeton`).
 *  `aria-pressed` dit le jeton choisi à l'œil (le halo, `shell.css`) comme à l'oreille.
 *  @param {object} o
 *   · `organe` — le nom de l'organe dans la table ; `etiquette` — ce qu'entend le lecteur d'écran ;
 *   · `offerts`, `choisi` — les choix (des records) ; `page`, `parPage` ;
 *   · `clefDe(x)` — ce que le choix écrit (unique dans la grille) ; `nomDe(x)` ;
 *   · `sousDe(x)`, `marqueDe(x)` — facultatifs : une seconde ligne, la marque de la bande ;
 *   · `creneau` — ⭐ LA SEULE DESTINATION : en double écran, d'autres créneaux vivent dans la page
 *     (le collecteur de Wares, les cases du sac), ⛔ un choix de X5 n'y va pas ;
 *   · `cle` — le préfixe de la clef d'armement (ce qui survit à un repeint, lot 361) ;
 *   · `surChoisir(clef)` · `surInfo(x)`. */
export function grilleDeJetons({ organe, etiquette, offerts, choisi, page, parPage, clefDe, nomDe,
  sousDe = null, marqueDe = null, creneau, cle, surChoisir = null, surInfo = null }) {
  const grille = elx("div", "x5-sorts");
  grille.dataset.organe = organe;
  grille.setAttribute("role", "list");
  grille.setAttribute("aria-label", etiquette);
  for (const x of offerts.slice(page * parPage, (page + 1) * parPage)) {
    /* ⭐ la case de Wares (`wares-case`, l'élément de liste) porte le bouton — ⛔ un bouton qui
       se dirait `listitem` perdrait son rôle de bouton */
    const c = elx("div", "wares-case");
    c.setAttribute("role", "listitem");
    const b = elx("button", "wares-jeton x5-sort");
    b.type = "button";
    const clef = clefDe(x);
    const sous = sousDe ? sousDe(x) : "";
    const marque = marqueDe ? marqueDe(x) : "";
    b.dataset.sort = clef;
    b.setAttribute("aria-pressed", x === choisi ? "true" : "false");
    b.setAttribute("aria-label", [nomDe(x), sous, marque, x === choisi ? "chosen" : ""].filter(Boolean).join(", "));
    b.append(...corpsDuJeton({ nom: nomDe(x) }));
    if (sous) b.append(elx("span", "x5-sous", sous));
    if (marque) {
      const m = elx("span", "jeton-qte", marque);
      m.setAttribute("aria-hidden", "true");
      b.querySelector(".jeton-marques").append(m);
    }
    const choisir = () => { if (surChoisir) surChoisir(clef); };
    armerJeton(b, {
      grammaire: true,
      cle: `${cle}:${clef}`,
      onVoir: surInfo ? () => surInfo(x) : undefined,
      accepte: (cible) => cible.dataset.creneau === creneau,
      onLever: (px, py) => fantome.lever(b, px, py),
      onBouger: (px, py) => fantome.suivre(px, py),
      onPoser: () => fantome.ranger(),
      onTap: () => {},
      onDepot: (vise) => { if (vise === creneau) choisir(); },
    });
    /* ⌨️ LE CLAVIER GARDE SON CHOIX : `Entrée` sur un bouton émet un `click` sans pointeur
       (`detail === 0`). ⛔ Un clic de souris ou de doigt porte `detail ≥ 1` et passe déjà par
       `armerJeton` : l'écouter ici choisirait deux fois. */
    b.addEventListener("click", (ev) => { if (ev && ev.detail === 0) choisir(); });
    c.append(b);
    grille.append(c);
  }
  return grille;
}

/** ⚖️ LES PAGES — la règle de Wares (`liste-une-seule-page-pas-de-fleches`) : une seule page,
 *  pas de chevrons ; ⛔ et pas par `display: none` — un chevron qu'on ne compose pas ne se
 *  tabule pas. Le compte reste : il dit « 1/1 ». ⭐ Les chevrons tournent en rond. */
export function rangeeDesPages({ page, pages, groupe, surPage = null }) {
  const out = [];
  const vers = (sens) => surPage(String((page + sens + pages) % pages));
  if (pages > 1) {
    for (const [nom, sens, mot, dit] of [["PAGE G", -1, "‹", "Previous page"], ["PAGE D", 1, "›", "Next page"]]) {
      const c = elx("button", "wares-chevron x5-page", mot);
      c.type = "button";
      c.dataset.organe = nom;
      c.dataset.sens = sens < 0 ? "gauche" : "droite";   /* lot 326 : le miroir du chevron de Pack */
      c.setAttribute("aria-label", dit);
      if (surPage) c.addEventListener("click", () => vers(sens));
      /* 🧭 LOT 330 — la molette tourne les pages (elles tournent en rond, comme au clic) */
      armerEngrenage(c, { groupe, avancer: (s) => { if (!surPage) return false; vers(s); return true; } });
      out.push(c);
    }
  }
  const compte = elx("span", "wares-compte x5-pages", `${page + 1}/${pages}`);
  compte.dataset.organe = "PAGES";
  out.push(compte);
  return out;
}

/** ⚖️ LE COLLECTEUR — l'organe `JETON` du plan (87 × 48, la cote d'un jeton : « un collecteur = un
 *  jeton en taille », NORMES §1 ter bis).
 *  ⚖️ Eric, 26/09 : *« le collecteur doit être vide pour accueillir le sort dans X5 »*.
 *   · VIDE : le collecteur de l'Équipement, tel quel — `.gear-collecteur`, le creux sans liseré de
 *     NORMES §2 ter, qui s'allume sous le doigt (`[data-vise]`). ⛔ Aucun mot.
 *   · REMPLI : il porte le jeton de l'objet À VENIR, nommé par le MOTEUR. Il ouvre l'aperçu X1.
 *     ⭐ Il reste une CIBLE : un autre choix glissé dessus le remplace.
 *  ⚖️ LOT 300 — L'ALLER-RETOUR : *« Ce collecteur peut faire un aller retour, mais son contenu n'est
 *  pas un item tant qu'on n'a pas fait send »*. Lâché hors de toute cible, il se vide (`surVider`).
 *  @param {object} o — `nom` (`null` = vide) · `vide` : l'étiquette du creux · `creneau` · `clef` ·
 *   `surApercu` · `surVider` · 🪟 `auVoisin(cible)` : lâché dans le collecteur de la page voisine
 *   (double écran, lot 307) ; absent en vue simple, ou tant que `Send` n'est pas armé. */
export function collecteur({ nom, vide, creneau, clef, surApercu = null, surVider = null, auVoisin = null }) {
  if (!nom) {
    const creux = elx("div", "gear-collecteur x5-collecteur");
    creux.dataset.organe = "JETON";
    creux.dataset.creneau = creneau;
    creux.dataset.vise = "false";
    creux.dataset.compte = "0";
    creux.dataset.rempli = "false";
    creux.setAttribute("aria-label", vide);
    return creux;
  }
  const jeton = elx("button", "wares-jeton x5-jeton x5-collecteur");
  jeton.type = "button";
  jeton.dataset.organe = "JETON";
  jeton.dataset.creneau = creneau;
  jeton.dataset.vise = "false";
  jeton.dataset.rempli = "true";
  jeton.setAttribute("aria-label", `${nom} — preview`);
  jeton.append(...corpsDuJeton({ nom }));
  const apercu = () => { if (surApercu) surApercu(); };
  armerJeton(jeton, {
    maintien: MAINTIEN_EQUIPEMENT_MS,   /* ⏱️ l'appui long qui ARME (lot 355 : ⛔ plus une attente avant le glisser) */
    /* 🖐️ LOT 347 — VOIR = tap / clic droit → l'aperçu ; ARMER = clic gauche / appui long → en double
       écran, le collecteur voisin s'allume ; en vue simple il n'a nulle part où aller : bref refus (6b) */
    grammaire: true,
    cle: clef,   // 🖐️ LOT 361 — LE jeton de l'écran : ce qui survit à un repeint
    onVoir: apercu,
    onTap: () => {},
    onLever: (x, y) => fantome.lever(jeton, x, y),
    onBouger: (x, y) => fantome.suivre(x, y),
    onPoser: () => fantome.ranger(),
    onDepot: () => {},   // lâché sur un créneau (lui-même) : il reste
    onHorsCible: () => { if (surVider) surVider(); },
    onDepotVoisin: auVoisin ? (c, cible) => auVoisin(cible) : undefined,
    accepteVoisin: (cible) => cible.dataset.creneau === "collecteur",
  });
  /* ⌨️ le clavier garde l'aperçu : `Entrée` émet un `click` sans pointeur (`detail === 0`) */
  jeton.addEventListener("click", (ev) => { if (ev && ev.detail === 0) apercu(); });
  return jeton;
}
