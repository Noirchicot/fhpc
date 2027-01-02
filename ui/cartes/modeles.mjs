/* ══ DES DONNÉES DE LA FICHE AU MODÈLE D'UNE CARTE ═══════════════════════════════
   `modeleDe(fam, d)` pour tout écran ; fam : species, background, class, subclass, feat, spell, invocation, metamagic, arcana, skill, tool,
   trait, feature, subfeature. `d`, ce qu'une option porte déjà :

     { nom, src?, srcNom?, sous?, x?, ligne?, faits?, o?, niveau?, classe?, regles? }
       src     la source en trois lettres, telle que sources.js la dit (« SRD », « FHD », « MPM* »)
       x       son texte entier, quand on l'a ; ligne : la ligne de livre entière (sort, don, sous-classe, espèce), quand il y en a une
       e       un sort tel que la fiche l'écrit (une entrée de sorts.js), quand il n'est ni du SRD ni une ligne de livre
     faits   ce que l'écran a mesuré : un sort { rang, ecole, temps, portee, comp, duree, conc, rit }, une espèce { taille, speed, vision, base }
       o       l'option brute (o.clef d'un arcane, o.cat d'un don) ; regles : "srd" sur une fiche au SRD, sans Destiny ni points libres

   ⛔ Une case qu'on ne sait pas remplir garde son tiret : on ne devine jamais une règle.
   ⛔ Rien de privé ici : la page est publique. Les textes viennent de la ligne qu'on reçoit, du SRD ou de Fate's Hand. */
import N from "./niveaux.mjs?v=985";
import SORTS from "./listes.mjs?v=985"; // le SRD, et les sorts que Fate's Hand ajoute
import ARCANES from "./arcanes.mjs?v=985";
import { ESPECES, CLASSES, COMPETENCES, OUTILS } from "./faits.mjs?v=985";

export const CARACS = [["Strength", "STR"], ["Dexterity", "DEX"], ["Constitution", "CON"], ["Intelligence", "INT"], ["Wisdom", "WIS"], ["Charisma", "CHA"]];
const court = (t) => CARACS.reduce((s, [l, c]) => s.replaceAll(l, c), t), sansFh = (nom) => nom.replace(/ \(fh\)$/, "");
export const grand = (t) => (t ? t[0].toUpperCase() + t.slice(1) : "");
export const cle = (t) => String(t || "").normalize("NFD").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const cherche = (table, nom) => table[nom] ?? Object.entries(table).find(([k]) => cle(k) === cle(nom))?.[1];

/* ── le texte ── */
/** « Label. suite » : le libellé en gras, comme prose() sur la fiche (ui.js) ; un tiret de liste devient une puce. */
export function paragraphe(p) {
  const puce = /^[-•*] +(.*)$/s.exec(p); if (puce) return `• ${puce[1]}`;
  const m = /^([A-Z][^.*]{2,44}\.) (.+)$/s.exec(p);
  return m && !/^(You|The|When|Once|In|As|While|If|On|A|An|Whatever|Whenever|Choose|Each|At|Your|This|Any|Targets?|After|Until|For|Make|It|Its|That|These|They|One|To|Some|Both) /.test(m[1]) ? `**${m[1]}** ${m[2]}` : p;
}
/** L'origine que le serveur écrit au bout d'une ligne du livre de campagne est déjà en haut à gauche de la carte. */
const sansOrigine = (x) => String(x || "").replace(/\n\nOrigin[^\n]*$/, "");
/* une phrase que le changement de colonne du livre a coupée en deux paragraphes se recolle */
export const corps = (x) => sansOrigine(x).replace(/([a-z,’'-])[ \t]*\n+[ \t]*(?=[a-z])/g, "$1 ").split(/\n+/).map((p) => p.trim()).filter(Boolean).map(paragraphe);
const libelle = (nom, x) => { const [p, ...r] = corps(x); return p === undefined ? [] : [/^(\*\*|•)/.test(p) ? `**${nom}.**` : `**${nom}.** ${p}`, ...(/^(\*\*|•)/.test(p) ? [p] : []), ...r]; };
export const base = (fam, o, plus) => ({ fam, name: sansFh(o.nom), src: o.src || "", srcNom: o.srcNom, facts: {}, body: [], ...plus });
/* une case tient sur une ligne : ce qui est plus long se lit dans le texte */
export const case1 = (t, max = 15) => (t && t.length > max ? "In the text" : t);

/* ── les espèces ── */
/** Une espèce du livre de campagne ou d'un livre ouvert (sa ligne entière), ou une espèce du builder (son nom et son texte). */
export function espece(o) {
  const d = o.ligne || {}, f = o.faits || {}, connue = cherche(ESPECES, sansFh(o.nom)), srd = o.regles === "srd";
  const vue = o.ligne ? d.senses?.find((s) => s.id === "darkvision")?.range_ft || 0 : f.vision ?? connue?.[2];
  const taille = [...new Set(String(d.size || (d.size_choice?.options || d.size_choice || [])).match(/Tiny|Small|Medium|Large|Huge/g) || [])].join(" / ") || connue?.[0] || grand(f.taille), vitesse = (d.speed_ft ?? Number.parseInt(d.speed, 10)) || f.speed || connue?.[1], part = d.destiny?.base ?? f.base ?? (connue ? 2 : null);
  /* la vision et la part de Destiny sont dans la grille : leur trait ne se répète pas, sauf s'il dit autre chose */
  const redit = (nom, x) => (/^Darkvision$/.test(nom) && vue && x.length < 90) || /^Destiny$/.test(nom);
  const traits = d.traits?.filter((t) => !redit(t.name, t.text || "")).flatMap((t) => libelle(t.name, t.text));
  const texte = corps(o.x).filter((p) => !(/^\*\*Darkvision\.\*\*/.test(p) && vue && p.length < 104));
  return base("species", o, { sub: d.creature_type || "Humanoid", facts: { Size: taille, Speed: vitesse && `${vitesse} ft.`, Darkvision: vue === undefined ? "" : vue ? `${vue} ft.` : "None", Destiny: part === null ? "" : `Base ${part}` },
    ...(srd ? { sans: ["Destiny"] } : {}), tags: [...(d.resistances || []).map((r) => `${grand(r)} resistance`), ...(d.spells || []).map((s) => s.name)].slice(0, 3), body: traits ? [...corps(d.description), ...traits] : texte });
}

/* ── ce qui s'apprend : traits, capacités, invocations, métamagie ── */
/* une seule façon de l'activer dans son texte, ou rien à dire */
export const geste = (x) => { const l = new Set((x.match(/\b(Bonus Action|Reaction|Magic action)\b/g) || [])); return l.size === 1 ? [...l][0].replace("Magic action", "Magic Action") : ""; };
/* un choix du joueur, même sans action, n'est pas « Passive » : « When you fail…, you can… », « You can throw aside… » (30/12, Reckless Attack) */
const CHOIX = /(?:^|[.\n:] ?)(?:In addition, |Additionally, |Fate’s Hand: )?(?:when(?!ever you (?:gain|finish|reach))|if|once|after|while|at the start|at the end|as part|immediately)[^.\n]*?,? (?:and [^.\n]*?)?you can (?!replace one of|add one|use that score|select|use the mastery|treat|make it as|also use|target)/i;
const DECIDE = /\byou can (?:throw aside|call on|expend|convert|cast (?:it|one|your)|take two|turn the|regain|perform|forgo|give yourself|increase the power|create pockets|remove one)\b/i;
export const auChoix = (x, nom = "") => !/^(?:Spellcasting|Pact Magic|Magical Secrets|Use Magic Device|.* Subclass)$/.test(nom) && (CHOIX.test(x) || DECIDE.test(x));
/* « Once per turn », « Once on each of your turns » : la case Uses ; ce que le texte limite autrement reste dans le texte */
export const parTour = (x) => (/until you finish|number of times|expend/i.test(x) ? "In the text" : /\bonce (?:per turn|on each of your turns)\b/i.test(x) ? "1 / Turn" : /\bonce per round\b/i.test(x) ? "1 / Round" : "");
export function invocation(o) {
  const i = cherche(N.invocations, o.nom), pre = i?.pre || "", n = /^Level (\d+)\+/.exec(pre)?.[1], x = o.x || i?.x || "", reste = pre.replace(/^Level \d+\+ Warlock(, )?/, "");
  return base("feature", o, { kind: "Eldritch Invocation", sub: "Warlock", facts: { Level: n ? `${n}+` : "1+", Activation: /^You can cast .* without expending a spell slot/.test(x) ? "Casting" : geste(x), Uses: /^You can cast .* without expending a spell slot\.?$/.test(x.trim()) ? "At will" : "" },
    body: [...(reste ? [`**Prerequisite.** ${grand(reste)}.`] : []), ...corps(x)] });
}
export function metamagie(o) {
  const m = cherche(N.metamagies, o.nom), x = o.x || m?.x || "";
  return base("feature", o, { kind: "Metamagic Option", sub: "Sorcerer", facts: { Level: "2+", Activation: /^When you cast/.test(x) ? "On casting" : "On a roll", Uses: m?.cout ? `${m.cout} Sorcery Point${m.cout > 1 ? "s" : ""}` : "" }, body: corps(x) });
}
/** Une capacité, un trait, une option d'une capacité. @param o.genre « Class Feature » d'office ; o.fam : trait, feature ou subfeature */
export const capacite = (o) => base(o.fam || "feature", o, { kind: o.genre, sub: o.classe || "", facts: { Level: o.niveau ? String(o.niveau) : "", Activation: geste(o.x || "") }, body: corps(o.x) });

/* ── les classes et sous-classes ── */
export function classe(o) {
  const c = cherche(N.classes, o.nom), [sauve, libres, lies, outils] = cherche(CLASSES, o.nom) || c?.faits || [], srd = o.regles === "srd"; if (!c) return capacite(o);
  const prim = c.prim.map((k) => k.toUpperCase()).join(c.mode === "any" ? " / " : " + "), bourse = libres && `${libres} free, ${lies} bound to skills${outils ? ` and ${outils} bound to tools` : ""}.`;
  return base("class", o, { sub: "Level 1", facts: { Primary: prim, "Hit die": `1d${c.de}`, Saves: sauve, "Free points": libres && String(libres) }, ...(srd ? { sans: ["Free points"] } : {}),
    body: [...(c.multi ? [`**As another class.** ${c.multi.replace(/\.?$/, ".")}`] : []), ...c.cap.filter(([n]) => n === 1).flatMap(([, nom, x]) => libelle(nom, x)), ...(bourse && !srd ? [`**Skill points.** As a first class: ${bourse}`] : []), ...(c.armes ? [`**Weapons.** ${c.armes}.`] : []), ...(c.armures ? [`**Armor training.** ${c.armures}.`] : [])] });
}
export function sousClasse(o) {
  const [de, s] = Object.entries(N.classes).map(([c, v]) => [c, v.sous.find(([x]) => cle(x) === cle(o.nom))]).find(([, x]) => x) || [], f = o.ligne?.features, chez = o.classe || de || "";
  const caps = s ? s[2] : (f || []).map((x) => [x.level, x.name, x.text]), pre = o.ligne?.prerequisite, x = corps(o.x);
  return base("subclass", o, { sub: chez ? `${chez} subclass` : "", facts: { Class: chez, "Taken at": caps.length ? `Level ${Math.min(...caps.map(([n]) => n))}` : "Level 3", "Features at": case1([...new Set(caps.map(([n]) => n))].join(", "), 16), Prerequisite: pre ? case1(court(pre)) : s ? "None" : "" },
    body: caps.length ? [...corps(o.ligne?.description), ...caps.flatMap(([n, nom, t]) => libelle(`Level ${n}, ${nom}`, t))] : x });
}

/* ── les dons ── */
const GENRES = { general: "General Feat", origin: "Origin Feat", "epic-boon": "Epic Boon Feat", "fighting-style": "Fighting Style Feat", dragonmark: "Dragonmark Feat" };
const hausse = (x, de) => {
  if (/by 2, or increase two/.test(x)) return "+2, or +1 twice";
  const t = /Increase (one ability score of your choice|your [A-Z][\w, ]+? score) by 1|\+1 (?:to )?([A-Z][\w, ]+?)(?:[.(]| to a max)/.exec(x), l = de?.length ? de.map((k) => (typeof k === "number" ? CARACS[k][1] : k.toUpperCase())) : t ? CARACS.filter(([a, b]) => t[0].includes(a) || t[0].includes(b)).map(([, b]) => b) : [];
  if (/^Increase one/.test(t?.[0] || "") || l.length > 3) return "+1, any"; if (!l.length) return t ? "+1" : "None";
  return l.join() === "INT,WIS,CHA" ? "+1 mental" : l.join() === "STR,DEX,CON" ? "+1 physical" : l.length > 2 ? "+1, of three" : `+1 ${l.join(" / ")}`;
};
export function don(o) {
  const d = cherche(N.dons, o.nom), b = o.ligne, cat = d?.cat || b?.category || o.o?.cat || "", x = o.x || d?.x || b?.description || "", pre = d?.pre ?? b?.prerequisite ?? "", connu = d || b;
  const reste = pre.replace(/^Level \d+\+(, )?/, "").replace(/^Fighting Style Feature$/, ""), niveau = /^Level (\d+)\+/.exec(pre)?.[1], bref = court(reste).replace(/ or /g, " / ").replace(" Feature", "");
  return base("feat", o, { kind: GENRES[cat], sub: o.src === "FHD" ? "Fate’s Hand" : o.src === "SRD" ? "Core rules" : "",
    facts: { "Taken at": niveau ? `Level ${niveau}+` : cat === "origin" ? (o.regles === "srd" ? "Level 1" : "Inheritance") : cat === "fighting-style" ? "Class feature" : "", Prerequisite: connu ? (reste ? case1(bref) : "None") : "", Ability: connu ? hausse(x, d?.de || b?.ability_increase?.from) : hausse(x).replace("None", ""), Repeatable: connu ? (/\bRepeatable\b|more than once/.test(x) ? "Yes" : "No") : "" },
    body: [...(reste && case1(bref) !== bref ? [`**Prerequisite.** ${reste}.`] : []), ...corps(x)] });
}
export const fond = (o) => {
  const dit = Object.fromEntries(corps(o.x).map((p) => /^\*\*(.+?)\.\*\* (.*)$/s.exec(p)).filter(Boolean).map(([, k, v]) => [k, v])), a = court(dit["Ability Scores"] || ""), nb = (dit["Skill Proficiencies"] || "").split(/,| and /).filter(Boolean).length;
  return base("background", o, { sub: o.src === "FHD" ? "Fate’s Hand" : "Core rules", facts: { Abilities: case1(a, 16), "Origin feat": case1((dit.Feat || "").replace(/ \(.*/, "")), Skills: ["", "One", "Two", "Three"][nb] || "", Tool: case1((dit["Tool Proficiency"] || "").replace(/\.$/, "")) }, body: corps(o.x) });
};

/* ── les sorts ── */
const RANGS = ["Cantrip", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];
export const FORMES = /(\d+)-foot(?:-radius|-long|-wide|-square)?,?(?: \d+-foot-(?:high|wide|deep|tall|thick))?(?: [a-z-]+)? (Sphere|Cone|Cube|Cylinder|Emanation|Line|square)/;
export const temps = (t) => String(t || "").replace(/^(Bonus Action|Reaction|Action)\b.*$/i, (_, a) => a).replace("minutes", "min").replace("minute", "min").replace(/ or Ritual$/i, "");
export const duree = (t) => { const d = String(t || "").replace(/^Concentration, /, "").replace("minutes", "min").replace("minute", "min").replace(/Until dispelled or triggered/i, "Until triggered"); return case1(d.length > 13 && /^Conc/.test(t) ? grand(d.replace(/^up to /i, "")) : grand(d), 17); };
const deFaits = (f) => (f ? { l: f.rang, t: f.temps, r: f.portee, c: f.comp, d: f.conc && !/^Conc/.test(f.duree) ? `Concentration, ${f.duree}` : f.duree, k: f.ecole, rit: f.rit } : {});
const desDe = (t) => { const m = /^(\d+)d(\d+)/.exec(t || ""); return m ? [Number(m[1]), Number(m[2])] : null; };
/** Un sort : celui du SRD ou de Fate's Hand par son nom, ou la ligne d'un livre. Les cases « Attack / Save » et « Effect » ne disent que ce que les données disent. */
export function sort(o) {
  const l = o.ligne?.level !== undefined ? o.ligne : null, s = cherche(SORTS, o.nom), e = l ? { l: l.level, t: l.casting_time, r: l.range, c: l.components, d: l.duration, s: l.save_ability?.toUpperCase(), atk: l.cast_type === "attack", k: grand(l.school_key), rit: l.ritual, x: l.description, dm: (l.damage || []).map((z) => [...(/^(\d+)d(\d+)$/.exec(z.dice || "") || []).slice(1), (z.types || [z.type]).filter(Boolean).join(" or ")]).filter((z) => z.length === 3), h: desDe(l.healing?.dice), hm: l.healing?.modifier, de: desDe(l.extra?.dice), de_: l.class_keys } : o.e || s || deFaits(o.faits);
  const x = o.x || e.x || "", [loin, zone = ""] = String(e.r || "").split(" / "), aire = FORMES.exec(zone) || FORMES.exec(x.split(/\n+Using a Higher|\n+Cantrip Upgrade/)[0]), mesure = /^(\d+) ft\. ?(\w+)?/.exec(zone), pieds = mesure ? mesure[1] : aire?.[1], forme = grand(aire?.[2] || (mesure?.[2] === "radius" ? "" : mesure?.[2] || ""));
  const portee = loin.replace(/ feet\b/, " ft.").replace(/^Self \((.*)\)$/, "Self"), dm = e.dm || [], des = dm.length === 1 ? `${dm[0][0]}d${dm[0][1]} ${grand(dm[0][2])}` : dm.length ? dm.map((z) => `${z[0]}d${z[1]}`).join(" + ") : e.h ? `${e.h[0]}d${e.h[1]}${l && !e.hm ? "" : " + mod"}` : e.de ? `${e.de[0]}d${e.de[1]}` : "";
  const typeLong = dm.length === 1 && des.length > 14; // « 12d6 Bludgeoning » : le type passe en étiquette
  const rang = e.l ?? o.faits?.rang;
  return base("spell", o, { sub: (e.de_ || []).slice(0, 4).join(" · ") + ((e.de_ || []).length > 4 ? " …" : ""), conc: /^Conc/.test(e.d || ""),
    facts: { Level: RANGS[rang] || "", "Casting time": temps(e.t), "Range / Area": case1(pieds && !portee.includes("(") ? `${portee} (${pieds} ft.)` : portee, 18), Components: String(e.c || "").replace(/\s*\(.*$/, ""), Duration: e.d ? duree(e.d) : "", School: e.k, "Attack / Save": e.s ? `${e.s} save` : e.atk ? "Spell attack" : "", Effect: typeLong ? des.split(" ")[0] : case1(des, 17) },
    tags: [e.rit && "Ritual", forme, typeLong ? `${grand(dm[0][2])} damage` : dm.length && "Damage", e.h && "Healing"].filter(Boolean),
    body: [...(/M/.test(e.c || "") && e.m ? [`**Material.** ${grand(e.m)}.`] : []), ...(/^Reaction,? /.test(e.t || "") ? [`**Reaction.** ${grand(e.t.replace(/^Reaction,? /, "").replace(/^which you take /, "taken "))}.`] : []), ...corps(x)] });
}

/* ── le destin ── */
/** Un arcane, par son chiffre (o.clef ou o.o.clef, « XVIII ») ou par son nom. */
export function arcane(o) {
  const a = ARCANES[o.clef ?? o.o?.clef] || Object.values(ARCANES).find((x) => cle(x.name) === cle(o.nom)); if (!a) return base("arcana", o, { or: true, body: corps(o.x) });
  return base("arcana", { ...o, nom: a.name }, { or: true, sub: `Major Arcana · ${a.n}`, facts: { "Signature ability": a.ability, "Destiny Impact": a.impact ? `+${a.impact}`.replace("+-", "−") : a.impact === 0 ? "0" : "", Power: (a.power?.kind || "").replace(/^Once per (\w)(\w*)( rest)?$/, (_, i, r, q) => `1 / ${i.toUpperCase()}${r}${q ? " Rest" : ""}`).replace(/^After a long rest$/, "On Long Rest") },
    body: [a.theme, a.power && `**Power.** ${a.power.text}`, ...(a.vib || []).map((v) => `**VP ${v.vp}, ${v.name}.** ${grand(v.effect).replace(/\.?$/, ".")}`)].filter(Boolean) });
}

/* ── les compétences et les outils ── */
/* celles que la fiche montre au passif (sheet.js, PASSIFS) */
const AU_PASSIF = { srd: ["Perception", "Insight", "Investigation"], fh: ["Vigilance", "Delve", "Survival", "Insight", "Investigation"] };
export function competence(o) {
  const c = cherche(COMPETENCES, o.nom), srd = o.regles === "srd"; if (!c && cherche(OUTILS, o.nom)) return outil(o);
  const [ab, groupe, texte, nomSrd] = c || [CARACS.find(([l]) => String(o.sous || "").includes(l))?.[1], "", "", null], x = o.x || texte;
  return base("skill", o, { sub: srd ? "" : groupe, facts: { Ability: ab, Passive: c ? (AU_PASSIF[srd ? "srd" : "fh"].includes(sansFh(o.nom)) ? "Yes" : "No") : "", "In the SRD": nomSrd === "" ? "No" : nomSrd === null ? "" : cle(nomSrd) === cle(sansFh(o.nom)) ? "Yes" : nomSrd }, ...(srd ? { sans: ["In the SRD"] } : {}), body: corps(x) });
}
export function outil(o) {
  const [car, lb, prix, dit = ""] = cherche(OUTILS, o.nom) || [], x = o.x || dit, dd = [...new Set([...x.matchAll(/\bDC (\d+)/g)].map((m) => Number(m[1])))].sort((a, b) => a - b), ab = car || CARACS.find(([l]) => String(o.sous || "").includes(l))?.[1];
  const sous = prix >= 100 && prix % 100 === 0 ? `${prix / 100} GP` : prix >= 10 && prix % 10 === 0 ? `${prix / 10} SP` : prix ? `${prix} CP` : "";
  return base("tool", o, { sub: "", facts: { Ability: ab, Difficulty: dd.length > 1 ? `DC ${dd[0]} to ${dd.at(-1)}` : dd.length ? `DC ${dd[0]}` : "", Weight: lb ? `${lb} lb.` : "", Cost: sous }, body: corps(x) });
}

/* ── les entraînements ── */
/* seuls le Garrot et les rites noirs s'achètent et ont une carte (Eric, 30/12, 01:39 ; chapitre Trainings) : [coût, à partir de, donné à] */
const FORMATIONS = { garrot: ["1 free point", "Level 4", "Silent Blade"], "dark rite": ["1 free point", "Level 1", "No one"] };
/** Un entraînement, par son nom. @param o.rite : l'étude d'un rite noir */
export function formation(o) {
  const [cout, des, pour] = FORMATIONS[o.rite ? "dark rite" : cle(o.nom).replace(/^the /, "")] || [], x = o.x || o.ligne?.description || "";
  return base("training", o, { sub: o.sous || (o.rite ? "Study of a dark rite" : cout ? "Weapon training" : ""), facts: { Cost: cout, From: des, "Free for": pour }, body: corps(x) });
}

const PAR = { species: espece, training: formation, background: fond, feat: don, spell: sort, class: classe, subclass: sousClasse, arcana: arcane, invocation, metamagic: metamagie, skill: competence, tool: outil, feature: capacite, trait: (d) => capacite({ ...d, fam: "trait" }), subfeature: (d) => capacite({ ...d, fam: "subfeature" }) };
/** Le modèle d'une option. Sans famille connue, son nom ou sa ligne de livre dit ce qu'elle est.
    @returns le modèle que carte.js dessine (`ouvrirCarte(modeleDe("feat", d), { select })`) */
export function modeleDe(fam, d) {
  if (/^…?$/.test(d.x || "")) d = { ...d, x: "" }; // un texte pas encore lu n'en est pas un
  const l = d.ligne, sur = (table) => cherche(table, d.nom);
  /* « autre choix de classe » : une option qui est un don, un sort, une invocation garde la carte de ce qu'elle est */
  if (PAR[fam] && fam !== "feature") return PAR[fam](d);
  if (l?.traits) return espece(d); if (sur(N.invocations)) return invocation(d); if (sur(N.metamagies)) return metamagie(d);
  if (sur(N.dons) || l?.category) return don(d); if (l?.level !== undefined || (d.faits?.rang !== undefined) || (sur(SORTS) && !d.x)) return sort(d); if (l?.features) return sousClasse(d);
  return capacite(d);
}
