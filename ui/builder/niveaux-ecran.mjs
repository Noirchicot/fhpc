/* ══ ⬆️ LES ÉCRANS D'UN NIVEAU — lot 399 ═══════════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« T'as tous les outils dans le builder pour le faire »*. Donc rien de neuf à l'œil : la page d'un parcours
   (titre, portes à voyant, pied), la dalle d'un item, les jetons qu'on glisse, les ronds de palier, le dé.

   ⭐ TOUT SORT DE LA VUE (`niveaux.mjs`) : ce module ne connaît ni une règle, ni un livre, ni le document. Il dessine et il
   émet `{ kind: "niveau", quoi, … }`. ⛔ Aucun bouton de sortie n'est posé ici : `sortieDesNiveaux` dit lesquels, la
   coquille les fabrique (garde 17). */

import { renderItem } from "./parcours-ecrans.mjs?v=956";
import { renderChoixGlisses } from "./glisser.mjs?v=956";
import { renderCardRows, renderCatalogueCards, renderCatalogueRail, renderFicheBody } from "./catalogue.mjs?v=956";
import { markPressed } from "./carnet.mjs?v=956";
import { textField } from "./concept-step.mjs?v=956";
import { arcanaImageSrc } from "./destiny-step.mjs?v=956";
import { createDieHost, mount } from "./dice3d.mjs?v=956";
import { choixDuNiveau, donEnCours, ecranDesNiveaux, estUnAvis, niveauEnCours, rangsDemandes, resteAVoir, CARTE, CE_QUI_CHANGE, ETAPE_DE_SOUS_CLASSE, MOTS_DES_NIVEAUX, VOLET_DE_L_ECHANGE } from "./niveaux.mjs?v=956";

const text = (v) => document.createTextNode(String(v));
function el(tag, className, children) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  for (const c of children || []) if (c) n.append(c);
  return n;
}
function bouton(className, children, onClick) {
  const b = el("button", className, children);
  b.type = "button";
  if (onClick) b.addEventListener("click", onClick);
  else b.disabled = true;
  return b;
}
const signe = (n) => (n >= 0 ? `+${n}` : `−${-n}`);
const compte = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** LA PAGE D'UN PARCOURS — le même habit que le guide d'un chapitre ; le pied attend la paire de la coquille. */
function page({ titre, mot, notes = [], corps, classe = "parcours-guide dalle-simple", sansPied = false }) {
  const p = el("section", classe);
  p.dataset.objet = "dalle";
  p.dataset.racine = "niveau";
  p.append(el("h2", "guide-titre", [text(titre)]), el("hr", "saignee"), ...corps.filter(Boolean));
  /* ⚖️ Eric, 28/12, devant les planches du lot 406 : *« le texte explicatif dans les boutons dégage. Mets l'explication dans la
     boîte bleue, simple et joli »*. Un bouton ne porte que son nom ; ce qu'il ouvre ou ce qu'on y a pris se lit ici, une ligne
     par bouton, son nom en gras. */
  const dites = notes.filter((x) => x && x[1]);
  if (dites.length) p.append(el("div", "guide-mot niveau-notes", [...dites.map(([nom, dit]) => el("p", "niveau-note", [el("b", null, [text(nom)]), text(dit)])), mot && el("p", "niveau-note-mot", [text(mot)])]));
  else if (mot) p.append(el("p", "guide-mot", [text(mot)]));
  if (sansPied) return p;
  const pied = el("div", "parcours-pied");
  pied.dataset.sortieIci = "";
  p.append(pied);
  return p;
}
/** Une porte : son nom, et rien d'autre. ⛔ Aucun texte d'explication dedans (Eric, 28/12) : toutes ont la même taille, et ce
 *  qu'elles ouvrent se dit dans la boîte bleue de la page (`notes`). Seul un refus (`non`) s'y écrit encore : il dit pourquoi. */
function porte({ mot, allume = false, non = null, sansVoyant = false }, onClick) {
  const ligne = el("li", "parcours-item");
  ligne.dataset.allume = String(allume);
  const voyant = sansVoyant ? null : el("span", "parcours-voyant");
  if (voyant) voyant.setAttribute("aria-hidden", "true");
  const b = bouton("parcours-item-porte niveau-porte", [el("span", "parcours-item-mot-fort", [text(mot)]), non && el("span", "parcours-item-sous", [text(non)])], non ? null : onClick);
  ligne.append(el("div", "parcours-item-tete", [voyant, b]));
  return ligne;
}
const portes = (l) => el("ul", "parcours-items", l);
const intertitre = (mot) => el("li", "niveau-intertitre", [text(mot)]);

/* ── Class, au R : ses classes et leurs niveaux ──
   ⚖️ Eric, 27/12 : *« Monter et descendre de niveau doit pouvoir être commandé dans class. Il pourrait y avoir une fiche qui
   liste les niveaux des différente classes choisies à cet endroit »* · *« Un fiche FF full screen »*. Une ligne par classe :
   `−` rend son dernier niveau, `+` commence le suivant ; dessous, chaque niveau gagné s'ouvre pour être changé. */
function cran(glyphe, mot, onClick) {
  const b = bouton("skills-ajout niveau-cran", [el("span", "skills-ajout-signe", [text(glyphe)])], onClick);
  b.dataset.cran = glyphe === "+" ? "plus" : "moins";
  b.setAttribute("aria-label", mot);
  return b;
}
function depart(n, act) {
  const v = n.vue, premiere = v.classes.siennes[0];
  const rang = (mot, onClick) => bouton("parcours-item-porte niveau-porte niveau-rang", [el("span", "parcours-item-mot-fort", [text(mot)])], onClick);
  const lignes = v.classes.siennes.map((c) => {
    const nom = el("span", "niveau-classe-nom", [text(c.nom), c.sous && el("small", null, [text(c.sous)])]);
    const moins = cran("−", `Drop ${c.nom} ${c.n}`, () => act(c.moins ? { quoi: "descend", classe: c.nom, rang: c.n, n: c.moins } : { quoi: "pourquoi" }));
    moins.dataset.lit = String(Boolean(c.moins));
    const plus = cran("+", `Take ${c.nom} ${c.n + 1}`, v.vers && !c.plein ? () => act({ quoi: "classe", classe: c.nom }) : null);
    /* ⬆️ LOT 410 — ⚖️ Eric, 28/12 : *« je ne vois pas de "manage spells" »*. Une classe qui lance des sorts a sa porte, à côté de ses
       niveaux : un tour ou un sort qu'il sait pour un autre, hors d'un level up. Le dernier échange fait ici se défait d'à côté. */
    const change = (v.echangeables || []).find((x) => x.classe === c.nom), faits = (v.echanges || []).filter((x) => x.classe === c.nom), dernier = faits[faits.length - 1];
    const ligne = el("li", "niveau-classe", [el("div", "niveau-classe-tete", [nom, moins, el("b", "niveau-classe-n", [text(c.n)]), plus]),
      el("div", "niveau-rangs", [n.tenu && c === premiere && rang("Level 1", () => act({ quoi: "creation" })), ...v.niveaux.filter((x) => x.classe === c.nom).map((x) => rang(`Level ${x.n}`, () => act({ quoi: "rouvre", n: x.n }))),
        change && rang(change.quoi.length > 1 ? "Change spells" : "Change cantrips", () => act({ quoi: "sorts", classe: c.nom })),
        dernier && !v.cours && rang("Undo last change", () => act({ quoi: "defaitEchange", k: dernier.k, part: dernier.part.join(", "), vient: dernier.vient.join(", ") }))])]);
    ligne.dataset.classe = c.nom;
    return ligne;
  });
  /* une fiche recopiée arrive avec tous ses premiers niveaux d'un bloc, parfois de deux classes */
  if (!n.tenu) lignes.unshift(el("li", "niveau-rangs", [rang(v.base > 1 ? `Levels 1 to ${v.base}` : "Level 1", () => act({ quoi: "creation" }))]));
  const autre = v.vers && el("p", "niveau-autre", [bouton("parcours-item-porte niveau-porte", [el("span", "parcours-item-mot-fort", [text("Choose another class")])], () => act({ quoi: "catalogue" }))]);
  const fiche = page({ titre: `Level ${v.lvl}`, classe: "parcours-guide dalle-simple niveau-fiche-de-classe", sansPied: true, corps: [el("ul", "niveau-classes", lignes), autre],
    mot: `${v.vers ? "Plus takes the next level in that class, minus gives its last one back. Open a level to change its choices." : "Level 20: there is nothing above. Minus gives a level back; open one to change its choices."}${(v.echangeables || []).length ? " Change spells: one you know for another, outside of a level up." : ""}` });
  fiche.dataset.objet = "carte";
  return fiche;
}

/* ── les deux catalogues : une autre classe, une sous-classe ──
   ⚖️ Eric, 27/12 : *« on revient dans le menu classique avec les classe qui défilent »* · *« pour les subclass même concept que
   pour les classes »* · *« elles défilent à gauche et choose »*. ⛔ Ni rail ni fiche d'ici : ceux de `catalogue.mjs`. */
/** @param {() => ({ctx:object, corps:Function, nomDe:(id:string)=>string}|null)} monter — le catalogue des classes, tel que la coquille le monte */
function catalogueDuNiveau(n, etape, monter) {
  const ecran = ecranDesNiveaux(n, etape), classes = ecran === "classes" || ecran === "sousclasses" ? monter() : null;
  if (!classes) return null;
  if (ecran === "classes") {
    const { siennes, autres } = n.vue.classes;
    const etat = new Map([...autres.map((c) => [c.nom, c.non || null]), ...siennes.map((c) => [c.nom, c.plein ? "Level 20 is its last" : null])]);
    const ids = classes.ctx.options.filter((id) => etat.has(classes.nomDe(id)));
    return { ctx: { ...classes.ctx, options: ids }, corps: classes.corps, choix: ids.map((id) => ({ nom: classes.nomDe(id), non: etat.get(classes.nomDe(id)) })),
      pose: (c) => ({ quoi: "classe", classe: c.nom, non: c.non }) };
  }
  const e = n.vue.etapes.find((x) => x.id === ETAPE_DE_SOUS_CLASSE), choix = e.options.map((o) => ({ nom: o.nom, non: o.non || null }));
  const corps = (_, nom) => renderFicheBody({ dressing: "prose", blurb: n.textes[nom] ? n.textes[nom].x || "Its text is not here yet." : "Opening its page…" });
  /* le genre `class` donne à ces fiches la géométrie des classes ; leur nom EST leur identifiant */
  return { ctx: { ...classes.ctx, label: e.titre, options: choix.map((c) => c.nom), query: ({ id }) => ({ record: { name: id } }) }, corps, choix,
    pose: (c) => ({ quoi: "choisit", id: e.id, nom: c.nom, non: c.non }),
    lit: (nom) => ({ quoi: "montre", titre: nom, texte: n.textes[nom] ? [n.textes[nom].sous, n.textes[nom].x].filter(Boolean).join("\n\n") : "" }) };
}
export function renderRailDesNiveaux(n, etape, monter, onAction) {
  const c = catalogueDuNiveau(n, etape, monter);
  return c && renderCatalogueRail(c.ctx, onAction);
}
/** Les fiches qui défilent. Leur `Choose` prend un niveau ou une sous-classe ; le `Back` du pied vient de la coquille. */
export function renderCatalogueDesNiveaux(n, etape, monter, onAction) {
  const c = catalogueDuNiveau(n, etape, monter);
  const cartes = c && renderCatalogueCards(c.ctx, c.corps, (a) => {
    if (a.kind === "ficheChoose") onAction({ kind: "niveau", ...c.pose(c.choix[a.index]) });
    else if (a.kind === "lore" && c.lit) onAction({ kind: "niveau", ...c.lit(a.ref.id) });
    else onAction(a);
  });
  if (!cartes) return null;
  [...cartes.children].forEach((carte, i) => {
    carte.dataset.ferme = String(Boolean(c.choix[i].non));
    const pied = carte.querySelector(".fiche-actions");
    if (pied) pied.dataset.sortieIci = "";
  });
  return cartes;
}

/* ── le guide : un item par choix de cette étape ── */
const pris = (e) => (e.genre === "pv" ? (e.pris.length ? `${Math.max(1, (e.jet ?? e.fixe) + e.con)} more` : `d${e.de}`)
  : e.genre === "points" ? (e.groupes.flatMap(([, l]) => l).filter((o) => o.plus).map((o) => o.nom).join(", ") || compte(e.libre + e.lie, "point"))
    : e.genre === "scores" ? (e.noms.map((nom, i) => [nom, e.pris.filter((k) => k === e.clefs[i]).length]).filter(([, x]) => x).map(([nom, x]) => `${nom} ${signe(x)}`).join(", ") || `${signe(e.n)} to place`)
      : e.pris.join(", ") || (e.n > 1 ? `Choose ${e.n}` : "Choose one"));
/** Ce qu'une porte dit de son choix. Une étape où rien n'est exigé dit ce qu'elle PERMET (lot 406). */
const ditDuChoix = (e) => (!e.facultatif ? pris(e) : e.genre === "points" ? (e.pris.length ? e.pris.join(", ") : "Optional: move a free point")
  : e.oubli && e.oubli.pris.length ? `${e.oubli.pris.join(", ")} leaves${e.pris.length ? `, ${e.pris.join(", ")} comes` : ": choose what takes its place"}` : "Optional: one you know for another");
const titreDuChoix = (e) => (!e.facultatif ? e.titre : e.genre === "points" ? "Move skill points" : e.oubli ? e.oubli.titre : e.titre);
const NOM_DE_L_ETAPE = Object.freeze({ class: "Class", background: "Evolution", skills: "Skills" });
const court = (mot, n = 56) => (mot.length > n ? `${mot.slice(0, n - 1).trimEnd()}…` : mot);
/** Un choix fait, dit court sur le bilan. */
const faitDuChoix = (e) => (e.genre === "pv" ? `Hit Points ${signe(Math.max(1, (e.jet ?? e.fixe) + e.con))}` : e.facultatif ? ditDuChoix(e) : pris(e));
const RETOUR_AU_DON = "Done takes you back to the feat, where you see what is left.";
const RETOUR_AU_BILAN = "Done takes you back to Level up, where you see what is left.";
const RETOUR_A_L_ECHANGE = "Done takes you back to the change, where you confirm it.";
/** Le menu d'une étape pendant un level up : ce que ce niveau y fait choisir, puis ce qu'il y permet.
 *  ⭐ Un choix permis n'a pas de voyant tant qu'on n'y a pas touché ; commencé, il attend sa fin comme les autres. */
function guide(n, etape, act) {
  const v = n.vue, siens = choixDuNiveau(n).filter((e) => e.ou === etape), libre = (e) => Boolean(e.facultatif) && !e.attend;
  /* ⬆️ lot 410 — un échange permis commence par ce qui part : sa porte ouvre le volet */
  const une = (e) => porte({ mot: titreDuChoix(e), allume: !libre(e) && e.bon && !e.attend, sansVoyant: libre(e) }, () => act({ quoi: "ouvre", id: e.id, ...(e.facultatif && e.oubli ? { volet: VOLET_DE_L_ECHANGE } : {}) }));
  /* l'échange d'un choix que ce niveau fait AUSSI prendre : sa porte à lui, parmi ce qui est permis */
  const echange = (e) => porte({ mot: e.oubli.titre, sansVoyant: true }, () => act({ quoi: "ouvre", id: e.id, volet: VOLET_DE_L_ECHANGE }));
  const liste = portes([...siens.filter((e) => !libre(e)).map(une), ...siens.filter(libre).map(une), ...siens.filter((e) => e.oubli && !e.facultatif).map(echange)]);
  liste.className += " niveau-bilan";
  return page({ titre: v.echange ? `${v.echange} spells` : v.hors ? `${NOM_DE_L_ETAPE[etape] || "Feat"}: ${donEnCours(n) || "new feat"}` : `${NOM_DE_L_ETAPE[etape] || "Level"}, level ${v.vers}`, corps: [liste], mot: v.echange ? RETOUR_A_L_ECHANGE : v.hors ? RETOUR_AU_DON : RETOUR_AU_BILAN,
    notes: [...siens.filter((e) => !libre(e)), ...siens.filter(libre)].map((e) => [titreDuChoix(e), court(ditDuChoix(e), 64)])
      .concat(siens.filter((e) => e.oubli && !e.facultatif).map((e) => [e.oubli.titre, e.oubli.pris.length ? `${e.oubli.pris.join(", ")} leaves` : "Optional: one you know for another"])) });
}

/* ── Evolution et Destiny, au R : ce que la création a donné, puis ce que les niveaux y ont ajouté ──
   ⚖️ Eric, 27/12 : *« Pour les augmentations de caracs et feats c'est dans inheritance, là ça devient Évolution, une petite fiche
   rappèle l'inheritence, après c'est globalement un choix de feats »* · *« arcana un fiche R rappelle les choix du perso et son
   évolution dans les arcanes. Le pb s'il augmente à une incidence donc notifier le rappel et demander une validation est bien »*. */
const lien = (mot, onClick) => bouton("skills-ligne-lien niveau-lien", [text(mot)], onClick);
const versLaCreation = (n, act) => n.tenu && lien("Open level 1", () => act({ quoi: "creation" }));
function evolution(n, etape, act) {
  const v = n.vue, siens = choixDuNiveau(n).filter((e) => e.ou === etape), gagnes = v.niveaux.filter((x) => x.don);
  const prochains = v.prochains.map((x) => `${x.classe} ${x.n}`).join(", ");
  const fiche = el("section", "niveau-rappel", [el("h3", "niveau-sous-titre", [text(v.rules === "srd" ? "Background" : "Inheritance")]), renderCardRows((v.creation && v.creation[etape]) || []), versLaCreation(n, act)]);
  const lignes = [...gagnes.map((x) => porte({ mot: `Level ${x.n}`, allume: true }, v.cours ? null : () => act({ quoi: "rouvre", n: x.n }))),
    ...siens.map((e) => porte({ mot: e.titre, allume: e.bon && !e.attend }, () => act({ quoi: "ouvre", id: e.id }))),
    /* ⚖️ Eric, 28/12 — Modify my character : *« Ajouter enlever des feats »*. Hors d'un niveau en cours seulement. */
    !v.cours && porte({ mot: "Add a feat", sansVoyant: true }, () => act({ quoi: "don" }))].filter(Boolean);
  /* les dons que la fiche porte sans qu'un niveau d'ici les ait donnés : `−` les retire ; un don retiré se rend d'un `+` */
  const ligneDeDon = (nom, sous, signe2, mot, onClick) => el("div", "niveau-carac-tete niveau-carac-note niveau-don", [el("span", null, [text(nom), sous && el("small", null, [text(sous)])]), el("span", null, []), el("span", null, []), cran(signe2, mot, onClick)]);
  const autres = v.cours ? [] : [...(v.dons || []).filter((d) => d.n === undefined && (d.k !== undefined || d.base)).map((d) => ligneDeDon(d.nom, d.k !== undefined ? d.sous || "Added outside of levels" : d.sous || "Came with the sheet", "−", `Remove ${d.nom}`, () => act({ quoi: "retireDon", nom: d.nom, ...(d.k !== undefined ? { k: d.k } : {}) }))),
    ...(v.retires || []).map((d) => { const l = ligneDeDon(d.nom, "Removed", "+", `Give ${d.nom} back`, () => act({ quoi: "rendDon", k: d.k })); l.dataset.retire = "true"; return l; })];
  const dons = autres.length > 0 && el("section", "niveau-rappel niveau-dons", [el("h3", "niveau-sous-titre", [text("Feats")]), ...autres]);
  return page({ titre: "Evolution", corps: [el("div", "niveau-fiche", [fiche, lignes.length > 0 && portes(lignes), dons])],
    notes: [...gagnes.map((x) => [`Level ${x.n}`, `${x.don}, ${x.classe}`]), ...siens.map((e) => [e.titre, pris(e)]), !v.cours && ["Add a feat", "A gift, a boon, a reward outside of your levels"]],
    mot: siens.length ? (v.hors ? RETOUR_AU_DON : RETOUR_AU_BILAN) : `Ability scores and feats grow here${prochains ? `. Next: ${prochains}` : ""}.` });
}
/** Species : ses traits, et ce que ce niveau leur ajoute. */
function espece(n, etape, act) {
  const v = n.vue, e = v.etapes.find((x) => x.ou === etape);
  const avis = e && el("section", "niveau-avis", [el("p", null, [text(`Level ${v.vers} gives this to your ${v.espece}:`)]), renderCardRows(e.lignes.map((x) => [x.nom, x.x]))]);
  if (avis) avis.dataset.attend = String(e.attend);
  const recu = el("section", "niveau-rappel", [renderCardRows((v.creation && v.creation[etape]) || []), versLaCreation(n, act)]);
  return page({ titre: v.espece || "Species", corps: [avis, el("div", "niveau-fiche", [recu])],
    mot: e ? (e.attend ? "Done says you have read it." : "Read. Done takes you on.") : "What a level gives to your species is listed on Level up, under What changes." });
}
/** Abilities : d'où vient chaque score, et les hausses qui ne viennent d'aucun niveau. */
function caracs(n, act) {
  const v = n.vue;
  const lignes = v.caracs.map((c) => {
    const dou = [`Creation ${c.depart}`, ...c.niveaux.map((x) => `level ${x.n} ${signe(x.plus)}`), c.porte > c.score && `${c.porte} with what is worn`].filter(Boolean).join(", ");
    const tete = el("div", "niveau-carac-tete", [el("span", "niveau-classe-nom", [text(c.nom), el("small", null, [text(dou)])]), el("b", "niveau-classe-n", [text(c.score)]), el("span", "niveau-carac-mod", [text(signe(c.mod))]),
      /* ⚖️ Eric, 28/12 — Modify : un score se corrige dans les deux sens, hors des niveaux, avec ce qui l'a changé */
      el("span", "niveau-crans", [cran("−", `Lower ${c.nom}`, c.score > 1 ? () => act({ quoi: "hausse", ab: c.clef, nom: c.nom, score: c.score, plus: -1 }) : null),
        cran("+", `Raise ${c.nom}`, c.score < 30 ? () => act({ quoi: "hausse", ab: c.clef, nom: c.nom, score: c.score, plus: 1 }) : null)])]);
    const notes = c.evenements.map((x) => el("div", "niveau-carac-tete niveau-carac-note", [el("span", null, [text(x.note), el("small", null, [text(`At level ${x.n}`)])]), el("b", "niveau-classe-n", [text(signe(x.plus))]), el("span", null, []), bouton("niveau-lien niveau-oublie", [text("Undo")], () => act({ quoi: "efface", k: x.k, nom: c.nom, plus: x.plus, note: x.note }))]));
    const ligne = el("li", "niveau-classe", [tete, ...notes]);
    ligne.dataset.carac = c.clef;
    return ligne;
  });
  return page({ titre: "Abilities", corps: [el("ul", "niveau-classes", lignes), n.tenu && el("p", "niveau-laisse", [versLaCreation(n, act)])],
    mot: "Points gained with levels are chosen on Evolution. Plus and minus note what changed a score outside of them: a magic item, a boon, a curse." });
}
function evenement(n, act) {
  const s = n.saisie, plus = (x) => cran(x > 0 ? "+" : "−", x > 0 ? "One more" : "One less", s.plus + x !== 0 && s.score + s.plus + x <= 30 && s.score + s.plus + x >= 1 ? () => act({ quoi: "combien", plus: s.plus + x }) : null);
  const corps = el("section", "niveau-choix", [el("div", "niveau-combien", [plus(-1), el("b", "niveau-classe-n", [text(signe(s.plus))]), plus(1)]), el("p", "niveau-pv-mot", [text(`${s.nom} goes from ${s.score} to ${s.score + s.plus}.`)]),
    textField({ id: "niveau-note", label: s.plus < 0 ? "What took it?" : "What gave it?", value: s.note, maxLength: 200, onCommit: (texte) => act({ quoi: "note", texte }) })]);
  return renderItem({ racine: "niveau", item: { path: n.item }, titre: s.nom, corps, aiguilleur: "A magic item, a boon, a curse: write where it comes from. The note stays beside the score.", onAction: act });
}
const cote = (l) => l.join(", ");
/** Ce qu'un Score ouvre de plus qu'un autre. */
const ouvre = (a, b) => [b.puissance > a.puissance && `Potency ${b.puissance}`, cote(b.des.filter((d) => !a.des.includes(d)).map((d) => `the d${d}`)), cote(b.vibs.filter((x) => !a.vibs.includes(x)))].filter(Boolean).join(", ");
function arcanes(n, etape, act) {
  const v = n.vue, d = v.destin, e = v.etapes.find((x) => x.ou === etape), ici = (e && d.vers) || d.ici, neuf = e && ouvre(d.ici, d.vers);
  const avis = e && el("p", "niveau-avis", [text(`Level ${v.vers} raises your Proficiency Bonus from ${signe(d.ici.pb)} to ${signe(d.vers.pb)}, so your Destiny Score goes from ${d.ici.score} to ${d.vers.score}. ${neuf ? `It opens ${neuf}.` : "It holds one more Destiny Point."}`)]);
  if (avis) avis.dataset.attend = String(e.attend);
  const carte = d.nom && el("img", "niveau-carte");
  if (carte) { carte.src = arcanaImageSrc(d.nom.toLowerCase().replace(/[^a-z]+/g, "-")); carte.alt = d.nom; }
  /* le Score, pièce par pièce : la maîtrise, 2, l'Impact de la carte, un point par éveil ; `Other`, ce qu'une fiche recopiée a d'autre */
  const reste = d.autre - 2 - d.eveils;
  const compte = [`Proficiency ${signe(ici.pb)}`, "base +2", d.impact !== null && `Impact ${signe(d.impact)}`, d.eveils > 0 && `Awakenings ${signe(d.eveils)}`, reste !== 0 && `Other ${signe(reste)}`].filter(Boolean).join(", ");
  /* ⚖️ Eric, 28/12 — Modify my character : *« Changer mon arcane, changer mon nombre d'awakenings (+1 à mon score) »*. Hors d'un
     niveau en cours seulement : pendant un level up, Destiny ne fait que lire ce que le niveau change. */
  const libre = !v.cours;
  const eveils = libre && el("div", "niveau-classe-tete niveau-eveils", [el("span", "niveau-classe-nom", [text("Arcane Awakenings")]),
    cran("−", "One Arcane Awakening less", d.eveils > 0 ? () => act({ quoi: "eveils", n: d.eveils - 1 }) : null), el("b", "niveau-classe-n", [text(d.eveils)]), cran("+", "One Arcane Awakening more", d.eveils < 20 ? () => act({ quoi: "eveils", n: d.eveils + 1 }) : null)]);
  const change = libre && lien(d.nom ? "Change card" : "Choose a card", () => act({ quoi: "carte" }));
  /* ⚖️ Eric, 28/12, devant cette page au lot 399 (« Along the levels » coupé par l'aiguilleur) : *« Pas de scroll dans le builder »*.
     La page tient d'un bloc : les faits à gauche, la carte à droite, les éveils, et deux liens pour ce qui se LIT (le pouvoir, le
     chemin du Score au fil des niveaux). Le détail du Score est dit par l'aiguilleur. */
  const faits = renderCardRows([["Signature", d.carac], ["Destiny Score", String(ici.score)], ["Potency", String(ici.puissance)], ["Dice", cote(ici.des.map((x) => `d${x}`))], ["Vibrations", cote(ici.vibs)]]);
  const chemin = d.paliers.map((p, i) => `${p.pb === ici.pb ? "▸ " : ""}Level ${p.n}: Score ${p.score}${i && ouvre(d.paliers[i - 1], p) ? `, ${ouvre(d.paliers[i - 1], p)}` : ""}`).join("\n");
  const liens = el("div", "niveau-liens", [d.pouvoir && lien(d.pouvoir.titre, () => act({ quoi: "montre", titre: d.pouvoir.titre, texte: d.pouvoir.x })),
    lien("Along the levels", () => act({ quoi: "montre", titre: `${d.nom || "Destiny"}, along the levels`, texte: chemin })), versLaCreation(n, act)]);
  const bloc = el("div", "niveau-destin", [el("div", "niveau-destin-faits", [faits, d.depart.nom && d.depart.clef !== d.clef && el("p", "niveau-destin-depart", [text(`Started with ${d.depart.nom}`)])]), el("div", "niveau-destin-carte", [carte, change])]);
  return page({ titre: d.nom || "Destiny", corps: [avis, el("div", "niveau-fiche niveau-fiche-destin", [bloc, eveils, liens])],
    mot: e ? (e.attend ? "Done says you have read it." : "Read. Done takes you on.") : `Score ${ici.score}: ${compte}.${libre ? " Each Awakening adds 1." : ""} It grows with your Proficiency Bonus, at levels 5, 9, 13 and 17.` });
}

/** Changer d'Arcane majeur : les 22 cartes en jetons, une place. La carte ne change qu'au `Done`. */
function carteDuDestin(n, act) {
  const d = n.vue.destin, parNom = new Map(d.cartes.map((c) => [c.nom, c])), choisie = d.cartes.find((c) => c.clef === n.saisie.carte) || null;
  const corps = el("section", "niveau-choix", [renderChoixGlisses({
    plan: { status: choisie ? "answered" : "pending", answered: choisie ? 1 : 0, expected: 1 },
    slots: [{ path: placeDuJeton(0), index: 0, options: d.cartes.map((c) => c.nom), selected: choisie ? choisie.nom : null }], mot: "Your card", rangee: "sorts",
    onInfo: (nom) => { const c = parNom.get(nom); act({ quoi: "montre", titre: nom, texte: `${c.carac}, Impact ${signe(c.impact)}.\n\n${c.theme}\n\n${c.pouvoir}` }); },
    onAction: (a) => { if (a.kind === "set") act({ quoi: "prendCarte", clef: parNom.get(a.value).clef }); else if (a.kind === "clear") act({ quoi: "prendCarte", clef: null }); }
  })]);
  const vers = choisie ? d.ici.score + choisie.impact - (d.impact || 0) : d.ici.score - (d.impact || 0);
  const suit = (choisie ? choisie.clef : null) === d.clef ? "" : vers === d.ici.score ? ` With ${choisie.nom}, your Destiny Score stays at ${vers}.` : ` ${choisie ? `With ${choisie.nom}` : "Without a card"}, your Destiny Score goes from ${d.ici.score} to ${vers}.`;
  return renderItem({ racine: "niveau", item: { path: CARTE }, titre: "Major Arcana", corps, aiguilleur: `Drag a card to its place; Done changes it. Your Destiny Score follows its Impact.${suit}`, onAction: act });
}

/* ── un item ── */
/** Le nom d'une place où l'on dépose un jeton. ⛔ Ce n'est PAS un chemin du document : `niveaux.mjs` seul y écrit. */
const placeDuJeton = (i) => `place ${i}`;
const GESTE = "Tap a name to read it, drag it to choose it.";
const combienDeFermes = (options) => { const n = options.filter((o) => o.non).length; return n ? ` ${n} more ask for something this character does not have.` : ""; };
/** Des noms à glisser. Ce qui n'est pas ouvert à ce personnage ne se montre pas : l'aiguilleur dit combien. */
/* ⚖️ Eric, 28/12 : *« quand un perso doit choisir un nouveau sort sur un level up, je préfère qu'on lui donne un tri des sorts par
   niveau »* — et, sur sa capture, le titre `Spells` barré pour `Level 3 spells`. Un onglet par niveau de sort, le titre dit celui
   qu'on regarde ; le plus haut s'ouvre d'abord : c'est celui que le niveau vient d'ouvrir.
   🗄️ Lot 399 : tous les niveaux se suivaient dans le même pager, le rang entre parenthèses derrière chaque nom. */
const rangsDe = (options) => [...new Set(options.filter((o) => !o.non && o.rang !== undefined).map((o) => o.rang))].sort((a, b) => a - b);
/** Le niveau de sort ouvert, ou `null` quand la liste n'en a qu'un (ou n'est pas faite de sorts). */
const rangOuvert = (n, e) => { const l = rangsDe(e.options); return l.length < 2 ? null : l.includes(n.rang) ? n.rang : l[l.length - 1]; };
const titreDuRang = (r) => (r ? `Level ${r} spells` : "Cantrips");
function ongletsDesRangs(options, rang, act) {
  return el("nav", "skills-onglets niveau-onglets niveau-rangs-de-sorts", rangsDe(options).map((r) => {
    const b = bouton("skills-onglet", [el("span", "skills-onglet-mot", [text(r ? String(r) : "Cantrips")])], () => act({ quoi: "rang", rang: r }));
    b.setAttribute("aria-current", String(r === rang));
    b.setAttribute("aria-label", titreDuRang(r));
    return b;
  }));
}
function noms({ id, n, options, choisis, mot, rang = null }, act) {
  const tous = options.filter((o) => !o.non), ouverts = rang === null ? tous : tous.filter((o) => o.rang === rang), rangs = new Map(options.map((o) => [o.nom, o.rang]));
  const pose = (l) => act({ quoi: "pose", id, noms: l });
  const places = Array.from({ length: Math.max(1, Math.min(n, tous.length)) }, (_, i) => ({ path: placeDuJeton(i), index: i, options: ouverts.map((o) => o.nom), selected: choisis[i] || null }));
  const long = ouverts.some((o) => o.nom.length > 14);
  return renderChoixGlisses({
    plan: { status: choisis.length >= places.length ? "answered" : "pending", answered: choisis.length, expected: places.length },
    /* ⭐ trié par niveau, le titre dit le rang : le nom n'a plus à le porter ; une place garde le sien, pris à un autre niveau */
    slots: places, mot, labelOf: (nom) => (rang !== null || rangs.get(nom) === undefined || new Set(rangs.values()).size < 2 ? nom : `${nom} (${rangs.get(nom) || "cantrip"})`), rangee: long || rang !== null ? "sorts" : undefined,
    /* ⭐ quatre rangées de trois, avec ou sans onglets de rang : la rangée d'onglets se paie d'une rangée de jetons, et sans
       elle un aiguilleur de deux lignes poussait la cinquième hors du plus petit téléphone (5 px, mesuré) : la page ne
       défile jamais (§5 bis ; Eric, 28/12 : « Pas de scroll dans le builder ») */
    ...(long || rang !== null ? { parPage: 12 } : {}),
    onInfo: (nom) => act({ quoi: "lis", id, nom }),
    onAction: (a) => {
      const i = places.findIndex((p) => p.path === a.path);
      if (i < 0) return;
      if (a.kind === "set") { const l = places.map((_, k) => choisis[k] || null); const deja = l.indexOf(a.value); if (deja >= 0) l[deja] = null; l[i] = a.value; pose(l.filter(Boolean)); }
      else if (a.kind === "clear") pose(choisis.filter((_, k) => k !== i));
    }
  });
}
/** L'échange d'un choix, ouvert pour lui-même quand le niveau donne AUSSI à prendre : son volet. */
export { VOLET_DE_L_ECHANGE };
/** ⬆️ lot 410 — un échange que rien n'exige a lui aussi ses deux pages : ce qui part (le volet), puis ce qui prend sa place. Tant que
 *  rien ne part, il n'y a pas de seconde page. */
const estLeVoletDeLEchange = (n, e) => Boolean(e.oubli) && (n.volet === VOLET_DE_L_ECHANGE || (Boolean(e.facultatif) && e.n < 1));
/* ⬆️ lot 406 — une page, un geste (§5 bis : ses jetons paginent, la page ne défile pas) :
     · ce que le niveau fait prendre : ses places, et celle qu'ouvre un sort parti ;
     · l'échange, ouvert pour lui-même : ce qui part ; ce qui vient se choisit avec le reste ;
     · un niveau qui ne donne rien à prendre permet encore l'échange : ce qui part, `Next`, puis ce qui prend sa place.
   🗄️ Lot 399 : l'échange suivait les places sur la même page, qu'il fallait faire défiler pour le trouver.
   🗄️ Lot 406 : l'échange permis tenait sur UNE page, ce qui part au-dessus de ce qui vient ; avec les onglets des niveaux de sort et
   douze jetons, elle défilait sur un téléphone (476 px pour 350, mesuré au lot 410). */
function corpsDeListe(e, act, volet, rang = null) {
  const part = e.oubli && noms({ id: e.oubli.id, n: 1, options: e.oubli.options, choisis: e.oubli.pris, mot: "Leaves" }, act);
  const vient = e.n > 0 && noms({ id: e.id, n: e.n, options: e.options, choisis: e.pris, mot: e.facultatif ? "Takes its place" : e.n > 1 ? "Choice" : "Your choice", rang }, act);
  const onglets = vient && rang !== null && ongletsDesRangs(e.options, rang, act);
  return el("section", "niveau-choix", volet ? [part] : [onglets, vient]);
}
/** Deux points dans les caractéristiques : les six en jetons, deux fois la même s'il le veut. */
function corpsDesScores(e, act) {
  const nom = (k) => e.noms[e.clefs.indexOf(k)], plus = (k) => e.pris.filter((x) => x === k).length, places = Array.from({ length: e.n }, (_, i) => ({ path: placeDuJeton(i), index: i, options: e.clefs.filter((k, j) => e.abil[j] + plus(k) < e.max || plus(k)), selected: e.pris[i] || null, mot: "+1" }));
  const bloc = el("section", "niveau-choix", [renderChoixGlisses({
    plan: { status: e.bon ? "answered" : "pending", answered: e.pris.length, expected: e.n }, slots: places, labelOf: (k) => `${nom(k)} ${e.abil[e.clefs.indexOf(k)] + plus(k)}`, reutilisable: true, unite: "placed",
    onAction: (a) => {
      const i = places.findIndex((p) => p.path === a.path);
      if (i < 0) return;
      const l = places.map((_, k) => e.pris[k] || null);
      if (a.kind === "set") { l[i] = a.value; const k = e.clefs.indexOf(a.value); if (e.abil[k] + l.filter((x) => x === a.value).length > e.max) return; } else if (a.kind === "clear") l[i] = null; else return;
      act({ quoi: "pose", id: e.id, noms: l.filter(Boolean) });
    }
  })]);
  return bloc;
}
/** Les points de Fate's Hand : les lignes et les ronds de l'écran Skills. ⭐ Un seul pas à la fois ; le dernier rond d'une ligne se
 *  rend, celui de ce niveau comme celui d'avant (lot 406 : un point libre se déplace, jamais sous Novice). */
const PALIERS = ["Novice", "Adept", "Expert"], MARQUE = ["N", "A", "E"];
const LIGNES_PAR_PAGE = 5;
function corpsDesPoints(e, n, act) {
  const { groupes } = e, i = Math.min(n.onglet || 0, groupes.length - 1);
  const compteur = [e.lie ? `${e.resteLie} bound` : null, `${Math.max(0, e.reste)} free`, e.reste < 0 ? `${-e.reste} too many` : null].filter(Boolean).join(", ");
  const tete = el("p", "niveau-compte", [text(`Points left: ${compteur}`)]);
  if (e.reste < 0) tete.dataset.trop = "true";
  const onglets = groupes.length > 1 && el("nav", "skills-onglets niveau-onglets", groupes.map(([mot], k) => {
    const b = bouton("skills-onglet", [el("span", "skills-onglet-mot", [text(mot)])], () => act({ quoi: "onglet", i: k }));
    b.setAttribute("aria-current", String(k === i));
    return b;
  }));
  /* ⚖️ Eric, 28/12 : *« Pas de scroll dans le builder »* — une famille de plus de cinq lignes se feuillette, elle ne défile pas */
  const toutes = groupes[i][1], pages = Math.ceil(toutes.length / LIGNES_PAR_PAGE), p = Math.max(0, Math.min(n.suite || 0, pages - 1));
  const tourne = (signe, mot, k) => { const b = bouton("grille-fleche", [text(signe)], k < 0 || k >= pages ? null : () => act({ quoi: "suite", i: k })); b.setAttribute("aria-label", mot); return b; };
  const pager = pages > 1 && el("div", "niveau-pager", [tourne("‹", "Previous skills", p - 1), el("span", "grille-compte", [text(`${p + 1}/${pages}`)]), tourne("›", "More skills", p + 1)]);
  const lignes = toutes.slice(p * LIGNES_PAR_PAGE, (p + 1) * LIGNES_PAR_PAGE).map((o) => {
    const langue = o.genre === "language", a = o.r + o.plus;
    const ronds = el("div", "skills-ronds", (langue ? [1] : [1, 2, 3]).map((r) => {
      const veut = rangsDemandes(o, r);
      const b = bouton("skills-rond", [el("span", "skills-rond-marque", [text(langue ? "✓" : MARQUE[r - 1])])], veut === null ? null : () => act({ quoi: "points", nom: o.nom, rangs: veut }));
      markPressed(b, r <= a);
      b.dataset.rang = String(r);
      b.setAttribute("aria-label", `${o.nom}, ${langue ? "known" : PALIERS[r - 1]}${r <= o.r ? " (already yours)" : ""}`);
      return b;
    }));
    const ligne = el("div", "skills-ligne", [el("span", "skills-ligne-nom", [text(o.nom)]), el("span", "skills-ligne-carac", [text(langue ? "" : o.ab || "")]), el("span", "skills-ligne-bonus", [text(o.plus ? signe(o.plus) : "")]), ronds]);
    ligne.dataset.ligne = o.nom;
    return ligne;
  });
  return el("section", "niveau-points", [tete, onglets, el("div", "niveau-lignes", lignes), pager]);
}
/** Les points de vie : la valeur fixe, ou un seul lancer. */
function corpsDesPv(e, n, act) {
  const total = (x) => `${compte(Math.max(1, x + e.con), "Hit Point")} with ${signe(e.con)} from Constitution`, lance = e.jet !== null;
  const bloc = el("section", "niveau-pv");
  if (lance) {
    const de = createDieHost(n.neufDe ? { sides: e.de, result: e.jet, sizePx: 120, animate: true, settleSizePx: 120 } : { sides: e.de, result: e.jet, sizePx: 120, animate: false, snapshot: true });
    n.neufDe = false;
    bloc.append(el("div", "niveau-de", [de]), el("p", "niveau-pv-mot", [text(`The die says ${e.jet}: ${total(e.jet)}.`)]));
    requestAnimationFrame(() => { if (bloc.isConnected) mount(bloc); });
    return bloc;
  }
  bloc.append(portes([porte({ mot: `Take ${e.fixe}`, allume: e.pris[0] === "fixed" }, () => act({ quoi: "pv", pv: "fixed" })),
    porte({ mot: `Roll the d${e.de}` }, () => act({ quoi: "pv", pv: "die" }))]));
  return bloc;
}
function item(n, e, act) {
  const volet = estLeVoletDeLEchange(n, e);
  const rang = e.genre === "liste" && !volet && e.n > 0 ? rangOuvert(n, e) : null;
  const corps = { liste: (x, a) => corpsDeListe(x, a, volet, rang), scores: corpsDesScores, points: (x, a) => corpsDesPoints(x, n, a), pv: (x, a) => corpsDesPv(x, n, a) }[e.genre](e, act);
  const dou = e.genre === "points" && e.venus.length ? `From ${e.venus.map(([q, x]) => `${q} (${x})`).join(", ")}. ` : "";
  const deplace = "Tap the last rank of a skill or a tool to take its point back, then put it elsewhere: never below Novice, and never a point your class bound.";
  const aiguilleur = e.genre === "points" ? (e.facultatif ? `Optional. ${deplace}` : `${dou}Novice costs 1 point, Adept 1 more, Expert 2 more. ${e.lie ? `${e.mot} is bound to ${e.parmi.join(", ")}: spend it there first; what cannot buy a rank there turns free.` : e.retrait ? "A rank you already had can move too: tap it." : "Points you keep wait for the next level."}`)
    : e.facultatif && e.oubli ? (!volet ? `${e.oubli.pris.join(", ")} leaves: choose what takes its place. ${GESTE}` : e.oubli.pris.length ? `${e.oubli.pris.join(", ")} leaves: Next shows what can take its place. Drag it back out to keep it.` : "Optional. Drag one you know to Leaves, then choose what takes its place.")
    : volet ? (e.oubli.pris.length ? `${e.oubli.pris.join(", ")} leaves: ${e.titre} now has one more to choose. Drag it back out to keep it.` : `Optional. Drag one you know to Leaves: ${e.titre} then has one more to choose.`)
    : e.genre === "pv" ? `${e.jet === null ? `Take ${e.fixe} gives ${compte(Math.max(1, e.fixe + e.con), "Hit Point")} with ${signe(e.con)} from Constitution. A roll is one roll, and you keep it. ` : ""}Feats and features that add Hit Points at each level are counted at the end.`
      : e.genre === "scores" ? `${e.mot} Drag a name to each place; ${e.max} is the highest.` : `${e.mot || ""} ${GESTE}${combienDeFermes(e.options)}`.trim();
  const dalle = renderItem({ racine: "niveau", item: { path: e.id }, titre: volet ? e.oubli.titre : rang !== null ? titreDuRang(rang) : titreDuChoix(e), corps, aiguilleur, onAction: act });
  dalle.dataset.genre = e.genre;
  return dalle;
}

/* ── ce que la création a donné à un personnage recopié ── */
function acquis(n, etape) {
  const lignes = (n.vue.creation && n.vue.creation[etape]) || [];
  return page({ titre: `Level${n.vue.base > 1 ? `s 1 to ${n.vue.base}` : " 1"}`, corps: [el("div", "niveau-fiche", [renderCardRows(lignes) || el("p", "guide-mot", [text("Nothing here.")])])],
    mot: "This character was copied from a finished sheet: its creation is shown here, and it does not change. Its levels do." });
}

/* ── ⬆️ LOT 406 — LE BILAN : la première étape d'un level up ────────────────────────────────────────────────────
   ⚖️ Eric, 28/12 : *« Etape 1 fiche de résumé dans le builder. Ce qui change je valide que j'ai bien vu mais où je n'ai rien à
   faire. Ce que je dois choisir : là on utilise les étapes normales du builder, quand j'ai validé mon choix je reviens à l'étape
   bilan, où je vois ce que j'ai encore à faire. Il y a des étapes optionnelles […] Mais il faut qu'on comprenne que c'est
   optionnel »* · *« je veux du beau conforme à l'ergonomie du builder »*.
   C'est le menu d'une étape (gabarit du rang B) : un titre, des portes à voyant, la bande d'aiguilleur, le pied.
     · `What changes` est une porte comme les autres : on l'ouvre, on lit, `Done` allume son voyant ;
     · une porte par ÉTAPE où ce niveau fait choisir : elle y mène, et son `Done` ramène ici, voyant allumé ;
     · `Optional`, sans voyant, ouvre ce que ce niveau permet sans l'exiger.
   ⭐ Cinq portes au plus : la page tient sans défiler, quel que soit le niveau (§5 bis : une bande de contrôles ne défile pas).
   🗄️ Lot 399 : `Complete`, en bout de ceinture, listait les étapes où il restait un choix, puis tout ce que le niveau change. */
/** Ce que le niveau change, dit en une ligne : les trois premiers, et combien d'autres. */
function ditCeQuiChange(v) {
  const a = v.apporte || v.resume, noms = a ? [...a.lignes.filter(([q]) => q !== "Hit Points").map(([q]) => q), ...a.traits.filter((t) => !t.choisi).map((t) => t.nom)] : [];
  return noms.length > 3 ? `${noms.slice(0, 3).join(", ")} and ${noms.length - 3} more` : noms.join(", ") || "Read what this level brings";
}
/** Ce que ce niveau PERMET sans l'exiger : changer un tour ou un sort, déplacer un point, prendre le niveau ailleurs.
 *  @returns {{mot:string, sous:string, act:object}[]} */
export function ceQuiEstPermis(n) {
  const v = n.vue, choix = choixDuNiveau(n), points = choix.find((e) => e.genre === "points"), va = (e) => ({ quoi: "choix", id: e.id, etape: e.ou, volet: VOLET_DE_L_ECHANGE });
  const autres = !v.hors && (v.classes.autres.some((c) => !c.non) || v.classes.siennes.filter((c) => !c.plein).length > 1);
  return [
    ...choix.filter((e) => e.oubli).map((e) => ({ mot: e.oubli.titre, sous: e.oubli.pris.length ? ditDuChoix({ ...e, facultatif: true }) : "One you know for another", act: va(e) })),
    points && (points.facultatif || points.retrait) && { mot: "Move skill points", sous: points.facultatif && points.pris.length ? points.pris.join(", ") : "A free point, from one skill or tool to another", act: va(points) },
    autres && { mot: "Another class", sous: `Take this level elsewhere than ${v.classe.nom}`, act: { quoi: "catalogue" } }
  ].filter(Boolean);
}
/** ⬆️ LOT 410 — le bilan d'un échange hors des niveaux : une porte par ce qui peut partir. Son voyant s'allume quand un autre a pris
 *  la place ; `Confirm` attend qu'au moins un échange soit fait. ⛔ Ni `What changes` ni `Optional` : l'échange est tout ce qui change. */
function bilanDeLEchange(n, act) {
  const v = n.vue, choix = choixDuNiveau(n).filter((e) => e.oubli), commence = (e) => e.oubli.pris.length > 0;
  const liste = portes(choix.map((e) => porte({ mot: e.oubli.titre, allume: commence(e) && e.bon, sansVoyant: !commence(e) }, () => act({ quoi: "choix", id: e.id, etape: e.ou, volet: VOLET_DE_L_ECHANGE }))));
  liste.className += " niveau-bilan";
  return page({ titre: `${v.echange} spells`, corps: [liste], notes: choix.map((e) => [e.oubli.titre, commence(e) ? ditDuChoix({ ...e, facultatif: true }) : "One you know for another"]),
    mot: choix.some((e) => e.attend) ? "Still to do: choose what takes its place." : v.pret ? "Confirm, and the sheet has this change." : "Outside of a level up: one you know leaves, another of the same list takes its place." });
}
function bilan(n, act) {
  if (n.vue.echange) return bilanDeLEchange(n, act);
  /* ⭐ un choix permis, une fois commencé, attend sa fin (un sort qui part sans que rien prenne sa place) : son étape a alors sa
     porte ici, voyant éteint, comme celles où ce niveau exige un choix */
  const v = n.vue, exiges = choixDuNiveau(n).filter((e) => !e.facultatif || e.attend), libres = ceQuiEstPermis(n), notes = [];
  const etapes = [...new Set(exiges.map((e) => e.ou))].map((ou) => {
    const siens = exiges.filter((e) => e.ou === ou), reste = siens.filter((e) => e.attend);
    notes.push([NOM_DE_L_ETAPE[ou] || ou, reste.length ? reste.map(titreDuChoix).join(", ") : court(siens.map(faitDuChoix).join(" · "))]);
    return porte({ mot: NOM_DE_L_ETAPE[ou] || ou, allume: !reste.length }, () => act({ quoi: "etape", etape: ou }));
  });
  const reste = [resteAVoir(n) && "What changes", ...exiges.filter((e) => e.attend).map((e) => NOM_DE_L_ETAPE[e.ou] || e.titre)].filter(Boolean);
  const don = donEnCours(n);   /* null : un niveau ; "" : un don pas encore nommé, qui n'a rien à faire lire */
  const liste = portes([
    don !== "" && porte({ mot: "What changes", allume: !resteAVoir(n) }, () => act({ quoi: "lit" })),
    ...etapes,
    libres.length > 0 && porte({ mot: "Optional", sansVoyant: true }, () => act({ quoi: "libres" }))]);
  liste.className += " niveau-bilan";
  return page({ titre: don === null ? `Level ${v.vers}, ${v.classe.nom} ${v.classe.n}` : don || "New feat", corps: [liste],
    notes: [don !== "" && ["What changes", ditCeQuiChange(v)], ...notes, libres.length > 0 && ["Optional", "Nothing asked of you"]],
    mot: reste.length ? `Still to do: ${[...new Set(reste)].join(", ")}.` : don === null ? "Everything is done. Confirm, and the sheet has this level." : "Everything is done. Confirm, and the sheet has this feat." });
}
/** `Optional`, ouvert : ce que ce niveau permet. ⛔ Sans voyant : rien n'y attend. */
function cePermis(n, act) {
  const permis = ceQuiEstPermis(n), liste = portes(permis.map((x) => porte({ mot: x.mot, sansVoyant: true }, () => act(x.act))));
  liste.className += " niveau-bilan";
  return page({ titre: "Optional", corps: [liste], notes: permis.map((x) => [x.mot, x.sous]), mot: "Nothing here is asked of you." });
}
/** ⚖️ Eric, 28/12, devant le bilan du lot 399 (une liste d'une quinzaine de lignes) : *« Pas de scroll dans le builder »*,
 *  *« rangement des nouveaux sorts, présentation des bilans »*. `What changes` se lit en FEUILLETS, un par nature de changement :
 *  les chiffres (avant, après), les sorts qui arrivent RANGÉS PAR NIVEAU DE SORT, ce qui est nouveau sur la fiche. Chacun tient sur
 *  sa page ; `Next` mène au suivant, et `Done`, sur le dernier, dit que tout est vu.
 *  ⛔ Pas une liste qui défile : un feuillet plein en ouvre un autre (`PAR_FEUILLET`). */
const PAR_FEUILLET = 8, JETONS_PAR_FEUILLET = 12;
const coupe = (mot) => { const i = mot.indexOf(" → "); return i < 0 ? ["", mot] : [mot.slice(0, i), mot.slice(i + 3)]; };
export function feuilletsDeCeQuiChange(n) {
  const v = n.vue, a = v.apporte || v.resume, d = v.destin;
  if (!a) return [];
  const neuf = d && d.vers ? ouvre(d.ici, d.vers) : "", l = [];
  const chiffres = [...(a.pv === false && !v.hors ? [["Hit Points", "", "Chosen with your Hit Die"]] : []), ...a.lignes.filter(([q]) => q !== "Hit Points" || a.pv !== false),
    ...(neuf ? [["Destiny opens", "", neuf]] : []), ...v.etapes.filter((e) => e.genre === "espece").flatMap((e) => e.lignes.map((x) => [x.nom, ...coupe(x.x)]))];
  const sorts = a.sorts.filter((x) => !x.choisi), traits = a.traits.filter((t) => !t.choisi);
  for (let i = 0; i < chiffres.length; i += PAR_FEUILLET) l.push({ genre: "chiffres", mot: "Numbers", lignes: chiffres.slice(i, i + PAR_FEUILLET) });
  if (sorts.length || a.partis.length || a.jour) l.push({ genre: "sorts", mot: "Spells", sorts: sorts.slice(0, JETONS_PAR_FEUILLET), partis: a.partis, jour: a.jour });
  for (let i = 0; i < traits.length; i += JETONS_PAR_FEUILLET) l.push({ genre: "traits", mot: "New", traits: traits.slice(i, i + JETONS_PAR_FEUILLET) });
  return l;
}
/** Le feuillet ouvert, borné : un niveau dont un choix vient de retirer un feuillet ne s'ouvre pas dans le vide. */
export const feuilletOuvert = (n) => Math.max(0, Math.min(n.feuillet || 0, feuilletsDeCeQuiChange(n).length - 1));
/** Un chiffre : ce qu'il était, en retrait ; ce qu'il devient, en clair. */
function chiffre([q, x, y]) {
  const ligne = el("div", "catalogue-card-row niveau-chiffre");
  ligne.append(el("dt", null, [text(q)]), el("dd", null, x === "" ? [text(y)] : [el("span", "niveau-chiffre-avant", [text(x)]), el("span", "niveau-chiffre-vers", [text("→")]), el("b", null, [text(y)])]));
  return ligne;
}
/** Des noms à LIRE : les jetons du builder, sans place où les poser. On touche, la fiche du nom s'ouvre. */
function jetonsALire(l, act) {
  return el("section", "choix-glisse niveau-a-lire", [el("ul", "glisse-vivier", l.map((x) => el("li", null, [bouton("glisse-jeton", [text(x.nom)], () => act({ quoi: "montre", titre: x.nom, texte: [x.sous, x.x].filter(Boolean).join("\n\n") }))])))]);
}
function ceQuiChange(n, act) {
  const v = n.vue, l = feuilletsDeCeQuiChange(n), i = feuilletOuvert(n), f = l[i], corps = el("div", "niveau-feuillet");
  const onglets = l.length > 1 && el("nav", "skills-onglets niveau-onglets niveau-feuillets", l.map((x, k) => {
    const b = bouton("skills-onglet", [el("span", "skills-onglet-mot", [text(l.filter((y) => y.mot === x.mot).length > 1 ? `${x.mot} ${l.slice(0, k + 1).filter((y) => y.mot === x.mot).length}` : x.mot)])], () => act({ quoi: "feuillet", i: k }));
    b.setAttribute("aria-current", String(k === i));
    return b;
  }));
  if (!f) corps.append(el("p", "guide-mot", [text(v.echange ? "Nothing else changes." : v.hors ? "Nothing changes on its own with this feat." : "Nothing changes on its own at this level.")]));
  else if (f.genre === "chiffres") { const dl = el("dl", "catalogue-card-list niveau-chiffres"); dl.append(...f.lignes.map(chiffre)); corps.append(dl); }
  else if (f.genre === "sorts") {
    /* ⚖️ Eric, 28/12 : les sorts se rangent par niveau de sort, et le niveau fait le titre */
    const rangs = [...new Set(f.sorts.map((x) => x.rang ?? 0))].sort((x, y) => x - y);
    for (const r of rangs) corps.append(el("h3", "niveau-sous-titre niveau-rang", [text(titreDuRang(r))]), jetonsALire(f.sorts.filter((x) => (x.rang ?? 0) === r), act));
    const dit = renderCardRows([["Leaves", f.partis.join(", ")], ["Each day", f.jour ? "You choose your spells on the Spells page" : ""]]);
    if (dit) corps.append(dit);
  } else corps.append(el("h3", "niveau-sous-titre niveau-rang", [text("New on the sheet")]), jetonsALire(f.traits, act));
  const dernier = i >= l.length - 1, quoi = v.hors ? "feat" : "level";
  return renderItem({ racine: "niveau", item: { path: CE_QUI_CHANGE }, titre: v.echange ? "What this change does" : v.hors ? `What ${donEnCours(n) || "this feat"} changes` : `What level ${v.vers} changes`, corps: el("div", "niveau-ce-qui-change", [onglets, corps]),
    aiguilleur: !dernier ? `${f && f.genre !== "chiffres" ? "Tap a name to read it. " : "Nothing to choose here. "}Next shows the rest.` : resteAVoir(n) ? `${f && f.genre !== "chiffres" ? "Tap a name to read it. " : ""}It comes with the ${quoi}: Done says you have seen it.` : `You have seen it. It follows what you choose for this ${quoi}.`, onAction: act });
}
export function renderCreationRecopiee(n) {
  const v = n.vue, bloc = el("section", "niveau-fiche"), ajoute = (titre, l) => { const r = renderCardRows(l); if (r) bloc.append(el("h3", "niveau-sous-titre", [text(titre)]), r); };
  bloc.append(el("h2", "guide-titre", [text(v.nom)]), renderCardRows([["Now", `${v.cls}${v.sub ? `, ${v.sub}` : ""}`]]));
  for (const [etape, mot] of [["concept", "Identity"], ["species", "Species"], ["background", v.rules === "srd" ? "Background" : "Inheritance"], ["destiny", "Destiny"], ["class", "Class"], ["abilities", "Abilities"], ["skills", "Skills"]]) if (v.creation && v.creation[etape] && !(v.rules === "srd" && etape === "destiny")) ajoute(mot, v.creation[etape]);
  ajoute("Levels since", v.niveaux.map((x) => [`Level ${x.n}`, [x.classe, x.sous, x.don].filter(Boolean).join(", ")]));
  return bloc;
}

/** L'écran d'une étape, ou rien quand c'est celui de toujours. `act` reçoit `{quoi, …}`. */
export function renderNiveaux(n, etape, onAction) {
  const ecran = ecranDesNiveaux(n, etape), act = (a) => onAction({ kind: "niveau", ...a });
  if (["fiche", "classes", "sousclasses", "identite", null].includes(ecran)) return null;
  /* un personnage du builder n'attend jamais devant une porte fermée : sa création reste à un geste */
  if (ecran === "attente") return page({ titre: "Levels", sansPied: true, corps: [el("p", "guide-mot", [text(n.panne || MOTS_DES_NIVEAUX.arrive)]),
    n.tenu && portes([porte({ mot: "Level 1", allume: true }, () => act({ quoi: "creation" }))])] });
  if (ecran === "depart") return depart(n, act);
  if (ecran === "espece") return espece(n, etape, act);
  if (ecran === "caracs") return caracs(n, act);
  if (ecran === "evenement") return evenement(n, act);
  if (ecran === CARTE) return carteDuDestin(n, act);
  if (ecran === "evolution") return evolution(n, etape, act);
  if (ecran === "arcanes") return arcanes(n, etape, act);
  if (ecran === "guide") return guide(n, etape, act);
  if (ecran === "item") return item(n, n.vue.etapes.find((e) => e.id === n.item), act);
  if (ecran === "change") return ceQuiChange(n, act);
  if (ecran === "libres") return cePermis(n, act);
  return ecran === "bilan" ? bilan(n, act) : acquis(n, etape);
}

/** Les deux boutons du pied, que la coquille fabrique.
 *  ⬆️ LOT 406 — pendant un level up, tout `Done` ramène au bilan ; `Cancel` et `Confirm` n'existent que là.
 *  @returns {{retour:{mot?:string, defait?:boolean, act:object}|null, done:{mot:string, pret:boolean, fait?:boolean, act:object}|null}|null} */
export function sortieDesNiveaux(n, etape, ordre) {
  const ecran = ecranDesNiveaux(n, etape);
  if (ecran === null || ecran === "fiche") return null;
  const v = n.vue, d = (o) => ({ kind: "niveau", ...o });
  if (ecran === "attente" || ecran === "depart") return { retour: null, done: null };
  if (ecran === "classes") return { retour: { act: d({ quoi: "revient" }) }, done: null };
  if (ecran === "sousclasses") return { retour: { act: d({ quoi: "ferme" }) }, done: null };
  if (ecran === "evenement") return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: true, fait: true, act: d({ quoi: "evenement" }) } };
  if (ecran === "libres") return { retour: { act: d({ quoi: "ferme" }) }, done: null };
  if (ecran === CARTE) return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: (n.saisie.carte || null) !== v.destin.clef, act: d({ quoi: "changeDeCarte" }) } };
  if (ecran === "change") {
    /* ⭐ un feuillet après l'autre : `Next` jusqu'au dernier, et là `Done` dit que tout est vu */
    const i = feuilletOuvert(n), reste = i < feuilletsDeCeQuiChange(n).length - 1;
    return { retour: { act: d(i > 0 ? { quoi: "feuillet", i: i - 1 } : { quoi: "ferme" }) }, done: reste ? { mot: "Next", pret: true, act: d({ quoi: "feuillet", i: i + 1 }) } : { mot: "Done", pret: true, fait: !resteAVoir(n), act: d({ quoi: "vu" }) } };
  }
  if (ecran === "bilan") {
    const tout = v.pret && !resteAVoir(n) && !choixDuNiveau(n).some((e) => e.attend);   /* ⭐ ce qui attend d'être lu ou gardé attend aussi `Confirm` */
    return { retour: { mot: "Cancel", defait: true, act: d({ quoi: "demandeDefait" }) }, done: { mot: "Confirm", pret: tout, fait: tout, act: d({ quoi: "confirme" }) } };
  }
  const siens = choixDuNiveau(n).filter((x) => x.ou === etape), avis = niveauEnCours(n) ? v.etapes.find((x) => estUnAvis(x) && x.ou === etape) : null;
  /* rien à choisir ici : `Next` mène à l'étape d'après, comme partout dans le builder */
  if (ecran === "acquis" || ecran === "caracs" || ecran === "identite" || (["evolution", "arcanes", "espece"].includes(ecran) && !siens.length && !avis)) { const i = ordre.indexOf(etape); return { retour: null, done: { mot: "Next", pret: true, act: d({ quoi: "chapitre", etape: ordre[i + 1] || "review" }) } }; }
  if (ecran === "guide" || ecran === "evolution") return { retour: { act: d({ quoi: "suite" }) }, done: { mot: "Done", pret: !siens.some((x) => x.attend), act: d({ quoi: "suite" }) } };
  if (ecran === "arcanes" || ecran === "espece") return { retour: { act: d({ quoi: "suite" }) }, done: { mot: "Done", pret: true, act: d({ quoi: "valide", id: avis.id }) } };
  const e = v.etapes.find((x) => x.id === n.item);
  /* ⬆️ lot 410 — l'échange permis, en deux pages : `Next` mène de ce qui part à ce qui vient, `Back` en revient */
  if (e.facultatif && e.oubli) return estLeVoletDeLEchange(n, e)
    ? { retour: { act: d({ quoi: "ferme" }) }, done: e.oubli.pris.length ? { mot: "Next", pret: true, act: d({ quoi: "place" }) } : { mot: "Done", pret: true, act: d({ quoi: "signe", id: e.id, etape, garde: false }) } }
    : { retour: { act: d({ quoi: "part" }) }, done: { mot: "Done", pret: e.bon, fait: e.bon, act: d({ quoi: "signe", id: e.id, etape, garde: false }) } };
  /* le volet de l'échange ne signe rien : ce qui vient à la place se choisit, et se signe, avec le reste */
  if (estLeVoletDeLEchange(n, e)) return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: true, act: d({ quoi: "signe", id: e.id, etape, garde: false }) } };
  return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: e.bon, fait: e.bon, act: d({ quoi: "signe", id: e.id, etape, garde: e.attend && !e.facultatif }) } };
}
