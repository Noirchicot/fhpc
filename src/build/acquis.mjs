/* ══ 🎒 LOT 401 — CE QUE LE PERSONNAGE SAIT DÉJÀ, LU UNE FOIS ═══════════════════
   Eric, 27/12 : *« Repasse en revue la création de perso en mode SRD… les skills
   (on garde les sous menus) »*. Le relevé a trouvé deux trous de la même famille :

   · une même compétence se prenait deux fois (Perception par Skilled ET par
     Skillful) et la seconde maîtrise se perdait sans un mot ;
   · une capacité de classe demande « two of your skill proficiencies » : pour
     l'offrir, il faut savoir lesquelles il a.

   ⭐ UNE SEULE RÉPONSE À « QU'EST-CE QU'IL A DÉJÀ ? » (la leçon du lot 71) : le
   carnet y lit les options de cette capacité, les écrans y lisent ce qu'ils n'ont
   plus à offrir. ⛔ Ce fichier ne juge rien et n'applique rien : prendre deux fois
   la même chose n'est pas ILLÉGAL en SRD, c'est une maîtrise perdue — l'écran le
   dit, le moteur ne verrouille pas.

   ⛔ AUCUN NOM DE CLASSE, D'ESPÈCE OU DE DON : tout se lit dans la donnée. */
import { indexSkills, allowedSlugs } from "./skills.mjs";

const vuesDe = (query, kind) => { const v = query({ kind }); return Array.isArray(v) ? v : []; };
const nomDe = (view) => (view && view.record && view.record.name) || "";

/** LES LANGUES QU'ON APPREND À LA CRÉATION — la déclaration de la pile, ou `null`.
 *  « Your character knows at least three languages: Common plus two languages you roll
 *  or choose from the Standard Languages table » (Character Creation, étape 2) : une
 *  règle de tout PERSONNAGE, donc portée par le record « Player Character » du
 *  glossaire (`data.languages_at_creation`), jamais recopiée sur chaque
 *  arrière-plan — celui d'un livre du joueur donne ses langues comme les autres.
 *  ⭐ MAIS UNE ORIGINE QUI DÉCLARE LES SIENNES (`granted_language_choice`) LES REMPLACE
 *  TOUTES : c'est la même étape et la même question, et elle ne se pose qu'une fois. Les
 *  langues qu'une classe donne se lisent sous la même porte et s'effacent avec elles.
 *  `origine` : la vue du `background` choisi, ou `null`. Sans origine, les tables se LISENT
 *  (une classe peut y choisir), mais rien n'est encore SU : c'est à l'appelant de le tenir. */
export function languesDeCreation(query, origine) {
  if (origine && origine.record && origine.record.data && origine.record.data.granted_language_choice) return null;
  const view = query({ kind: "glossary", id: "srd:glossary:en:player-character" });
  const d = view && view.record && view.record.data ? view.record.data.languages_at_creation : null;
  if (!d || typeof d !== "object") return null;
  const liste = (x) => (Array.isArray(x) ? x.filter((l) => l && typeof l.id === "string" && typeof l.name === "string") : []);
  return { view, count: Number.isInteger(d.count) ? d.count : 0, known: liste(d.known), standard: liste(d.standard), rare: liste(d.rare) };
}

/** Les langues qu'un record DONNE sans choix (`data.granted_languages`), en `{id, name}`.
 *  ⛔ À lire sous `languesDeCreation` seulement (voir plus haut). */
export function languesAccordees(data) {
  return (data && Array.isArray(data.granted_languages) ? data.granted_languages : [])
    .filter((l) => l && typeof l.id === "string" && typeof l.name === "string");
}

/** LES OPTIONS-VALEURS D'UN CHOIX DE CAPACITÉ, en `[{id, name, text?, tool?}]` — celles que la
 *  déclaration porte, ou celles des tables de langues qu'elle désigne (`options_from.languages`,
 *  moins ce que la classe donne déjà). `null` pour un choix dont les options sont des RECORDS.
 *  `langues` : ce que rend `languesDeCreation`, lu une fois par l'appelant. */
export function optionsValeurs(declaration, classData, langues) {
  if (!declaration) return null;
  if (Array.isArray(declaration.options)) return declaration.options.filter((o) => o && typeof o.id === "string");
  const source = declaration.options_from;
  if (!source || typeof source !== "object" || !Array.isArray(source.languages)) return null;
  if (!langues) return [];
  const connues = new Set([...langues.known, ...languesAccordees(classData)].map((l) => l.id));
  return source.languages.flatMap((table) => langues[table] || []).filter((l) => !connues.has(l.id));
}

/** Le chemin des deux langues de la création : sous l'arrière-plan, l'étape de l'origine. */
export const CHEMIN_LANGUES_DE_CREATION = "background.standardLanguages";

/** TOUT CE QUI EST DÉJÀ ACQUIS : `[{genre, id, ref, nom, source, chemin}]`.
 *  · `genre` : `skill`, `tool` ou `language` ;
 *  · `id`    : le slug (la valeur qu'un choix par valeur écrit) ; `ref` : l'id du record ;
 *  · `source`: le nom de ce qui le donne (« Sage », « Skilled », « Rogue ») ;
 *  · `chemin`: le choix qui l'a posé, ou la racine quand le record l'accorde. */
export function acquisDe({ query, choices }) {
  const liste = (Array.isArray(choices) ? choices : []).filter((c) => c && typeof c.path === "string");
  const out = [];
  const poser = (genre, id, ref, nom, source, chemin) => { if (id) out.push({ genre, id, ref: ref || null, nom, source, chemin }); };
  const vueDe = (kind) => {
    const c = liste.find((x) => x.path === kind && x.ref && x.ref.kind === kind);
    return c ? query({ kind, id: c.ref.id }) : null;
  };
  const vues = { background: vueDe("background"), species: vueDe("species"), class: vueDe("class") };
  const dataDe = (racine) => (vues[racine] && vues[racine].record.data) || {};
  const skills = indexSkills(vuesDe(query, "skill"));
  const competence = (entry, source, chemin) => { if (entry) poser("skill", entry.id, entry.recordId, entry.name, source, chemin); };
  const outil = (id, source, chemin) => {
    const v = typeof id === "string" ? query({ kind: "tool", id }) : null;
    if (v) poser("tool", v.record.slug || v.id, v.id, nomDe(v), source, chemin);
  };

  /* ── ce que les records accordent ── */
  const fond = dataDe("background");
  for (const id of Array.isArray(fond.skill_ids) ? fond.skill_ids : []) competence(skills.byId.get(id), nomDe(vues.background), "background");
  if (typeof fond.tool_id === "string") outil(fond.tool_id, nomDe(vues.background), "background.tool");
  else if (fond.tool_choice) {
    const c = liste.find((x) => x.path.startsWith("background.tool") && x.ref && x.ref.kind === "tool");
    if (c) outil(c.ref.id, nomDe(vues.background), c.path);
  }
  const classe = dataDe("class");
  for (const id of Array.isArray(classe.granted_tool_ids) ? classe.granted_tool_ids : []) outil(id, nomDe(vues.class), "class");

  /* ── les compétences choisies : la classe, l'espèce ── */
  for (const [racine, declaration] of [["class", classe.skill_choice], ["species", dataDe("species").granted_skill_choice]]) {
    if (!declaration || !(declaration.count > 0)) continue;
    const permises = allowedSlugs(declaration, skills) || new Set();
    for (const c of liste) {
      if (c.path.startsWith(`${racine}.skills[`) && permises.has(c.value)) competence(skills.bySlug.get(c.value), nomDe(vues[racine]), c.path);
    }
  }
  /* ── une bourse d'espèce ou de classe : seule une maîtrise pleine compte ── */
  for (const c of liste) {
    const m = /^(class|species)\.skillBudget\.([a-z0-9-]+)$/.exec(c.path);
    if (m && dataDe(m[1]).granted_skill_budget && (c.value === "adept" || c.value === "expert")) competence(skills.bySlug.get(m[2]), nomDe(vues[m[1]]), c.path);
  }
  /* ── les maîtrises qu'un don d'origine fait choisir ── */
  for (const racine of ["background", "species"]) {
    const base = `${racine}.originFeat[0]`;
    const pose = liste.find((c) => c.path === base && c.ref && c.ref.kind === "feat");
    const id = racine === "background" && typeof fond.feat_id === "string" ? fond.feat_id : pose ? pose.ref.id : null;
    const don = id ? query({ kind: "feat", id }) : null;
    const declaration = don && don.record.data && don.record.data.proficiency_choice;
    if (!declaration || !Array.isArray(declaration.from) || !(declaration.count > 0)) continue;
    for (const c of liste) {
      if (!c.path.startsWith(`${base}.proficiencies[`) || !c.ref || !declaration.from.includes(c.ref.kind)) continue;
      if (c.ref.kind === "skill") competence(skills.byId.get(c.ref.id), nomDe(don), c.path);
      else if (c.ref.kind === "tool") outil(c.ref.id, nomDe(don), c.path);
    }
  }
  /* ── les langues de la création ── */
  const langues = languesDeCreation(query, vues.background);
  if (langues && vues.background) {
    for (const l of langues.known) poser("language", l.id, null, l.name, nomDe(langues.view), "");
    for (const l of languesAccordees(classe)) poser("language", l.id, null, l.name, nomDe(vues.class), "class");
    for (const c of liste) {
      const l = c.path.startsWith(`${CHEMIN_LANGUES_DE_CREATION}[`) ? langues.standard.find((x) => x.id === c.value) : null;
      if (l) poser("language", l.id, null, l.name, "your origin", c.path);
    }
  }
  /* ── les choix de capacité de la classe qui donnent un outil ou une langue ── */
  for (const d of Array.isArray(classe.feature_choices) ? classe.feature_choices : []) {
    if (!d || (d.grants !== "tools" && d.grants !== "languages")) continue;
    const options = optionsValeurs(d, classe, langues) || [];
    for (const c of liste) {
      const o = c.path.startsWith(`class.${d.id}[`) ? options.find((x) => x.id === c.value) : null;
      if (o) poser(d.grants === "tools" ? "tool" : "language", o.id, o.tool || null, o.name, nomDe(vues.class), c.path);
    }
  }
  return out;
}

/** CE QU'UN CHOIX N'A PLUS À OFFRIR, parce que quelque chose d'AUTRE le donne déjà : `Map` d'id
 *  (le slug, et l'id du record) → la source. `chemin` est celui du choix, sans son créneau. */
export function acquisAilleurs({ query, choices, chemin }) {
  const map = new Map();
  for (const a of acquisDe({ query, choices })) {
    if (a.chemin === chemin || a.chemin.startsWith(`${chemin}[`)) continue;
    map.set(a.id, a);
    /* un instrument choisi (« Lute ») ne ferme pas le record entier : son `ref` est la famille */
    if (a.ref && !(a.genre === "tool" && a.chemin.startsWith("class.") && a.id !== a.ref.split(":").pop())) map.set(a.ref, a);
  }
  return map;
}
