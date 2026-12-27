/* ══ ⬆️ LES ÉCRANS D'UN NIVEAU — lot 399 ═══════════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« T'as tous les outils dans le builder pour le faire »*. Donc rien de neuf à l'œil : la page d'un parcours
   (titre, portes à voyant, pied), la dalle d'un item, les jetons qu'on glisse, les ronds de palier, le dé.

   ⭐ TOUT SORT DE LA VUE (`niveaux.mjs`) : ce module ne connaît ni une règle, ni un livre, ni le document. Il dessine et il
   émet `{ kind: "niveau", quoi, … }`. ⛔ Aucun bouton de sortie n'est posé ici : `sortieDesNiveaux` dit lesquels, la
   coquille les fabrique (garde 17). */

import { renderItem } from "./parcours-ecrans.mjs?v=948";
import { renderChoixGlisses } from "./glisser.mjs?v=948";
import { renderCardRows, renderCatalogueCards, renderCatalogueRail, renderFicheBody } from "./catalogue.mjs?v=948";
import { markPressed } from "./carnet.mjs?v=948";
import { textField } from "./concept-step.mjs?v=948";
import { arcanaImageSrc } from "./destiny-step.mjs?v=948";
import { createDieHost, mount } from "./dice3d.mjs?v=948";
import { ecranDesNiveaux, etapeSuivante, etapesAllumees, rangsDemandes, ETAPE_DE_SOUS_CLASSE, MOTS_DES_NIVEAUX } from "./niveaux.mjs?v=948";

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
const NOM_DE_L_ETAPE = Object.freeze({ species: "Species", background: "Evolution", destiny: "Destiny", class: "Class", skills: "Skills" });

/** LA PAGE D'UN PARCOURS — le même habit que le guide d'un chapitre ; le pied attend la paire de la coquille. */
function page({ titre, mot, corps, classe = "parcours-guide dalle-simple", sansPied = false }) {
  const p = el("section", classe);
  p.dataset.objet = "dalle";
  p.dataset.racine = "niveau";
  p.append(el("h2", "guide-titre", [text(titre)]), el("hr", "saignee"), ...corps.filter(Boolean));
  if (mot) p.append(el("p", "guide-mot", [text(mot)]));
  if (sansPied) return p;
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
    const ligne = el("li", "niveau-classe", [el("div", "niveau-classe-tete", [nom, moins, el("b", "niveau-classe-n", [text(c.n)]), plus]),
      el("div", "niveau-rangs", [n.tenu && c === premiere && rang("Level 1", () => act({ quoi: "creation" })), ...v.niveaux.filter((x) => x.classe === c.nom).map((x) => rang(`Level ${x.n}`, () => act({ quoi: "rouvre", n: x.n })))])]);
    ligne.dataset.classe = c.nom;
    return ligne;
  });
  /* une fiche recopiée arrive avec tous ses premiers niveaux d'un bloc, parfois de deux classes */
  if (!n.tenu) lignes.unshift(el("li", "niveau-rangs", [rang(v.base > 1 ? `Levels 1 to ${v.base}` : "Level 1", () => act({ quoi: "creation" }))]));
  const autre = v.vers && el("p", "niveau-autre", [bouton("parcours-item-porte niveau-porte", [el("span", "parcours-item-mot-fort", [text("Choose another class")])], () => act({ quoi: "catalogue" }))]);
  const fiche = page({ titre: `Level ${v.lvl}`, classe: "parcours-guide dalle-simple niveau-fiche-de-classe", sansPied: true, corps: [el("ul", "niveau-classes", lignes), autre],
    mot: v.vers ? "Plus takes the next level in that class, minus gives its last one back. Open a level to change its choices." : "Level 20: there is nothing above. Minus gives a level back; open one to change its choices." });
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
function guide(n, etape, act) {
  const v = n.vue, ailleurs = v.etapes.filter((e) => e.ou !== etape && NOM_DE_L_ETAPE[e.ou]);
  return page({ titre: `Level ${v.vers}, ${v.classe.nom} ${v.classe.n}`,
    corps: [portes([...v.etapes.filter((e) => e.ou === etape).map((e) => porte({ mot: e.titre, sous: pris(e), allume: e.bon && !e.attend }, () => act({ quoi: "ouvre", id: e.id }))),
    /* ⚖️ Eric, 27/12 : *« renvoyer le choix dans skills »* — ce que ce niveau donne ailleurs se dit ici, et y mène */
    ...(ailleurs.length ? [intertitre("On the other steps"), ...ailleurs.map((e) => porte({ mot: `${NOM_DE_L_ETAPE[e.ou]}: ${e.titre}`, sous: pris(e), allume: e.bon && !e.attend }, () => act({ quoi: "chapitre", etape: e.ou })))] : [])])],
    mot: aussi(n, etape) || "Done takes you to what this level changes, then you confirm it." });
}

/* ── Evolution et Destiny, au R : ce que la création a donné, puis ce que les niveaux y ont ajouté ──
   ⚖️ Eric, 27/12 : *« Pour les augmentations de caracs et feats c'est dans inheritance, là ça devient Évolution, une petite fiche
   rappèle l'inheritence, après c'est globalement un choix de feats »* · *« arcana un fiche R rappelle les choix du perso et son
   évolution dans les arcanes. Le pb s'il augmente à une incidence donc notifier le rappel et demander une validation est bien »*. */
const lien = (mot, sous, onClick) => bouton("skills-ligne-lien niveau-lien", [text(mot), sous && el("small", null, [text(sous)])], onClick);
const versLaCreation = (n, act) => n.tenu && lien("Open level 1", null, () => act({ quoi: "creation" }));
const aussi = (n, etape) => { const l = etapesAllumees(n).filter((x) => x !== etape).map((x) => NOM_DE_L_ETAPE[x]).filter(Boolean); return l.length ? `Also to choose for this level: ${l.join(", ")}. The belt lights them.` : ""; };
function evolution(n, etape, act) {
  const v = n.vue, siens = v.etapes.filter((e) => e.ou === etape), gagnes = v.niveaux.filter((x) => x.don);
  const prochains = v.prochains.map((x) => `${x.classe} ${x.n}`).join(", ");
  const fiche = el("section", "niveau-rappel", [el("h3", "niveau-sous-titre", [text(v.rules === "srd" ? "Background" : "Inheritance")]), renderCardRows((v.creation && v.creation[etape]) || []), versLaCreation(n, act)]);
  const lignes = [...gagnes.map((x) => porte({ mot: x.don, sous: `Level ${x.n}, ${x.classe}`, allume: true }, v.cours ? null : () => act({ quoi: "rouvre", n: x.n }))),
    ...siens.map((e) => porte({ mot: e.titre, sous: `Level ${v.vers}: ${pris(e)}`, allume: e.bon && !e.attend }, () => act({ quoi: "ouvre", id: e.id })))];
  return page({ titre: "Evolution", corps: [el("div", "niveau-fiche", [fiche, lignes.length > 0 && portes(lignes)])],
    mot: siens.length ? aussi(n, etape) || "Done takes you to what this level changes, then you confirm it." : `Ability scores and feats grow here${prochains ? `. Next: ${prochains}` : ""}.` });
}
/** Species : ses traits, et ce que ce niveau leur ajoute. */
function espece(n, etape, act) {
  const v = n.vue, e = v.etapes.find((x) => x.ou === etape);
  const avis = e && el("section", "niveau-avis", [el("p", null, [text(`Level ${v.vers} gives this to your ${v.espece}:`)]), renderCardRows(e.lignes.map((x) => [x.nom, x.x]))]);
  if (avis) avis.dataset.attend = String(e.attend);
  const recu = el("section", "niveau-rappel", [renderCardRows((v.creation && v.creation[etape]) || []), versLaCreation(n, act)]);
  return page({ titre: v.espece || "Species", corps: [avis, el("div", "niveau-fiche", [recu])],
    mot: e ? (e.attend ? "Done says you have read it." : aussi(n, etape) || "Read. Done takes you on.") : "When a level gives something to your species, this step lights up." });
}
/** Abilities : d'où vient chaque score, et les hausses qui ne viennent d'aucun niveau. */
function caracs(n, act) {
  const v = n.vue;
  const lignes = v.caracs.map((c) => {
    const dou = [`Creation ${c.depart}`, ...c.niveaux.map((x) => `level ${x.n} ${signe(x.plus)}`), c.porte > c.score && `${c.porte} with what is worn`].filter(Boolean).join(", ");
    const tete = el("div", "niveau-carac-tete", [el("span", "niveau-classe-nom", [text(c.nom), el("small", null, [text(dou)])]), el("b", "niveau-classe-n", [text(c.score)]), el("span", "niveau-carac-mod", [text(signe(c.mod))]),
      cran("+", `Raise ${c.nom}`, c.score < 30 ? () => act({ quoi: "hausse", ab: c.clef, nom: c.nom, score: c.score }) : null)]);
    const notes = c.evenements.map((x) => el("div", "niveau-carac-tete niveau-carac-note", [el("span", null, [text(x.note), el("small", null, [text(`At level ${x.n}`)])]), el("b", "niveau-classe-n", [text(signe(x.plus))]), el("span", null, []), cran("−", `Take back ${x.note}`, () => act({ quoi: "efface", k: x.k, nom: c.nom, plus: x.plus, note: x.note }))]));
    const ligne = el("li", "niveau-classe", [tete, ...notes]);
    ligne.dataset.carac = c.clef;
    return ligne;
  });
  return page({ titre: "Abilities", corps: [el("ul", "niveau-classes", lignes), n.tenu && el("p", "niveau-laisse", [versLaCreation(n, act)])],
    mot: "Points gained with levels are chosen on Evolution. Plus notes what raised a score outside of them: a magic item, a boon." });
}
function evenement(n, act) {
  const s = n.saisie, plus = (x) => cran(x > 0 ? "+" : "−", x > 0 ? "One more" : "One less", s.plus + x > 0 && s.score + s.plus + x <= 30 ? () => act({ quoi: "combien", plus: s.plus + x }) : null);
  const corps = el("section", "niveau-choix", [el("div", "niveau-combien", [plus(-1), el("b", "niveau-classe-n", [text(signe(s.plus))]), plus(1)]), el("p", "niveau-pv-mot", [text(`${s.nom} goes from ${s.score} to ${s.score + s.plus}.`)]),
    textField({ id: "niveau-note", label: "What gave it?", value: s.note, maxLength: 200, onCommit: (texte) => act({ quoi: "note", texte }) })]);
  return renderItem({ racine: "niveau", item: { path: n.item }, titre: s.nom, corps, aiguilleur: "A magic item, a boon, a gift: write where it comes from. The note stays beside the score.", onAction: act });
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
  const compte = [`Proficiency ${signe(ici.pb)}`, d.impact !== null && `Impact ${signe(d.impact)}`, d.autre && `Other ${signe(d.autre)}`].filter(Boolean).join(", ");
  const choix = el("section", "niveau-rappel", [carte, renderCardRows([["Signature Ability", d.carac], ["Destiny Score", `${ici.score} (${compte})`], ["Potency", String(ici.puissance)], ["Dice", cote(ici.des.map((x) => `d${x}`))]]),
    d.pouvoir && lien(d.pouvoir.titre, d.pouvoir.sous, () => act({ quoi: "montre", titre: d.pouvoir.titre, texte: d.pouvoir.x }))]);
  const vibs = renderCardRows([["Vibrations", cote(ici.vibs)]]);
  const chemin = renderCardRows(d.paliers.map((p, i) => [`Level ${p.n}`, `Score ${p.score}${i && ouvre(d.paliers[i - 1], p) ? `: ${ouvre(d.paliers[i - 1], p)}` : ""}`]));
  [...chemin.children].forEach((ligne, i) => { if (d.paliers[i].pb === ici.pb) ligne.dataset.ici = "true"; });
  return page({ titre: d.nom || "Destiny", corps: [avis, el("div", "niveau-fiche", [choix, vibs, el("h3", "niveau-sous-titre", [text("Along the levels")]), chemin, versLaCreation(n, act)])],
    mot: e ? (e.attend ? "Done says you have read it." : aussi(n, etape) || "Read. Done takes you on.") : "Your Destiny Score follows your Proficiency Bonus: it grows at levels 5, 9, 13 and 17." });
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
  const dou = e.genre === "points" && e.venus.length ? `From ${e.venus.map(([q, x]) => `${q} (${x})`).join(", ")}. ` : "";
  const aiguilleur = e.genre === "points" ? `${dou}Novice costs 1 point, Adept 1 more, Expert 2 more. ${e.lie ? `${e.mot} is bound to ${e.parmi.join(", ")}: spend it there first; what cannot buy a rank there turns free.` : "Points you keep wait for the next level."}`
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
  const v = n.vue, r = v.resume, corps = el("div", "niveau-fiche"), reste = v.attend;
  if (reste.length) {
    corps.append(portes(reste.map((x) => porte({ mot: NOM_DE_L_ETAPE[x], sous: v.etapes.filter((e) => e.ou === x && e.attend).map((e) => e.titre).join(", ") }, () => act({ quoi: "chapitre", etape: x })))));
  }
  if (r) {
    const lit = (nom, sous, x) => lien(nom, sous, () => act({ quoi: "montre", titre: nom, texte: [sous, x].filter(Boolean).join("\n\n") }));
    const choisis = v.etapes.filter((e) => e.genre === "liste").flatMap((e) => (e.pris.length ? [[e.titre, e.pris.join(", ")]] : [])), seuls = r.traits.filter((t) => !t.choisi), sorts = r.sorts.filter((s) => !s.choisi).map((s) => s.nom);
    corps.append(...[renderCardRows([...choisis, ...r.lignes.map(([q, x, y]) => [q, x === "" ? y : `${x} → ${y}`]), ["Spells", sorts.join(", ")], ["Leaves", r.partis.join(", ")], ["Each day", r.jour ? "You choose your spells on the Spells page" : ""]]),
      seuls.length > 0 && el("h3", "niveau-sous-titre", [text("New on the sheet")]), ...seuls.map((t) => lit(t.nom, t.sous, t.x))].filter(Boolean));
  }
  return page({ titre: `Level ${v.vers}, ${v.classe.nom} ${v.classe.n}`, classe: "parcours-guide dalle-intermediaire", corps: [corps],
    mot: !reste.length ? "This is all that this level changes. Confirm, and the sheet has it." : "Still to choose, on the steps the belt lights." });
}

/** `List`, dans le hub d'un personnage recopié : toute sa création, puis ses niveaux. */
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
    n.tenu && portes([porte({ mot: "Level 1", sous: "Its creation, step by step", allume: true }, () => act({ quoi: "creation" }))])] });
  if (ecran === "depart") return depart(n, act);
  if (ecran === "espece") return espece(n, etape, act);
  if (ecran === "caracs") return caracs(n, act);
  if (ecran === "evenement") return evenement(n, act);
  if (ecran === "evolution") return evolution(n, etape, act);
  if (ecran === "arcanes") return arcanes(n, etape, act);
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
  if (ecran === "attente" || ecran === "depart") return { retour: null, done: null };
  if (ecran === "classes" || ecran === "sousclasses") return { retour: { act: d({ quoi: "revient" }) }, done: null };
  const sienne = v.etapes.some((x) => x.ou === etape);
  if (ecran === "evenement") return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: true, fait: true, act: d({ quoi: "evenement" }) } };
  const lu = ecran === "arcanes" || ecran === "espece";   /* rien à choisir : `Done` dit que c'est lu */
  if (ecran === "acquis" || ecran === "caracs" || ecran === "identite" || ((ecran === "evolution" || lu) && !sienne)) { const i = ordre.indexOf(etape); return { retour: null, done: { mot: "Next", pret: true, act: d({ quoi: "chapitre", etape: ordre[i + 1] || "review" }) } }; }
  const tout = v.pret && !v.attend.length;   /* ⭐ ce qui attend d'être lu ou gardé attend aussi `Confirm` */
  if (ecran === "bilan") return { retour: { act: d({ quoi: "chapitre", etape: v.attend.length ? etapeSuivante(n, etape, ordre) : "class" }) }, done: { mot: "Confirm", pret: tout, fait: tout, act: d({ quoi: "confirme" }) } };
  if (ecran === "guide" || ecran === "evolution" || lu) return { retour: etape === "class" ? { mot: "Cancel", defait: true, act: d({ quoi: "demandeDefait", n: v.vers }) } : { act: d({ quoi: "chapitre", etape: "class" }) }, done: { mot: "Done", pret: lu || !v.attend.includes(etape), act: d(lu ? { quoi: "valide", id: v.etapes.find((x) => x.ou === etape).id, etape } : { quoi: "suite", etape }) } };
  const e = v.etapes.find((x) => x.id === n.item);
  return { retour: { act: d({ quoi: "ferme" }) }, done: { mot: "Done", pret: e.bon, fait: e.bon, act: d({ quoi: "signe", id: e.id, garde: e.attend }) } };
}
