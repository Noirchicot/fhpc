/* ══ X5 — LES PIÈCES DU SOULFORGE : ESSENCE · CATALYST · SOULGEM — lot 402 ═══════════════
   ⚖️ Eric, 2026-12-27 : *« Le Soulforging les catalystes, essences, gemmes, soulgems, doivent
   apparaître dans le builder »*. ⚖️ Et 23-24/09 : *« choisir rareté, type de créature, nom de
   créature »*, *« plus simple pour le joueur de prendre le blueprint et de le faire sur mesure »*.

   ⭐ LA FICHE EST CELLE DU PARCHEMIN (des menus, une grille de jetons, la note, le collecteur, le
   pied) — le même geste pour le joueur, les mêmes organes pour le code (`x5-grille.mjs`) :
     Essence   RARITY ▾ · TYPE ▾ /              la grille des CRÉATURES
     Catalyst  RARITY ▾ · TYPE ▾ / CREATURE ▾ / la grille des PARTS
     Soulgem   RARITY ▾ · TYPE ▾ / GEM ▾ /      la grille des CRÉATURES que la gemme peut porter
   📐 LE PLAN COTÉ : `X5_gen.py` v5 (familles `essence` et `piece`), recopié dans
   `x5-disposition.mjs`. ⛔ Aucune cote ne s'écrit ici.
   🧮 LES RÈGLES : `src/build/soulforge.mjs` (l'échelle, les CR, les textes) et
   `craft-soulforge.mjs` (le tri). ⛔ Aucune règle de jeu ici.

   ⚖️ CE QUE LA PIÈCE COÛTE : une Essence et un catalyseur se RÉCOLTENT, ils ne se paient pas. Une
   Soulgem prend d'abord les gemmes du sac, puis la bourse. ⛔ Aucun prix inventé pour une part : le
   chapitre n'en donne pas. */
import * as D from "./x5-disposition.mjs?v=985";
import { PLAFOND_QTE } from "./craft.mjs?v=985";
import { formatCout } from "./equipement-pipeline.mjs?v=985";
import { DESTINATIONS } from "./gear-ecran.mjs?v=985";
import { lieuxDEnvoi } from "./collecteur-envoi.mjs?v=985";
import { pieceDuPlan, nomDUnePiece, motDuPP, lireLeCR, famillesDuCatalyseur } from "../../src/build/soulforge.mjs?v=985";
import { creaturesDuSoulforge, catalyseursDuSoulforge, gemmesDuSoulforge, offreDuFormulaire, gemmeChoisie,
  coteDUneSoulgem, TOUT, LES_SIENNES } from "./craft-soulforge.mjs?v=985";
import { grilleDeJetons, rangeeDesPages, collecteur, pageCourante, borne } from "./x5-grille.mjs?v=985";

/** Le créneau du collecteur : le seul endroit où un jeton de cette fiche se pose. */
export const CRENEAU_PIECE = "x5:piece";

const px = (v) => `${Math.round(v * 100) / 100}px`;
function elx(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** La fiche est-elle celle d'une pièce ? — son plan le dit (⛔ aucun nom). */
export function estFicheSoulforge(o) {
  return Boolean(o && o.plan && pieceDuPlan(o.plan.data));
}

/** La grille, lue dans la table : les jetons de Wares sur N rangées. */
export function feuilleDuSoulforge(famille) {
  const g = D.GRILLES_SOULFORGE[famille];
  const c = D.GRILLE_SORTS;
  return `.x5 [data-organe="GRILLE"]{display:grid;grid-template-columns:repeat(${g.colonnes},${px(c.l)});`
    + `grid-auto-rows:${px(c.h)};gap:${px(c.ecart)};align-content:start}`
    /* 📏 mesuré au téléphone : une seconde ligne insécable (« Copper Dragon Wyrmling ») élargissait le
       jeton au-delà de sa case — la case tient la cote, l'ellipse fait le reste */
    + `.x5 .wares-case{grid-template-columns:minmax(0,1fr)}`
    /* le fantôme d'un jeton est monté hors de la grille : sa cote se redit, lue dans la table */
    + `.x5-sort.glisse-fantome,.x5-jeton.glisse-fantome{inline-size:${px(c.l)};block-size:${px(c.h)}}`;
}

const MOTS = {
  essence: { vide: "Essence collector — empty, drag a creature here", choisir: "Choose the creature you harvested.",
    manque: "choose a creature first" },
  catalyst: { vide: "Catalyst collector — empty, drag a part here", choisir: "Choose the part you harvested.",
    manque: "choose a part first" },
  soulgem: { vide: "Soulgem collector — empty, drag a creature here", choisir: "Choose the creature whose Essence fills the gem.",
    manque: "choose a creature first" },
};

/** ⚖️ LA FICHE X5 D'UNE PIÈCE DU SOULFORGE.
 *  @param {object} o — ceux de `construireX5`, plus :
 *   · `soulforge` — `{ creatures, catalyseurs, gemmes }`, des RECORDS, et `{ gemmesTenues,
 *     essencesTenues }`, des `Map(slug → quantité)` lues dans l'équipement ;
 *   · `choix` — `{ rarete, type, creature, gemme, sort, page, qte, destination }`, tenu par
 *     l'appelant ; `sort` est le SLUG du jeton choisi, `gemme` celui de la pierre ;
 *   · `surChoix(organe, valeur)` — `RARITY` · `CREATURE TYPE` · `CREATURE` · `GEM` · `SORT` · `PAGE` ·
 *     `QTY` · `SEND TO` ;
 *   · `surEnvoyer(envoi)` — `{ plan, piece, creature, catalyseur, gemme, cote, destination, cout }` ;
 *     `surJeton(apercu)` — la même chose, plus le `nom`.
 *  @returns {{ noeud: HTMLElement, cote: object }} */
export function construireX5Soulforge(o, pieces) {
  const { menu, laBourse, lePied, feuilleDesCotesX5 } = pieces;
  const { plan, soulforge = {}, choix = {}, surChoix = null, surAnnuler = null, surEnvoyer = null,
    surJeton = null, surInfo = null, alerte = "", bourse = null, bourseOuverte = false, surBourse = null,
    surFermerBourse = null, surMonnaie = null, surDepotVoisin = null } = o;
  const piece = pieceDuPlan(plan.data);
  const mots = MOTS[piece];
  const famille = piece === "essence" ? "essence" : "piece";
  const parPage = D.GRILLES_SOULFORGE[famille].colonnes * D.GRILLES_SOULFORGE[famille].rangees;

  /* ── ce que le formulaire offre ── */
  const siennes = piece === "soulgem" ? (soulforge.essencesTenues || new Map()) : new Map();
  const vivier = piece === "catalyst" ? catalyseursDuSoulforge(soulforge.catalyseurs) : creaturesDuSoulforge(soulforge.creatures);
  const gemmes = piece === "soulgem" ? gemmesDuSoulforge(soulforge.gemmes, soulforge.gemmesTenues) : [];
  const gemme = piece === "soulgem" ? gemmeChoisie(gemmes, choix, vivier.filter((c) => siennes.has(c.slug))) : null;
  const offre = offreDuFormulaire({ pieces: vivier, choix, siennes, parCreature: piece === "catalyst",
    ppMax: gemme ? gemme.pp : Infinity });
  const { offerts, choisi } = offre;
  const { pages, page } = pageCourante({ offerts, choisi, page: choix.page, parPage });
  const qte = borne(Math.floor(Number(choix.qte)) || 1, 1, PLAFOND_QTE);
  const cote = { legal: Boolean(choisi), qte,
    ...coteDUneSoulgem({ gemme, qte, essences: choisi ? siennes.get(choisi.slug) || 0 : 0 }) };

  const n = elx("section", "x5");
  n.dataset.objet = "x5";
  n.dataset.ecran = "X5";
  n.dataset.famille = famille;
  n.dataset.piece = piece;
  n.setAttribute("role", "group");
  n.setAttribute("aria-label", plan.name);
  n.dataset.status = "crafting";
  const feuille = elx("style");
  feuille.setAttribute("data-fhpc", "x5");
  feuille.textContent = `${feuilleDesCotesX5({ grandEcran: Boolean(o.lune) })}\n${feuilleDuSoulforge(famille)}`;
  n.append(feuille);

  /* ⭐ LE TITRE DIT LA PIÈCE : trois fiches au même dessin, il faut savoir laquelle on tient */
  const titre = elx("h2", "x5-titre", `Blueprint: ${plan.name}`);
  titre.dataset.organe = "TITRE";
  n.append(titre);

  /* ── les menus ── */
  n.append(
    menu("RARITY", offre.rarete === null ? TOUT : String(offre.rarete),
      [{ valeur: TOUT, mot: "Any rarity" }, ...offre.paliers.map((p) => ({ valeur: String(p), mot: motDuPP(p) }))], surChoix),
    menu("CREATURE TYPE", offre.type,
      [...(offre.tenues ? [{ valeur: LES_SIENNES, mot: "Your Essences" }] : []), { valeur: TOUT, mot: "Any creature type" },
        ...offre.types.map((t) => ({ valeur: t, mot: t }))], surChoix));
  if (piece === "catalyst") {
    n.append(menu("CREATURE", offre.creature,
      [{ valeur: TOUT, mot: "Any creature" }, ...offre.creatures.map((c) => ({ valeur: c.nom, mot: `${c.nom} · CR ${c.cr}` }))], surChoix));
  } else if (piece === "soulgem") {
    n.append(menu("GEM", gemme ? gemme.slug : "", gemmes.map((g) => ({ valeur: g.slug,
      mot: `${g.nom} · up to PP ${g.pp} · ${g.siennes ? `you have ${g.siennes}` : g.cout}` })), surChoix));
  }

  /* ── la grille, les pages ── */
  n.append(grilleDeJetons({ organe: "GRILLE", offerts, choisi, page, parPage,
    etiquette: piece === "catalyst" ? "Catalyst parts" : "Creatures",
    clefDe: (p) => p.slug, nomDe: (p) => p.nom, marqueDe: (p) => `PP ${p.pp}`,
    /* ⭐ la part dit d'où elle vient, tant que le menu CREATURE ne le dit pas déjà */
    sousDe: piece === "catalyst" && offre.creature === TOUT ? (p) => p.creature : null,
    creneau: CRENEAU_PIECE, cle: `x5:${piece}`,
    surChoisir: surChoix ? (slug) => surChoix("SORT", slug) : null,
    surInfo: surInfo ? (p) => surInfo({ piece, plan, ...ceQueCEst(p) }) : null }));
  n.append(...rangeeDesPages({ page, pages, groupe: "x5-pages-soulforge",
    surPage: surChoix ? (p) => surChoix("PAGE", p) : null }));

  /* ── ce que chaque choix devient ── */
  function ceQueCEst(p) {
    return { creature: piece === "catalyst" ? null : p.record, catalyseur: piece === "catalyst" ? p.record : null,
      gemme: gemme ? gemme.record : null };
  }

  /* ⚖️ LA NOTE — « toujours mettre rareté prix qté » (Eric, 26/09). Ligne 1 : la pièce ; ligne 2, en
     bleu : ce qu'il faut faire ou payer. ⭐ Le refus de l'appelant prend la place de la ligne 2. */
  const note = elx("p", "x5-note");
  note.dataset.organe = "NOTE";
  note.append(elx("span", "x5-note-scribing", choisi ? `${motDuPP(choisi.pp)} · ${origine(choisi)}` : mots.choisir));
  const ligne2 = alerte ? elx("span", "x5-note-total x5-note-refus", alerte)
    : elx("span", "x5-note-total", choisi ? ceQuIlFaut() : "");
  if (alerte) ligne2.setAttribute("role", "alert");
  note.append(ligne2);
  n.append(note);
  function origine(p) {
    if (piece === "catalyst") return `${p.creature}, CR ${p.cr}`;
    return piece === "soulgem" ? `${p.nom} in ${gemme.nom}` : `${p.nom}, CR ${p.cr}`;
  }
  function ceQuIlFaut() {
    if (piece !== "soulgem") {
      /* ⚖️ §3.2 : « Make a Hunting check, DC 12 + the creature's CR » */
      const dc = 12 + lireLeCR(choisi.cr);
      return `Hunting DC ${dc} · nothing to pay · ${piece === "essence" ? "keeps for 1 hour"
        : `fits ${famillesDuCatalyseur(choisi.record.data)}`}`;
    }
    const pris = [cote.essences ? "your Essence" : "", cote.prises ? `${cote.prises} ${gemme.nom} from your gear` : ""].filter(Boolean);
    const achat = cote.cout ? `${cote.achetees} ${gemme.nom}: ${formatCout(cote.cout)} from your purse` : "";
    return [pris.length ? `Uses ${pris.join(" and ")}` : "", achat].filter(Boolean).join(" · ");
  }

  n.append(menu("QTY", String(qte),
    Array.from({ length: PLAFOND_QTE }, (_, k) => ({ valeur: String(k + 1), mot: String(k + 1) })), surChoix));

  const destination = choix.destination || "backpack";
  const destOk = lieuxDEnvoi(DESTINATIONS, choix).some((d) => d.valeur === destination && d.actif);
  const pret = Boolean(surEnvoyer) && cote.legal && destOk;
  const envoi = () => ({ plan, piece, ...ceQueCEst(choisi), cote, status: "Crafting", destination, cout: cote.cout });
  const nom = choisi ? nomDUnePiece(plan.name, choisi.nom) : null;
  n.append(collecteur({ nom, vide: mots.vide, creneau: CRENEAU_PIECE, clef: `x5:${piece}:posee`,
    surApercu: () => { if (surJeton) surJeton({ ...envoi(), nom }); },
    surVider: () => { if (surChoix) surChoix("SORT", null); },
    auVoisin: surDepotVoisin && pret ? (cible) => surDepotVoisin({ envoi: envoi(), cible }) : null }));

  n.append(...laBourse({ bourse, bourseOuverte, surBourse, surFermerBourse, surMonnaie }));
  if (o.lune) n.append(o.lune);   /* 🌕 la lune du double écran, au-dessus de Cancel */
  n.append(...lePied({ destination, lieux: lieuxDEnvoi(DESTINATIONS, choix), surChoix, surAnnuler, pret, pourquoi: choisi ? "not available here" : mots.manque,
    mot: piece === "soulgem" ? "Infuse &\nSend" : D.ORGANES.find((x) => x.nom === "SEND" && x.famille === famille).mot,
    envoyer: () => surEnvoyer(envoi()) }));
  return { noeud: n, cote };
}
