/* ══ LE RANGEMENT — LE SAVE DU MANAGE POUR UN PERSONNAGE GARDÉ SUR CET APPAREIL SEUL (`creerLeRangement`) ═══════════
   ⚖️ Eric, 30/12 : *« Retire du builder lvl 1 tout ce qui a été rajouté pour monter en lvl. […] pour monter plus haut en
   niveau il faut aller dans l'expert »*. Le personnage créé sans table ni compte ne vit que dans la mémoire de l'appareil :
   le Manage de la fiche le range par la page cachée du builder. Ces gardes tiennent ce que ce geste promet : il range par
   l'organe (révision exigée, texte canonique, version datée), il ne fait naître personne, il n'écrase jamais ce qu'une
   autre fenêtre a changé. */
import { test } from "node:test";
import assert from "node:assert/strict";

const { creerLeRangement, MOT_RANGE_AILLEURS, MOT_RANGE_ABSENT } = await import("../ui/builder/creation-pont.mjs");
const { creerStockage, adaptateurAppareil, RAYONS: LES_RAYONS } = await import("../ui/builder/magasin.mjs");
const RAYONS = { personnages: LES_RAYONS[0], sauvegardes: LES_RAYONS[1] };
const { canonicalText } = await import("../src/doc/canonical.mjs");

/* la base de fixture de sauvegarde-374 : `echanger` décide dans le même tour que la lecture, comme la transaction IndexedDB */
function baseDeFixture() {
  const rayons = new Map();
  const rayon = (nom) => { if (!rayons.has(nom)) rayons.set(nom, new Map()); return rayons.get(nom); };
  return {
    rayons,
    lire: async (nom, clef) => (rayon(nom).has(clef) ? structuredClone(rayon(nom).get(clef)) : null),
    ecrire: async (nom, clef, valeur) => { rayon(nom).set(clef, structuredClone(valeur)); },
    effacer: async (nom, clef) => { rayon(nom).delete(clef); },
    tout: async (nom) => [...rayon(nom).entries()].map(([clef, valeur]) => ({ clef, valeur: structuredClone(valeur) })),
    echanger: async (nom, clef, decider) => {
      const suivante = decider(rayon(nom).has(clef) ? structuredClone(rayon(nom).get(clef)) : null);
      if (suivante !== undefined) rayon(nom).set(clef, structuredClone(suivante));
    }
  };
}
function perso({ id = "sonde-kara", nom = "Kara", modified = "2026-09-30T05:00:00Z", choix = [] } = {}) {
  return { schema: "fh-char/1", id, name: nom, lang: "en", units: { distance: "ft", weight: "lb" }, created: "2026-09-30T04:00:00Z", modified,
    build: { layers: [], choices: choix, budgets: {}, overrides: [] } };
}
const NIVEAU = { path: "levels.2.class", value: "srd:class:en:fighter" };
const QUAND = "2026-12-30T04:10:00Z";

/* un appareil qui tient déjà Kara, comme le builder l'y a rangée ; rend l'organe, la base et la révision lue */
async function tenu(doc = perso()) {
  const base = baseDeFixture(), stockage = creerStockage(adaptateurAppareil(base));
  const ne = await stockage.ecrire(canonicalText(doc), { revision: null });
  assert.equal(ne.ok, true, "la fixture range son personnage");
  return { base, stockage, revision: ne.revision, rangement: creerLeRangement({ stockage, maintenant: () => QUAND }) };
}
const lu = async (stockage, id = "sonde-kara") => stockage.lire(id);

test("range · le personnage tenu se range : nouvelle révision, le document du Manage relu tel quel", async () => {
  const { stockage, revision, rangement } = await tenu();
  const monte = perso({ choix: [NIVEAU] });
  const r = await rangement.range({ doc: monte, revision });
  assert.equal(r.range.ok, true);
  assert.notEqual(r.range.revision, revision, "une écriture réussie change la révision");
  const apres = await lu(stockage);
  assert.equal(apres.etat, "lu");
  assert.equal(apres.revision, r.range.revision, "la révision rendue est celle que l'appareil tient");
  assert.deepEqual(apres.document.build.choices, [NIVEAU], "le niveau pris dans le Manage est rangé");
  assert.equal(apres.document.modified, QUAND, "`modified` porte l'heure du Save");
  assert.equal(monte.modified, "2026-09-30T05:00:00Z", "le document reçu n'est pas touché");
});

test("range · les octets rangés sont ceux du moteur (`canonicalText`), et un Save garde une version datée", async () => {
  const { base, revision, rangement } = await tenu();
  const monte = perso({ choix: [NIVEAU] });
  await rangement.range({ doc: monte, revision });
  const rang = await base.lire(RAYONS.personnages, "sonde-kara");
  assert.equal(rang.texte, canonicalText({ ...monte, modified: QUAND }));
  const gardees = await base.tout(RAYONS.sauvegardes);
  assert.equal(gardees.length, 1, "une version datée, comme le Save du builder");
  assert.equal(gardees[0].valeur, rang.texte, "et c'est ce Save-là");
});

test("range · changé dans une autre fenêtre : rien n'est écrit, le conflit est dit avec la révision tenue", async () => {
  const { stockage, revision, rangement } = await tenu();
  const ailleurs = await stockage.ecrire(canonicalText(perso({ nom: "Kara the Second" })), { revision });
  assert.equal(ailleurs.ok, true, "le builder, dans une autre fenêtre, vient de la changer");
  const r = await rangement.range({ doc: perso({ choix: [NIVEAU] }), revision });
  assert.deepEqual(r.range, { ok: false, conflit: true, revision: ailleurs.revision, raison: MOT_RANGE_AILLEURS });
  const apres = await lu(stockage);
  assert.equal(apres.document.name, "Kara the Second", "ce que l'autre fenêtre a écrit reste");
  assert.deepEqual(apres.document.build.choices, []);
  assert.equal(apres.revision, ailleurs.revision);
});

test("range · on ne fait naître personne : un personnage que l'appareil ne tient pas se refuse", async () => {
  const base = baseDeFixture(), stockage = creerStockage(adaptateurAppareil(base));
  const rangement = creerLeRangement({ stockage, maintenant: () => QUAND });
  for (const revision of [null, "r1"]) {
    const r = await rangement.range({ doc: perso({ id: "venu-d-une-table" }), revision });
    assert.deepEqual(r.range, { ok: false, raison: MOT_RANGE_ABSENT });
  }
  assert.equal((await base.tout(RAYONS.personnages)).length, 0, "rien n'est entré dans la mémoire de l'appareil");
  assert.equal((await base.tout(RAYONS.sauvegardes)).length, 0);
});

test("range · la révision est exigée, et le document doit dire qui il est", async () => {
  const { stockage, revision, rangement } = await tenu();
  for (const demande of [{ doc: perso({ choix: [NIVEAU] }) }, { doc: perso({ choix: [NIVEAU] }), revision: 3 }, { doc: perso({ choix: [NIVEAU] }), revision: undefined }]) {
    const r = await rangement.range(demande);
    assert.equal(r.range.ok, false);
    assert.match(r.range.raison, /which version it replaces/);
  }
  for (const doc of [null, [], "x", { ...perso(), id: "" }, { ...perso(), id: 7 }]) {
    const r = await rangement.range({ doc, revision });
    assert.equal(r.range.ok, false);
    assert.match(r.range.raison, /no id/);
  }
  const apres = await lu(stockage);
  assert.equal(apres.revision, revision, "aucune de ces demandes n'a rien écrit");
});

test("range · le juge reste celui de l'organe : un document qui n'est pas un personnage ne remplace rien", async () => {
  const { stockage, revision, rangement } = await tenu();
  const r = await rangement.range({ doc: { id: "sonde-kara", schema: "autre-chose/9" }, revision });
  assert.equal(r.range.ok, false);
  assert.equal(typeof r.range.raison, "string");
  assert.notEqual(r.range.raison, "");
  const apres = await lu(stockage);
  assert.equal(apres.revision, revision);
  assert.equal(apres.document.name, "Kara");
});

test("range · une panne de l'appareil se dit, sans rien prétendre", async () => {
  const base = baseDeFixture(), stockage = creerStockage(adaptateurAppareil({ ...base, lire: async () => { throw new Error("QuotaExceededError"); } }));
  const r = await creerLeRangement({ stockage, maintenant: () => QUAND }).range({ doc: perso(), revision: "r1" });
  assert.equal(r.range.ok, false);
  assert.notEqual(r.range.conflit, true);
});

test("range · sans horloge, le document se range tel qu'il arrive et rien n'est gardé en version datée", async () => {
  const base = baseDeFixture(), stockage = creerStockage(adaptateurAppareil(base));
  const ne = await stockage.ecrire(canonicalText(perso()), { revision: null });
  const monte = perso({ choix: [NIVEAU], modified: "2026-12-01T00:00:00Z" });
  const r = await creerLeRangement({ stockage }).range({ doc: monte, revision: ne.revision });
  assert.equal(r.range.ok, true);
  assert.equal((await base.lire(RAYONS.personnages, "sonde-kara")).texte, canonicalText(monte));
  assert.equal((await base.tout(RAYONS.sauvegardes)).length, 0);
});
