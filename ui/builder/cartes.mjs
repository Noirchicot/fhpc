/* ══ LES CARTES SOWLREACH DANS LE BUILDER ═════════════════════════════════════
   ⚖️ Eric, 2026-12-30 : *« Le builder lvl 1 va garder son identité propre, les popups explicatifs, notamment dans Gear, désormais
   seront les cartes. Pour les classes et races garde les images et le résumé rapide »* · *« Les feats et spell aussi »* · *« Le petit
   livre où l'image ouvre la carte class species Arcana »*.

   CE FICHIER FAIT DEUX CHOSES : traduire un record des couches en modèle de carte, et tenir la carte ouverte. ⛔ Il ne dessine rien :
   le dessin, les familles et les grilles sont le module commun du site (`ui/cartes/`, repris par `bin/prendre-les-cartes.mjs`).

   ⭐ UN PRODUCTEUR DE POPUP DÉSIGNE, IL NE COMPOSE PAS : il joint `carte: { kind, id }` à l'action `popup` qu'il émettait déjà. Le texte
   d'avant voyage toujours, et sert de repli quand le record n'a pas de carte (une langue, une ligne de livre pas encore lue).
   ⛔ Une fenêtre qui pose une question, prévient ou refuse n'est pas une explication : elle ne joint rien et reste un popup. */

import N from "../cartes/niveaux.mjs?v=960";
import ARCANES from "../cartes/arcanes.mjs?v=960";
import { ouvrirCarte, dessinerCarte } from "../cartes/carte.mjs?v=960";
import { modeleDe, corps, grand, cle, case1 } from "../cartes/modeles.mjs?v=960";
import { arme, armure, magique, materiel, vibration, dirPrix, dirPoids } from "../cartes/modeles-objets.mjs?v=960";
import COURANTS from "../cartes/materiel-srd.mjs?v=960";
import { interrupteurDUnId } from "./interrupteurs.mjs?v=960";
import { parseCout, parsePoids, enGP } from "./equipement-pipeline.mjs?v=960";
import { lireLeBonus } from "../../src/build/objet-crafte.mjs?v=960";

const mots = (t) => (typeof t === "string" && t.trim() !== "" && t !== "None" ? t.trim() : null);
const vueDe = (query, kind, id) => {
  if (typeof query !== "function" || !id) return null;
  const v = query({ kind, id });
  if (v && v.record) return v;
  return (query({ kind }) || []).find?.((x) => x && x.record && (x.id === id || x.record.slug === id)) || null;
};
/** Une pile sans Arcane est une pile SRD nue : ni Destiny, ni points libres sur ses cartes. */
const reglesDe = (query) => { try { return (query({ kind: "arcana" }) || []).length > 0 ? "fh" : "srd"; } catch { return "srd"; } };

/** LA SOURCE, EN TROIS LETTRES (loi d'Eric du 28/12) ; `*` : adapté. Une ligne du livre de campagne nomme elle-même son origine. */
export function sourceDe(vue) {
  const data = (vue && vue.record && vue.record.data) || {}, o = data.origin;
  if (o && typeof o.code === "string") return { src: `${o.code}${o.adapted ? "*" : ""}`, srcNom: o.name };
  const id = String((vue && vue.id) || ""), sw = interrupteurDUnId(id);
  if (sw && sw.table) return { src: "", srcNom: sw.label };
  const renomme = ((vue && vue.provenance && vue.provenance.patchedBy) || []).some((p) => /^fh-/.test(p.by) && (p.applied || []).some((a) => a.path === "name"));
  if (id.startsWith("fh:") || renomme) return { src: "FHD", srcNom: "Fate’s Hand" };
  if (id.startsWith("srd:")) return { src: "SRD", srcNom: "System Reference Document 5.2.1" };
  return { src: sw && /^[A-Z]{3}$/.test(sw.label) ? sw.label : "", srcNom: sw ? sw.label : "" };
}
const paragraphes = (couples) => couples.filter(([, x]) => mots(x)).map(([nom, x]) => `**${nom}.** ${mots(x).replace(/\.?$/, ".")}`);

/* ── LES SORTS ── le record dit ses champs ; le jet et les dés se lisent dans son texte, comme la fiche les lit (regles.py). */
const AVANT_LA_SUITE = /\n+(?:Using a Higher-Level Spell Slot|Cantrip Upgrade)\b/;
function faitsDuSort(d) {
  const x = String(d.description || ""), tete = x.split(AVANT_LA_SUITE)[0];
  const sauve = /\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/.exec(x);
  const egal = /([A-Z][a-z]+) damage equal to (\d+d\d+)/.exec(tete), degats = [...tete.matchAll(/(\d+d\d+)( \+ \d+)?(?: extra)? ([A-Z][a-z]+) damage( and )?/g)];
  const dits = degats.map((m) => ({ dice: m[1], type: m[3].toLowerCase() })), sec = !degats.some((m) => m[2]);   // « 1d4 + 1 » : la case ne sait pas dire le reste
  /* un seul dégât, ou deux du même coup (« 4d6 Fire damage and 4d6 Radiant damage ») ; au-delà, le texte le dit mieux qu'une case */
  const surs = sec && (dits.length === 1 || (dits.length === 2 && degats[0][4])) ? dits : !dits.length && egal ? [{ dice: egal[2], type: egal[1].toLowerCase() }] : [];
  const soin = /regains? [^.]*?(\d+d\d+)( plus your spellcasting ability modifier)?/.exec(tete), enPlus = /\b(?:adds?|subtracts?|adding|subtract) (?:the number rolled on )?(\d+d\d+)\b/.exec(tete);
  return { save_ability: d.save_ability || (sauve ? sauve[1].slice(0, 3).toLowerCase() : undefined),
    cast_type: d.cast_type || (/(?:ranged|melee) spell attack/i.test(x) ? "attack" : undefined),
    damage: d.damage || surs,
    healing: d.healing || (soin && !dits.length ? { dice: soin[1], modifier: Boolean(soin[2]) } : undefined),
    extra: d.extra || (enPlus && !dits.length ? { dice: enPlus[1] } : undefined) };
}
function carteDuSort(vue, o) {
  const d = vue.record.data || {}, duree = String(d.duration || "");
  const ligne = { ...d, ...faitsDuSort(d), school_key: d.school_key || d.school, class_keys: d.class_keys || d.classes, range: String(d.range || "").replace(/ — .*$/, ""),
    duration: d.concentration && !/^Conc/.test(duree) ? `Concentration, ${duree}` : duree };
  const m = modeleDe("spell", { ...o, ligne });
  const matiere = /\((.+)\)\s*$/.exec(d.components || "");
  if (matiere) m.body = [`**Material.** ${grand(matiere[1])}.`, ...m.body];
  if (mots(d.fh_effect)) m.body = [...m.body, ...corps(d.fh_effect).map((p, i) => (i ? p : `**In Fate’s Hand.** ${p}`))];
  return m;
}

/* ── LES CLASSES ET LES ESPÈCES ── la carte garde ce que le livre ouvrait avant elle : le texte d'ambiance, en tête. */
const ambianceDe = (d) => (d.lore && mots(d.lore.text) ? corps(d.lore.text.replace(/\*+/g, "")) : []);
function carteDeLaClasse(vue, o) {
  const d = vue.record.data || {};
  N.classes = { [vue.record.name]: { de: d.hit_die, prim: d.primary_ability_keys || [], mode: d.primary_ability_mode, multi: "",
    armes: mots(d.weapon_proficiencies) || "", armures: mots(d.armor_training) || "", sous: [],
    cap: (d.features || []).map((f) => [f.level, f.name, f.description || ""]) } };
  const m = modeleDe("class", o);
  return { ...m, body: [...ambianceDe(d), ...m.body] };
}
function carteDeLEspece(vue, o) {
  const d = vue.record.data || {}, ambiance = ambianceDe(d);
  /* la description du SRD redit les traits, qui suivent un par un : elle ne sert que sans eux */
  const m = modeleDe("species", { ...o, ligne: { ...d, spells: Array.isArray(d.spells) ? d.spells : [], description: (d.traits || []).length && !d.origin ? "" : d.description } });
  return { ...m, body: [...ambiance, ...m.body] };
}

/* ── LES DONS ── */
function carteDuDon(vue, o) {
  const d = vue.record.data || {}, prerequisite = String(d.prerequisite || "").replace(/^Prerequisite:\s*/, "");
  const m = modeleDe("feat", { ...o, ligne: { ...d, prerequisite, description: d.description || d.blurb || "" } });
  const points = o.regles === "fh" && d.skill_points && d.skill_points.bonus;
  if (Number.isInteger(points)) m.body = [...m.body, `**Skill points.** +${points}.`];
  return m;
}

/* ── LES COMPÉTENCES, LES OUTILS ET LES FORMATIONS ── */
const carteDeLaCompetence = (vue, o) => { const d = vue.record.data || {}; return modeleDe("skill", { ...o, x: d.description || d.example_uses || "" }); };
function carteDeLOutil(vue, o) {
  const d = vue.record.data || {}, m = modeleDe("tool", { ...o, x: "", sous: d.ability });
  const dd = [...new Set([...String(d.utilize || "").matchAll(/\bDC (\d+)/g)].map((z) => Number(z[1])))].sort((a, b) => a - b);
  m.facts = { Ability: d.ability_key ? d.ability_key.toUpperCase() : m.facts.Ability, Difficulty: dd.length > 1 ? `DC ${dd[0]} to ${dd.at(-1)}` : dd.length ? `DC ${dd[0]}` : "",
    Weight: prixEtPoids(d).poids, Cost: prixEtPoids(d).prix };
  m.body = paragraphes([["Utilize", d.utilize], ["Craft", d.craft], ["Variants", d.variants]]);
  return m;
}
const carteDeLaFormation = (vue, o) => { const d = vue.record.data || {};
  if (d.category === "language") return null;   // une langue n'a pas de carte (Eric, 30/12)
  return { fam: "training", name: o.nom, src: o.src, srcNom: o.srcNom, facts: { Cost: Number.isInteger(d.cost) ? `${d.cost} point${d.cost > 1 ? "s" : ""}` : "" }, body: corps(d.description) }; };

/* ── L'ÉQUIPEMENT ── */
const cuivre = (t) => { const c = typeof t === "string" ? parseCout(t) : null; return c ? Math.round(enGP(c) * 100) : null; };
const livres = (t) => { const n = typeof t === "string" ? parsePoids(t) : null; return n ? n.valeur : null; };
const prixEtPoids = (d) => ({ prix: dirPrix(cuivre(d.cost)), poids: dirPoids(livres(d.weight)) });
const PORTEE = /Range ([\d/]+)/, NOM_DU_GENRE = { simple: "Simple", martial: "Martial" };
function arsenalDe(d) {
  const l = Array.isArray(d.property_list) ? d.property_list : [], detail = (k) => (l.find((p) => p.key === k) || {}).detail || "";
  const tir = `${detail("ammunition")}${detail("thrown")}`;
  return { a: { d: d.damage_dice, t: d.damage_type_key, m: d.mastery, cat: NOM_DU_GENRE[d.weapon_category] || grand(d.weapon_category), p: l.map((p) => p.label), v: detail("versatile"),
    rg: (PORTEE.exec(tir) || [])[1], loin: d.weapon_range === "ranged" }, munition: (/;\s*(.+)$/.exec(detail("ammunition")) || [])[1] };
}
function reglesDeLArme(query, d) {
  const dit = (kind, nom) => { const v = (query({ kind }) || []).find((x) => x.record && x.record.name === nom); return v ? [[nom, v.record.data.description]] : []; };
  return [...(d.mastery ? dit("weapon-mastery", d.mastery) : []), ...(d.property_list || []).flatMap((p) => dit("weapon-property", p.label))];
}
const armureDe = (d) => ({ ac: d.ac_base, cat: grand(d.armor_category), dex: d.ac_dex_cap, str: d.strength_min, stealth: d.stealth_disadvantage });
/** Le rayon du rangement d'Eric (`shelving`) ; les petits mots restent en minuscules, comme dans la boutique de la fiche. */
function rayonDe(query, id) {
  const r = (query({ kind: "shelving" }) || []).find((v) => v.record && v.record.data && v.record.data.extends === id), s = r && r.record.data.shelf && r.record.data.shelf.shelf;
  return s ? s.split("-").map((m) => (m === "and" ? m : grand(m))).join(" ") : "";
}
/** L'arme ou l'armure qu'un objet magique incorpore, si son record n'en nomme qu'une (« Dagger of Venom » : une dague). */
function baseUnique(query, d) {
  const st = mots(d.subtype); if (!st || /^any\b/i.test(st) || !["weapon", "armor"].includes(d.category)) return null;
  return (query({ kind: d.category }) || []).find((v) => v.record && v.record.name === st) || null;
}

/** LA CARTE D'UN OBJET, fini ou fabriqué.
 *  @param {object} o `nom` · `vue` (son record : la base d'un objet fabriqué) · `recette` · `valeur` ({cout, poids, rarete}) · `note` (le craft)
 *                    · `texte` (sa prose composée, pour ce qui n'a que la recette) · `attuned` */
export function carteDUnObjet(query, { nom, vue, recette = null, valeur = {}, note = "", texte = "", attuned = false, kind }) {
  const rec = (vue && vue.record) || {}, d = rec.data || {}, genre = kind || (vue && vue.kind) || String((vue && vue.id) || "").split(":")[1];
  const plus = recette ? lireLeBonus(recette.bonus) || 0 : 0, pouvoirs = (recette && recette.pouvoirs) || [];
  const commun = { nom: nom || rec.name, ...sourceDe(vue), prix: cuivre(valeur.cout ?? d.cost), lb: livres(valeur.poids ?? d.weight), tenu: attuned };
  const suite = (m) => ({ ...m, body: [...m.body, ...(note ? [`**Crafting.** ${note.replace(/^Crafting:\s*/, "")}`] : []), ...(recette && mots(recette.note) ? [recette.note] : [])] });
  const forge = plus || pouvoirs.length ? { m: valeur.rarete || "", magie: true, plus, base: rec.name, at: pouvoirs.some((p) => p.data && p.data.attunement),
    x: [...(plus ? [`Bonus. +${plus} to ${genre === "armor" ? "Armor Class" : "attack and damage rolls"}, included above.`] : []), ...pouvoirs.map((p) => `${p.name}. ${(p.data && p.data.description) || ""}`)].join("\n") } : {};
  if (genre === "weapon" && d.property_list) return suite(arme({ ...commun, ...arsenalDe(d), ...forge, regles: reglesDeLArme(query, d) }));
  if (genre === "armor") return suite(armure({ ...commun, ...forge, bouclier: d.armor_category === "shield", a: armureDe(d) }));
  if (genre === "tool") { const m = carteDeLOutil(vue, { ...commun, regles: reglesDe(query) }); return suite(m); }
  if (genre === "item") {
    const compose = recette && (recette.sortRef || recette.variante || recette.piece);
    const base = compose ? null : baseUnique(query, d), m = { ...commun, m: String(valeur.rarete || d.rarity || "").replace(/\s*\(Requires Attunement[^)]*\)/, ""), at: d.attunement === true || typeof d.attunement === "string", x: compose ? texte : d.description || texte };
    if (base) { const b = base.record.data; return suite(d.category === "weapon" ? arme({ ...m, base: base.record.name, ...arsenalDe(b), regles: reglesDeLArme(query, b) }) : armure({ ...m, base: base.record.name, bouclier: b.armor_category === "shield", a: armureDe(b) })); }
    return suite(magique({ ...m, genre: d.category }));
  }
  const dedans = Array.isArray(d.contents) ? d.contents.map((e) => [e.name || e.text, e.quantity || 1]) : null;
  /* un kit dit où il se versera (lot 314) : cette phrase-là est au builder, elle suit la liste */
  const page = dedans ? texte.split("\n").filter((l) => /storage page/.test(l)) : [];
  /* 📖 LE TEXTE D'UN OBJET COURANT — la couche du SRD ne porte que son prix et son poids ; ses mots viennent du module (`materiel-srd`,
     le SRD 5.2.1 mot pour mot), par le nom de la couche (« Lantern, Bullseye ») */
  const courant = Object.hasOwn(COURANTS, commun.nom) ? COURANTS[commun.nom].join("\n\n") : "";
  const m = materiel({ ...commun, rayon: rayonDe(query, vue && vue.id), dedans, x: dedans ? "" : mots(d.description) || courant });
  return suite({ ...m, body: [...m.body, ...page] });
}

/* ── LES HISTORIQUES DU SRD ── */
function carteDuFond(vue, o, query) {
  const d = vue.record.data || {}, nomDe = (kind, id) => { const v = vueDe(query, kind, id); return (v && v.record.name) || ""; };
  const capacites = (d.ability_keys || d.ability_scores_keys || []).map((k) => k.toUpperCase()).join(", "), dons = d.feat_id ? nomDe("feat", d.feat_id) : mots(d.feat) || "";
  const outil = d.tool_id ? nomDe("tool", d.tool_id) : "One of a kind", talents = (d.skill_ids || []).map((id) => nomDe("skill", id)).filter(Boolean);
  const m = modeleDe("background", { ...o, x: "" });
  m.facts = { Abilities: capacites, "Origin feat": case1(dons.replace(/ \(.*/, ""), 16), Skills: ["", "One", "Two", "Three"][talents.length] || "", Tool: case1(outil, 16) };
  /* les talents et l'outil d'abord : la grille n'en dit que le nombre, et dans la chaîne la carte ne montre que ses premières lignes */
  m.body = paragraphes([["Skill Proficiencies", talents.join(", ") || (d.skill_proficiencies || []).join(", ")], ["Tool Proficiency", d.tool_proficiency || (d.tool_id ? outil : "")], ["Feat", d.feat || dons], ["Ability Scores", (d.ability_scores || []).join(", ")], ["Equipment", d.equipment]]);
  return m;
}

/* ── LE RESTE ── */
const PAR_GENRE = {
  spell: carteDuSort, feat: carteDuDon, class: carteDeLaClasse, species: carteDeLEspece, skill: carteDeLaCompetence, tool: carteDeLOutil, training: carteDeLaFormation, background: carteDuFond,
  arcana: (vue, o) => modeleDe("arcana", o),
  "class-option": (vue, o) => { const d = vue.record.data || {}, table = d.category === "metamagic" ? "metamagies" : "invocations";
    N[table] = { [vue.record.name]: { pre: d.prerequisite || "", x: d.description || "", cout: Number.parseInt(d.cost, 10) || null } };
    return modeleDe(d.category === "metamagic" ? "metamagic" : "invocation", { ...o, x: d.description || "" }); }
};
const vibrationDe = ({ nom, arcane, vp }) => {
  const a = Object.values(ARCANES).find((x) => cle(x.name) === cle(arcane)), v = a && a.vib.find((x) => cle(x.name) === cle(nom));
  return v && v.c ? vibration({ nom: v.name, arcane: a.name, vp: v.vp ?? vp, c: v.c }) : null;
};

/** LE MODÈLE QU'UNE ACTION DÉSIGNE, ou `null` : pas de carte pour elle, le popup d'avant s'ouvre.
 *  @param {object} carte `{kind, id}` un record · `nom` son nom affiché (« Lute ») · `plus` des paragraphes à la suite · `modele` déjà fait
 *                        · `trait` : `{nom, x, niveau, classe, genre}`, une option ou un trait que rien n'enregistre à part */
export function modeleDeCarte(query, carte) {
  if (!carte) return null;
  const { kind, id, nom, plus = [], modele, trait } = carte;
  let m = modele || null;
  if (!m && kind === "vibration") m = vibrationDe(carte);
  else if (!m && trait) m = modeleDe(trait.fam || "feature", { ...sourceDe(vueDe(query, trait.kind, trait.id)), ...trait });
  else if (!m) {
    const vue = vueDe(query, kind, id);
    if (!vue || (vue.record.data && vue.record.data.ligne)) return null;   // une ligne de livre pas encore lue : la fenêtre d'attente
    const o = { nom: nom || vue.record.name, ...sourceDe(vue), regles: reglesDe(query) };
    if (kind === "weapon" || kind === "armor" || kind === "gear" || kind === "item") m = carteDUnObjet(query, { nom, vue, kind });
    else m = PAR_GENRE[kind] ? PAR_GENRE[kind](vue, o, query) : null;
  }
  return m && plus.length ? { ...m, body: [...m.body, ...plus] } : m;
}

/* ══ LA CARTE OUVERTE ══════════════════════════════════════════════════════
   Une seule à la fois. Elle se pose sous les popups de la coquille (`COUCHE`) : la question « Throw this away? » se lit par-dessus. */
const COUCHE = 40;
let tenue = null;

/** La nuit des cartes se lit sur `<html data-lum>` (la fiche du site la pose) ; le builder suit le réglage de l'appareil. */
function suivreLaLumiere() {
  if (suivreLaLumiere.fait || typeof matchMedia !== "function") return;
  const nuit = matchMedia("(prefers-color-scheme: dark)"), poser = () => { document.documentElement.dataset.lum = nuit.matches ? "nuit" : "jour"; };
  poser(); nuit.addEventListener("change", poser); suivreLaLumiere.fait = true;
}
export const cartesPossibles = () => typeof document !== "undefined" && typeof document.createElementNS === "function" && typeof HTMLDialogElement === "function";

/** 🃏 LA CARTE À LA PLACE D'UNE FICHE À IMAGE, dans la chaîne qui défile — Eric, 30/12, 04:18 : *« pas d'images pour les backgrounds
 *  même en SRD. On va utiliser les cartes qu'on fera défiler comme on fait défiler les classes mais sans image »*, et *« Pour les
 *  d'autres species si ça arrive tu te tourne vers le format carte par défaut »*.
 *  ⛔ Elle ne défile pas en elle-même (une chaîne qui défile + un texte qui défile = les deux défileurs qu'Eric refuse au doigt) : son
 *  texte s'estompe au bas, et la carte entière s'ouvre au tap ou au petit livre. `pied` : les boutons du builder (livre, Choose, ?).
 *  @returns {HTMLElement|null} `null` : pas de carte pour ce record */
export function carteEnFiche(query, kind, id, pied) {
  const modele = modeleDeCarte(query, { kind, id });
  if (!modele) return null;
  suivreLaLumiere();
  const boite = document.createElement("div"), bas = document.createElement("div");
  boite.className = "fc-boite carte-en-fiche"; bas.className = "carte-pied"; bas.append(pied);
  boite.append(dessinerCarte(modele, { pied: bas }));
  return boite;
}

const voileDe = (carte) => carte.closest(".fc-voile");
/** Montre une carte. La même `clef` redemandée ne la rouvre pas : elle garde sa place et sa lecture, seul son pied se refait.
 *  @param {object} o `clef` · `modele` · `actes` [{mot, defait, inerte, faire}] · `pied` un nœud · `surFermeture` */
export function montrerLaCarte({ clef, modele, actes = [], pied = null, surFermeture = null }) {
  suivreLaLumiere();
  if (tenue && tenue.clef === clef) {
    tenue.surFermeture = surFermeture;
    const hote = pied && tenue.carte.querySelector(".fc-pied > .carte-pied"), avant = hote && hote.firstElementChild;
    if (avant && avant !== pied) avant.replaceWith(pied);
    return;
  }
  rangerLaCarte();   // une autre carte était ouverte : elle cède la place
  const moi = { clef, surFermeture, muette: false };
  /* ⚖️ Eric, 30/12 : *« Attention à garder l'identité graphique du builder intacte, boutons homogénéité »* — ce qui AGIT sous une carte
     du builder est un bouton du builder (`fiche-action`, celui des popups), ⛔ jamais celui de la carte : un seul bouton dans tout l'écran. */
  let boite = null;
  if (pied || actes.length) {
    boite = document.createElement("div"); boite.className = "carte-pied";
    if (pied) boite.append(pied);
    if (actes.length) {
      const rangee = document.createElement("div"); rangee.className = "popup-actions carte-actes";
      for (const a of actes) {
        const b = document.createElement("button"); b.type = "button"; b.className = "fiche-action popup-action"; b.textContent = a.mot;
        b.dataset.defait = a.defait ? "true" : "false"; b.disabled = a.inerte === true;
        b.addEventListener("click", () => { moi.muette = true; moi.fermer(); a.faire({}); });
        rangee.append(b);
      }
      boite.append(rangee);
    }
    /* 📏 30/12, téléphone de 375 × 553 : le module décide « la carte ne tient pas, c'est le voile qui défile » en mesurant le bas de
       `.fc-actes` — et sans bouton de carte il mesurait le texte, donc ignorait ce pied : Trash et Send sortaient de l'écran. Ce repère
       vide, en dernier, lui donne le vrai bas. ⚠️ Dit au fil des cartes (la mesure devrait prendre le pied) ; à retirer quand c'est fait. */
    const repere = document.createElement("div"); repere.className = "fc-actes carte-repere"; repere.setAttribute("aria-hidden", "true");
    boite.append(repere);
  }
  const { carte, fermer } = ouvrirCarte(modele, {
    couche: COUCHE, pied: boite,
    surFermeture: () => { if (tenue === moi) tenue = null; if (!moi.muette && moi.surFermeture) moi.surFermeture(); }
  });
  tenue = Object.assign(moi, { carte, fermer });
  /* 📏 30/12 — SUR UN ÉCRAN BAS (téléphone de 375 × 553, portable de 900 de haut, où le builder est grossi), la carte d'une arme ne
     tient pas avec ses réglages : le module déplie alors la carte entière sous un seul défileur, et Equip, Send, Trash se retrouvaient
     sous TOUT le texte des règles (1 437 px pour une dague). La carte qui porte des réglages ne montre donc là que le début de son
     texte, estompé ; un tap sur le texte le déplie, un autre le replie. ⛔ Rien ne change quand la carte tient dans l'écran. */
  if (boite) {
    carte.classList.add("carte-a-pied");
    const texte = carte.querySelector(".fc-texte");
    if (texte) texte.addEventListener("click", () => { if (voileDe(carte).classList.contains("fc-longue")) carte.classList.toggle("carte-texte-deplie"); });
  }
  /* ⛔ LE DOIGT QUI OUVRE NE FERME PAS : la carte s'ouvre au lever du doigt, et le `click` que le navigateur en tire tombe sur son voile. */
  const voile = voileDe(carte), ne = performance.now();
  voile.addEventListener("click", (e) => { if (e.target !== carte && !carte.contains(e.target) && performance.now() - ne < 400) e.stopImmediatePropagation(); }, true);
}
/** CE QUE LA COQUILLE PRÊTE À L'ÉTAPE D'ÉQUIPEMENT : la fiche d'objet s'y montre en carte, ses réglages au pied. */
export const carteDObjetPour = (query) => ({
  montrer: ({ clef, objet, pied, surFermeture }) => montrerLaCarte({ clef, modele: tenue && tenue.clef === clef ? null : carteDUnObjet(query, objet), pied, surFermeture }),
  ranger: rangerLaCarte
});
/** Range la carte sans rien dire à celui qui l'a ouverte. `clef` : seulement si c'est elle. */
export function rangerLaCarte(prefixe = "") {
  if (!tenue || !String(tenue.clef).startsWith(prefixe)) return;
  tenue.muette = true;
  tenue.fermer();
}
