/* ══ 🧬 LOT 415 — LA CRÉATION, POUR LE MANAGE DE LA FICHE ═══════════════════════════════════════════════════════
   ⚖️ Eric, 29/12, devant le Manage en ligne : *« On doit pouvoir changer la species dans modify »* ; *« Le builder n'est
   utile que pour la découverte au lvl 1 »*.
   Le Manage vit sur la fiche du site (fh-phb, `docs/characters/gestion.js`) ; ce qui sait changer une espèce — la pile, le
   carnet, la dérivation — vit ici. La fiche ouvre donc `creation-pont.html` en coulisse et lui parle par messages, comme
   le builder le fait avec elle pour les niveaux (`niveaux.mjs` ↔ `niveaux-pont.js`) : aucun des deux n'importe l'autre.

   de la fiche : { fh: "creation", n, doc | neuf, gestes?, livres?, lignes?, avec?, ouverts?, sans? }
                                                       doc : le document entier, à CHAQUE message — le pont ne garde rien
                                                             du personnage ;
                                                       gestes : { quoi: "espece", id } · { quoi: "fond", id } ·
                                                                { quoi: "pose", path, id } · { quoi: "ote", path } ·
                                                                { quoi: "classe", id } · { quoi: "caracs", methode,
                                                                valeurs: { str … cha }, tardif }
                                                                · LOT 438 : { quoi: "point", id, rang } · { quoi: "depart", racine, id }
                                                       neuf : { nom, regles: "fh" | "srd", livres: [id], campagne } — LOT 438 : au lieu de
                                                             `doc`, un personnage qui NAÎT ; la réponse en rend le document
                                                       avec : ["classe", "caracs"] — LOT 425 : ce que la vue dit EN PLUS ; LOT 438 :
                                                             "points", "depart", et "inacheve" (un personnage sans classe ou sans
                                                             scores se répond aussi, au lieu d'un `refus`)
                                                       ouverts : [id] — LOT 431 : les livres que la CAMPAGNE ouvre à ce personnage,
                                                             même s'il ne les déclare pas (nommés aussi dans `livres`)
                                                       sans : [id] — LOT 435 : les livres qu'il déclare et que la fiche ne peut
                                                             pas apporter ; on répond sans eux s'il n'y a rien pris
                                                       livres : { id, name, version, lines } — les NOMS d'un livre de la table
                                                       lignes : { id, data } — UNE ligne prise, telle que le serveur la donne
                 { fh: "creation", n, range: { doc, revision } }
                                                       LE SAVE D'UN PERSONNAGE GARDÉ SUR CET APPAREIL SEUL : le document
                                                       que le Manage a fait, et la révision que la fiche a lue en l'ouvrant
                 { fh: "creation", n, des: { doc, livres?, lignes? } }   L'ÉCRAN DES DÉS du builder se montre dans cette page (la fiche en
                                                       découvre le cadre) ; la réponse part quand le joueur a fini
                 { fh: "creation", n, des: { ferme: true } }   la fiche le referme
   d'ici       : { fh: "creation", n, doc?, vue?, mot?, refus?, livres?, manque?, range?, des? }
                                                       des : { geste: { quoi: "caracs", … } } — à renvoyer dans `gestes` —
                                                       · { annule: true } · { raison } (l'écran n'a pas pu s'ouvrir)
                                                       range : { ok: true, revision } · { ok: false, conflit: true, revision,
                                                       raison } (changé dans une autre fenêtre) · { ok: false, raison }
                                                       doc : le document re-dérivé ; vue : ce qui se choisit ;
                                                       refus : pourquoi CE personnage ne se change pas ici ; avec `livres`,
                                                       les livres de la table qu'il déclare et que cette page n'a pas ;
                                                       manque : { id, livre } — les lignes qu'il a prises et qu'elle n'a pas :
                                                       RIEN n'est rendu tant qu'il en manque (un personnage re-dérivé sans la
                                                       ligne de son don perdrait ce don à l'écriture)

   ⛔ AUCUNE RÈGLE ICI. `decisions` dit ce qui se choisit, `rebuild` ce qui en sort ; ce module range et nomme. Même ce
      qu'une bourse permet encore se DEMANDE au carnet (`permis`), jamais à une table de coûts recopiée.
   ⛔ IL N'ÉCRIT NULLE PART — ni l'appareil, ni la campagne. C'est le `Save` du Manage qui écrit, par le serveur.
      ⭐ UNE SEULE EXCEPTION, ET ELLE EST NOMMÉE : `range` (Eric, 30/12 : *« pour monter plus haut en niveau il faut aller
      dans l'expert »*). Le personnage qu'aucun serveur ne tient vit dans la mémoire de CET appareil, et ses niveaux ne se
      prennent plus au builder : le `Save` du Manage n'a donc que cette page pour le ranger. Elle le range par l'ORGANE du
      builder (`creerStockage(adaptateurAppareil(…))`, magasin.mjs) — la fiche n'écrit jamais elle-même dans cette base,
      dont les révisions, le texte canonique et les versions datées sont l'affaire du magasin. Voir `creerLeRangement`.
   ⛔ IL SUIT LA PILE DU DOCUMENT et ne la change pas : un livre en plus ou en moins est le geste de `Layers`, ou de la
      campagne. Il la RECALE seulement (lot 367) quand le builder a été mis à jour depuis. Un livre que cette page ne tient
      pas → `refus`. ⭐ LE SECOND APPAREIL (trouvé à l'essai avec le vrai serveur, 29/12) : le livre de campagne se déclare
      dans tout personnage né au builder, et l'iPad où le builder n'a jamais ouvert ce personnage ne l'a pas. Eric veut se
      passer du builder après le niveau 1 : la FICHE, qui lit déjà les livres ouverts à ce personnage, apporte donc leurs
      noms (`livres`) et les lignes prises (`lignes`). ⛔ PAS DE `register` TARDIF : un livre monté après coup se poserait
      AU-DESSUS de Fate's Hand, le document sauvé porterait un autre ordre que celui du builder, et le builder rouvert sur
      le premier appareil dirait à tort que les règles ont changé (trouvé à l'essai, 29/12). Le moteur REDÉMARRE donc avec
      le rayon de l'appareil plus eux, chacun à sa place (lot 408), pour la vie de la page ; rien n'entre au rayon. Reste refusé : le livre du joueur (son Dropbox), que seul le builder va chercher.
   ⭐ TROIS RACINES : `species`, `background` (l'Inheritance à Fate's Hand, l'arrière-plan au SRD) et, LOT 425, `class` — Eric,
      31/12 : *« Pouvoir changer la classe du lvl 1 serait bien aussi. »* — plus les six caractéristiques, d'un seul geste
      (*« Serait bien de pouvoir retirer les dés si besoin : interface builder parfaite pour le refaire »*).
      ⛔ LA CLASSE ET LES CARACTÉRISTIQUES NE SE DISENT QU'À QUI LES DEMANDE (`avec`), À PART de `lignes` et de `reste` : la fiche
      en ligne compte chaque ligne comme due et ne sait pas montrer celles-là ; et chaque plan de plus coûte du temps à chaque geste.
   ⭐ CHANGER D'ESPÈCE EST LE `I changed my mind` DE L'ÉTAPE (`parcoursCancel`) SUIVI DU CHOIX : tout ce qui vivait sous
      `species` tombe, la nouvelle se pose. Les signatures des étapes ne bougent pas : le Manage ne sauve qu'un personnage
      dont rien ne reste à choisir. */
import { bootEngine, loadDocSchema } from "./engine.mjs?v=981";
import { gestesDAlignement, manifesteDeLaPile } from "./layers-ecran.mjs?v=981";
import { recalageDeLaPile, garderLesLivresAbsents } from "./recalage.mjs?v=981";
import { baseIndexedDb, creerStockage, adaptateurAppareil } from "./magasin.mjs?v=981";
import { canonicalText } from "../../src/doc/canonical.mjs?v=981";
import { lireLesLivresDeLaTable, avecLesLignes, octetsDuLivre, lignesAPrendre, ligneDeLaBoutique } from "./livres-de-la-table.mjs?v=981";
import { coucheDuLivre, estUnLivreDeLaTable } from "./interrupteurs.mjs?v=981";
import { motDuChoix } from "./mot-du-choix.mjs?v=981";
import { sansDoublons } from "./catalogue.mjs?v=981";
import { traitsDeLEspece } from "../../src/modules/fh/traits.mjs?v=981";
import { ROLLING_METHODS } from "./dice.mjs?v=981";
import { ABILITY_KEYS, CREATION_SCORES } from "../../src/build/index.mjs?v=981";
import { createDocWriters } from "../../src/doc/writers.mjs?v=981";
import { platformNow } from "../../src/doc/clock.mjs?v=981";
import { uuidDuNavigateur } from "./identifiant.mjs?v=981";
import { RULE_LAYER_IDS, FH_LAYER_IDS, NOM_DU_PERSONNAGE_NEUF, REGLAGES_DE_LA_PREMIERE_VISITE } from "./universe-step.mjs?v=981";
import { sansLesAcquis } from "./deja-acquis.mjs?v=981";
import { languesDeCreation, optionsValeurs } from "../../src/build/acquis.mjs?v=981";

export const MOT_PAS_NE_ICI = "This character was copied from elsewhere: it has no creation to change.";
export const MOT_LIVRE_AILLEURS = "This character uses a book that is not on this device. Open it in the builder to change its creation.";
export const MOT_LIGNE_ABSENTE = "This character took something from a book whose line could not be read here. Open it in the builder to change its creation.";
export const MOT_RANGE_AILLEURS = "This character changed in another window since you opened it. Close it and open it again; nothing was changed.";
export const MOT_RANGE_ABSENT = "This character is no longer kept on this device. Nothing was changed.";
export const MOT_SANS_CLASSE = "This character has no class yet: finish it in the builder.";
const CARACS = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
const majuscule = (t) => String(t).replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const sous = (racine) => (chemin) => typeof chemin === "string" && (chemin.startsWith(`${racine}.`) || chemin.startsWith(`${racine}[`));
const RACINES = ["species", "background", "class"];
/** Les quatre méthodes du builder : les deux à dés (`dice.mjs`), et les deux sans dés (`lotSansDes`, abilities-step.mjs). */
const METHODES = [...ROLLING_METHODS.map((m) => m.id), "standard", "free"];
/** Le trait que les dés de Fate's Hand donnent quand le plancher a dû intervenir : `CHEMIN_TRAIT_TARDIF` d'abilities-step.mjs,
 *  redit ici pour ne pas charger tout l'écran des dés à chaque ouverture du Manage (un test tient les deux égaux). */
const TRAIT_TARDIF = "fh.skills.trait.late-bloomer";
/** Le titre d'UNE place de la classe ; une capacité déclarée par la couche (Divine Order) porte le sien. */
const TITRES_DE_CLASSE = { skills: "Class skill", cantrips: "Cantrip", prepared: "Prepared spell", weaponMastery: "Weapon mastery", invocations: "Eldritch invocation" };
/** La racine sous laquelle vit un chemin — `undefined` : ce pont n'y touche pas. Une racine elle-même en est une. */
const racineDe = (chemin) => (typeof chemin === "string" ? RACINES.find((r) => chemin === r || sous(r)(chemin)) : undefined);
/** De quoi choisir, en une ligne : les premières phrases, jamais un texte entier dans une liste. */
const court = (t) => { if (typeof t !== "string" || !t) return ""; if (t.length <= 220) return t; const coupe = t.slice(0, 220), fin = coupe.lastIndexOf(". "); return fin > 80 ? coupe.slice(0, fin + 1) : `${coupe.slice(0, coupe.lastIndexOf(" "))}…`; };

/** Une règle de la maison : née dans une couche Fate's Hand, ou RENOMMÉE par elle (le Hoddon porte l'id du Gnome). La fiche
 *  la cite alors FHD, pas SRD. ⛔ On lit la provenance que la pile rend, on ne compare aucun nom. */
const deLaMaison = (vue) => Boolean(vue && (/^fh:/.test(vue.id) || ((vue.provenance && vue.provenance.patchedBy) || []).some((p) => /^fh-/.test(p.by) && (p.applied || []).some((a) => a.path === "name"))));

/** Le livre de la table d'où vient un record — lu dans la COUCHE qui le porte, pas dans `data.ligne` : une ligne lue remplace
 *  `data` (`avecLesLignes`), et la source d'un choix ne doit pas se perdre le jour où on le prend. */
const livreDe = (vue) => { const de = vue && vue.provenance && vue.provenance.from; return estUnLivreDeLaTable(de) ? de.slice(coucheDuLivre("").length) : undefined; };
/** D'où vient un record, pour la fiche qui le cite en trois lettres : la maison, un livre de la table, et l'origine qu'une ligne
 *  du livre de campagne nomme elle-même (« on nomme tout de même son origine », Eric, 28/12). */
const sourceDe = (vue) => { const livre = livreDe(vue), o = vue && vue.record && vue.record.data && vue.record.data.origin;
  return { ...(deLaMaison(vue) ? { maison: true } : {}), ...(livre ? { livre } : {}), ...(o && typeof o === "object" && typeof o.code === "string" ? { origine: o } : {}) }; };
const livresBienDits = (livres) => (Array.isArray(livres) ? livres : []).filter((l) => l && typeof l.id === "string" && Array.isArray(l.lines));
/** 🛒 LOT 435 — la marchandise d'un livre fait partie de sa couche : sa ligne `wares`, lue dans la table des lignes. */
const marchandise = (l, lignes) => { const vend = ligneDeLaBoutique(l.lines); return vend ? { id: vend.id, goods: (lignes.get(vend.id) || {}).goods } : null; };
const octetsDe = (l, lignes) => { try { return octetsDuLivre({ goods: (marchandise(l, lignes) || {}).goods, id: l.id, name: typeof l.name === "string" ? l.name : l.id, version: typeof l.version === "string" ? l.version : null, lines: l.lines }); } catch (_) { return null; } };

/** CE QUE LE MOTEUR MONTE AU DÉMARRAGE : le rayon de l'appareil, plus les livres que la fiche apporte et qu'il n'a pas, dans
 *  l'ordre du rayon (par id) : la pile est alors celle que le builder monterait, couche pour couche.
 *  @param {object[]} duRayon ce que rend `lireLesLivresDeLaTable`  @param {object[]} apportes `{ id, name, version, lines }`
 *  @param {Map<string, object>} [lignes] les lignes lues : la marchandise d'un livre en est une */
export function livresAMonter(duRayon, apportes, lignes = new Map()) {
  /* un livre que l'appareil a gardé SANS couche (il n'avait rien pour le niveau 1, avant le lot 435) ne ferme pas la porte au même, apporté avec sa marchandise */
  const tenus = new Set(duRayon.filter((l) => l.octets).map((l) => l.id));
  const plus = livresBienDits(apportes).filter((l) => !tenus.has(coucheDuLivre(l.id))).map((l) => ({ id: coucheDuLivre(l.id), nom: typeof l.name === "string" ? l.name : l.id, version: typeof l.version === "string" ? l.version : null, prefixes: [], octets: octetsDe(l, lignes), lignes: {} })).filter((l) => l.octets);
  return [...duRayon.filter((l) => !plus.some((p) => p.id === l.id)), ...plus].sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** `ateliers` (lot 438) : ce que la page a chargé à la demande, les points, l'équipement de départ, l'écrivain d'un document neuf.
 *  @param {{engine:{build:{verbs:object}, layers:{verbs:object}}, lignes?:Map<string, object>, ateliers?:object}} p  le moteur, monté comme la
 *  page le monte ; `lignes` : la table que `avecLesLignes` lit (les lignes ouvertes), où entrent celles que la fiche apporte */
export function creerLePontDeCreation({ engine, lignes = new Map(), ateliers = {} }) {
  const V = engine.build.verbs, pile = engine.layers.verbs, query = pile.query;
  const donnees = (kind, id) => { const v = id ? query({ kind, id }) : null; return (v && v.record && v.record.data) || {}; };
  const competences = () => new Map((query({ kind: "skill" }) || []).map((v) => [v.record.slug || v.id.split(":").pop(), v.record.name]));

  /** LOT 438 — de quoi dériver un personnage qui n'a pas encore ses scores : 10 là où il en manque. ⛔ Ne sort jamais d'un essai. */
  const sansScores = (document) => ABILITY_KEYS.filter((k) => !document.build.choices.some((c) => c && c.path === `abilities.${k}`));
  const pourUnEssai = (document) => sansScores(document).reduce((d, k) => V.set({ document: d, path: `abilities.${k}`, value: 10 }).document, document);
  const points = ateliers.creerLesPoints ? ateliers.creerLesPoints({ V, query, pourUnEssai }) : null;
  const depart = ateliers.creerLeDepart ? ateliers.creerLeDepart({ V, query }) : null;

  /** La pile suit le document ; `{absents}` : les couches qu'il déclare et qui ne sont pas montées ici. */
  function accorde(document, sans = []) {
    if (sans.length) document = { ...document, build: { ...document.build, layers: document.build.layers.filter((c) => !sans.includes(c.id)) } };
    const declares = document.build.layers.map((c) => c.id);
    if (declares.length === 0) return { document };                   // jamais construit : `rebuild` adopte la pile montée
    const montes = new Set(pile.stack().map((c) => c.id)), absents = declares.filter((id) => !montes.has(id));
    if (absents.length) return { absents };
    const gestes = gestesDAlignement(pile.stack(), declares);
    for (const id of gestes.eteindre) pile.disable({ id });
    for (const id of gestes.allumer) pile.enable({ id });
    const recale = recalageDeLaPile(document.build.layers, manifesteDeLaPile(pile.stack()));
    return { document: recale ? { ...document, build: { ...document.build, layers: recale.layers } } : document };
  }

  /** Ce que le carnet permet encore sous une bourse : on pose, on relit, on ne garde rien. */
  function permis(document, chemin, valeur, plan) {
    try {
      const essai = V.decisions({ document: V.set({ document, path: chemin, value: valeur }).document }).decisions;
      return [plan, chemin].every((p) => { const e = essai.find((x) => x.path === p); return e && e.status !== "locked"; });
    } catch (_) { return false; }
  }

  /** Les choix de capacité que la couche déclare pour la classe tenue (`feature_choices`) : `class.<id>[n]`. */
  const capaciteDe = (chemin, classe) => { const id = (/^class\.([a-z][a-z0-9-]*)(\[\d+\])?$/.exec(chemin) || [])[1]; return (Array.isArray(classe.feature_choices) ? classe.feature_choices : []).find((d) => d && d.id === id); };
  const titreDansLaClasse = (chemin, classe) => TITRES_DE_CLASSE[(/\.([A-Za-z]+)\[\d+\]$/.exec(chemin) || [])[1]] || (capaciteDe(chemin, classe) || {}).name;

  const titreDe = (chemin, classe = {}) => (sous("class")(chemin) && titreDansLaClasse(chemin, classe)) || (/^species\.lineage\[\d+\]$/.test(chemin) ? "Lineage"
    : /\.ability\[\d+\]$/.test(chemin) ? "Spellcasting ability"
      : /^species\.size\[\d+\]$/.test(chemin) ? "Size"
        : /^(species|background)\.originFeat\[\d+\]$/.test(chemin) ? "Origin feat"
          : /^species\.skills\[\d+\]$/.test(chemin) ? "Skill"
            : /skillBudget$/.test(chemin) ? "Skill points"
              : /^background\.boost$/.test(chemin) ? "Ability boosts"
                : /anguages\[\d+\]$/.test(chemin) ? "Language"
                  : majuscule(chemin.replace(/\[\d+\]/g, "").split(".").pop().replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()));

  function optionDe(chemin, id, espece, noms, classe = {}) {
    if (sous("class")(chemin) && typeof id === "string" && !id.includes(":")) {
      const capacite = capaciteDe(chemin, classe), offre = capacite && (optionsValeurs(capacite, null, languesDeCreation(query)) || []).find((x) => x.id === id);
      if (offre) { const resume = court(offre.text); return { id, nom: offre.name || majuscule(id.replace(/-/g, " ")), sous: resume, ...(typeof offre.text === "string" && offre.text !== resume ? { x: offre.text } : {}) }; }
    }
    if (/^species\.lineage\[\d+\]$/.test(chemin)) {
      const l = (Array.isArray(espece.lineages) ? espece.lineages : []).find((x) => x && x.id === id);
      /* LOT 430 — le Dragonborn n'a pas de texte par niveau, il a un type de dégâts : la phrase courte de sa couche (`fiche_lineage_lvl1`),
         et là où aucune n'est écrite (le SRD), la même, faite de ce type. ⚖️ Eric, 31/12 : « Juste affiche dans la case ». */
      const courte = l && l.damage ? ((espece.fiche_lineage_lvl1 || {})[id] || `${l.damage} breath — Resistance to ${l.damage}.`).replace(/\[\[|\]\]/g, "") : "";
      return { id, nom: (l && l.name) || majuscule(id), sous: (l && l.levels && l.levels["1"]) || courte };
    }
    if (/\.ability\[\d+\]$/.test(chemin)) return { id, nom: CARACS[id] || majuscule(id), sous: "" };
    if (typeof id === "string" && /^[a-z0-9-]+:[a-z-]+:/.test(id)) {
      const kind = id.split(":")[1], data = donnees(kind, id);
      if (kind === "weapon") {                                       // une maîtrise se choisit pour ce que l'arme porte
        const m = typeof data.mastery === "string" ? (query({ kind: "weapon-mastery" }) || []).find((v) => v.record.name === data.mastery) : null;
        return { id, kind, nom: motDuChoix(query, kind, id), sous: [data.mastery, data.damage, data.properties].filter((x) => typeof x === "string" && x).join(" · "),
          ...(m && m.record.data && m.record.data.description ? { x: `${data.mastery}. ${m.record.data.description}` } : {}), ...sourceDe(query({ kind, id })) };
      }
      /* lot 416 : le texte entier suit quand le résumé l'a coupé, pour le bouton « i » de la fiche */
      const resume = court(data.description);
      return { id, kind, nom: motDuChoix(query, kind, id), sous: resume, ...(typeof data.description === "string" && data.description !== resume ? { x: data.description } : {}), ...sourceDe(query({ kind, id })) };
    }
    if (typeof id !== "string") return { id, nom: "", sous: "" };          // une valeur comptée (un boost) ne porte pas de nom
    return { id, nom: noms.get(id) || majuscule(id.replace(/-/g, " ")), sous: "" };
  }

  /** Ce qui se choisit sous l'espèce et sous l'arrière-plan, rangé pour une liste : une ligne par question, une par bourse.
   *  `avec` : la classe et les caractéristiques, à part, pour qui les demande. */
  function vueDe(document, decisions, avec = []) {
    const par = new Map(decisions.map((d) => [d.path, d])), sp = par.get("species"), choisie = sp && sp.selected && sp.selected[0];
    const bg = par.get("background"), fondChoisi = bg && bg.selected && bg.selected[0];
    const espece = donnees("species", choisie), noms = competences(), cl = par.get("class"), classeId = cl && cl.selected && cl.selected[0], classe = donnees("class", classeId);
    const especes = sansDoublons((sp && sp.options) || [], sp && sp.selected).map((id) => {
      const v = query({ kind: "species", id }), d = donnees("species", id);
      /* ⛔ la préséance des traits n'a qu'un lieu (`traitsDeLEspece`) : on y lit les noms, on ne refusionne rien ici */
      const lus = v && v.record ? traitsDeLEspece(v.record) : [], traits = lus.map((t) => t && t.name).filter(Boolean);
      const texte = (d.blurb && d.blurb.text) || "";
      /* lot 416 : ce que le bouton « i » de la fiche ouvre : la présentation, puis chaque trait avec son texte, dans l'ordre de la préséance */
      const x = [texte, ...lus.filter((t) => t && typeof t.text === "string" && t.text).map((t) => `${t.name}. ${t.text}`)].filter(Boolean).join("\n\n");
      return { id, nom: motDuChoix(query, "species", id), sous: [...new Set(traits)].join(", "), texte, ...(x ? { x } : {}), ...sourceDe(v) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0));
    /* un seul arrière-plan (l'Inheritance, livrée) ne se choisit pas : la liste reste vide, et la vue n'en fait pas une ligne */
    const fonds = bg && (bg.options || []).length > 1 ? bg.options.map((id) => {
      const d = donnees("background", id), dit = (x) => (Array.isArray(x) ? x.join(", ") : typeof x === "string" ? x.replace(/\s*\(see [^)]*\)/, "") : "");
      /* lot 416 : le texte du bouton « i » : ce que l'arrière-plan donne, ligne à ligne, comme son livre le range */
      const x = [["Ability Scores", dit(d.ability_scores)], ["Feat", dit(d.feat)], ["Skill Proficiencies", dit(d.skill_proficiencies)], ["Tool Proficiency", dit(d.tool_proficiency)], ["Equipment", dit(d.equipment)]]
        .filter(([, mot]) => mot).map(([titre, mot]) => `${titre}. ${mot}`).join("\n\n");
      return { id, nom: motDuChoix(query, "background", id), sous: [dit(d.skill_proficiencies), dit(d.tool_proficiency), dit(d.feat)].filter(Boolean).join(" · "), ...(x ? { x } : {}), ...sourceDe(query({ kind: "background", id })) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0)) : [];
    /* ce que tient une place sœur (`languages[0]` pour `languages[1]`) ne s'offre pas une seconde fois : le moteur refuse le
       document qui le porterait deux fois (ses invariants), et une liste n'offre pas ce qui sera refusé */
    const desSoeurs = (chemin) => { const m = /^(.*)\[\d+\]$/.exec(chemin); return new Set(m ? decisions.filter((x) => x.path !== chemin && x.path.startsWith(`${m[1]}[`) && /^\[\d+\]$/.test(x.path.slice(m[1].length))).flatMap((x) => x.selected || []) : []); };
    /* une question qui n'a ni places ni bourse sous elle (`background.tool`, l'outil au choix de Soldier) est une ligne aussi :
       sans elle, elle restait due sans un mot, et Save s'ouvrait (trouvé à l'essai, 29/12) */
    const dUneBourse = (chemin) => { const plan = chemin.slice(0, Math.max(0, chemin.lastIndexOf("."))); return /skillBudget$/.test(plan) || plan === "background.boost"; };   // un pas d'une bourse se dit dans la ligne de sa bourse
    const seule = (d) => !dUneBourse(d.path) && d.expected === 1 && (d.options || []).length > 0 && !decisions.some((x) => x.path.startsWith(`${d.path}[`) || x.path.startsWith(`${d.path}.`));
    /* ce qu'une autre origine donne déjà (l'espèce, le don) ne s'offre pas dans la classe : le lecteur du builder (`sansLesAcquis`),
       aux mêmes places que lui (class-step.mjs) — et comme lui, jamais un vivier plus court que ses places */
    const offertes = (d) => {
      const base = d.path.replace(/\[\d+\]$/, ""), c = capaciteDe(d.path, classe);
      if (base !== "class.skills" && !(c && (c.grants === "tools" || c.grants === "languages"))) return d.options || [];
      const places = decisions.filter((x) => x.path.startsWith(`${base}[`) && /^\[\d+\]$/.test(x.path.slice(base.length)));
      const triee = sansLesAcquis({ query, document }, base, places).slots.find((x) => x.path === d.path);
      return (triee && triee.options) || [];
    };
    const lignesSous = (racines) => {
    const lignes = [];
    for (const d of decisions) {
      const racine = racineDe(d.path);
      if (!racine || racine === d.path || !racines.includes(racine)) continue;
      const fige = d.status === "locked";
      if (/skillBudget$/.test(d.path)) {
        lignes.push({ path: d.path, racine, genre: "bourse", titre: titreDe(d.path), etat: d.status, attendu: d.expected, pris: d.answered, reste: d.remaining,
          competences: (d.options || []).map((slug) => {
            const tenu = par.get(`${d.path}.${slug}`), rang = (tenu && tenu.selected && tenu.selected[0]) || null;
            return { id: slug, nom: noms.get(slug) || majuscule(slug), rang, rangs: ["novice", "adept", "expert"].map((r) => ({ id: r, nom: majuscule(r), ouvert: r === rang || permis(document, `${d.path}.${slug}`, r, d.path) })) };
          }) });
      } else if (d.path === "background.boost") {
        const points = (k) => { const c = document.build.choices.find((x) => x && x.path === `${d.path}.${k}`); return c && Number.isInteger(c.value) ? c.value : 0; };
        lignes.push({ path: d.path, racine, genre: "hausses", titre: titreDe(d.path), etat: d.status, attendu: d.expected, pris: d.answered, reste: d.remaining,
          caracs: (d.options || []).map((k) => ({ id: k, nom: CARACS[k] || majuscule(k), valeur: points(k), ouverts: [1, 2].filter((n) => n === points(k) || permis(document, `${d.path}.${k}`, n, d.path)) })) });
      } else if (/\]$/.test(d.path) || seule(d)) {
        const soeurs = desSoeurs(d.path);
        lignes.push({ path: d.path, racine, genre: "un", titre: titreDe(d.path, classe), etat: d.status,
          pris: (d.selected || []).map((id) => optionDe(d.path, id, espece, noms, classe)), options: offertes(d).filter((id) => !soeurs.has(id)).map((id) => optionDe(d.path, id, espece, noms, classe)),
          ...(fige ? { mot: (d.options || []).length ? "This choice is no longer offered: pick another." : "This choice no longer applies: remove it." } : {}) });
      }
    }
    return lignes;
    };
    const dues = (liste) => liste.filter((l) => l.etat !== "answered").length;
    const lignes = lignesSous(["species", "background"]), plus = {};
    if (avec.includes("classe")) {
      const sesLignes = lignesSous(["class"]);
      plus.classe = { prise: classeId ? { id: classeId, nom: motDuChoix(query, "class", classeId), ...sourceDe(query({ kind: "class", id: classeId })) } : null,
        classes: sansDoublons((cl && cl.options) || [], cl && cl.selected).map(uneClasse).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0)), lignes: sesLignes, reste: dues(sesLignes) };
    }
    if (avec.includes("caracs")) {
      const lue = (chemin) => { const c = document.build.choices.find((x) => x && x.path === chemin); return c && c.value; }, mode = lue("abilities.mode");
      plus.caracs = { methode: METHODES.includes(mode) ? mode : null, tardif: lue(TRAIT_TARDIF) === true, scores: ABILITY_KEYS.map((k) => {
        const base = lue(`abilities.${k}`), fini = document.resolved && document.resolved.abilities && document.resolved.abilities[k], score = fini && Number.isInteger(fini.score) ? fini.score : null;
        return { id: k, nom: CARACS[k], base: Number.isInteger(base) ? base : null, hausse: Number.isInteger(base) && score !== null ? score - base : 0, score };
      }) };
    }
    if (points && avec.includes("points")) plus.points = points.vue(document);
    if (depart && avec.includes("depart")) plus.depart = depart.vue(document);
    return { ...plus, espece: choisie ? { id: choisie, nom: motDuChoix(query, "species", choisie) } : null, especes,
      fond: fondChoisi ? { id: fondChoisi, nom: motDuChoix(query, "background", fondChoisi) } : null, fonds, lignes,
      reste: dues(lignes) };
  }

  /** Une classe de la liste : ce qu'elle est en une ligne, puis son texte et ce qu'elle donne au niveau 1. */
  function uneClasse(id) {
    const v = query({ kind: "class", id }), d = donnees("class", id), dit = (x) => (Array.isArray(x) ? x.join(", ") : typeof x === "string" ? x : "");
    const capacites = (Array.isArray(d.features) ? d.features : []).filter((f) => f && f.level === 1 && f.name), accroche = (d.blurb && d.blurb.text) || "";
    /* d'une capacité, son premier paragraphe : la suite du record mêle à son texte le tableau des vingt niveaux */
    const x = [accroche, ...[["Hit Points", dit(d.hit_point_die)], ["Primary Ability", dit(d.primary_ability)], ["Saving Throws", dit(d.saving_throw_proficiencies)]].filter(([, mot]) => mot).map(([titre, mot]) => `${titre}. ${mot}`),
      ...capacites.filter((f) => typeof f.description === "string" && f.description).map((f) => `${f.name}. ${f.description.split("\n\n")[0]}`)].filter(Boolean).join("\n\n");
    return { id, nom: motDuChoix(query, "class", id), sous: [dit(d.hit_point_die), dit(d.primary_ability), [...new Set(capacites.map((f) => f.name))].join(", ")].filter(Boolean).join(" · "), texte: accroche, ...(x ? { x } : {}), ...sourceDe(v) };
  }

  /** Changer ce qu'une racine désigne : tout ce qui vivait sous l'ancienne tombe, la nouvelle se pose (`parcoursCancel` puis le choix). */
  function change(document, racine, id) {
    if (typeof id !== "string" || !query({ kind: racine, id })) throw new Error(`This ${racine} is not in these rules.`);
    for (const chemin of document.build.choices.map((c) => c && c.path).filter(sous(racine))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
    return V.choose({ document, path: racine, ref: { kind: racine, id }, label: motDuChoix(query, racine, id) }).document;
  }

  const HORS = "Only the species, the background, the class, their choices and the ability scores change here.";
  const geste = {
    espece: (document, { id }) => change(document, "species", id),
    fond: (document, { id }) => change(document, "background", id),
    /* la classe qu'on tient déjà, touchée de nouveau, ne perd pas ses choix */
    classe: (document, { id }) => (document.build.choices.some((c) => c && c.path === "class" && c.ref && c.ref.id === id) ? document : change(document, "class", id)),
    /* les six scores d'un coup, et ce que les dés ont dit : ce que la coquille écrit en quittant l'étape (`abilityMethod`, les
       poses, `poserLeTraitTardif`). Rien n'est posé si un seul ne va pas. */
    caracs(document, { methode, valeurs, tardif }) {
      if (!METHODES.includes(methode)) throw new Error("This way of setting ability scores is not known here.");
      if (!valeurs || !ABILITY_KEYS.every((k) => CREATION_SCORES.includes(valeurs[k]))) throw new Error(`Each of the six ability scores must be from ${CREATION_SCORES[0]} to ${CREATION_SCORES[CREATION_SCORES.length - 1]}.`);
      document = V.set({ document, path: "abilities.mode", value: methode }).document;
      for (const k of ABILITY_KEYS) document = V.set({ document, path: `abilities.${k}`, value: valeurs[k] }).document;
      document = V.clear({ document, path: TRAIT_TARDIF, kind: "choice" }).document;
      return tardif === true ? V.set({ document, path: TRAIT_TARDIF, value: true }).document : document;
    },
    pose(document, { path, id }) {
      if (!racineDe(path) || RACINES.includes(path)) throw new Error(HORS);
      /* une réponse qui change emporte ce qui vivait sous elle (la caractéristique d'une lignée), comme un don qu'on reprend */
      const tenu = document.build.choices.find((c) => c && c.path === path), valeur = tenu && (tenu.ref ? tenu.ref.id : tenu.value);
      if (tenu && valeur !== id) for (const chemin of document.build.choices.map((c) => c && c.path).filter(sous(path))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      const o = optionDe(path, id, donnees("species", (document.build.choices.find((c) => c && c.path === "species") || { ref: {} }).ref.id), competences(), donnees("class", (document.build.choices.find((c) => c && c.path === "class" && c.ref) || { ref: {} }).ref.id));
      return (o.kind ? V.choose({ document, path, ref: { kind: o.kind, id }, label: o.nom }) : V.set({ document, path, value: id, ...(o.nom ? { label: o.nom } : {}) })).document;
    },
    ote(document, { path }) {
      if (!racineDe(path) || RACINES.includes(path)) throw new Error(HORS);
      for (const chemin of document.build.choices.map((c) => c && c.path).filter((c) => c === path || sous(path)(c))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      return document;
    }
  };

  if (points) geste.point = points.point;
  if (depart) geste.depart = depart.depart;

  /** Un geste, ou le mot qui le refuse : le document d'avant reste alors celui qu'on tient.
   *  `suitLeKit` (LOT 438, pour qui demande `depart`) : le kit de départ intact suit ce dont il dépend, la classe ou un outil. */
  function applique(document, demande, suitLeKit) {
    const quoi = demande && demande.quoi;
    if (!Object.hasOwn(geste, quoi)) return { mot: "This cannot be done here." };
    const faire = (d) => geste[quoi](d, demande);
    try { return { document: suitLeKit && depart && quoi !== "depart" ? depart.autour(document, faire) : faire(document) }; } catch (e) { return { mot: e && e.message ? e.message : String(e) }; }
  }

  /** Ce que la CRÉATION a pris à un livre de la table : `{id, livre}`, lu dans la couche qui porte le record. ⛔ Pas les lignes
   *  `levels.*` : elles sont à la fiche, le moteur ne les lit pas, elles ne font déclarer aucun livre. */
  const lesPrises = (document) => document.build.choices.map((c) => c && !/^levels\b/.test(c.path || "") && c.ref).filter((x) => x && typeof x.id === "string").map((x) => ({ id: x.id, livre: livreDe(query({ kind: x.kind, id: x.id })) })).filter((x) => x.livre);
  /** Le document sans les livres prêtés dont il n'a rien pris : sorti de la campagne, il s'ouvre partout comme avant. */
  function rendLaPile(document, pretes) {
    const pris = new Set(lesPrises(document).map((l) => coucheDuLivre(l.livre))), rendus = new Set(pretes.filter((id) => !pris.has(id)));
    if (!rendus.size) return document;
    const reste = (couches) => couches.filter((c) => !rendus.has(c.id)), derivation = document.resolved && document.resolved.derivation;
    return { ...document, build: { ...document.build, layers: reste(document.build.layers) },
      ...(derivation && Array.isArray(derivation.stack) ? { resolved: { ...document.resolved, derivation: { ...derivation, stack: reste(derivation.stack) } } } : {}) };
  }

  /** LOT 438 — ce qui n'est pas encore choisi, racine par racine : aucune ligne ne le dit tant que la racine est vide. */
  function inacheve({ document, decisions }) {
    const vide = (racine) => decisions.some((d) => d.path === racine && d.status !== "answered");
    return [["espece", vide("species")], ["fond", vide("background")], ["classe", vide("class")], ["caracs", sansScores(document).length > 0]].filter(([, manque]) => manque).map(([mot]) => mot);
  }

  /** LOT 438 — UN PERSONNAGE NAÎT, par l'écrivain du builder (`composer`, comme `personnageNeuf` de shell.mjs). Il déclare les règles
   *  choisies et les livres que la fiche lui nomme ; un livre de campagne seulement `ouvert` n'entre que s'il y prend quelque chose. */
  function naitre({ nom, regles, livres, campagne }) {
    const voulus = new Set([...RULE_LAYER_IDS.filter((id) => regles !== "srd" || !FH_LAYER_IDS.includes(id)), ...(Array.isArray(livres) ? livres : []).filter((id) => typeof id === "string").map(coucheDuLivre)]);
    const montes = pile.stack(), absents = [...voulus].filter((id) => estUnLivreDeLaTable(id) && !montes.some((c) => c.id === id));
    if (absents.length) return { refus: MOT_LIVRE_AILLEURS, livres: absents.map((id) => id.slice(coucheDuLivre("").length)) };
    return { doc: ateliers.ecrivains.composer({ name: typeof nom === "string" && nom.trim() ? nom.trim().slice(0, 200) : NOM_DU_PERSONNAGE_NEUF, lang: REGLAGES_DE_LA_PREMIERE_VISITE.lang, units: { ...REGLAGES_DE_LA_PREMIERE_VISITE.units },
      layers: manifesteDeLaPile(montes.filter((c) => voulus.has(c.id)).map((c) => ({ ...c, enabled: true }))), id: uuidDuNavigateur(), at: platformNow(), ...(typeof campagne === "string" && campagne ? { campaign: campagne.slice(0, 80) } : {}) }) };
  }

  /** UNE question de la fiche, UNE réponse. @returns {{doc?:object, vue?:object, mot?:string, refus?:string}} */
  function repond(message) {
    if (message.neuf) {
      const { neuf, ...suite } = message, ne = naitre(neuf);
      return ne.doc ? repond({ ...suite, doc: ne.doc, avec: [...new Set([...(Array.isArray(message.avec) ? message.avec : []), "inacheve"])] }) : ne;
    }
    const r = repondAvec(message), { ouverts, ...sans } = message;
    /* un livre de la campagne qui gênerait ce personnage ne lui ferme pas son Manage : on répond comme avant qu'il s'ouvre */
    return Array.isArray(ouverts) && ouverts.length && r.refus && !r.manque ? repondAvec(sans) : r;
  }
  function repondAvec({ doc, gestes = [], lignes: apportees, avec: demandes, ouverts, sans }) {
    const avec = Array.isArray(demandes) ? demandes : [];
    if (!doc || typeof doc !== "object" || !doc.build || !Array.isArray(doc.build.choices) || !Array.isArray(doc.build.layers) || doc.fiche !== undefined) return { refus: MOT_PAS_NE_ICI };
    for (const l of Array.isArray(apportees) ? apportees : []) if (l && typeof l.id === "string" && l.data && typeof l.data === "object" && !Array.isArray(l.data)) lignes.set(l.id, l.data);
    /* ⚖️ LOT 431 — Eric, 31/12 : « Le livre de campagne est attaché à une campagne. Donc il est verrouillé ouvert ». Un personnage né
       avant lui ne le déclare pas : on le lui ouvre le temps de répondre, et il n'entre dans son document que s'il y prend quelque
       chose (`rendLaPile`). Un livre que cette page n'a pas monté s'ignore ; un personnage jamais construit adopte la pile seul. */
    const lePerso = structuredClone(doc), siens = new Set(lePerso.build.layers.map((c) => c.id));
    const pretes = (Array.isArray(ouverts) ? ouverts : []).filter((id) => typeof id === "string").map(coucheDuLivre).filter((id) => siens.size && !siens.has(id) && pile.stack().some((c) => c.id === id));
    lePerso.build.layers.push(...pretes.map((id) => ({ id })));
    /* 🛒 LOT 435 — `sans` : les livres que la fiche ne peut pas apporter (le MJ les a refermés). Un personnage qui n'y a RIEN pris ne
       perd pas son Manage pour autant : on répond sans eux, et il les déclare toujours. ⛔ Un choix qui vient de là, et c'est le refus. */
    const fermes = (Array.isArray(sans) ? sans : []).filter((id) => typeof id === "string").map(coucheDuLivre).filter((id) => siens.has(id) && !pile.stack().some((c) => c.id === id));
    let accord = accorde(lePerso, fermes);
    if (fermes.length && !accord.absents && lePerso.build.choices.some((c) => c && !/^levels\b/.test(c.path || "") && c.ref && typeof c.ref.id === "string" && !query({ kind: c.ref.kind, id: c.ref.id }))) accord = { absents: fermes };
    /* seuls les livres de la table se demandent à la fiche ; celui du joueur reste l'affaire du builder */
    if (accord.absents) return { refus: MOT_LIVRE_AILLEURS, ...(accord.absents.every(estUnLivreDeLaTable) ? { livres: accord.absents.map((id) => id.slice(coucheDuLivre("").length)) } : {}) };
    let document = accord.document, mot;
    for (const demande of Array.isArray(gestes) ? gestes : []) {
      const fait = applique(document, demande, avec.includes("depart"));
      if (fait.mot) mot = fait.mot; else document = fait.document;
    }
    /* ⛔ une ligne prise et pas lue : on ne re-dérive pas à moitié. La fiche la demande au serveur et repose sa question. */
    const manque = lignesAPrendre(document, query);
    if (manque.length) return { manque, refus: MOT_LIGNE_ABSENTE };
    /* LOT 438 — sans classe ou sans ses six scores, un personnage ne se dérive pas (`derive.mjs`), et le CARNET, lui, sait tout ce
       qui reste à choisir : c'est lui qui répond, et le document repart sans `resolved`. Une classe déjà là se dérive quand même, à
       l'essai : un choix que les invariants refusent se dit au moment du geste, pas trois choix plus loin. */
    const classeLa = document.build.choices.some((c) => c && c.path === "class" && c.ref), enCours = avec.includes("inacheve") && (!classeLa || sansScores(document).length > 0);
    let sorti;
    try {
      if (enCours && classeLa) V.rebuild({ document: pourUnEssai(document) });
      sorti = enCours ? { document, decisions: V.decisions({ document }).decisions } : V.rebuild({ document });
    } catch (e) {
      if (!e || e.name !== "BuildError") throw e;
      /* un GESTE que le moteur refuse (ses invariants) n'est pas un personnage refusé : il ne se fait pas, on le dit, et le
         personnage d'avant le geste reste celui qu'on tient */
      if (Array.isArray(gestes) && gestes.length) {
        const avant = repondAvec({ doc, lignes: apportees, avec, ouverts, sans });
        if (avant.doc) return { ...avant, mot: "This choice cannot be made: the builder’s rules refuse the character it would give." };
      }
      return { refus: /classe|class/i.test(e.message) && !document.build.choices.some((c) => c && c.path === "class") ? MOT_SANS_CLASSE : `The builder cannot rebuild this character here: ${e.message.split("\n")[0].slice(0, 200)}` };
    }
    const fautes = (V.validate({ document: sorti.document }).violations || []).filter((v) => { const r = racineDe(v.path); return !r || (r === "class" && !avec.includes("classe")); }).filter((v) => !enCours || (v.key !== "derive.threw" && !/^abilities\b/.test(v.path || ""))).map((v) => v.path || v.key);   // ce que l'espèce ou l'arrière-plan doit encore est déjà dit par ses lignes
    const rendu = rendLaPile(sorti.document, pretes);
    return { doc: fermes.length ? { ...rendu, build: { ...rendu.build, layers: garderLesLivresAbsents(rendu.build.layers, doc.build.layers, pile.stack()) } } : rendu, vue: { ...vueDe(sorti.document, sorti.decisions, avec), ailleurs: [...new Set(fautes)], ...(avec.includes("inacheve") ? { inacheve: inacheve(sorti) } : {}) }, ...(mot ? { mot } : {}) };
  }
  /** De quoi montrer l'écran des dés (`creation-des.mjs`) : le personnage re-dérivé, et les deux gestes qu'il fait sur sa copie. */
  function pourLesDes(message) {
    const r = repondAvec({ ...message, ouverts: undefined });   // les dés ne prennent rien à un livre : le personnage garde sa pile
    if (!r.doc) return { raison: r.refus || r.mot || MOT_PAS_NE_ICI };
    const derive = (document) => { const a = accorde(document); return V.rebuild({ document: a.document || document }).document; };   // une autre question a pu changer la pile entre deux dés
    return { document: r.doc, poser: (document, path, value) => derive(V.set({ document, path, value }).document),
      ote: (document, path) => derive(V.clear({ document, path, kind: "choice" }).document) };
  }
  return { repond, pourLesDes, tient: (id) => pile.stack().some((c) => c.id === id) };
}

/** LE PONT D'UNE PAGE : un moteur, REDÉMARRÉ quand la fiche apporte un livre de la table que la pile n'a pas.
 *  @param {{demarre:(apportes:object[]) => Promise<object>, lignes?:Map<string, object>}} p  `demarre` : le moteur, monté avec
 *  le rayon de l'appareil plus ces livres (`livresAMonter`)  @returns {{repond:(message:object) => Promise<object>, pourLesDes:(message:object) => Promise<object>}} */
export function creerLePontDeLaPage({ demarre, lignes = new Map(), schema = loadDocSchema }) {
  let apportes = [], pont = null, engine = null;
  const ateliers = {};
  const pret = async () => { if (!pont) { engine = engine || await demarre(apportes); pont = creerLePontDeCreation({ engine, lignes, ateliers }); } return pont; };
  /* LOT 438 — les points, l'équipement et la naissance amènent des étapes entières du builder : la page ne les charge qu'au premier
     besoin. Le moteur reste celui qui tourne ; seul le pont est refait, avec un atelier de plus. */
  const charge = async (message) => {
    const veut = (mot, quoi) => (Array.isArray(message.avec) && message.avec.includes(mot)) || (Array.isArray(message.gestes) && message.gestes.some((g) => g && g.quoi === quoi)), avant = Object.keys(ateliers).length;
    if (veut("points", "point") && !ateliers.creerLesPoints) ateliers.creerLesPoints = (await import("./creation-points.mjs?v=981")).creerLesPoints;
    if (veut("depart", "depart") && !ateliers.creerLeDepart) ateliers.creerLeDepart = (await import("./creation-depart.mjs?v=981")).creerLeDepart;
    if (message.neuf && !ateliers.ecrivains) ateliers.ecrivains = createDocWriters({ schema: await schema() });
    if (Object.keys(ateliers).length > avant) pont = null;
  };
  /* 🛒 LOT 435 — un livre que le personnage déclare et qui VEND ne se monte qu'avec sa marchandise (les mêmes octets partout) : la fiche
     la lit au serveur et repose sa question, avec les lignes des livres apportés que le personnage a déjà prises. */
  const aLire = (message, neufs) => {
    const doc = message.doc, nes = message.neuf && Array.isArray(message.neuf.livres) ? message.neuf.livres.map(coucheDuLivre) : [];
    const declares = new Set([...((doc && doc.build && doc.build.layers) || []).map((c) => c && c.id), ...nes]);
    const vend = neufs.filter((l) => declares.has(coucheDuLivre(l.id))).map((l) => ({ livre: l.id, ...marchandise(l, lignes) })).filter((v) => v.id && !v.goods).map(({ livre, id }) => ({ id, livre }));
    if (!vend.length) return null;
    const prises = new Set(((doc && doc.build && doc.build.choices) || []).map((c) => c && c.ref && c.ref.id).filter(Boolean));
    return [...vend, ...neufs.flatMap((l) => l.lines.filter((x) => x && prises.has(x.id) && !lignes.has(x.id)).map((x) => ({ id: x.id, livre: l.id })))];
  };
  const avecSesLivres = async (message, faire) => {
    await charge(message || {});
    const tenu = await pret();
    for (const l of Array.isArray(message && message.lignes) ? message.lignes : []) if (l && typeof l.id === "string" && l.data && typeof l.data === "object" && !Array.isArray(l.data)) lignes.set(l.id, l.data);
    const neufs = livresBienDits(message && message.livres).filter((l) => !tenu.tient(coucheDuLivre(l.id)) && !apportes.some((a) => a.id === l.id));
    const manque = aLire(message || {}, neufs);
    if (manque) return { manque, refus: MOT_LIGNE_ABSENTE, raison: MOT_LIGNE_ABSENTE };
    const montables = neufs.filter((l) => octetsDe(l, lignes));
    if (montables.length === 0) return faire(tenu);
    apportes = [...apportes, ...montables]; pont = null; engine = null;
    return faire(await pret());
  };
  return { repond: (message) => avecSesLivres(message, (p) => p.repond(message)), pourLesDes: (message) => avecSesLivres(message, (p) => p.pourLesDes(message)) };
}

/* ══ LE RANGEMENT — le `Save` du Manage pour un personnage qu'aucun serveur ne tient ═══════════════════════════════
   ⚖️ Eric, 30/12 : les niveaux quittent le builder, *« pour monter plus haut en niveau il faut aller dans l'expert »*. Le
   personnage créé sans table ni compte ne vit que dans la mémoire de l'appareil ; sans ce geste il resterait au niveau 1.
   ⛔ ON NE FAIT NAÎTRE PERSONNE ICI : seul un personnage que l'appareil tient DÉJÀ se range (`absent` → refus). La fiche
      ne s'en sert donc jamais pour verser dans cette mémoire un personnage tenu par une campagne ou un compte.
   ⛔ LA RÉVISION EST EXIGÉE, celle que la fiche a lue en ouvrant le personnage : changé entre-temps dans une autre fenêtre
      (le builder, un autre onglet), RIEN n'est écrit et on le dit. C'est la loi de l'organe (`ecrire(texte, {revision})`).
   ⭐ LE TEXTE EST CELUI DU MOTEUR (`canonicalText`) : les octets rangés sont ceux que le builder rangerait lui-même.
   ⭐ UN SAVE GARDE UNE VERSION DATÉE (`garder`), comme le Save du builder : le chemin du retour.
   ⛔ AUCUNE RÈGLE ICI NON PLUS : le document n'est ni re-dérivé ni corrigé. Le juge reste `lireLeFichier`, dans l'organe.
   @param {{stockage: ReturnType<typeof creerStockage>, maintenant?: () => string}} p
   @returns {{range: (demande: {doc: object, revision: string|null}) => Promise<{range: object}>}} */
export function creerLeRangement({ stockage, maintenant = () => "" }) {
  const non = (raison, plus = {}) => ({ range: { ok: false, ...plus, raison } });
  return {
    async range(demande) {
      const doc = demande && demande.doc;
      if (!doc || typeof doc !== "object" || Array.isArray(doc) || typeof doc.id !== "string" || doc.id === "") return non("this character has no id");
      if (!Object.prototype.hasOwnProperty.call(demande, "revision") || (demande.revision !== null && typeof demande.revision !== "string")) return non("the write did not say which version it replaces");
      const tenu = await stockage.lire(doc.id);
      if (tenu.etat === "absent") return non(MOT_RANGE_ABSENT);
      if (tenu.etat !== "lu") return non(tenu.raison || "this device could not read its copy");
      const quand = maintenant();
      const ecrit = await stockage.ecrire(canonicalText(typeof doc.modified === "string" && quand ? { ...doc, modified: quand } : doc), { revision: demande.revision, ...(quand ? { garder: quand } : {}) });
      if (ecrit.ok === true) return { range: { ok: true, revision: ecrit.revision } };
      if (ecrit.conflit === true) return non(MOT_RANGE_AILLEURS, { conflit: true, revision: ecrit.revision });
      return non(ecrit.raison || "this device refused to store it");
    }
  };
}

/* ══ LE CÂBLAGE — dans la page `creation-pont.html`, ouverte en coulisse par la fiche ═══════════════════════════════
   ⭐ LES LIVRES DE LA TABLE que l'appareil garde se montent comme au builder (lot 408) : sans eux, le personnage d'une
   campagne qui en ouvre déclare une couche que cette page n'aurait pas, et tout finirait en `refus`.
   ⛔ MÊME ORIGINE SEULEMENT : les lignes d'un livre ouvert par le MJ ne se disent pas à une page d'ailleurs (le `postMessage`
      nomme toujours cette origine pour cible, et un message venu d'une autre est écarté). */
export async function servirLaCreation(fenetre) {
  const lignes = new Map();
  const duRayon = async () => {
    let livres = [];
    try { livres = await lireLesLivresDeLaTable(baseIndexedDb(fenetre.indexedDB)); } catch (_) { livres = []; }
    for (const l of livres) for (const [id, data] of Object.entries(l.lignes || {})) if (!lignes.has(id)) lignes.set(id, data);
    return livres;
  };
  const octets = new Map();   // les couches lues, gardées : le moteur redémarre quand la fiche apporte un livre
  const demarre = (apportes) => bootEngine({ octets, livresDeLaTable: async () => livresAMonter(await duRayon(), apportes, lignes), completer: (verbs) => avecLesLignes(verbs, lignes) });
  /* 🔴 ON NE SE RECONNAÎT PAS À `e.source`. Sous WebKit (Safari, l'iPad d'Eric), la `source` d'un message posté depuis la
     suite d'une promesse ou d'un minuteur est la fenêtre de la FICHE, pas celle-ci : la fiche, qui n'écoutait que son cadre,
     écartait la réponse et restait sur « Reading the builder's rules… » (trouvé au moteur de Safari le 29/12, le jour où les
     réponses sont devenues asynchrones). On se reconnaît donc à trois choses : la MÊME ORIGINE, la marque `fh: "creation"`, et
     le JETON que la fiche tire au sort, met dans l'adresse de cette page (`#…`) et que chaque message porte, dans les deux sens. */
  const jeton = fenetre.location.hash.slice(1);
  const dit = (plus) => fenetre.parent.postMessage({ fh: "creation", jeton, ...plus }, fenetre.location.origin);
  const pont = creerLePontDeLaPage({ demarre, lignes });
  /* le rangement n'attend pas le moteur : il ne dérive rien. ISO 8601 UTC à la seconde, comme `modified` partout. */
  const rangement = creerLeRangement({ stockage: creerStockage(adaptateurAppareil(baseIndexedDb(fenetre.indexedDB))), maintenant: () => new Date().toISOString().replace(/\.\d+Z$/, "Z") });
  /* le moteur se monte une première fois avant de se dire prêt : la fiche sait tout de suite si les règles se chargent */
  try { await pont.repond({ doc: null }); } catch (e) {
    dit({ n: 0, refus: `The builder's rules could not be loaded: ${e && e.message ? e.message : e}` }); return;
  }
  /* une question à la fois, dans l'ordre : un redémarrage du moteur ne doit pas croiser la question suivante */
  let file = Promise.resolve();
  /* L'ÉCRAN DES DÉS attend le joueur, sans limite : il ne tient donc pas la file, seule la lecture du personnage y passe.
     ⛔ Un seul à la fois : en rouvrir un referme l'autre, qui répond `annule`. Son module se charge à la première ouverture. */
  let ouvert = null, demande = 0;
  const fermerLesDes = () => { demande += 1; if (ouvert) ouvert.fermer(); ouvert = null; };
  const montrer = async (des) => {
    fermerLesDes();
    const mienne = demande, lu = file.then(() => pont.pourLesDes(des));
    file = lu.catch(() => {});
    const atelier = await lu;
    if (atelier.raison) return atelier;
    const { montrerLesDes } = await import("./creation-des.mjs?v=981");
    if (mienne !== demande) return { annule: true };
    const ecran = await montrerLesDes(atelier);
    if (mienne !== demande) { ecran.fermer(); return { annule: true }; }
    ouvert = ecran;
    const fini = await ecran.fin;
    if (ouvert === ecran) ouvert = null;
    return fini;
  };
  fenetre.addEventListener("message", (e) => {
    if (e.origin !== fenetre.location.origin || !e.data || e.data.fh !== "creation" || e.data.jeton !== jeton) return;
    const message = e.data;
    if (message.des) {
      if (message.des.ferme) { fermerLesDes(); dit({ n: message.n, des: { ferme: true } }); return; }
      montrer(message.des).catch((x) => ({ raison: `The dice could not be opened: ${x && x.message ? x.message : x}` })).then((des) => dit({ n: message.n, des }));
      return;
    }
    file = file.then(() => (message.range ? rangement.range(message.range) : pont.repond(message))).then((reponse) => reponse, (x) => ({ mot: `This did not work: ${x && x.message ? x.message : x}` })).then((reponse) => dit({ n: message.n, ...reponse }));
  });
  dit({ n: 0, pret: true });
}
if (typeof window !== "undefined" && window.parent !== window && /creation-pont\.html$/.test(window.location.pathname)) servirLaCreation(window);
