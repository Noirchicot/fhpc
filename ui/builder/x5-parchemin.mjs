/* ══ X5 — LA FICHE BLUEPRINT DU PARCHEMIN DE SORT — lot 285 ═══════════════════════════
   ⚖️ LA DICTÉE QUI FAIT FOI — Eric, 2026-09-26 :
        « choisir : classe de sort · choisir lvl
          4 étages de sorts token, un dropdown
          send »
   puis « toujours mettre rareté prix qté ».
   ⭐ LUE AINSI : Blueprint / CLASS ▾ · LEVEL ▾ / quatre rangées de JETONS de sorts / les pages /
   la NOTE (rareté · temps · prix, puis Qty · Total) / QTY · le COLLECTEUR du parchemin · la
   bourse / Cancel · SEND TO (« un dropdown ») · Send.
   ⚖️ LOT 290 — Eric, 26/09 : *« le collecteur doit être vide pour accueillir le sort dans X5 »*.
   Le collecteur est VIDE tant qu'aucun sort n'est choisi ; on y GLISSE un jeton de sort (au
   doigt, le tap ouvre l'info du sort ; à la souris, le clic gauche choisit).

   📐 LE PLAN COTÉ : `FH-WEB/FHPC/Plan-ecran-X5/X5_gen.py`, famille `parchemin` (v4), recopié
   dans `x5-disposition.mjs`. ⛔ Aucune cote ne s'écrit ici : la feuille de X5 pose chaque
   organe, `feuilleDuParchemin` ne dit que la grille — et elle la LIT dans la table.
   🧮 LES RÈGLES : `craft-parchemin.mjs` (classes, niveaux, cote) et `bareme-srfh.mjs` (la
   table du SRD). ⛔ Aucune règle de jeu ici.

   ⭐ LES PIÈCES COMMUNES SONT CELLES DE LA COQUILLE — `menu`, `laBourse`, `lePied`, `or` et
   la feuille des cotes arrivent en argument depuis `construireX5` (`x5-ecran.mjs`). ⛔ Ce
   module ne les importe pas : `x5-ecran` l'importe, un import en retour ferait une boucle ;
   ⛔ et il ne les recopie pas : deux pieds divergeraient au premier réglage. */
import * as D from "./x5-disposition.mjs?v=985";
import { enPieces, PLAFOND_QTE } from "./craft.mjs?v=985";
import { classesDesSorts, niveauxDeLaClasse, sortsDe, motDuNiveau, coteDUnParchemin, nomDuParchemin }
  from "./craft-parchemin.mjs?v=985";
import { DESTINATIONS } from "./gear-ecran.mjs?v=985";
import { lieuxDEnvoi } from "./collecteur-envoi.mjs?v=985";
import { estPlanParchemin } from "../../src/build/objet-crafte.mjs?v=985";
/* ⭐ LOT 402 — la grille, les pages et le collecteur : partagés avec les pièces du Soulforge */
import { grilleDeJetons, rangeeDesPages, collecteur, pageCourante, borne } from "./x5-grille.mjs?v=985";

/* ⭐ LOT 290 — LE NOM DU CRÉNEAU DU COLLECTEUR, écrit UNE fois, lu par la cible et par le dépôt
   (le patron de Wares, `CRENEAU_COLLECTEUR`). ⛔ `onDepot` reçoit le `data-creneau` de la
   cible, pas son nœud (`glisser.mjs`). */
export const CRENEAU_SORT = "x5:sort";

const px = (v) => `${Math.round(v * 100) / 100}px`;
function elx(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** La fiche est-elle celle d'un parchemin ? — le plan le dit par sa table (⛔ aucun nom). */
export function estFicheParchemin(o) {
  return Boolean(o && o.plan && o.plan.data && estPlanParchemin(o.plan.data));
}

/* ⚖️ « 4 étages de sorts token » — la grille de Wares : 3 × 4 = 12 jetons par page, lus dans
   la table (`GRILLE_SORTS`). ⛔ Pas un 12 écrit ici. */
const G = D.GRILLE_SORTS;
export const PAR_PAGE = G.colonnes * G.rangees;

/** ⭐ LA GRILLE DES SORTS, ET RIEN D'AUTRE — la feuille de X5 pose déjà la BOÎTE de l'organe
 *  `SORTS` ; ceci dit comment les jetons s'y rangent. Toutes les valeurs viennent de la table. */
export function feuilleDuParchemin() {
  return `.x5 [data-organe="SORTS"]{display:grid;grid-template-columns:repeat(${G.colonnes},${px(G.l)});`
    + `grid-auto-rows:${px(G.h)};gap:${px(G.ecart)};align-content:start}`
    /* ⭐ LOT 290 — LE FANTÔME D'UN JETON DE SORT a la cote du jeton (« identique à l'objet »).
       ⚠️ Il est monté hors de la grille (`.app`, `glisser.mjs`), où le `100 %` de `.wares-jeton`
       se résoudrait contre la page entière : la cote se redit donc ici, lue dans la table. */
    + `.x5-sort.glisse-fantome,.x5-jeton.glisse-fantome{inline-size:${px(G.l)};block-size:${px(G.h)}}`;
}

/** ⚖️ LA FICHE X5 DU PARCHEMIN.
 *  @param {object} o — ceux de `construireX5`, plus :
 *   · `sorts` — les RECORDS de sort de la pile (⛔ pas des vues) ;
 *   · `choix` — `{ classe, niveau, sort, page, qte, destination }`, tenu par l'appelant.
 *     `sort` est le NOM du sort ; `niveau` un entier (0 = cantrip).
 *   · `surChoix(organe, valeur)` — `CLASS` · `LEVEL` · `SORT` · `PAGE` (la page visée) · `QTY` ·
 *     `SEND TO` ; `surEnvoyer(envoi)` — `{ plan, sort, niveau, cote, status, destination, cout }` ;
 *     `surJeton(apercu)` — `{ nom, plan, sort, niveau, cote, status }`.
 *  @param pieces — les pièces communes de la coquille (voir l'en-tête).
 *  @returns {{ noeud: HTMLElement, cote: object }} */
export function construireX5Parchemin(o, pieces) {
  const { menu, laBourse, lePied, or, feuilleDesCotesX5 } = pieces;
  const { plan, sorts = [], choix = {}, surChoix = null, surAnnuler = null, surEnvoyer = null,
    surJeton = null, surInfo = null, alerte = "", bourse = null, bourseOuverte = false, surBourse = null,
    surFermerBourse = null, surMonnaie = null, surDepotVoisin = null } = o;

  /* ⚖️ « choisir : classe de sort · choisir lvl » — lus dans les sorts, ⛔ jamais écrits.
     ⭐ Une classe qui n'a pas le niveau choisi retombe sur SON premier niveau. */
  const classes = classesDesSorts(sorts);
  const classe = classes.includes(choix.classe) ? choix.classe : (classes[0] ?? null);
  const niveaux = classe === null ? [] : niveauxDeLaClasse(sorts, classe);
  const voulu = Number.parseInt(choix.niveau, 10);
  const niveau = niveaux.includes(voulu) ? voulu : (niveaux[0] ?? null);
  const offerts = niveau === null ? [] : sortsDe(sorts, classe, niveau);
  const sort = offerts.find((s) => s.data.name === choix.sort) || null;
  const { pages, page } = pageCourante({ offerts, choisi: sort, page: choix.page, parPage: PAR_PAGE });
  const qte = borne(Math.floor(Number(choix.qte)) || 1, 1, PLAFOND_QTE);
  const cote = niveau === null ? { legal: false, raison: "niveau-illisible" } : coteDUnParchemin({ plan, niveau, qte });

  const n = elx("section", "x5");
  n.dataset.objet = "x5";
  n.dataset.ecran = "X5";
  n.dataset.famille = "parchemin";
  n.setAttribute("role", "group");
  n.setAttribute("aria-label", "Blueprint");
  n.dataset.status = "crafting";
  const feuille = elx("style");
  feuille.setAttribute("data-fhpc", "x5");
  feuille.textContent = `${feuilleDesCotesX5({ grandEcran: Boolean(o.lune) })}\n${feuilleDuParchemin()}`;
  n.append(feuille);

  const titre = elx("h2", "x5-titre", "Blueprint");
  titre.dataset.organe = "TITRE";
  n.append(titre);

  n.append(
    menu("CLASS", classe, classes.map((c) => ({ valeur: c, mot: c })), surChoix),
    menu("LEVEL", niveau === null ? "" : String(niveau),
      niveaux.map((k) => ({ valeur: String(k), mot: motDuNiveau(k) })), surChoix));

  /* ⚖️ « 4 étages de sorts token » — la grille et ses gestes sont ceux de `x5-grille.mjs`. */
  n.append(grilleDeJetons({ organe: "SORTS", offerts, choisi: sort, page, parPage: PAR_PAGE,
    etiquette: classe === null ? "Spells" : `${classe} spells, ${motDuNiveau(niveau)}`,
    clefDe: (s) => s.data.name, nomDe: (s) => s.data.name, creneau: CRENEAU_SORT, cle: "x5:sort",
    surChoisir: surChoix ? (nom) => surChoix("SORT", nom) : null, surInfo }));

  n.append(...rangeeDesPages({ page, pages, groupe: "x5-pages",
    surPage: surChoix ? (p) => surChoix("PAGE", p) : null }));

  /* ⚖️ LA NOTE — « toujours mettre rareté prix qté » (Eric, 26/09). Ligne 1 : le scribing du
     SRD et la rareté LUE (« Scribing: 5 days · 150 GP · Uncommon ») ; ligne 2, en bleu : la
     quantité, le total, et que `Send` le débite (la phrase des autres familles, en une ligne).
     ⭐ Le refus de l'appelant (« Not enough coin… ») prend la place de la ligne 2. */
  const note = elx("p", "x5-note");
  note.dataset.organe = "NOTE";
  if (cote.legal) {
    note.append(elx("span", "x5-note-scribing",
      `Scribing: ${cote.temps} · ${or(cote.craftUnitaire)}${cote.rarete ? ` · ${cote.rarete}` : ""}`));
  } else {
    note.append(elx("span", "x5-note-scribing", "No spell to scribe here."));
  }
  const ligne2 = alerte ? elx("span", "x5-note-total x5-note-refus", alerte)
    : elx("span", "x5-note-total", cote.legal
      ? `Qty ${qte} · Total ${or(cote.craftTotal)} · paid from your purse on Send` : "");
  if (alerte) ligne2.setAttribute("role", "alert");
  note.append(ligne2);
  n.append(note);

  /* ⚖️ « toujours mettre … qté » — le menu QTY de la coquille, 1 à 10 (`PLAFOND_QTE`) ;
     à GAUCHE du jeton, en miroir de la bourse (le plan le vérifie). */
  n.append(menu("QTY", String(qte),
    Array.from({ length: PLAFOND_QTE }, (_, k) => ({ valeur: String(k + 1), mot: String(k + 1) })), surChoix));

  /* ⚖️ « un dropdown · send » — le SEND TO du pied commun, puis Send ; Cancel à gauche.
     ⭐ `Send` paie le coût de scribing (le Total), pose la ligne et rend la main. */
  const destination = choix.destination || "backpack";
  const destOk = lieuxDEnvoi(DESTINATIONS, choix).some((d) => d.valeur === destination && d.actif);
  const pret = Boolean(surEnvoyer) && Boolean(sort) && cote.legal && destOk;
  /* 🪟 LOT 307 — un seul écrivain de l'envoi : le bouton `Send` et le dépôt dans la page voisine */
  const envoi = () => ({ plan, sort, niveau, cote, status: "Crafting", destination,
    cout: enPieces(cote.craftTotal) });

  /* ⚖️ LOT 290 · 300 — LE COLLECTEUR DU PARCHEMIN (`collecteur`, `x5-grille.mjs`). ⭐ Son nom est
     celui du MOTEUR (`nomDUnParchemin`) : le jeton, l'aperçu X1 et la ligne que `Send` pose disent
     le même. Sorti du collecteur, le sort s'en va. */
  const nomDuJeton = sort ? nomDuParchemin(plan, sort) : null;
  n.append(collecteur({ nom: nomDuJeton, vide: "Spell collector — empty, drag a spell here",
    creneau: CRENEAU_SORT, clef: "x5:parchemin",
    surApercu: () => { if (surJeton && cote.legal) surJeton({ nom: nomDuJeton, plan, sort, niveau, cote, status: "Crafting" }); },
    surVider: () => { if (surChoix) surChoix("SORT", null); },
    auVoisin: surDepotVoisin && pret ? (cible) => surDepotVoisin({ envoi: envoi(), cible }) : null }));

  n.append(...laBourse({ bourse, bourseOuverte, surBourse, surFermerBourse, surMonnaie }));
  if (o.lune) n.append(o.lune);   /* 🌕 LOT 307 — la lune, au-dessus de Cancel, à gauche de la quantité */

  n.append(...lePied({ destination, lieux: lieuxDEnvoi(DESTINATIONS, choix), surChoix, surAnnuler, pret,
    pourquoi: !sort ? "choose a spell first" : !cote.legal ? "this spell has no readable level" : "not available here",
    envoyer: () => surEnvoyer(envoi()) }));

  return { noeud: n, cote };
}
