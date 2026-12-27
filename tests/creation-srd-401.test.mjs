/* ══ 🎒 LOT 401 — LA CRÉATION EN SRD, DE BOUT EN BOUT ═══════════════════════════════
   Eric, 27/12 : *« Repasse en revue la création de perso en mode SRD - Classic 5.5. Regarde si tout
   est fonctionnel et se reporte sur la fiche de perso, notamment les points d'inspiration, les
   skills (on garde les sous menus) mais on achète plus en points. »*
   Ce que le relevé avait trouvé : des choix sans porte (Expertise et langue du Roublard, instruments
   du Barde, outil du Moine, langues de tout le monde), des acquis perdus en route (outils et langues
   donnés par la classe, don imposé par l'arrière-plan), et une compétence qui se prenait deux fois. */
import test from "node:test";
import assert from "node:assert/strict";
import { createTestDocument } from "./dom-stub.mjs";
import { makeHarness, manifestOf, PILE_SRD } from "./build-harness.mjs";

globalThis.document = createTestDocument();
const { PILE } = await import("../src/tools/exemple-fh-en.mjs");
const { acquisDe } = await import("../src/build/acquis.mjs");
const { itemsDeLEtape } = await import("../ui/builder/parcours.mjs");
const { CLASS_CATALOGUE, classPalier2, capacitesChoisies } = await import("../ui/builder/class-step.mjs");
const { BACKGROUND_CATALOGUE, backgroundPalier2 } = await import("../ui/builder/background-step.mjs");
const { sansLesAcquis, motDesAcquis, motDuDoublon } = await import("../ui/builder/deja-acquis.mjs");
const { planSlots } = await import("../ui/builder/carnet.mjs");
const { butinDuDepart, appliquerLeButin } = await import("../ui/builder/equipment-step.mjs");

const SRD = makeHarness({ layers: PILE_SRD });
const FH = makeHarness({ layers: PILE });
const SCORES = { str: 10, dex: 14, con: 12, int: 13, wis: 15, cha: 8 };
const ref = (path, kind, slug) => ({ path, ref: { kind, id: `srd:${kind}:en:${slug}` } });
const val = (path, value) => ({ path, value });
const vals = (base, liste) => liste.map((v, i) => val(`${base}[${i}]`, v));

function docDe(h, choices) {
  return {
    schema: "fh-char/1", id: "creation-srd-401", name: "Création 401", lang: "en", units: { distance: "ft", weight: "lb" },
    created: "2026-12-27T00:00:00Z", modified: "2026-12-27T00:00:00Z",
    build: { layers: manifestOf(h.layers), choices: [val("level", 1),
      ...Object.entries(SCORES).map(([k, v]) => val(`abilities.${k}`, v)), ...choices], budgets: {}, overrides: [], confirmed: [] }
  };
}
const plie = (h, choices) => h.verbs.rebuild({ document: docDe(h, choices) });
const plan = (h, choices, chemin) => (h.verbs.decisions({ document: docDe(h, choices) }).decisions || []).find((p) => p.path === chemin) || null;
const ctxDe = (h, choices, kind) => {
  const document = docDe(h, choices);
  return { document, decisions: h.verbs.decisions({ document }).decisions || [], query: h.layers.verbs.query, path: kind, kind, label: kind, cursor: 0, drapeaux: [] };
};

const ROUBLARD = [ref("class", "class", "rogue"), ref("background", "background", "criminal"),
  ...vals("class.skills", ["acrobatics", "perception", "deception", "insight"])];

test("L1 — 🎯 le Roublard double le bonus de deux compétences qu'il maîtrise, et d'elles seules", () => {
  const p = plan(SRD, ROUBLARD, "class.expertise");
  assert.equal(p.expected, 2);
  const siennes = ["acrobatics", "perception", "deception", "insight", "sleight-of-hand", "stealth"].map((s) => `srd:skill:en:${s}`).sort();
  assert.deepEqual([...p.options].sort(), siennes, "les quatre de la classe et les deux du Criminal");
  const avec = [...ROUBLARD, ref("class.expertise[0]", "skill", "stealth"), ref("class.expertise[1]", "skill", "perception")];
  const r = plie(SRD, avec);
  const s = (id) => r.resolved.skills.find((x) => x.id === id);
  assert.deepEqual([s("stealth").proficiency, s("perception").proficiency, s("acrobatics").proficiency], ["expert", "expert", "adept"]);
  assert.equal(s("stealth").bonus, 2 + 4, "Dex +2, bonus de maîtrise +2 doublé");
  assert.deepEqual(r.unconsumed, []);
  /* rendre la compétence éteint le doublement, et le carnet verrouille la réponse */
  const sans = avec.filter((c) => c.value !== "perception");
  assert.equal(plie(SRD, sans).resolved.skills.find((x) => x.id === "perception").proficiency, "none");
  assert.ok(plan(SRD, sans, "class.expertise[1]").lock, "la réponse orpheline est verrouillée, pas effacée");
});

test("L2 — 🗣️ les langues : Common et deux au choix, celles que la classe donne, celle qu'elle fait choisir", () => {
  const p = plan(SRD, ROUBLARD, "background.standardLanguages");
  assert.equal(p.expected, 2);
  assert.equal(p.options.length, 9, "les dix langues standard, moins Common");
  const langues = (choix) => plie(SRD, choix).resolved.languages.map((l) => l.name);
  assert.deepEqual(langues(ROUBLARD), ["Common", "Thieves’ Cant"], "rien de choisi : ce qui est donné d'office");
  assert.deepEqual(langues([...ROUBLARD, ...vals("background.standardLanguages", ["elvish", "goblin"]), val("class.language[0]", "infernal")]),
    ["Common", "Elvish", "Goblin", "Thieves’ Cant", "Infernal"]);
  assert.ok(!plan(SRD, ROUBLARD, "class.language").options.some((o) => ["common", "thieves-cant"].includes(o)), "jamais une langue déjà donnée");
  const druide = [ref("class", "class", "druid"), ref("background", "background", "sage")];
  assert.deepEqual(langues(druide), ["Common", "Druidic"]);
});

test("L3 — 🧰 les outils de la classe : donnés, ou choisis un par un", () => {
  const outils = (choix) => plie(SRD, choix).resolved.tools.map((t) => t.name);
  assert.deepEqual(outils(ROUBLARD), ["Thieves’ Tools"], "le Criminal et le Rogue donnent le même : une seule fois");
  assert.ok(outils([ref("class", "class", "druid"), ref("background", "background", "sage")]).includes("Herbalism Kit"));
  const barde = [ref("class", "class", "bard"), ref("background", "background", "sage")];
  assert.equal(plan(SRD, barde, "class.instruments").expected, 3);
  assert.deepEqual(outils([...barde, ...vals("class.instruments", ["lute", "drum", "flute"])]), ["Calligrapher’s Supplies", "Lute", "Drum", "Flute"]);
  const moine = [ref("class", "class", "monk"), ref("background", "background", "sage")];
  assert.equal(plan(SRD, moine, "class.tool").options.length, 17 + 10, "les dix-sept outils d'artisan et les dix instruments");
  assert.ok(outils([...moine, val("class.tool[0]", "smith-s-tools")]).includes("Smith’s Tools"));
});

test("L4 — 🎖️ le don que l'arrière-plan impose compte, sans une ligne au document", () => {
  const sage = [ref("class", "class", "rogue"), ref("background", "background", "sage")];
  const criminel = [ref("class", "class", "rogue"), ref("background", "background", "criminal")];
  const init = (choix) => plie(SRD, choix).resolved.initiative.bonus;
  assert.equal(init(criminel) - init(sage), 2, "Alert ajoute le bonus de maîtrise à l'Initiative");
  for (const [fond, don] of [["criminal", "Alert"], ["soldier", "Savage Attacker"], ["acolyte", "Magic Initiate"], ["sage", "Magic Initiate"]]) {
    const traits = plie(SRD, [ref("class", "class", "rogue"), ref("background", "background", fond)]).resolved.traits;
    assert.equal(traits.filter((t) => t.name === don).length, 1, `${fond} : ${don}, une fois`);
  }
});

test("L5 — ⛔ Fate's Hand ne bouge pas : ni ces portes, ni ces langues, ni ces outils", () => {
  const heritage = { path: "background", ref: { kind: "background", id: "fh:background:en:inheritance" } };
  for (const classe of ["rogue", "bard", "monk", "druid"]) {
    const choix = [ref("class", "class", classe), heritage];
    const decisions = FH.verbs.decisions({ document: docDe(FH, choix) }).decisions;
    for (const chemin of ["class.expertise", "class.language", "class.instruments", "class.tool", "background.standardLanguages"]) {
      assert.ok(!decisions.some((p) => p.path === chemin), `${classe} : ${chemin}`);
    }
    const r = plie(FH, choix).resolved;
    assert.deepEqual(r.languages, [], `${classe} : aucune langue du SRD`);
    assert.deepEqual(r.tools, [], `${classe} : aucun outil donné`);
  }
});

test("L6 — ♻️ un choix n'offre plus ce qu'on a déjà, et le dit ; un doublon posé se nomme", () => {
  const elfe = [ref("class", "class", "ranger"), ref("species", "species", "elf"), ref("background", "background", "acolyte"), val("species.skills[0]", "perception")];
  const ctx = ctxDe(SRD, elfe, "class");
  const slots = planSlots(ctx.decisions, "class.skills");
  const tri = sansLesAcquis(ctx, "class.skills", slots);
  assert.ok(slots[0].options.includes("perception") && slots[0].options.includes("insight"), "témoin : le carnet les offre toujours");
  assert.ok(!tri.slots[0].options.includes("perception") && !tri.slots[0].options.includes("insight"));
  assert.equal(motDesAcquis(ctx, "class.skills", slots), "Insight and Perception are already yours, so they are not listed.");
  assert.match(CLASS_CATALOGUE.itemAiguilleur("class.skills", ctx), /already yours/);
  /* un doublon posé reste au document, et le résumé dit d'où vient le premier */
  const double = ctxDe(SRD, [...elfe, val("class.skills[0]", "insight")], "class");
  assert.equal(motDuDoublon(double, "class.skills", "insight"), "already from Acolyte");
  assert.equal(motDuDoublon(double, "class.skills", "stealth"), null);
  /* ⛔ jamais un vivier plus court que ses cases */
  const tous = [ref("species", "species", "elf"), ref("background", "background", "acolyte"), ref("class", "class", "ranger"),
    ...vals("class.skills", ["perception", "survival", "stealth"])];
  const c = ctxDe(SRD, tous, "species");
  assert.equal(sansLesAcquis(c, "species.skills", planSlots(c.decisions, "species.skills")).slots[0].options.length, 3);
});

test("L7 — 🚪 les portes de l'étape : nommées, comptées dans son voyant, et rien en double sur la fiche", () => {
  const ctx = ctxDe(SRD, ROUBLARD, "class");
  const items = itemsDeLEtape({ decisions: ctx.decisions, document: ctx.document, racine: "class" }).map((i) => i.path);
  for (const [chemin, mot] of [["class.expertise", "Expertise"], ["class.language", "Language"], ["class.skills", "Class skills"]]) {
    assert.ok(items.includes(chemin), `${chemin} est une porte`);
    assert.equal(CLASS_CATALOGUE.itemLabel(chemin, ctx), mot);
  }
  assert.equal(items.at(-1), "class.expertise", "elle double ce que les autres portes donnent : elle vient en dernier");
  const sansClasse = ctxDe(SRD, [ref("class", "class", "sorcerer")], "class").decisions.filter((p) => p.path === "class.skills");
  assert.equal(classPalier2(sansClasse).ready, false, "les compétences de la classe comptent dans le voyant");
  assert.deepEqual(capacitesChoisies(ctxDe(SRD, [...ROUBLARD, val("class.language[0]", "giant")], "class")), [], "une langue n'est pas un trait");
  const fond = ctxDe(SRD, ROUBLARD, "background");
  assert.equal(BACKGROUND_CATALOGUE.itemLabel("background.standardLanguages", fond), "Languages");
  assert.equal(backgroundPalier2(fond.decisions).ready, false);
});

test("L8 — 🎒 le kit de départ donne l'instrument ou l'outil choisi dans la classe", () => {
  const query = SRD.layers.verbs.query;
  const barde = [ref("class", "class", "bard"), ref("background", "background", "sage")];
  const butin = (choix, reponses) => butinDuDepart({ query, document: docDe(SRD, choix), reponses: { class: "A", background: "A", ...reponses } });
  const vide = butin(barde, {});
  assert.deepEqual(vide.faits.map((f) => f.etape), ["class"], "rien de choisi : l'écran renvoie à Class, pas à une étape Skills qui n'existe pas en SRD");
  const trois = [...barde, ...vals("class.instruments", ["lute", "drum", "flute"])];
  const question = butin(trois, {});
  assert.deepEqual(question.questions[0].candidats.map((c) => c.nom), ["Lute", "Drum", "Flute"]);
  assert.equal(question.complet, false, "trois instruments : une question, jamais un choix d'office");
  const pris = butin(trois, { "class-tool": "drum" });
  const doc = appliquerLeButin({ document: docDe(SRD, trois), verbs: SRD.verbs, query, butin: pris });
  assert.ok(doc.build.choices.some((c) => c.path === "depart.class-tool" && c.value === "drum"));
  assert.ok(SRD.verbs.rebuild({ document: doc }).resolved.gear.some((g) => g.name === "Musical Instrument (Drum)" && g.quantity === 1));
  const moine = [ref("class", "class", "monk"), ref("background", "background", "sage"), val("class.tool[0]", "smith-s-tools")];
  assert.deepEqual(butin(moine, {}).lignes.filter((l) => l.ref.kind === "tool" && /Smith/.test(l.nom)).length, 1, "un seul outil : posé sans question");
});

test("L9 — `acquisDe` nomme la source de chaque chose", () => {
  const liste = acquisDe({ query: SRD.layers.verbs.query, choices: docDe(SRD, ROUBLARD).build.choices });
  assert.deepEqual(liste.filter((a) => a.id === "stealth").map((a) => a.source), ["Criminal"]);
  assert.deepEqual(liste.filter((a) => a.id === "acrobatics").map((a) => [a.source, a.chemin]), [["Rogue", "class.skills[0]"]]);
  assert.deepEqual(liste.filter((a) => a.id === "thieves-tools").map((a) => a.source).sort(), ["Criminal", "Rogue"]);
});

test("L10 — 🎒 l'Expertise signée se redemande quand on rend la compétence qu'elle doublait", () => {
  const complet = [...ROUBLARD.filter((c) => !c.path.startsWith("class.skills") && !c.path.startsWith("class.expertise")),
    ...vals("class.skills", ["stealth", "acrobatics", "deception", "perception"]),
    ...["stealth", "perception"].map((s, i) => ref(`class.expertise[${i}]`, "skill", s))];
  const signee = (choix) => {
    const ctx = ctxDe(SRD, choix, "class");
    ctx.document.build.confirmed = ["class.expertise", "class.skills"];
    return Object.fromEntries(itemsDeLEtape({ decisions: ctx.decisions, document: ctx.document, racine: "class" }).map((i) => [i.path, i.confirme]));
  };
  assert.equal(signee(complet)["class.expertise"], true);
  const rendue = signee(complet.map((c) => (c.value === "perception" ? { ...c, value: "athletics" } : c)));
  assert.deepEqual([rendue["class.expertise"], rendue["class.skills"]], [false, true]);
});
