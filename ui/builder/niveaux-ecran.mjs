/* ══ ⬆️ LES ÉCRANS D'UN NIVEAU — lot 399 ═══════════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« T'as tous les outils dans le builder pour le faire »*. Donc rien de neuf à l'œil : la page d'un parcours
   (titre, portes à voyant, pied), la dalle d'un item, les jetons qu'on glisse, les ronds de palier, le dé.

   ⭐ TOUT SORT DE LA VUE (`niveaux.mjs`) : ce module ne connaît ni une règle, ni un livre, ni le document. Il dessine et il
   émet `{ kind: "niveau", quoi, … }`. ⛔ Aucun bouton de sortie n'est posé ici : `sortieDesNiveaux` dit lesquels, la
   coquille les fabrique (garde 17). */

import { renderItem } from "./parcours-ecrans.mjs?v=947";
import { renderChoixGlisses } from "./glisser.mjs?v=947";
import { renderCardRows } from "./catalogue.mjs?v=947";
import { markPressed } from "./carnet.mjs?v=947";
import { createDieHost, mount } from "./dice3d.mjs?v=947";
import { ecranDesNiveaux, etapeSuivante, etapesAllumees, rangsDemandes, MOTS_DES_NIVEAUX } from "./niveaux.mjs?v=947";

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
const NOM_DE_L_ETAPE = Object.freeze({ class: "Class", abilities: "Abilities", skills: "Skills" });

/** LA PAGE D'UN PARCOURS — le même habit que le guide d'un chapitre ; le pied attend la paire de la coquille. */
function page({ titre, mot, corps, classe = "parcours-guide dalle-simple" }) {
  const p = el("section", classe);
  p.dataset.objet = "dalle";
  p.dataset.racine = "niveau";
  p.append(el("h2", "guide-titre", [text(titre)]), el("hr", "saignee"), ...corps.filter(Boolean));
  if (mot) p.append(el("p", "guide-mot", [text(mot)]));
  const pied = el("div", "parcours-pied");
  pied.dataset.sortieIci = "";
  p.append(pied);
  return p;
}
/** Une porte : ce qu'elle ouvre, et ce qu'on y a déjà pris. */
function porte({ mot, sous, allume = false, non = null, sansVoyant = false }, onClick) {
  const ligne = el("li", "parcours-item");
  ligne.dataset.allume = String(allume);
  const voyant = sansVoyant ? null : el("span", "parcours-voyant");
  if (voyant) voyant.setAttribute("aria-hidden", "true");
  const b = bouton("parcours-item-porte niveau-porte", [el("span", "parcours-item-mot-fort", [text(mot)]), (non || sous) && el("span", "parcours-item-sous", [text(non || sous)])], non ? null : onClick);
  ligne.append(el("div", "parcours-item-tete", [voyant, b]));
  return ligne;
}
const portes = (l) => el("ul", "parcours-items", l);
const intertitre = (mot) => el("li", "niveau-intertitre", [text(mot)]);

/* ── Class, quand aucun niveau n'est commencé : de quelle classe sera le suivant, et ce qui est déjà gagné ── */
function depart(n, act) {
  const v = n.vue, { siennes, autres } = v.classes, l = [];
  if (v.vers) {
    l.push(intertitre(`Level ${v.vers}`), ...siennes.filter((c) => !c.plein).map((c) => porte({ mot: `${c.nom} ${c.n + 1}`, sous: c.sous || null, sansVoyant: true }, () => act({ quoi: "classe", classe: c.nom }))));
    l.push(porte({ mot: "Another class", sous: n.autres ? "Close the list" : null, sansVoyant: true }, () => act({ quoi: "autres" })));
    if (n.autres) l.push(...autres.map((c) => porte({ mot: `${c.nom} 1`, sous: c.donne ? `Gives ${c.donne}` : null, non: c.non || null, sansVoyant: true }, () => act({ quoi: "classe", classe: c.nom }))));
  }
  if (v.niveaux.length || v.base) l.push(intertitre("To change"));
  l.push(porte({ mot: n.tenu ? "Level 1" : `Levels 1 to ${v.base}`, sous: n.tenu ? "Its creation, step by step" : "Copied from a finished sheet", allume: true }, () => act({ quoi: "creation" })));
  for (const x of v.niveaux) l.push(porte({ mot: `Level ${x.n}`, sous: x.sous ? `${x.classe}, ${x.sous}` : x.classe, allume: true }, () => act({ quoi: "rouvre", n: x.n })));
  return page({ titre: v.nom || "Levels", corps: [portes(l)],
    mot: v.vers ? "Choose the class of the next level. Open a level you have to change its choices." : "Level 20: there is nothing above. Open a level to change its choices." });
}

/* ── le guide : un item par choix de cette étape ── */
const pris = (e) => (e.genre === "pv" ? (e.pris.length ? `${Math.max(1, (e.jet ?? e.fixe) + e.con)} more` : `d${e.de}`)
  : e.genre === "points" ? (e.groupes.flatMap(([, l]) => l).filter((o) => o.plus).map((o) => o.nom).join(", ") || compte(e.libre + e.lie, "point"))
    : e.genre === "scores" ? (e.noms.map((nom, i) => [nom, e.pris.filter((k) => k === e.clefs[i]).length]).filter(([, x]) => x).map(([nom, x]) => `${nom} ${signe(x)}`).join(", ") || `${signe(e.n)} to place`)
      : e.pris.join(", ") || (e.n > 1 ? `Choose ${e.n}` : "Choose one"));
function guide(n, etape, act) {
  const v = n.vue, ailleurs = etapesAllumees(n).filter((x) => x !== etape).map((x) => NOM_DE_L_ETAPE[x]);
  return page({ titre: `Level ${v.vers}, ${v.classe.nom} ${v.classe.n}`,
    corps: [portes(v.etapes.filter((e) => e.ou === etape).map((e) => porte({ mot: e.titre, sous: pris(e), allume: e.bon && !e.attend }, () => act({ quoi: "ouvre", id: e.id }))))],
    mot: ailleurs.length ? `Also to choose for this level: ${ailleurs.join(", ")}. The belt lights them.` : "Done takes you to what this level changes, then you confirm it." });
}

/* ── un item ── */
/** Le nom d'une place où l'on dépose un jeton. ⛔ Ce n'est PAS un chemin du document : `niveaux.mjs` seul y écrit. */
const placeDuJeton = (i) => `place ${i}`;
const GESTE = "Tap a name to read it, drag it to choose it.";
const combienDeFermes = (options) => { const n = options.filter((o) => o.non).length; return n ? ` ${n} more ask for something this character does not have.` : ""; };
/** Des noms à glisser. Ce qui n'est pas ouvert à ce personnage ne se montre pas : l'aiguilleur dit combien. */
function noms({ id, n, options, choisis, mot }, act) {
  const ouverts = options.filter((o) => !o.non), rangs = new Map(options.map((o) => [o.nom, o.rang]));
  const pose = (l) => act({ quoi: "pose", id, noms: l });
  const places = Array.from({ length: Math.max(1, Math.min(n, ouverts.length)) }, (_, i) => ({ path: placeDuJeton(i), index: i, options: ouverts.map((o) => o.nom), selected: choisis[i] || null }));
  const long = ouverts.some((o) => o.nom.length > 14);
  return renderChoixGlisses({
    plan: { status: choisis.length >= places.length ? "answered" : "pending", answered: choisis.length, expected: places.length },
    slots: places, mot, labelOf: (nom) => (rangs.get(nom) === undefined || new Set(rangs.values()).size < 2 ? nom : `${nom} (${rangs.get(nom) || "cantrip"})`), rangee: long ? "sorts" : undefined,
    onInfo: (nom) => act({ quoi: "lis", id, nom }),
    onAction: (a) => {
      const i = places.findIndex((p) => p.path === a.path);
      if (i < 0) return;
      if (a.kind === "set") { const l = places.map((_, k) => choisis[k] || null); const deja = l.indexOf(a.value); if (deja >= 0) l[deja] = null; l[i] = a.value; pose(l.filter(Boolean)); }
      else if (a.kind === "clear") pose(choisis.filter((_, k) => k !== i));
    }
  });
}
function corpsDeListe(e, act) {
  const bloc = el("section", "niveau-choix", [noms({ id: e.id, n: e.n, options: e.options, choisis: e.pris, mot: e.n > 1 ? "Choice" : "Your choice" }, act)]);
  if (e.oubli) bloc.append(el("h3", "niveau-sous-titre", [text(`${e.oubli.titre} (optional)`)]), noms({ id: e.oubli.id, n: 1, options: e.oubli.options, choisis: e.oubli.pris, mot: "Leaves" }, act));
  return bloc;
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
/** Les points de Fate's Hand : les lignes et les ronds de l'écran Skills. ⭐ Un rond déjà gagné ne se rend pas ; un seul pas à la fois. */
const PALIERS = ["Novice", "Adept", "Expert"], MARQUE = ["N", "A", "E"];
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
  const lignes = groupes[i][1].map((o) => {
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
  return el("section", "niveau-points", [tete, onglets, el("div", "niveau-lignes", lignes)]);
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
  bloc.append(portes([porte({ mot: `Take ${e.fixe}`, sous: total(e.fixe), allume: e.pris[0] === "fixed" }, () => act({ quoi: "pv", pv: "fixed" })),
    porte({ mot: `Roll the d${e.de}`, sous: "One roll, and you keep it" }, () => act({ quoi: "pv", pv: "die" }))]));
  return bloc;
}
function item(n, e, act) {
  const corps = { liste: corpsDeListe, scores: corpsDesScores, points: (x, a) => corpsDesPoints(x, n, a), pv: (x, a) => corpsDesPv(x, n, a) }[e.genre](e, act);
  const aiguilleur = e.genre === "points" ? `Novice costs 1 point, Adept 1 more, Expert 2 more. ${e.lie ? `${e.mot} is bound to ${e.parmi.join(", ")}: spend it there first; what cannot buy a rank there turns free.` : "Points you keep wait for the next level."}`
    : e.genre === "pv" ? "Feats and features that add Hit Points at each level are counted at the end."
      : e.genre === "scores" ? `${e.mot} Drag a name to each place; ${e.max} is the highest.` : `${e.mot || ""} ${GESTE}${combienDeFermes(e.options)}`.trim();
  const dalle = renderItem({ racine: "niveau", item: { path: e.id }, titre: e.titre, corps, aiguilleur, onAction: act });
  dalle.dataset.genre = e.genre;
  return dalle;
}

/* ── ce que la création a donné à un personnage recopié ── */
function acquis(n, etape) {
  const lignes = (n.vue.creation && n.vue.creation[etape]) || [];
  return page({ titre: `Level${n.vue.base > 1 ? `s 1 to ${n.vue.base}` : " 1"}`, corps: [el("div", "niveau-fiche", [renderCardRows(lignes) || el("p", "guide-mot", [text("Nothing here.")])])],
    mot: "This character was copied from a finished sheet: its creation is shown here, and it does not change. Its levels do." });
}

/* ── la petite fiche de résumé, avant de valider — « Si quelque chose change ailleurs, mais ne nécessite pas d'intervention.
      Une petite fiche de résumé de level up les listera » ── */
function bilan(n, act) {
  const v = n.vue, r = v.resume, corps = el("div", "niveau-fiche");
  if (!r) {
    corps.append(portes(etapesAllumees(n).map((x) => porte({ mot: NOM_DE_L_ETAPE[x], sous: v.etapes.filter((e) => e.ou === x && e.attend).map((e) => e.titre).join(", ") }, () => act({ quoi: "chapitre", etape: x })))));
  } else {
    const lit = (nom, sous, x) => bouton("skills-ligne-lien niveau-lien", [text(nom), sous && el("small", null, [text(sous)])], () => act({ quoi: "montre", titre: nom, texte: [sous, x].filter(Boolean).join("\n\n") }));
    const choisis = v.etapes.filter((e) => e.genre === "liste").flatMap((e) => (e.pris.length ? [[e.titre, e.pris.join(", ")]] : [])), seuls = r.traits.filter((t) => !t.choisi), sorts = r.sorts.filter((s) => !s.choisi).map((s) => s.nom);
    corps.append(...[renderCardRows([...choisis, ...r.lignes.map(([q, x, y]) => [q, x === "" ? y : `${x} → ${y}`]), ["Spells", sorts.join(", ")], ["Leaves", r.partis.join(", ")], ["Each day", r.jour ? "You choose your spells on the Spells page" : ""]]),
      seuls.length > 0 && el("h3", "niveau-sous-titre", [text("New on the sheet")]), ...seuls.map((t) => lit(t.nom, t.sous, t.x))].filter(Boolean));
  }
  return page({ titre: `Level ${v.vers}, ${v.classe.nom} ${v.classe.n}`, classe: "parcours-guide dalle-intermediaire", corps: [corps, el("p", "niveau-laisse", [bouton("skills-ligne-lien niveau-lien", [text(`See the sheet as it is, level ${v.lvl}`)], () => act({ quoi: "laisse" }))])],
    mot: r ? "This is all that this level changes. Confirm, and the sheet has it." : "Still to choose, on the steps the belt lights." });
}

/** `List`, dans le hub d'un personnage recopié : toute sa création, puis ses niveaux. */
export function renderCreationRecopiee(n) {
  const v = n.vue, bloc = el("section", "niveau-fiche"), ajoute = (titre, l) => { const r = renderCardRows(l); if (r) bloc.append(el("h3", "niveau-sous-titre", [text(titre)]), r); };
  bloc.append(el("h2", "guide-titre", [text(v.nom)]), renderCardRows([["Now", `${v.cls}${v.sub ? `, ${v.sub}` : ""}`]]));
  for (const [etape, mot] of [["concept", "Identity"], ["species", "Species"], ["background", "Background"], ["destiny", "Destiny"], ["class", "Class"], ["abilities", "Abilities"], ["skills", "Skills"]]) if (v.creation && v.creation[etape] && !(v.rules === "srd" && etape === "destiny")) ajoute(mot, v.creation[etape]);
  ajoute("Levels since", v.niveaux.map((x) => [`Level ${x.n}`, x.sous ? `${x.classe}, ${x.sous}` : x.classe]));
  return bloc;
}

/** L'écran d'une étape, ou rien quand c'est celui de toujours. `act` reçoit `{quoi, …}`. */
export function renderNiveaux(n, etape, onAction) {
  const ecran = ecranDesNiveaux(n, etape), act = (a) => onAction({ kind: "niveau", ...a });
  if (ecran === null || ecran === "fiche") return null;
  if (ecran === "attente") return page({ titre: "Level up", corps: [el("p", "guide-mot", [text(n.panne || MOTS_DES_NIVEAUX.arrive)])] });
  if (ecran === "depart") return depart(n, act);
  if (ecran === "guide") return guide(n, etape, act);
  if (ecran === "item") return item(n, n.vue.etapes.find((e) => e.id === n.item), act);
  return ecran === "bilan" ? bilan(n, act) : acquis(n, etape);
}

/** Les deux boutons du pied, que la coquille fabrique.
 *  @returns {{retour:{mot?:string, defait?:boolean, act:object}|null, done:{mot:string, pret:boolean, fait?:boolean, act:object}|null}|null} */
export function sortieDesNiveaux(n, etape, ordre) {
  const ecran = ecranDesNiveaux(n, etape);
  if (ecran === null || ecran === "fiche") return null;
  const v = n.vue, d = (o) => ({ kind: "niveau", ...o });
  if (ecran === "attente") return { retour: null, done: null };
  if (ecran === "depart") return { retour: { act: d({ quoi: "fiche" }) }, done: null };
  if (ecran === "acquis") { const i = ordre.indexOf(etape); return { retour: null, done: { mot: "Next", pret: true, act: d({ quoi: "chapitre", etape: ordre[i + 1] || "review" }) } }; }
  if (ecran === "bilan") return { retour: { act: d({ quoi: "chapitre", etape: etapeSuivante(n, "review", ordre) === "review" ? "class" : etapeSuivante(n, "review", ordre) }) }, done: { mot: "Confirm", pret: v.pret, fait: v.pret, act: d({ quoi: "confirme" }) } };
  if (ecran === "guide") return { retour: { mot: "Cancel", defait: true, act: d({ quoi: "demandeDefait", n: v.vers }) }, done: { mot: "Done", pret: !v.attend.includes(etape), act: d({ quoi: "suite", etape }) } };
  const e = v.etapes.find((x) => x.id === n.item);
  return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: e.bon, fait: e.bon, act: d({ quoi: "signe", id: e.id, garde: e.attend }) } };
}
