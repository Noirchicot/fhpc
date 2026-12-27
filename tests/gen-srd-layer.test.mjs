/* Lot 4-couche-srd — le générateur de la couche SRD (kickoff §L4).

   Quatre obligations posées par le mandat : le MANIFEST se vérifie avant
   usage (mismatch → échec bruyant qui nomme le fichier) ; les deux couches
   valident contre fh-layer/1 ; les comptes par genre ne descendent pas sous
   🔴 ET LES DEUX LANGUES NE SONT PLUS À ÉGALITÉ depuis la transition à froid
   de fh-srd (2026-08-24). L'écart existait déjà dans les LIVRES ; deux
   catalogues séparés le cachaient :
     FR 1 369 = 1 366 appariés + 3 que le livre FRANÇAIS seul imprime
                (`Vitesse d'escalade / de nage / de vol`, sous une adresse
                anglaise ADOPTÉE que le livre anglais imprime 74 fois sans
                leur donner d'entrée)
     EN 1 367 = 1 366 appariés + 1 que le livre ANGLAIS seul imprime (`Size`)
   les seuils relevés à la génération (2 736 records au total : les 2 613 du
   kickoff §L4, plus les 19 par langue des deux genres du lot 19 de fh-srd,
   plus les 5 objets rendus par son lot 86, plus `item-value` — 1 record par
   langue, lot 92 — plus les 38 par langue de `class-option`, lot 100) ;
   trois ids connus se retrouvent tels quels.

   Le générateur est relancé ici (pas seulement lu depuis layers/ commité) :
   un test qui ne relit que la sortie déjà écrite ne prouve pas que la
   génération elle-même est reproductible.

   ⚠️ …ET IL EST RELANCÉ DANS UN RÉPERTOIRE TEMPORAIRE, jamais dans `layers/`.
   Cette suite y écrivait, et l'exécution suivante héritait de la mutation ;
   le récit complet et le garde qui l'interdit sont dans tests/tree-watch.mjs
   et tests/tree-immuable.test.mjs.
*/
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir, homedir } from "node:os";
import { join, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

import { stripComments } from "./source-scan.mjs";

import {
  GENRES,
  GENRES_MAISON,
  LANGS,
  SRD_ROOT,
  verifyManifest,
  assertDigestMatches,
  deriveGenres,
  lireInventaire,
  buildLayer,
  generate
} from "../src/tools/gen-srd-layer.mjs";
import { GENRES as GENRES_DECLARES } from "../src/layers/document.mjs";
import { VARIABLE, DEFAUT, SRD_EXPORTS, ouTrouverLeVoisin } from "../src/tools/srd-exports-root.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const layerSchema = JSON.parse(readFileSync(join(root, "schemas/fh-layer.schema.json"), "utf8"));
const ajv = new Ajv2020({ strict: true, allErrors: true });
const validateLayer = ajv.compile(layerSchema);

/* fh-srd est une dépendance ferme de ce lot (kickoff §L4, worktree monté
   APRÈS le merge du lot 6-srd-tables) — pas un intrant optionnel qu'on
   saute en silence si absent. Un dépôt manquant est un échec bruyant, pas un
   `skip`.

   ⭐ MAIS BRUYANT NE SUFFIT PAS : IL FAUT QU'IL SOIT UTILE. Ce message-ci a
   été le premier rouge de la machine vierge, et il ne disait que « dépendance
   ferme » — ni où mettre le dépôt, ni comment l'y pointer, ni qu'il est
   public. Quelqu'un qui le lisait sur un clone frais n'avait aucun geste à
   faire. Il nomme maintenant la variable et la commande (lot 241). */
if (!existsSync(SRD_ROOT)) {
  throw new Error(`gen-srd-layer.test : fh-srd introuvable. ${ouTrouverLeVoisin(SRD_ROOT)}`);
}

/* ══ L'AMONT EST-IL EN PLEIN LOT ? — 2026-08-20 ═════════════════════════════
   🔴 CE GARDE M'A SURPRIS DEUX FOIS DANS LA MÊME JOURNÉE, et la seconde après
   que je l'aie documenté dans un message de commit. Il compare la couche
   commitée à ce que le générateur produit DEPUIS L'ARBRE DE TRAVAIL de
   `~/tools/fh-srd`. Quand un lot y travaille — et il y en a eu deux
   aujourd'hui — il rougit avec un diff de trois millions de caractères qui ne
   dit rien de la cause.

   ⛔ ET IL NE PEUT PAS DISTINGUER LES DEUX SITUATIONS QU'IL MÉLANGE : « notre
   artefact a dérivé » (un vrai défaut, à réparer) et « le voisin travaille »
   (rien à faire, attendre la fusion). Un garde qui rougit pour deux raisons
   opposées sans les nommer fait perdre plus de temps qu'il n'en sauve.

   ⭐ LA BONNE QUESTION N'EST PAS « L'ARBRE EST-IL SALE », C'EST « CE FICHIER
   DIT-IL AUTRE CHOSE QUE `main` ? » — le fil FH WEB l'a posée mieux que moi
   pour son propre résolveur de citations, et je reprends sa formulation. Elle
   couvre d'un seul geste les DEUX cas : la modification non commitée ET la
   branche divergente. Un `git status` ne voit que le premier ; une branche à
   l'arbre propre mais aux octets divergents passerait au travers.

   ⚠️ ET SI GIT EST ILLISIBLE, ON CONTINUE — mais sans prétendre avoir vérifié.
   Le garde reprend alors son ancien comportement, ce qui est le bon repli : il
   vaut mieux un diff illisible qu'un test qui se tait. */
function amontEnPleinLot() {
  const git = (args) => execFileSync("git", args, { cwd: SRD_ROOT, encoding: "utf8" }).trim();
  try {
    const branche = git(["rev-parse", "--abbrev-ref", "HEAD"]);
    /* ⚠️ `SRD_ROOT` DÉSIGNE `…/fh-srd/exports`, PAS LA RACINE DU DÉPÔT — et
       c'est ce qui a fait taire ce garde à son premier essai : un pathspec
       `exports/` résolu depuis `exports/` cherche `exports/exports/`, ne trouve
       rien, et conclut « l'amont est calme ». Le `.` dit « ce dossier-ci », qui
       est exactement le périmètre à surveiller. */
    const ecarts = git(["diff", "--name-only", "main", "--", "."])
      .split("\n").map((ligne) => ligne.trim()).filter(Boolean);
    return ecarts.length > 0 ? { branche, ecarts } : null;
  } catch (_) {
    return null;
  }
}

test("le MANIFEST se vérifie avant usage : un mismatch nomme le fichier et jette", () => {
  assert.throws(
    () => assertDigestMatches("srd/en/spell.json", "deadbeef", { sha256: "cafebabe" }),
    /srd\/en\/spell\.json/,
    "l'erreur doit nommer le fichier fautif"
  );
});

test("le MANIFEST se vérifie avant usage : une entrée absente nomme aussi le fichier", () => {
  assert.throws(
    () => assertDigestMatches("srd/fr/skill.json", "deadbeef", undefined),
    /srd\/fr\/skill\.json/
  );
});

test("verifyManifest() passe sur les exports fh-srd réels — les genres DÉRIVÉS × les deux langues", () => {
  assert.doesNotThrow(() => verifyManifest());

  /* ⚠️ CE LIBELLÉ DISAIT « 32 fichiers, 16 genres × 2 langues » PENDANT QUE LA
     SOURCE EN PORTAIT 34 ET 17. Un chiffre écrit dans un titre de test n'est
     relu par personne : il décore, il ne mesure pas. Le compte se prend donc
     ICI, sur la liste dérivée — et en PLANCHER, comme les comptes par genre :
     un genre SRD de plus est une bonne nouvelle, pas une régression. */
  assert.ok(GENRES.length >= 18,
    `${GENRES.length} genre(s) dérivé(s) — la source en portait 18 le 2026-08-24 ; en perdre serait une régression`);
  assert.equal(LANGS.length, 2, "les deux langues, et un `verifyManifest()` qui ne vérifierait rien passerait aussi");
});

test("chaque couche générée valide contre fh-layer/1", () => {
  for (const lang of LANGS) {
    const { layer } = buildLayer(lang);
    const ok = validateLayer(layer);
    assert.equal(ok, true, `couche ${lang} devrait valider — ${ajv.errorsText(validateLayer.errors)}`);
  }
});

test("les genres DÉRIVÉS sont présents dans chaque couche, aucun manquant, aucun en trop", () => {
  for (const lang of LANGS) {
    const { layer } = buildLayer(lang);
    assert.deepEqual(Object.keys(layer.records).sort(), [...GENRES].sort());
  }
});

test("2 736 records — et les deux langues ont CESSÉ d'être à égalité", () => {
  /* MESURÉ le 2026-08-23, et le chiffre précédent — 2 651 — était périmé de
     SEPT : cinq objets `item` rendus à l'anglais par le lot 86 de fh-srd, et
     les deux records `item-value` que la liste de genres écrite en dur sautait
     en silence. Le total, lui, n'a jamais bougé tout seul : c'est la source
     qu'on a corrigée, et la copie qui n'avait pas suivi. */
  const { total: totalFr } = buildLayer("fr");
  const { total: totalEn } = buildLayer("en");
  assert.equal(totalFr, 1369, "la couche FR : 1 366 appariés + les 3 vitesses adoptées");
  assert.equal(totalEn, 1367, "la couche EN : 1 366 appariés + `Size`");
  assert.equal(totalFr + totalEn, 2736);
});

/* Seuils relevés à la génération (mesurés ci-dessus) : un futur sync fh-srd
   qui ferait taire un genre entier — un fichier vide lu sans erreur — doit
   casser ce test, pas passer inaperçu. */
const FLOORS = {
  armor: 13, background: 4, class: 12, "class-progression": 12, feat: 17,
  /* `item` : 253 → 258 le 2026-08-23. Ce n'était PAS une croissance de la
     source : le FR portait déjà 258, et le lot 86 de fh-srd a rendu à l'EN
     cinq objets que son extraction avalait — Dancing Sword, Frost Brand, Luck
     Blade, Sword of Life Stealing, Sword of Wounding. Le plancher suivait donc
     la langue la plus pauvre, et il l'aurait suivie indéfiniment. */
  gear: 82, glossary: 152, item: 258, monster: 330, skill: 18, species: 9,
  spell: 339, tool: 25, weapon: 38,
  /* Lot 92 de fh-srd — le barème des prix par rareté, UN record par langue.
     ⭐ ET C'EST UNE ÉGALITÉ DÉGUISÉE DE PLUS, pour la même raison que les deux
     ci-dessous : une seule table, donc un seul record. Un deuxième serait une
     anomalie d'extraction. Ce genre est l'accusé de ce lot : il vivait dans la
     source, inscrit au MANIFEST, dans les deux langues — et la couche l'a
     ignoré une journée entière parce qu'une liste de seize noms ne le
     connaissait pas. */
  "item-value": 1,
  /* Lot 19 de fh-srd (2026-08-20) — les deux blocs de la page 90 du SRD 5.2.1.
     ⭐ CES DEUX SEUILS SONT DES ÉGALITÉS DÉGUISÉES, et c'est voulu : contrairement
     aux sorts ou aux monstres, ce sont des ensembles FERMÉS que la source énumère
     (11 propriétés, 8 maîtrises). Un 12ᵉ ou un 9ᵉ serait une anomalie d'extraction,
     pas une richesse — et il passerait ce plancher-ci. Le garde qui compte À
     L'ÉGAL vit en amont, dans fh-srd (`SectionCountError`, qui NOMME le terme
     manquant) ; celui-ci n'est que le filet de ce dépôt. */
  "weapon-mastery": 8, "weapon-property": 11,
  /* Lot 100 de fh-srd (2026-08-24) — les 28 manifestations occultes et les 10
     métamagies, qui étaient DANS LE LIVRE et n'avaient jamais été extraites.
     ⭐ TROISIÈME ÉGALITÉ DÉGUISÉE, et pour la même raison que les trois
     ci-dessus : deux listes fermées que la source énumère (28 + 10 = 38), dans
     les deux langues. Un 39ᵉ serait une anomalie d'extraction, pas une
     richesse — et il passerait ce plancher-ci. */
  "class-option": 38
};

test("comptes par genre ≥ seuils relevés à la génération, pour les deux langues", () => {
  /* ⚠️ UN GENRE SANS SEUIL N'EST PAS UN GENRE SANS PLANCHER — il est NON
     MESURÉ, et `n >= undefined` vaut `false` en silence, ce qui rendrait
     l'échec illisible (« attendu ≥ undefined »). Depuis que `GENRES` se dérive
     de la source, un genre neuf arrive ICI avant d'arriver dans cette table :
     il est donc nommé, avec ce qu'il faut faire. Une absence n'est pas une
     réponse. */
  const sansSeuil = GENRES.filter((genre) => !Number.isInteger(FLOORS[genre]));
  assert.deepEqual(sansSeuil, [],
    `genre(s) dérivé(s) de la source sans seuil déclaré : ${sansSeuil.join(", ")} — ` +
    "relever le compte à la génération et l'inscrire dans FLOORS, ne pas laisser le garde deviner.");

  for (const lang of LANGS) {
    const { countsByGenre } = buildLayer(lang);
    for (const genre of GENRES) {
      assert.ok(
        countsByGenre[genre] >= FLOORS[genre],
        `${lang}/${genre} : ${countsByGenre[genre]} record(s), attendu ≥ ${FLOORS[genre]}`
      );
    }
  }
});

/* ══ LA PORTE QUI LAISSAIT PASSER — 2026-08-23 (lot 93) ════════════════════
   🔴 CE GÉNÉRATEUR PORTAIT LA BONNE RÈGLE ET FAISAIT L'INVERSE. Son commentaire
   disait « ce qui entre ici est un fichier d'export fh-srd, un point », et
   trois lignes plus bas seize noms écrits en dur. `exports/srd/en/` en portait
   DIX-SEPT. `item-value` — livré par le lot 92, présent dans les deux langues,
   déjà inscrit au MANIFEST — n'a provoqué AUCUNE erreur : il était simplement
   absent de la couche, et personne ne l'aurait su.

   ⭐ ET LA RÉPONSE OPPOSÉE EXISTAIT DÉJÀ, LE MÊME SOIR, DANS LA SOURCE : chez
   fh-srd, `build_web.py` a REFUSÉ le genre neuf tant qu'il n'était pas déclaré
   — deux suites rouges, défaut trouvé en dix secondes. Le même problème, deux
   réponses opposées ; ces deux attaques gardent la bonne.

   ⚠️ ELLES ATTAQUENT LES DEUX MOITIÉS SÉPARÉMENT, et il faut les deux : la
   première éprouve la RÈGLE sur un inventaire fabriqué, la seconde éprouve la
   LECTURE en posant un vrai fichier sur un vrai disque. Un refus juste sur un
   inventaire que personne ne sait remplir ne refuserait rien. */

test("⚔️ ATTAQUE (la règle) — les quatre refus NOMMENT ce qu'ils écartent", () => {
  const sain = {
    fr: { disque: ["item", "spell"], manifest: ["item", "spell"] },
    en: { disque: ["spell", "item"], manifest: ["spell", "item"] }
  };
  const declares = ["item", "spell"];

  /* LE TÉMOIN D'ABORD : un garde qui refuse tout ne prouve rien de plus qu'un
     garde qui accepte tout. Et il rend la liste TRIÉE — l'ordre des clefs
     `records` de la couche écrite en dépend, donc de sa reproductibilité. */
  assert.deepEqual(deriveGenres(sain, { declares }), ["item", "spell"]);

  // ① LE GENRE MAISON — refusé pour SON motif, la loi §0.12.
  assert.throws(
    () => deriveGenres({ ...sain, en: { disque: ["item", "spell", "arcana"], manifest: ["item", "spell", "arcana"] } }, { declares: [...declares, "arcana"] }),
    (e) => /arcana/.test(e.message) && /0\.12/.test(e.message) && /Refusé, pas sauté/.test(e.message),
    "un genre Fate's Hand dans les exports SRD doit être nommé AVEC son motif"
  );

  // ② LE FICHIER NON VÉRIFIÉ — posé sans être inscrit au MANIFEST.
  assert.throws(
    () => deriveGenres({ ...sain, en: { disque: ["item", "spell", "tarot"], manifest: ["item", "spell"] } }, { declares }),
    (e) => /srd\/en\/tarot\.json/.test(e.message) && /MANIFEST/.test(e.message),
    "le chemin exact du fichier non inscrit doit être dans le message"
  );

  // ...et le sens inverse : inscrit au MANIFEST, absent du disque.
  assert.throws(
    () => deriveGenres({ ...sain, fr: { disque: ["item"], manifest: ["item", "spell"] } }, { declares }),
    (e) => /srd\/fr\/spell\.json/.test(e.message) && /INTROUVABLE/.test(e.message),
    "une source qui a perdu un export se nomme, elle ne se comble pas"
  );

  // ③ LE GENRE BOITEUX — publié dans une langue et pas dans l'autre.
  assert.throws(
    () => deriveGenres({
      fr: { disque: ["item"], manifest: ["item"] },
      en: { disque: ["item", "spell"], manifest: ["item", "spell"] }
    }, { declares }),
    (e) => /spell/.test(e.message) && /absent en fr/.test(e.message),
    "l'asymétrie doit dire QUELLE langue manque — pas se rattraper par une intersection"
  );

  // ④ LE GENRE INCONNU DU CONTRAT — celui qui rendrait la couche invalide.
  assert.throws(
    () => deriveGenres({
      fr: { disque: ["item", "tarot"], manifest: ["item", "tarot"] },
      en: { disque: ["item", "tarot"], manifest: ["item", "tarot"] }
    }, { declares }),
    (e) => /tarot/.test(e.message) && /fh-layer\/1/.test(e.message),
    "un genre que le contrat ne déclare pas doit être nommé, pas écrit sur le disque"
  );

  // ET LE VIDE N'EST PAS UNE RÉPONSE.
  assert.throws(() => deriveGenres({}), /vide/);

  /* Enfin, sur la VRAIE liste : ce que la source publie aujourd'hui est bien
     déclaré au contrat, et aucun genre maison ne s'y est glissé. */
  for (const genre of GENRES) {
    assert.ok(GENRES_DECLARES.includes(genre), `${genre} dérivé mais absent du contrat fh-layer/1`);
    assert.equal(GENRES_MAISON.includes(genre), false, `${genre} est un genre maison — il n'a rien à faire dans la couche SRD`);
  }
  /* ⭐ LOT 95 — LA LISTE PASSE À TROIS, ET LE TROISIÈME N'Y EST PAS POUR LA
     MÊME RAISON. `arcana` et `training` naissent dans ce dépôt-ci ; `shelving`
     naît chez fh-srd, mais dans la couche `srfh` — c'est le rangement d'Eric,
     pas le livre. 🔴 Il a été ajouté parce qu'ouvrir un genre au contrat
     DÉSARME le refus ④ qui le couvrait jusque-là : la porte « genre non
     déclaré » ne protège plus un nom qu'on vient de déclarer.
     ⭐ LOT 181 — `gem` rejoint la liste POUR LA MÊME RAISON QUE `arcana` : il
     naît dans ce dépôt-ci (54 gemmes dictées par Eric le 2026-09-08), fh-srd
     n'en publie aucune, et il vient d'être ouvert au contrat — donc le refus ④
     a cessé de le couvrir. Les deux gestes sont dans le même commit. */
  assert.deepEqual(GENRES_MAISON, ["arcana", "catalyst", "gem", "shelving", "training"]);
});

test("⚔️ ATTAQUE (lot 181) — un `gem` publié par fh-srd serait REFUSÉ, et par SON motif", () => {
  /* 🔴 LE GARDE CI-DESSUS EST UNE LISTE ; celui-ci est son MORDANT. Sans lui,
     `GENRES_MAISON` pourrait porter « gem » sans que rien ne prouve que le
     refus s'exerce — une liste qu'aucun chemin ne lit est une liste morte.
     ⭐ Et l'attaque vise la porte ①, PAS la ④ : `declares` inclut `gem`,
     donc le contrat le déclare. Si le refus ④ était le seul à mordre, ce test
     passerait au vert le jour où on retirerait `gem` de `GENRES_HORS_SRD`. */
  const declares = ["gem", "item", "spell"];
  const inventaire = {
    en: { disque: ["gem", "item"], manifest: ["gem", "item"] },
    fr: { disque: ["gem", "item"], manifest: ["gem", "item"] }
  };
  assert.throws(() => deriveGenres(inventaire, { declares }),
    (e) => /gem/.test(e.message) && /§0\.12/.test(e.message),
    "un `gem` venu de fh-srd doit être refusé comme genre MAISON, en nommant la loi");
  /* ⚔️ ET LE TÉMOIN INVERSE : sans `gem` au disque, la même lecture passe.
     Un refus qui refuserait tout ne prouverait rien. */
  assert.deepEqual(
    deriveGenres({ en: { disque: ["item"], manifest: ["item"] }, fr: { disque: ["item"], manifest: ["item"] } },
      { declares }),
    ["item"]);
});

test("⚔️ ATTAQUE (la lecture) — un FICHIER d'export inconnu posé sur le disque est NOMMÉ, pas sauté", () => {
  /* ⛔ L'ARBRE EST FABRIQUÉ DANS UN RÉPERTOIRE TEMPORAIRE. Poser le faux export
     dans `~/tools/fh-srd` pour prouver qu'on sait le voir serait salir le dépôt
     du voisin — la faute même que tests/tree-immuable.test.mjs interdit, un
     cran plus loin. `lireInventaire()` prend donc sa racine en argument. */
  const tmp = mkdtempSync(join(tmpdir(), "fhpc-faux-srd-"));
  const ecrireManifest = (paths) =>
    writeFileSync(join(tmp, "MANIFEST.json"), JSON.stringify({ files: paths.map((p) => ({ path: p, sha256: "0".repeat(64) })) }));
  const poser = (lang, genre) => writeFileSync(join(tmp, "srd", lang, `${genre}.json`), "{}\n");

  try {
    for (const lang of ["fr", "en"]) mkdirSync(join(tmp, "srd", lang), { recursive: true });
    for (const lang of ["fr", "en"]) { poser(lang, "item"); poser(lang, "spell"); }
    const socle = ["srd/fr/item.json", "srd/fr/spell.json", "srd/en/item.json", "srd/en/spell.json"];
    /* Le MANIFEST porte aussi ce qui n'est PAS un genre de la couche SRD — et
       c'est le piège que la lecture doit éviter toute seule : `exclusions.json`
       n'a pas de langue, `srd/correspondence.json` est sous `srd/` sans être
       sous une langue, et `srfh/` est une AUTRE couche (lot 90, hors de ce lot). */
    const bruit = ["exclusions.json", "srd/correspondence.json", "srfh/en/item.json", "srfh/en/shelving.json"];
    ecrireManifest([...socle, ...bruit]);

    // TÉMOIN — le bruit du MANIFEST ne devient pas un genre, et rien ne rougit.
    const declares = ["item", "spell"];
    assert.deepEqual(deriveGenres(lireInventaire(tmp), { declares }), ["item", "spell"],
      "ni `exclusions`, ni `correspondence`, ni la couche `srfh` ne sont des genres de la couche SRD");

    // ON POSE LE FAUX EXPORT — sur le disque seulement.
    poser("en", "tarot");
    assert.throws(() => deriveGenres(lireInventaire(tmp), { declares }),
      (e) => /srd\/en\/tarot\.json/.test(e.message) && /MANIFEST/.test(e.message),
      "un fichier posé et non inscrit doit être NOMMÉ — c'est exactement ce qu'une liste en dur sautait");

    // ON L'INSCRIT AU MANIFEST — il reste boiteux, et il est encore nommé.
    ecrireManifest([...socle, ...bruit, "srd/en/tarot.json"]);
    assert.throws(() => deriveGenres(lireInventaire(tmp), { declares }),
      (e) => /tarot/.test(e.message) && /absent en fr/.test(e.message));

    // ON LE PUBLIE DANS LES DEUX LANGUES — le contrat le refuse, et le nomme.
    poser("fr", "tarot");
    ecrireManifest([...socle, ...bruit, "srd/en/tarot.json", "srd/fr/tarot.json"]);
    assert.throws(() => deriveGenres(lireInventaire(tmp), { declares }),
      (e) => /tarot/.test(e.message) && /fh-layer\/1/.test(e.message),
      "⛔ ET C'EST LE DERNIER VERROU : sans lui, `node src/tools/gen-srd-layer.mjs` écrirait sur le disque une couche que le schéma refuse");

    /* ⭐ LA PREUVE PAR L'ACCUSÉ : déclaré au contrat, le genre neuf ENTRE. Sans
       ce dernier pas, ces attaques prouveraient seulement qu'on sait tout
       refuser — et c'est précisément ce qu'il ne faut pas faire d'un genre SRD
       de plus. C'est le chemin qu'`item-value` aurait dû suivre. */
    assert.deepEqual(deriveGenres(lireInventaire(tmp), { declares: [...declares, "tarot"] }),
      ["item", "spell", "tarot"]);

    // ET LE GENRE MAISON, LUI, N'ENTRE JAMAIS — même déclaré, même inscrit.
    for (const lang of ["fr", "en"]) poser(lang, "arcana");
    ecrireManifest([...socle, ...bruit, "srd/en/tarot.json", "srd/fr/tarot.json", "srd/en/arcana.json", "srd/fr/arcana.json"]);
    assert.throws(() => deriveGenres(lireInventaire(tmp), { declares: [...declares, "tarot", "arcana"] }),
      (e) => /arcana/.test(e.message) && /0\.12/.test(e.message));

    // UNE RACINE SANS MANIFEST SE NOMME, elle ne rend pas un inventaire vide.
    const vide = mkdtempSync(join(tmpdir(), "fhpc-sans-manifest-"));
    try {
      assert.throws(() => lireInventaire(vide), (e) => /MANIFEST\.json illisible/.test(e.message) && e.message.includes(vide));
    } finally {
      rmSync(vide, { recursive: true, force: true });
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("spot-check — un sort, une espèce, un don connus survivent tels quels", () => {
  const { layer: en } = buildLayer("en");
  const { layer: fr } = buildLayer("fr");

  assert.equal(en.records.spell["srd:spell:en:fireball"].name, "Fireball");
  assert.equal(en.records.species["srd:species:en:dragonborn"].name, "Dragonborn");
  assert.equal(en.records.feat["srd:feat:en:alert"].name, "Alert");

  assert.equal(fr.records.spell["srd:spell:en:fireball"].name, "Boule de feu");
  assert.equal(fr.records.species["srd:species:en:dragonborn"].name, "Drakéide");
});

test("piège de forme — class-progression du lanceur de pacte n'est pas « corrigé »", () => {
  /* kickoff §L4, encadré « CE QUI A CHANGÉ SOUS TES PIEDS » : spell_slots est
     un TABLEAU chez un lanceur plein/demi, et ABSENT chez l'occultiste, dont
     la magie de pacte vit en scalaire dans resources.spell_slots avec son
     slot_level. Discriminant fiable : spell_slot_levels ∈ {0, 5, 9}. */
  const { layer: en } = buildLayer("en");
  const warlock = en.records["class-progression"]["srd:class-progression:en:warlock"].data;
  const wizard = en.records["class-progression"]["srd:class-progression:en:wizard"].data;
  const fighter = en.records["class-progression"]["srd:class-progression:en:fighter"].data;

  assert.equal(warlock.spell_slot_levels, 0, "l'occultiste n'a pas de bande d'emplacements — c'est une magie de pacte");
  assert.equal(
    Object.hasOwn(warlock.levels[0], "spell_slots"),
    false,
    "l'occultiste ne porte AUCUN tableau spell_slots au niveau du level — ne pas en fabriquer un"
  );
  assert.equal(typeof warlock.levels[0].resources.spell_slots, "number", "chez l'occultiste, spell_slots est un SCALAIRE dans resources");
  assert.equal(typeof warlock.levels[0].resources.slot_level, "number");

  assert.equal(wizard.spell_slot_levels, 9);
  assert.equal(wizard.levels[0].spell_slots.length, 9);
  assert.equal(typeof wizard.levels[0].resources.cantrips, "number", "le magicien garde ses ressources propres (cantrips…) EN PLUS de la bande de slots, jamais l'une à la place de l'autre");

  assert.equal(fighter.spell_slot_levels, 0);
  assert.equal(Object.hasOwn(fighter.levels[0], "spell_slots"), false, "un non-lanceur n'a pas de bande d'emplacements du tout");

  const levels = [...new Set([warlock, wizard, fighter].map((d) => d.spell_slot_levels))];
  for (const v of levels) assert.ok([0, 5, 9].includes(v), `spell_slot_levels doit être 0, 5 ou 9 — obtenu ${v}`);
});

/* REWRITTEN 2026-08-26 (transition à froid) — CE TEST DISAIT L'INVERSE.
   Il s'appelait « aucune correspondance FR↔EN inventée » et vérifiait que
   ZÉRO id de sort n'était partagé entre les deux couches. C'était la garantie
   juste tant que le français était un jeu de records autonome : rapprocher
   deux records de langues différentes n'aurait pu se faire que par leur NOM.

   La loi §0.13 a retourné la question. La correspondance n'est plus inventée
   par le générateur — elle est PROUVÉE en amont, à froid, et livrée comme un
   troisième artefact. Le générateur ne l'invente toujours pas : il la LIT. Le
   partage d'adresse n'est donc plus un symptôme, c'est le produit.

   ⛔ Ce qui reste interdit — et ce que ce test garde — c'est que le partage
   vienne d'un rapprochement PAR LE MOT. La garde a donc changé de cible : on
   ne compte plus les adresses communes, on vérifie que les MOTS diffèrent
   sous une adresse commune. Deux records qui partagent une adresse ET leur
   nom seraient le signe d'un appariement par libellé. */

test("l'adresse est partagée, les mots ne le sont pas — la correspondance est lue, jamais devinée", () => {
  const { layer: en } = buildLayer("en");
  const { layer: fr } = buildLayer("fr");
  assert.equal(en.lang, "en");
  assert.equal(fr.lang, "fr");

  const enIds = Object.keys(en.records.spell);
  const frIds = Object.keys(fr.records.spell);
  const partagees = enIds.filter((id) => frIds.includes(id));
  assert.equal(partagees.length, enIds.length,
    "les deux langues servent le MÊME jeu d'adresses — c'est ce que la transition à froid produit");
  assert.ok(partagees.length > 300, `et il y en a ${partagees.length}, pas une poignée`);

  /* ⛔ LA GARDE QUI COMPTE. Si les noms coïncidaient massivement sous une
     adresse commune, ce ne serait pas une correspondance lue mais un
     appariement par le mot. On tolère les homographes réels (« Prestidigitation »
     s'écrit pareil dans les deux livres) ; on refuse qu'ils soient la règle. */
  const memeMot = partagees.filter((id) => en.records.spell[id].name === fr.records.spell[id].name);
  assert.ok(memeMot.length < partagees.length / 10,
    `${memeMot.length} sorts sur ${partagees.length} portent le même nom dans les deux langues — ` +
    "au-delà des homographes, ça signalerait un appariement par libellé");
});

test("déterminisme — deux générations produisent des objets byte-identiques une fois sérialisés", () => {
  for (const lang of LANGS) {
    const first = JSON.stringify(buildLayer(lang).layer);
    const second = JSON.stringify(buildLayer(lang).layer);
    assert.equal(first, second);
  }
});

/* REWRITTEN 2026-08-08 (lot 13) — CE TEST ÉCRIVAIT DANS `layers/`.
   Il appelait `generate()`, dont la destination était en dur, donc il
   ÉCRASAIT les deux couches commitées, puis comparait avant/après. Défaut
   mesuré et reproductible par l'architecte, avec deux conséquences :

     · la suite laissait l'arbre SALE à chaque exécution ;
     · l'exécution SUIVANTE héritait de la mutation — deux passes d'affilée
       sans nettoyage : 307 vertes / 1 rouge, puis 304 vertes / 4 rouges. La
       même suite, deux verdicts, sans qu'une ligne ait changé.

   CE QUE LE TEST PROUVE N'A PAS BOUGÉ ; L'ENDROIT OÙ IL L'ÉCRIT, SI. Il
   génère dans un répertoire temporaire — `generate()` prend sa destination en
   argument depuis ce lot — et compare la sortie fraîche aux fichiers
   commités. C'est même un peu plus fort qu'avant : l'ancienne version
   comparait le disque à lui-même APRÈS l'avoir écrasé, donc elle ne pouvait
   plus rougir sur une couche commitée périmée ; celle-ci le peut.

   Le garde qui interdit la rechute — pour cette suite et pour toutes les
   autres — est tests/tree-immuable.test.mjs. */
test("generate() écrit les deux couches DANS SA DESTINATION, et les fichiers commités sont ceux-là", () => {
  const tmp = mkdtempSync(join(tmpdir(), "fhpc-gen-srd-"));
  const avant = {
    fr: readFileSync(join(root, "layers/srd-5.2.1-fr.layer.json"), "utf8"),
    en: readFileSync(join(root, "layers/srd-5.2.1-en.layer.json"), "utf8")
  };
  try {
    const results = generate({ outDir: tmp });
    assert.deepEqual(Object.keys(results).sort(), ["en", "fr"], "les deux langues sont écrites, pas une");

    for (const lang of LANGS) {
      const attendu = join(tmp, `srd-5.2.1-${lang}.layer.json`);
      assert.equal(results[lang].outPath, attendu, "le générateur DIT où il a écrit");
      assert.equal(existsSync(attendu), true, `le fichier ${lang} doit exister dans la destination donnée`);
      /* ⭐ LA CAUSE AVANT LE DIFF. Trois millions de caractères ne disent pas
         pourquoi ils diffèrent ; cette phrase-ci, si. */
      const lot = amontEnPleinLot();
      if (lot && readFileSync(attendu, "utf8") !== avant[lang]) {
        assert.fail(
          `la couche ${lang} diffère, et L'AMONT EST EN PLEIN LOT : ` +
          `${SRD_ROOT} est sur la branche « ${lot.branche} », ` +
          `${lot.ecarts.length} fichier(s) d'export s'écartent de \`main\` (${lot.ecarts.join(", ")}). ` +
          "Ce n'est PAS une dérive de notre artefact : régénérer maintenant importerait du travail non fusionné. " +
          "Attendre la fusion, puis `node src/tools/gen-srd-layer.mjs`."
        );
      }
      assert.equal(readFileSync(attendu, "utf8"), avant[lang],
        `la couche ${lang} commitée n'est plus celle que le générateur produit — régénérer, ou dire ce qui a bougé`);
    }

    /* ET IL N'A ÉCRIT QUE LÀ. La preuve du lot : les deux couches commitées
       sont intactes après l'appel. Sans cette assertion, la réparation elle-
       même reposerait sur la confiance. */
    assert.equal(readFileSync(join(root, "layers/srd-5.2.1-fr.layer.json"), "utf8"), avant.fr,
      "`generate({outDir})` ne doit RIEN écrire dans layers/");
    assert.equal(readFileSync(join(root, "layers/srd-5.2.1-en.layer.json"), "utf8"), avant.en);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

/* ══ OÙ SE LIT LE COMPTE DE MAÎTRISES — 2026-08-20 ═════════════════════════
   🔴 CE GARDE EST PRÉVENTIF, ET IL VISE UN PIÈGE QUE JE M'APPRÊTE À TENDRE
   MOI-MÊME. Le fil FH WEB s'est fait mordre par sa propre garde en exigeant le
   compte de maîtrises DANS LA TABLE DE PROGRESSION : elle a refusé de
   construire, « Paladin a un vivier mais aucun compte dans sa progression ».

   ⛔ CE N'ÉTAIT PAS UN TROU DANS LES DONNÉES, C'ÉTAIT SA LECTURE. Seuls le
   barbare et le guerrier portent une colonne « Weapon Mastery », parce que ce
   sont les SEULS dont le nombre bouge en montant de niveau. Pour paladin,
   rôdeur et roublard il ne change jamais, donc la colonne n'existe pas — et le
   compte vit sur le record de CLASSE. C'est la forme de la source ; c'est la
   lecture qui doit s'y plier.

   ⚠️ ET LE PRÉCÉDENT QUI ME TENDRA LE PIÈGE EST DÉJÀ DANS CE DÉPÔT :
   `decisions.mjs` lit les comptes de sorts mineurs et préparés dans
   `class-progression.levels[].resources`. Écrire l'écran des maîtrises en
   suivant ce patron — le geste naturel, le fichier voisin — rendrait le
   builder AVEUGLE pour trois classes sur cinq, en silence : elles n'auraient
   simplement aucun plan, donc aucun écran, donc aucune maîtrise à choisir.

   📌 TROISIÈME PIÈGE DE LA MÊME FAMILLE DANS LA JOURNÉE, et c'est la vraie
   leçon : SUPPOSER LA FORME D'UN CHAMP AU LIEU DE LA LIRE. Les deux autres —
   `ac_dex_cap` qui vaut 0 sans être absent, et `strength` qui porte déjà son
   préfixe — ont la même racine. */
test("🔴 le compte de maîtrises se lit sur la CLASSE, pas dans la progression", () => {
  const { layer } = buildLayer("en");
  const classes = Object.entries(layer.records.class);

  const surLaClasse = classes.filter(([, r]) => Number.isInteger(r.data.weapon_mastery_count));
  assert.equal(surLaClasse.length, 5, "cinq classes portent Weapon Mastery au niveau 1");

  /* ⚔️ LE TÉMOIN QUI REND LE GARDE UTILE : montrer ce qu'on PERDRAIT en lisant
     la progression. Si un jour le SRD y met les cinq, ce test rougira — et ce
     sera une bonne nouvelle à constater, pas un défaut. */
  const dansLaProgression = Object.entries(layer.records["class-progression"])
    .filter(([, r]) => (r.data.levels || []).some((n) => Number.isInteger((n.resources || {}).weapon_mastery)));
  assert.equal(dansLaProgression.length, 2,
    "seuls le barbare et le guerrier ont la colonne — ce sont les seuls dont le nombre GRANDIT");

  const perdues = surLaClasse
    .map(([id]) => id.split(":").pop())
    .filter((slug) => !dansLaProgression.some(([id]) => id.endsWith(`:${slug}`)));
  assert.deepEqual(perdues.sort(), ["paladin", "ranger", "rogue"],
    "⛔ lire le compte dans la progression rendrait le builder aveugle pour CES trois classes");
});

test("⚠️ le VIVIER, lui, ne dépend pas du niveau — seul le compte grandit", () => {
  /* La table de progression dit « MORE kinds », pas « d'autres kinds ». Le
     vivier vaut donc à tous les niveaux, et le nom du champ ne le dit pas —
     `weapon_mastery_from` pourrait se lire comme « au niveau 1 ». Un lecteur
     qui chercherait un vivier PAR NIVEAU ne le trouverait pas et pourrait
     conclure qu'il manque. Il ne manque pas : il n'existe qu'une fois. */
  const { layer } = buildLayer("en");
  const barbare = layer.records["class-progression"]["srd:class-progression:en:barbarian"];
  const comptes = (barbare.data.levels || [])
    .map((n) => (n.resources || {}).weapon_mastery)
    .filter(Number.isInteger);
  assert.ok(new Set(comptes).size > 1, "témoin : le COMPTE du barbare grandit bien avec le niveau");
  assert.equal(Object.keys(layer.records.class["srd:class:en:barbarian"].data)
    .filter((k) => k.startsWith("weapon_mastery_from")).length, 1,
    "un seul vivier, sans déclinaison par niveau");
});

/* ══ L'ENTRÉE DÉCLARÉE — LOT 241, 2026-09-21 ════════════════════════════════

   🔴 CE QUE CES QUATRE GARDES TIENNENT, ET POURQUOI ILS EXISTENT. La machine
   vierge était rouge DÈS SON PREMIER TOUR, et le défaut n'était pas dans le
   test : `gen-srd-layer.mjs` résolvait sa source par `homedir()`, donc il ne
   pouvait tourner que sur une machine rangée comme celle d'Eric. Chez lui ça
   marchait ; c'est précisément pour ça que personne ne le savait.

   ⚠️ ET UNE RÈGLE QUI NE VIT QUE DANS UN COMMENTAIRE N'EXISTE PAS. Le
   commentaire de `srd-exports-root.mjs` dit « le défaut ne bouge pas » et
   « les deux générateurs lisent la même entrée » : sans ces gardes, la
   première serait une intention et la seconde une coïncidence.

   ⭐ ET ILS ONT ÉTÉ ÉPROUVÉS ROUGES. Chacun a été vu accuser avant d'être cru
   vert — le garde ③ en particulier, qui est le seul à pouvoir attraper la
   récidive : recâbler UN générateur sur l'entrée et oublier l'autre. */

test("241 ① le DÉFAUT ne bouge pas : sans la variable, le chemin est celui d'avant, au caractère près", () => {
  /* ⛔ LA CONDITION DU LOT, PAS UN SOUHAIT. Ce garde recopie volontairement le
     chemin littéral au lieu de le recomposer depuis `homedir()` : une
     assertion qui refabriquerait la valeur avec la même formule que le code
     serait tautologique et protégerait sa propre faute. */
  assert.equal(DEFAUT, join(homedir(), "tools", "fh-srd", "exports"));
  assert.ok(DEFAUT.endsWith(`${sep}tools${sep}fh-srd${sep}exports`),
    "le défaut désigne le répertoire exports/ du voisin, pas la racine du dépôt");
});

test("241 ② l'entrée STEERE vraiment — la variable posée, le générateur lit ailleurs", () => {
  /* L'entrée est lue au CHARGEMENT du module : il faut donc un sous-processus
     neuf pour l'éprouver. Un test qui se contenterait de relire `SRD_EXPORTS`
     dans CE processus-ci ne prouverait rien — la valeur y est figée. */
  const ailleurs = join(tmpdir(), "fhpc-241-voisin-imaginaire", "exports");
  const lire = (env) => execFileSync(process.execPath, [
    "-e",
    'import("./src/tools/srd-exports-root.mjs").then((m) => process.stdout.write(m.SRD_EXPORTS));'
  ], { cwd: root, encoding: "utf8", env });

  assert.equal(lire({ ...process.env, [VARIABLE]: ailleurs }), ailleurs,
    "la variable doit décider du chemin");

  const sansRien = { ...process.env };
  delete sansRien[VARIABLE];
  assert.equal(lire(sansRien), DEFAUT, "sans la variable, on retombe sur le défaut");

  /* ⚠️ UNE VARIABLE VIDE COMPTE COMME ABSENTE — comportement choisi et donc
     tenu par un garde, sans quoi il ne serait qu'un paragraphe. */
  assert.equal(lire({ ...process.env, [VARIABLE]: "   " }), DEFAUT,
    "une variable vide est une main qui a glissé, pas une intention");
});

test("241 ③ les DEUX générateurs lisent la MÊME entrée — l'oubli du second est la récidive à attraper", () => {
  /* 🔴 LE GARDE QUI COMPTE. `gen-srd-layer` et `gen-srfh-layer` portaient la
     même ligne devinée, chacun de son côté. Câbler l'entrée sur un seul aurait
     fait lire DEUX voisins différents dès qu'on pointe la variable — sans un
     mot, puisque chacun aurait eu l'air juste.
     ⛔ `gen-srd-layer` lit le disque à l'import : on interroge donc
     `gen-srfh-layer` seul, qui ne le fait pas. */
  /* ⚠️ ET LA PREMIÈRE VERSION DE CE GARDE ÉTAIT FAUSSE — la mesure m'a corrigé.
     Je pointais la variable sur un répertoire IMAGINAIRE pour lire `SRFH_ROOT`
     au passage ; `gen-srfh-layer` lit lui aussi le disque à l'import, donc il
     jetait avant d'avoir rien rendu, et le garde rougissait pour une raison
     qui n'était pas la sienne. ➡️ On le pointe donc sur un lien vers les
     exports RÉELS : le chemin est autre, la source est valide, et le module
     va jusqu'au bout. Ce garde prouve alors les deux choses d'un coup —
     `SRFH_ROOT` suit l'entrée, ET le générateur sait vraiment travailler
     depuis un emplacement déclaré. */
  const bac = mkdtempSync(join(tmpdir(), "fhpc-241-"));
  const lien = join(bac, "exports");
  try {
    symlinkSync(SRD_ROOT, lien, "dir");
    const sortie = execFileSync(process.execPath, [
      "-e",
      'import("./src/tools/gen-srfh-layer.mjs").then((m) => process.stdout.write(m.SRFH_ROOT));'
    ], { cwd: root, encoding: "utf8", env: { ...process.env, [VARIABLE]: lien } });
    assert.equal(sortie, lien,
      "gen-srfh-layer doit suivre l'entrée déclarée, comme gen-srd-layer — " +
      "l'oublier ferait lire DEUX voisins différents sans le dire");
  } finally {
    /* ⛔ On retire le LIEN, jamais sa cible : `rmSync` ne suit pas un lien
       symbolique, et `unlinkSync` nommément encore moins. Le dépôt du voisin
       n'est pas à nous. */
    rmSync(lien, { force: true });
    rmSync(bac, { recursive: true, force: true });
  }
  assert.equal(SRD_ROOT, SRD_EXPORTS, "gen-srd-layer lit l'entrée déclarée");
});

test("241 ④ ⛔ plus aucun générateur ne DEVINE son voisin : `homedir()` a quitté le code", () => {
  /* ⚠️ LE COMMENTAIRE NE COMPTE PAS, ET C'EST TOUT L'ENJEU DE LA MESURE : les
     deux fichiers PARLENT de `homedir()` pour raconter ce qui a été retiré. Un
     `grep` les compterait et ce garde serait rouge pour la phrase qui le dit —
     la faute exacte que le corpus nomme (« compter un mot compte aussi la
     phrase qui le nie »). On mesure donc le CODE, dépouillé par l'arpenteur
     partagé du dépôt. */
  for (const nom of ["gen-srd-layer.mjs", "gen-srfh-layer.mjs"]) {
    const code = stripComments(readFileSync(join(root, "src/tools", nom), "utf8"));
    assert.ok(!/\bhomedir\b/.test(code),
      `${nom} devine encore son voisin par homedir() — l'entrée déclarée vit dans srd-exports-root.mjs`);
  }
  /* ET LE TÉMOIN QUI REND CE GARDE CRÉDIBLE : le dépouilleur laisse bien
     passer un vrai appel. Sans lui, un `stripComments` qui raserait tout
     rendrait les deux assertions ci-dessus vertes pour rien. */
  assert.ok(/\bhomedir\b/.test(stripComments('/* pas de homedir ici */\nconst d = homedir();')),
    "témoin : le dépouilleur voit un appel réel, il n'efface pas tout");
  assert.ok(!/\bhomedir\b/.test(stripComments("/* homedir */")),
    "témoin : et il ne voit pas celui du commentaire");
});

test("241 ⑤ le message d'échec NOMME le geste — variable, commande, et le fait que le dépôt est public", () => {
  /* ⭐ « UN MESSAGE D'ÉCHEC QUI NOMME LE GESTE CORRECT EST LA MEILLEURE
     DOCUMENTATION D'UN DÉPÔT, PARCE QU'ELLE EST EXÉCUTÉE. » L'ancien disait
     seulement « dépendance FERME » : vrai, et sans aucun geste à faire. */
  const message = ouTrouverLeVoisin("/nulle/part/exports");
  assert.match(message, /\/nulle\/part\/exports/, "il dit OÙ il a cherché");
  assert.match(message, new RegExp(VARIABLE), "il nomme la variable à poser");
  assert.match(message, /git clone/, "il donne la commande");
  assert.match(message, /github\.com\/Noirchicot\/fh-srd/, "il donne l'adresse");
  assert.match(message, /PUBLIC/, "il dit que le clonage ne coûte rien");
  assert.match(message, /exports/, "il dit que la variable veut exports/, pas la racine");
});
