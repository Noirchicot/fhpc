/* ══ L'ORGANE DE GLISSER-DÉPOSER — lot 79, étape 2 ═══════════════════════
   📐 Croquis C (Wizard, 2ᵉ écran), et la consigne d'Eric du 2026-08-16 :
   *« on va tester le drag on verra »*, puis *« le tap sera peut-être plus
   approprié sur desktop, on peut construire les 2 en même temps »*.

   ⭐ DEUX GESTES, UNE SEULE SÉLECTION. Le même jeton se **tape** (il tombe
   dans le premier créneau libre) ou se **glisse** (il tombe dans le créneau
   visé). Ce n'est pas une redondance : le glisser désigne SA case, le tap
   laisse l'écran choisir — et sur un SE, viser une case de 44 px avec le
   pouce coûte plus cher que sur un trackpad.

   ⛔ PAS L'API HTML5 (`draggable`, `dragstart`), ET C'EST LA RAISON D'ÊTRE DE
   CE FICHIER : elle ne fonctionne pas sur Safari iOS, c'est-à-dire sur
   l'appareil où Eric teste. Tout passe par les ÉVÉNEMENTS POINTEUR, qui
   couvrent souris, doigt et stylet du même code.

   🔴 CE QUI DÉPARTAGE LE TAP DU GLISSER EST UNE DISTANCE, PAS UNE CIBLE.
   Le croquis pose les deux gestes sur le MÊME jeton (*« Tap on cantrip for
   info. Drag and drop to select »*) : on ne peut donc pas les séparer par
   l'endroit touché. Sous `SEUIL_GLISSER` px de déplacement, c'est un tap ;
   au-delà, un glisser. Un doigt n'est jamais parfaitement immobile — 6 px
   est le seuil qui laisse passer un tap tremblé sans déclencher de fantôme.

   ⛔ AUCUNE RÈGLE DE JEU ICI, comme partout : ce fichier reçoit des créneaux
   déjà calculés par le carnet et rend des actions. Il ne sait pas ce qu'est
   une compétence. */

import { pageDeListe, LISTE_PAR_PAGE } from "./normes.mjs?v=984";
/* Le mot d'un refus vient de LA table, jamais d'une reformulation locale. */
import { motDuVerrou as refusalWord } from "./skills-step.mjs?v=984";
import { swapContent } from "./socle.mjs?v=984";
/* Le facteur du zoom, mesuré sur `.app` — le fantôme y est monté, donc son
   `translate` est peint à l'échelle et les coordonnées du doigt ne le sont
   pas. Voir `fantomeSuivre`. */
import { facteurZoomCourant } from "./echelle.mjs?v=984";
import { rangesParNom } from "./interrupteurs.mjs?v=984";

/* ══ OÙ EN EST CHAQUE VIVIER — la mémoire de page ════════════════════════
   🔴 ELLE EST AU MODULE, ET C'EST OBLIGÉ. `shell.mjs` répond à toute action
   par un `refresh()` qui reconstruit la carte entière : un numéro de page
   gardé dans la fermeture de `renderChoixGlisses` retomberait à zéro au
   premier sort posé. Le joueur serait renvoyé page 1 à chaque choix, sur la
   liste même où il en fait quinze.
   ⭐ MÊME PRÉCÉDENT QU'AU TAMBOUR (`positionDuTambour`, equipment-step), et
   même clef qu'ailleurs dans le dépôt : le CHEMIN du premier créneau
   (`class.prepared[0]`, `species.lineage`…). Deux viviers de deux écrans ne
   partagent jamais un chemin.
   ⛔ ET ELLE N'ENTRE PAS DANS LE DOCUMENT : une page regardée n'est pas une
   décision de personnage. Elle meurt avec l'onglet, comme la position du
   tambour. */
const pageDuVivier = new Map();

/* ══ CE QU'ON CHERCHE DANS CHAQUE VIVIER — lot 426 ═══════════════════════
   Eric, 31/12, devant les 39 dons d'origine sur trois pages : *« outil de
   recherche au dessus pour filtrer les feats serait bien »*.
   ⭐ MÊME LOI QUE LA PAGE, MÊME CLEF : le mot cherché vit au module, sous le
   chemin du premier créneau — un don posé repeint la carte entière, et le
   joueur ne retape pas son mot à chaque choix. ⛔ Il n'entre pas dans le
   document : un mot cherché n'est pas une décision de personnage. */
const filtreDuVivier = new Map();
/** Une rangée d'un vivier paginé : trois jetons (listes.css borne la rangée à trois cases). */
const RANGEE_DU_VIVIER_PAGINE = 3;
/** Sans casse ni accent : « elfe » trouve « Elfe », « ame » trouve « Âme ». */
const sansCasse = (mot) => String(mot || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/* ══ 🔴 L'INCIDENT DU 22/08 — LA CAPTURE MANGEAIT LE DÉFILEMENT ══════════
   Eric, sur son iPhone, page rechargée : *« défilement vertical toujours
   bloqué »*. Une liste d'objets qui défile, dont chaque ligne est un jeton :
   le doigt ne pouvait plus la parcourir.

   🔴 LA CAUSE ÉTAIT ICI, ET ELLE NE SE VOYAIT PAS. `setPointerCapture` était
   pris dans le gestionnaire d'APPUI, sans condition — avant le seuil de 6 px,
   avant toute décision. Or capturer un pointeur sur iOS ANNULE le défilement
   natif pour ce geste : le navigateur rend le pointeur à l'élément et cesse de
   faire défiler. `touch-action: pan-y` n'avait jamais sa chance, quoi qu'en
   déclare la feuille.

   ⭐ LA LEÇON, ET ELLE EST DANS CE FICHIER DEPUIS LE DÉBUT : **deux mécanismes
   bloquaient le défilement, un seul avait été rendu conditionnel.** Le
   `preventDefault` de `retenir` ne mord qu'une fois le jeton soulevé, et son
   commentaire le dit en toutes lettres — *« tant que le jeton dort, le doigt
   défile »*. La capture, elle, mordait dès l'appui. On avait donc pensé à la
   moitié du problème, et écrit la moitié de la parade.

   📌 POURQUOI PERSONNE NE L'AVAIT VU : les cinq écrans qui emploient cet organe
   (Abilities, Concept, Class, Inheritance, Species) posent leurs jetons sur des
   surfaces QUI NE DÉFILENT PAS — elles assument `touch-action: none`. `R.list`
   est la première où il faut pouvoir faire les deux, et c'est elle qui a
   révélé un défaut vieux de trois lots.
   ⭐ LA RÈGLE QU'ON EN TIRE : tout ce qui prive le navigateur d'un geste doit
   être conditionné au moment où l'organe DÉCIDE, jamais au moment où il
   observe. Observer est gratuit ; décider ne l'est pas. */

const SEUIL_GLISSER = 6;

/* ══ 🧊 LE MAINTIEN A ÉTÉ RETIRÉ — Eric, 2026-08-20 ══════════════════════
   *« Le glisser partout ! »* · *« Il ne faut plus d'ascenseurs couplés avec
   des actions drag and drop. »*

   CE QUE C'ÉTAIT : dans la grille des sorts, le jeton portait
   `touch-action: pan-y` et ne se soulevait qu'après 350 ms d'appui immobile.
   Ce péage n'a JAMAIS eu d'autre cause que l'ascenseur de la grille : les
   quinze cases pavaient une fenêtre défilante, un `touch-action: none` l'aurait
   rendue indéfilable au doigt, donc il fallait départager les deux gestes par
   le TEMPS.

   ⭐ EN SUPPRIMANT L'ASCENSEUR, ON SUPPRIME LA CAUSE. La grille défile
   maintenant avec la page, comme tout le reste ; plus rien ne dispute le geste
   au glisser, donc plus rien à départager. Le jeton reprend
   `touch-action: none` et se soulève d'emblée — le MÊME geste que dans Species,
   ce qu'Eric demandait par « le glisser partout ».
   📌 Et le tap continue de poser dans le premier créneau libre : le chemin
   court n'a jamais dépendu du maintien. */

/* ══ L'ABRÉGÉ D'UNE CASE — Eric, 2026-08-19 ═══════════════════════════════
   *« Pour qu'un écran 360 puisse contenir 3 boutons en largeur. Si le mot est
   trop [long], on réduit la taille avec des abréviations. »* Et, la minute
   d'avant : *« si une manière d'écrire le texte stabilise sa forme, il faut la
   trouver. »* La réponse est donc dans le MOT, pas dans la mise en page : ni
   corps rapetissé, ni césure, ni rognage.

   📌 LE CALCUL EXISTAIT DÉJÀ, et Eric a dû me le rappeler — *« tout ce calcul
   avait été fait, tu dois avoir ces choix notés quelque part »*. Deux traces :
   · `shell.css`, lot 79 étape 4 : *« à 375 px, quatre créneaux en ligne font
     74 px chacun, où Prestidigitation ne tient À AUCUN CORPS »* ;
   · le chantier v1 (vault, `FHPCv1 dice tray`) : les outils sont abrégés par
     une **RÈGLE MÉCANIQUE, PAS UN CHAMP À REMPLIR**, et *« deux abréviations
     cassent »*.

   🔴 D'OÙ UNE RÈGLE, ET SURTOUT PAS UNE TABLE. Mon premier jet listait trois
   noms à la main — exactement le « champ à remplir » que la doctrine de la v1
   refuse : une liste se périme au premier sort ajouté, et personne ne sait
   qu'elle existe. La règle, elle, vaut pour ce qui n'est pas encore écrit.

   📏 LE SEUIL SE DÉDUIT DU CORPS — il n'est pas un nombre en soi. La case fait
   87 px, dont **77** pour le mot (mesuré : 87 − 8 de rembourrage − 2 de
   liseré). Le corps décide du reste.

   🔴 REDÉRIVÉ LE 2026-08-26, PARCE QUE LE CORPS A CHANGÉ. Eric a tranché le
   jeton à **T1** (*« 13 T1 on aura moins d'enmerdes on jugera apres coup »*).
   Le seuil de **10** ci-dessous avait été déduit de `--t2` — le laisser aurait
   été garder une conséquence après avoir retiré sa cause, et abréger
   « Prestidigitation » alors qu'il tient désormais ENTIER.

   ┌ mesuré au navigateur, dans la case réelle, sur les 77 px utiles ──────┐
   │ mot                    car.   à T2      à T1                          │
   │ Prestidigitation ....... 16   85 ⛔     **73 ✅**  ← le mot-témoin     │
   │ d'invulnérabilité ...... 17   90 ⛔      77 ✅  (pile sur la limite)   │
   │ caractéristique ........ 15   85 ⛔      72 ✅                         │
   │ Invulnerability ........ 15   79 ⛔      67 ✅                         │
   │ Leatherworker's ........ 15   91 ⛔      78 ⛔                         │
   │ supplémentaires ........ 15   94 ⛔      80 ⛔                         │
   └───────────────────────────────────────────────────────────────────────┘

   ➡️ **`ABREGE_MAX` passe de 10 à 16**, et le nombre se lit sur la ligne du
   mot-témoin : à T1 « Prestidigitation », 16 caractères sans une seule espace
   où se couper, pèse 73 des 77 px. Il ne doit PAS être abrégé — c'est
   exactement le bénéfice qu'Eric achetait en descendant d'un barreau.

   ⭐ CE QUE ÇA CHANGE, COMPTÉ SUR LE CORPUS RÉEL (3 831 mots distincts des
   couches, `layers/*.layer.json`) :
       seuil 10, à T2 ... **435** mots abrégés (122 anglais · 317 français)
       seuil 16, à T1 ... **3** mots abrégés (**0 anglais** · 3 français)
   ⭐⭐ *« On aura moins d'emmerdes »* : 435 → 3, et zéro en anglais, la langue
   par défaut du Seuil. La mesure dit ce qu'il avait prévu.

   ⚠️ 15 OU 16 ? LE SEUL ARBITRAGE DE CE LOT, ET IL EST DIT PLUTÔT QUE MASQUÉ.
   La méthode du 19/08 prenait « un cran sous le dernier qui passe », ce qui
   donnerait 15 ici. ⛔ Mais 15 abrégerait « Prestidigitation » (16 car.), donc
   annulerait la raison même du passage à T1. **16 est retenu parce qu'il sert
   la raison d'Eric ; un mot de lui le renverse.**

   🔴 ET LA LIMITE DE LA MÉTHODE, MESURÉE, PARCE QU'ELLE NE SE VOIT PAS :
   **un compte de caractères n'est pas une largeur.** « supplémentaires » fait
   15 caractères et 80 px — il SORT ; « Prestidigitation » en fait 16 et 73 —
   il TIENT. Aucun seuil en caractères ne peut séparer ces deux-là. Le repli
   (`overflow-wrap: break-word`, shell.css) rattrape le cas : le mot se coupe
   au lieu de sortir de sa case, et la case garde ses 48 px — vérifié sur les
   neuf pires mots du corpus, aux deux corps. ⏳ Mesurer le mot au lieu de le
   compter demanderait une mesure au rendu ; personne ne l'a demandée.

   ⛔ ET SEULEMENT LE MOT QUI DÉPASSE. « Shocking Grasp » a une espace où se
   couper : la ligne se replie, les deux mots restent entiers. Abréger ce qui
   tient déjà, ce serait la deuxième abréviation qui casse.
   ⚠️ ÇA NE VAUT QUE DANS LA CASE. Le panneau d'info, le bilan et la fiche
   reçoivent le nom ENTIER : ils ont la place, et c'est là qu'on lit vraiment.
   L'abrégé est une contrainte de vitrine, pas une renomination. */
const ABREGE_MAX = 16;
/* ⭐ EXPORTÉ POUR ÊTRE MESURABLE, et c'est la loi du dépôt (« on teste la
   fonction, pas la page ») : la règle d'abrégé est de l'arithmétique de
   chaîne — elle se vérifie sur le mot-témoin sans un nœud de DOM.
   `tests/jeton-corps.test.mjs` la tient. */
export function abrege(mot) {
  return String(mot == null ? "" : mot)
    .split(" ")
    .map((m) => (m.length > ABREGE_MAX ? `${m.slice(0, ABREGE_MAX - 1)}.` : m))
    .join(" ");
}

function el(tag, className, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children || []) node.append(child);
  return node;
}
function text(value) { return document.createTextNode(String(value)); }

/** UN CHEVRON DE PAGINATION — le MÊME objet qu'au tambour, pas un cousin.
 *  🔴 NORMES.md §6 : *« un seul objet, deux rôles … ⛔ Ne pas en fabriquer
 *  deux »*. On reprend donc les classes d'Équipement telles quelles
 *  (`grille-fleche`, dans une `grille-gouttiere`, sous elle un
 *  `grille-compte`) : le dessin, la cible tactile `--touch` et l'encre
 *  discrète sont déjà décidés là-bas, et les redéclarer serait deux réglages
 *  à tenir d'accord. */
function chevron(signe, annonce, onClick) {
  const b = el("button", "grille-fleche", [text(signe)]);
  b.type = "button";
  b.setAttribute("aria-label", annonce);
  b.addEventListener("click", onClick);
  return b;
}

/* ⛔ IL N'Y A PAS DE FANTÔME QUI SUIT LE DOIGT, ET C'EST UN GARDE QUI L'A
   DÉCIDÉ. La première écriture en posait un — une pastille flottante placée à
   chaque image par `element.style.left/top`. Le garde 7 des jetons interdit le
   style EN LIGNE dans tout `ui/` (« le décor va dans la feuille : un style en
   ligne échappe aux jetons, aux voiles et aux thèmes »), et son attaque montre
   que même `setProperty("--x", …)` est refusé : l'exception du moteur de dés
   n'est pas une porte dérobée.
   ⭐ CE QU'ON PERD EST PLUS PETIT QU'IL N'Y PARAÎT : sous un pouce, un fantôme
   est de toute façon caché par le doigt. Le retour visuel qui compte est
   ailleurs — le jeton pâlit (`data-glisse`), et le créneau SOUS le doigt
   s'allume (`data-vise`). Les deux sont des attributs, donc de la feuille.
   ⏳ Si Eric juge le geste trop sec à l'usage, le fantôme se rediscutera avec
   une exception ARGUMENTÉE au garde — pas en le contournant. */

/** Le créneau sous le POINT VISÉ, ou `null`. ⚠️ `elementFromPoint` et non une
 *  comparaison de rectangles : les créneaux peuvent défiler avec la scène, et
 *  un rectangle mémorisé au début du geste mentirait dès le premier pixel. */
function creneauSous(x, y) {
  if (typeof document.elementFromPoint !== "function") return null;
  const cible = document.elementFromPoint(x, y);
  return cible && typeof cible.closest === "function" ? cible.closest("[data-creneau]") : null;
}

/* ══ 🧲 L'AIMANT — lot 417, Eric, 30/12 : *« Drag and drop de qualité au niveau des dés, la sélection de destination de drag and
   drop pourrie au choix des dés »*.
   📏 MESURÉ LE 30/12 (390 × 844, 4d6, au doigt et à la souris) : six colonnes de 54 × 96 séparées de 8 px. Un dé lâché ENTRE deux
   colonnes, 12 px au-dessus d'une ou 14 px dessous ne visait RIEN (`data-vise` vide) et repartait au podium, sans un mot. Et rien
   ne disait laquelle des six colonnes allumées allait le recevoir.
   ⭐ CE QUE L'AIMANT FAIT : quand le point visé ne touche aucun créneau, le geste prend le créneau LE PLUS PROCHE parmi ceux que
   l'écran désigne (`vers`), s'il est à moins de `rayon` blg. ⛔ Il ne passe jamais devant un créneau réellement touché (le podium
   reste le podium), ni dans l'autre moitié d'un double écran. ⛔ Sans l'option, pas un octet du geste ne change.
   ⛔ PAS DE RECTANGLE MÉMORISÉ (la loi de `creneauSous`) : les boîtes sont relues à chaque mouvement. */
export function creneauProche(x, y, aimant, jeton) {
  const racine = (jeton && typeof jeton.closest === "function" && (jeton.closest("[data-demi-ecran]") || jeton.closest(".app"))) || document;
  if (!racine || typeof racine.querySelectorAll !== "function") return null;
  const limite = (Number(aimant.rayon) || 0) * (facteurZoomCourant() || 1);
  let mieux = null, court = Infinity;
  for (const c of racine.querySelectorAll("[data-creneau]")) {
    if (aimant.vers && !aimant.vers(c)) continue;
    let r = null;
    try { r = c.getBoundingClientRect(); } catch (_) { r = null; }
    if (!r || !(r.width > 0) || !(r.height > 0)) continue;
    const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (d < court) { court = d; mieux = c; }
  }
  return mieux && court <= limite ? mieux : null;
}

/* ══ 🪟 LA PAGE VOISINE — lot 307, 2026-09-27 ═════════════════════════════════
   ⚖️ Eric, 26/09 : *« Si on est en double screen le drop du token dans un collecteur de la
   page voisine. Génère un popup. Varie en fonction »*.
   ⭐ `creneauSous` cherche DÉJÀ sur tout le document : entre deux pages montées côte à côte,
   un jeton de gauche vise donc sans rien de neuf un créneau de droite. 🔴 CE QUI MANQUAIT
   EST L'INVERSE — le lui INTERDIRE par défaut. Un `onDepot` reçoit le NOM d'un créneau, et
   deux pages ont des noms communs (`collecteur` vit à Gear, au sac, à X5) : sans cette porte,
   un jeton de Wares lâché sur le collecteur de Gear aurait déposé comme sur le SIEN.
   ⭐ LA LOI, EN UNE PHRASE : un créneau d'une AUTRE moitié d'écran (`data-demi-ecran`)
   n'atteint jamais `onDepot`. Il n'est une cible que s'il se DÉCLARE receveur
   (`data-recoit-voisin`) ET que le jeton sait quoi en faire (`onDepotVoisin`) — sinon il
   n'existe pas pour ce geste : il ne s'allume pas, et le lâcher y vaut un lâcher dans le vide.
   ⛔ EN VUE SIMPLE AUCUN NŒUD NE PORTE `data-demi-ecran` : la fonction rend `false` et le
   geste est, octet pour octet, celui d'avant. */
function moitieDe(n) {
  return n && typeof n.closest === "function" ? n.closest("[data-demi-ecran]") : null;
}
/** 🛒 LOT 441 — LA PAGE VOISINE ENTIÈRE, sous le point. ⚖️ Eric, 02/01 : *« Le drag de wares à ailleurs doit être possible »*. 📏 Un objet lâché
 *  sur une case prise, entre deux cases ou sur le titre de la page voisine repartait sans un mot. ⭐ Une page qui se déclare
 *  (`data-recoit-page`) le prend alors, pour le geste qui sait la servir (`pageVoisine`). ⛔ Une case libre visée passe toujours devant. */
function pageVoisineSous(jeton, x, y) {
  const n = typeof document.elementFromPoint === "function" ? document.elementFromPoint(x, y) : null;
  const m = moitieDe(n);
  return m && m.dataset.recoitPage === "true" && estUnCreneauVoisin(jeton, m) ? m : null;
}
export function estUnCreneauVoisin(jeton, creneau) {
  const a = moitieDe(jeton);
  const b = moitieDe(creneau);
  return Boolean(a && b && a !== b);
}

/** ARME UN JETON pour les deux gestes.
 *  `onTap()` — relâché sans avoir bougé ; `onDepot(cheminDuCreneau)` — relâché
 *  sur un créneau. Un glisser relâché dans le vide ne fait RIEN, et c'est
 *  volontaire : annuler doit être possible en cours de geste.
 *
 *
 *  ⭐ EXPORTÉE AU LOT 79 (les dés) — LE GESTE EST UN, LES ÉCRANS SONT DEUX.
 *  Le plateau d'Abilities (croquis B, « DRAG AND DROP » entre les six dés
 *  gardés et les six caractéristiques) n'a ni chemins de plan ni actions du
 *  carnet : il pose `assignAbilityRoll`. Il ne peut donc pas emprunter
 *  `renderChoixGlisses` — mais il DOIT emprunter le geste, sans quoi il en
 *  existerait deux, qui divergeraient (la loi que `popup.mjs` énonce pour la
 *  fermeture : « à coder UNE fois, pas trois »). Ce qui se partage est le
 *  seuil, le ciblage et la visée ; la FORME reste à
 *  chaque écran. */
/* ══ LES TROIS RAPPELS DU FANTÔME — ajoutés le 2026-08-16 ════════════════
   Eric, en voyant le geste : *« je veux voir l'image du dé qui se déplace »*.
   Le lot 79 avait volontairement refusé le fantôme (voir la note plus haut) :
   il aurait fallu poser une position à chaque image, donc un style EN LIGNE,
   que le garde 7 des jetons interdit dans tout `ui/`.

   ⭐ CE QUE CES TROIS RAPPELS CHANGENT : l'organe ne DESSINE toujours rien —
   il DIT quand le jeton se lève, où va le doigt, et quand il se pose. Qui
   veut un fantôme le dessine chez lui, et c'est à cet écran-là d'argumenter
   son exception au garde, pas à l'organe partagé.
   ⛔ Ils sont facultatifs : sans eux, pas un octet ne change de comportement,
   et les douze cas du garde le prouvent. */

/* ══ LE QUATRIÈME RAPPEL — `viseur`, et il ne peint RIEN ══════════════════
   Eric, 2026-08-16 (le soir) : *« le fantôme du dé doit apparaître au-dessus
   et à gauche de mon doigt. Et c'est ce même fantôme que je dois placer dans
   la cible, pas mon doigt »*.

   🔴 LA SECONDE PHRASE EST LA VRAIE DEMANDE, et elle ne se règle pas dans la
   feuille. Décaler le fantôme est une affaire de peinture ; mais tant que
   `elementFromPoint` interroge le DOIGT, le joueur poserait son dé sur une
   cible pendant que le geste en désignerait une autre, 40 px plus bas à
   droite. Un décor qui ment sur ce qu'il fait est pire que pas de décor.

   ⭐ CE QUE `viseur` EST, ET CE QU'IL N'EST PAS. Il ne dit pas « où est le
   fantôme » — l'organe ignore toujours qu'il existe un fantôme, et c'est la
   loi de ce fichier. Il répond à une question que l'organe se pose déjà :
   **où ce geste vise-t-il ?** Par défaut, là où le doigt touche ; un écran
   qui déporte son fantôme répond autrement. Le seuil, le maintien et le
   la visée, eux, continuent de se mesurer AU DOIGT — c'est le doigt qui
   bouge, pas la visée.
   ⚠️ CONSÉQUENCE À CONNAÎTRE : un point visé qui sort de la fenêtre (bord
   haut ou gauche) ne rencontre plus rien, et `elementFromPoint` rend `null`.
   Une bande de la largeur du décalage devient donc invisable en haut à
   gauche de l'écran. Aucun de nos créneaux n'y vit — le collecteur est en
   bas — mais un écran qui en mettrait un là le paierait sans message. */
/* ══ 🔴 L'INCIDENT DU 13/09 — « POURQUOI LE DRAG AND DROP BLOQUE UN COUP SUR
   DEUX ! » ════════════════════════════════════════════════════════════════
   Eric, avec sa capture : un `+1` figé EN TRAVERS du collecteur DELVE, et sa
   précision — *« il reste bloqué là où tu le vois »*. Rien de posé, un fantôme
   qui ne s'en va plus.

   🔴 LA CAUSE, ET ELLE TENAIT EN UNE LIGNE : **le geste était écouté sur le
   jeton qu'il déplace.** `pointermove`, `pointerup`, `pointercancel` et
   `touchmove` étaient posés sur `jeton`, et la capture du pointeur était prise
   sur lui au 6ᵉ pixel. Si un re-rendu retire ce jeton du DOM en plein geste —
   et `shell.mjs` répond à TOUTE action par un `refresh()` qui reconstruit la
   carte entière — le navigateur rend la capture, les événements cessent
   d'arriver, et le relâchement ne revient JAMAIS :
     · les écouteurs ne sont pas retirés ;
     · `onPoser()` n'est pas appelé → **le fantôme reste figé à l'écran** ;
     · `onDepot()` non plus → **rien n'est déposé**.
   ⚠️ Aucun symptôme, aucune erreur en console : le geste meurt en silence.

   ⭐ LA RÉPARATION EST UN DÉPLACEMENT, PAS UN RATTRAPAGE. Eric, règle debout :
   *« réécris plutôt que faire des pirouettes »* — ⛔ donc ni `try/catch` ni
   minuteur de secours, qui ne feraient qu'enterrer le silence sous un second
   silence. **Le geste vit AU-DESSUS du jeton** : il s'écoute sur le `document`,
   qui ne peut pas quitter le DOM. Le jeton ne garde que ce qui le concerne
   vraiment — l'appui qui le choisit, et la perte de capture qui le tue.

   📏 MESURÉ (banc Playwright, écran `class.skillBudget`, 3 prix · 7 collecteurs) :
     · 12 glissers calmes (420 ms) ... 12/12 posés, 0 fantôme — AVANT comme APRÈS
     · 12 glissers rapides (30 ms) ... 12/12 posés, 0 fantôme — AVANT comme APRÈS
     · jeton retiré en plein geste ... AVANT ⛔ fantôme resté, rien posé
                                       APRÈS ✅ fantôme rangé, geste fini
   ⚔️ ET LE DÉCLENCHEUR A UN NOM — MESURÉ LE 13/09, PAS SUPPOSÉ. Le mandat le
   donnait pour inconnu ; il ne l'est plus. `shell.mjs` finit par
   `window.addEventListener("resize", surRedimensionnement)`, et
   `surRedimensionnement()` appelle `refresh()`, qui fait
   `swapContent(frame.stage, …)` : **tout l'écran est refait, jetons compris**.
   Un `resize` n'a besoin d'aucune action du joueur — sur iOS, la barre d'URL
   qui se replie en émet un toute seule, au milieu d'un geste. C'est un
   événement que l'appareil produit tout seul, par intermittence : *« un coup
   sur deux »*.
   📏 BANC `banc-resize.mjs`, 40 px de hauteur en moins en plein glisser :
     · AVANT ... le nœud tenu quitte le document · ⛔ fantôme resté, rien posé
     · APRÈS ... le nœud tenu quitte le document · ✅ fantôme rangé, ✅ posé
   ⏳ ⛔ ET ON NE LE RÉPARE PAS ICI, C'EST UN AUTRE LOT : faire survivre les
   jetons à un `resize` est une question de RENDU (pourquoi tout l'écran est-il
   refait quand seule la hauteur change ?), pas une question de geste. Ce lot
   rend le geste indifférent à la réponse. */

/* ⭐ L'ANCRE DU GESTE — celle qui ne peut pas disparaître.
   `document` et pas `window` : c'est la racine que le stub des tests fournit,
   donc le MÊME chemin est éprouvé au banc et hors navigateur. Un geste dont
   l'ancre diffère selon l'endroit où on le mesure n'est pas mesuré. */
function ancreDuGeste() { return document; }

/* ══ ⚠️ UN SEUL GESTE À LA FOIS, ET IL SE NOMME ══════════════════════════
   Tant que les écouteurs vivaient sur le jeton, deux doigts sur deux jetons
   étaient deux gestes séparés par construction. Sur une ancre PARTAGÉE, ils
   se croiseraient : le second `pointerdown` poserait un second jeu d'écouteurs
   sur le même `document`, et les deux liraient les mêmes `pointermove`.
   ⭐ D'où un billet unique, au module — la même loi que `pageDuVivier` plus
   haut : ce qui est partagé se tient au module, pas dans une fermeture. */
let gesteVivant = null;

/* ══ 🖐️ ARMER PUIS POSER — la grammaire du geste, lot 340 (Eric, 28/09) ═══════════════════
   ⚖️ NORMES `geste-armer-puis-poser` : *« à la souris, comme au doigt. clic gauche = illumine liseré
   bleu le token ciblé et toutes les destinations possibles, clic gauche tap sur destination, le token se
   déplace. appui long, quand le token est déplaçable, petit halo fait un flash. destinations possibles
   deviennent bleues, drag ou tap sur destination, le token se déplace. tap ou clic droit souris sur token
   popup ou fiche dépendamment du token. »* — et ses sept réponses (1a 2a 3a 4a 5b 6b 7 partout).
   ⭐ UN SEUL OBJET ARMÉ À LA FOIS (3a), tenu AU MODULE comme `gesteVivant` : ce qui est partagé se tient
   au module. Ses destinations sont celles que le GLISSER du même jeton accepterait — ⛔ jamais une liste
   à part : le clic et le glisser posent au même endroit, par le même `onDepot`/`onDepotVoisin`.
   ⛔ Les attributs ne réutilisent pas `data-arme` (le Cancel rouge, `shell.mjs`) : `data-deplacement` sur
   l'objet, `data-destination` sur ses cibles, `data-flash` pour le halo et le refus. */
let deplacementArme = null;
const DUREE_DU_FLASH_MS = 400;

/** Les destinations possibles d'un jeton : ses créneaux LIBRES (5b) dans sa portée, et les receveurs de la
 *  page voisine qu'il sait servir. `portee` : l'élément où vivent ses créneaux (le bloc d'un vivier) ; par
 *  défaut la moitié d'écran, sinon l'application. */
export function destinationsDe(jeton, { portee, accepte, onDepotVoisin, accepteVoisin } = {}) {
  const doc = (jeton && jeton.ownerDocument) || document;
  const racine = portee
    || (typeof jeton.closest === "function" && (jeton.closest("[data-demi-ecran]") || jeton.closest(".app")))
    || doc;
  /* 🔄 LOT 342 — Eric, 28/09 : « le liseré bleu = destinations possibles / destinations remplies
     potentiellement remplissables par autre chose ». ⭐ Un collecteur REMPLI qui se déclare encore créneau
     (il accepte qu'on le remplace) est une destination ; ⛔ une case occupée qui ne se déclare plus créneau
     (Gear, Pack) n'en est pas une — c'est la donnée qui le dit, pas l'état. */
  const libre = (c) => c && c !== jeton && c.dataset
    && !(typeof jeton.contains === "function" && jeton.contains(c));
  const siens = [...racine.querySelectorAll("[data-creneau]")].filter((c) => libre(c) && (!accepte || accepte(c)));
  const voisins = onDepotVoisin
    ? [...doc.querySelectorAll('[data-recoit-voisin="true"]')]
      .filter((c) => libre(c) && estUnCreneauVoisin(jeton, c) && (!accepteVoisin || accepteVoisin(c)))
    : [];
  return [...new Set([...siens, ...voisins])];
}

function flasher(el, sorte) {
  if (!el || !el.dataset) return;
  el.dataset.flash = sorte;
  setTimeout(() => { if (el.dataset && el.dataset.flash === sorte) delete el.dataset.flash; }, DUREE_DU_FLASH_MS);
}

/** Éteint l'objet armé et ses destinations (2a : re-clic, clic dans le vide, Échap — ou la pose). */
export function eteindreLeDeplacement() {
  const d = deplacementArme;
  if (!d) return;
  deplacementArme = null;
  if (d.jeton && d.jeton.dataset) delete d.jeton.dataset.deplacement;
  for (const x of d.destinations) if (x && x.dataset) delete x.dataset.destination;
  d.doc.removeEventListener("pointerdown", d.surAppui, true);
  d.doc.removeEventListener("keydown", d.surTouche, true);
  if (d.veille) d.veille.disconnect();
}

/** L'objet armé, s'il y en a un (le témoin des bancs). */
export function objetArme() { return deplacementArme ? deplacementArme.jeton : null; }

/* ══ 🖐️ L'OBJET ARMÉ EST UN OBJET, PAS UN NŒUD — lot 361 (ARCHI 35, 29/09) ════════════════════════════
   🔴 LA PANNE, MESURÉE (v912). À Identity, Name encore actif, le premier « armer puis poser » était avalé :
   · À LA SOURIS (Chromium) : `pointerdown` sur « Woman » → le focus quitte Name → `change` → `rename` →
     `refresh()` repeint l'étape (−22 +23 nœuds) → `pointerup` armait l'ANCIEN « Woman », détaché ;
   · AU DOIGT (iPad, Safari) : l'appui long arme le vrai « Woman » ; 1,2 s après le relâché, iOS synthétise le
     `mousedown` du tap → le focus quitte Name → `change` → repeint → le jeton armé est remplacé.
   Dans les deux cas, l'appui suivant trouvait l'objet armé hors du document et désarmait : la pose était
   perdue. ⭐ La grammaire était juste ; c'est l'ARMEMENT qui tenait un nœud, dans un builder qui repeint en
   remplaçant les nœuds. (Le repeint en plein clic, lui, est réparé à sa source : `repeint.mjs`.)
   ⭐ LA LOI : l'armement suit son OBJET. L'appelant DÉCLARE ce qu'est l'objet (`cle`, unique à l'écran : la même
   valeur au même vivier, la même ligne au même organe) ; quand un repeint remplace le nœud, son JUMEAU — le seul
   nœud vivant armé sous la même clé — reprend l'armement.
   ⛔ Jamais par position (« le jeton sous le doigt ») : un nom refusé fait paraître une erreur, tout descend d'une
   ligne, et le doigt désigne un autre objet. ⛔ Deux jumeaux, ou aucun : on ne choisit pas, on désarme.
   ⛔ Sans `cle`, rien ne change : l'objet remplacé se désarme, comme avant ce lot. */
const armeurs = new WeakMap();   // nœud armable → { cle, armer }

/** Le jumeau d'un nœud remplacé : le SEUL nœud vivant armé par l'organe sous la même clé, sinon `null`. */
function jumeauDe(jeton) {
  const lui = armeurs.get(jeton);
  if (!lui || typeof lui.cle !== "string" || lui.cle === "") return null;
  const doc = jeton.ownerDocument || document;
  /* ⛔ un jumeau éteint (`disabled`) n'hérite de rien : son objet est déjà posé ailleurs */
  const vivants = [...doc.querySelectorAll(`[data-${MARQUE_ARME}="true"]`)]
    .filter((n) => n !== jeton && n.isConnected && !n.disabled && armeurs.has(n) && armeurs.get(n).cle === lui.cle);
  return vivants.length === 1 ? vivants[0] : null;
}

/** ARMER L'OBJET que ce nœud montrait : lui s'il est encore là, sinon son jumeau — sinon rien. */
function armerLObjet(jeton, reglages) {
  const vivant = jeton.isConnected ? jeton : jumeauDe(jeton);
  return vivant && armeurs.has(vivant) ? armeurs.get(vivant).armer(reglages) : false;
}

/** Un repeint a-t-il remplacé l'objet armé ? Son jumeau reprend le liseré et les destinations — ⛔ sans flash ni
 *  refus : le joueur n'a rien fait. Sans jumeau, on désarme. */
export function suivreLObjetArme() {
  const d = deplacementArme;
  if (!d || d.jeton.isConnected) return;
  const jumeau = jumeauDe(d.jeton);
  eteindreLeDeplacement();
  if (jumeau) armeurs.get(jumeau).armer({ basculer: false, refus: false, flash: false });
}

/** ARMER : le liseré sur l'objet, le bleu sur ses destinations, et l'écoute du prochain appui.
 *  · `basculer` — un re-clic sur l'objet armé le désarme (2a) ; l'appui long ne bascule pas ;
 *  · `refus` — sans destination, un bref halo rouge (6b) ; pendant un glisser, rien ;
 *  · `flash` — le halo de l'activation (lot 342) ; ⛔ pas quand l'armement ne fait que suivre son objet (lot 361).
 *  @returns {boolean} armé ou non. */
function allumer(jeton, o, poser, { basculer = true, refus = true, flash = true } = {}) {
  const deja = deplacementArme && deplacementArme.jeton === jeton;
  if (deja && !basculer) return true;
  eteindreLeDeplacement();
  if (deja) return false;
  const destinations = destinationsDe(jeton, o);
  if (!destinations.length) { if (refus) flasher(jeton, "refus"); return false; }
  const doc = jeton.ownerDocument || document;
  jeton.dataset.deplacement = "arme";
  /* ⚖️ LOT 342 — « un flash sur le token pour indiquer l'activation du drag » : à CHAQUE activation — le clic
     gauche, l'appui long, le glisser qui part */
  if (flash) flasher(jeton, "halo");
  for (const d of destinations) d.dataset.destination = "oui";
  const etat = { jeton, destinations, doc };
  /* ⭐ LE PROCHAIN APPUI DÉCIDE — en CAPTURE, avant les écouteurs des éléments :
     · sur une destination : c'est une pose (au relâchement, si le pointeur n'a pas glissé) — et l'appui
       ne descend pas jusqu'à elle (un collecteur plein est aussi un objet glissable) ;
     · sur un objet glissable (celui-ci ou un autre) : son propre geste décide — re-clic = désarmer,
       autre objet = il remplace (3a), glisser = il porte ;
     · ailleurs : le vide, on désarme (2a) — et l'appui fait ce qu'il faisait (un bouton reste un bouton). */
  etat.surAppui = (e) => {
    const t = e && e.target;
    /* 🖐️ LOT 361 — un repeint a remplacé l'objet armé : son jumeau reprend, et c'est LUI qui lit cet appui.
       ⛔ Sans jumeau, on désarme, comme avant. */
    if (!jeton.isConnected) {
      suivreLObjetArme();
      if (deplacementArme && deplacementArme !== etat) deplacementArme.surAppui(e);
      return;
    }
    const dest = t && typeof t.closest === "function" ? destinations.find((d) => d === t || (typeof d.contains === "function" && d.contains(t))) : null;
    if (dest) {
      if (typeof e.stopPropagation === "function") e.stopPropagation();
      if (e.cancelable && typeof e.preventDefault === "function") e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
      const fin = (u) => {
        if (u && u.pointerId !== undefined && id !== undefined && u.pointerId !== id) return;
        doc.removeEventListener("pointerup", fin, true);
        if (Math.hypot((u.clientX || 0) - (x0 || 0), (u.clientY || 0) - (y0 || 0)) >= SEUIL_GLISSER) return;
        eteindreLeDeplacement();
        poser(dest);
      };
      doc.addEventListener("pointerup", fin, true);
      return;
    }
    if (t && typeof t.closest === "function" && t.closest('[data-glissable="true"]')) return;
    eteindreLeDeplacement();
  };
  etat.surTouche = (e) => { if (e && e.key === "Escape") eteindreLeDeplacement(); };
  doc.addEventListener("pointerdown", etat.surAppui, true);
  doc.addEventListener("keydown", etat.surTouche, true);
  /* 🖐️ LOT 361 — ARMÉ, L'OBJET GUETTE LE REPEINT qui remplacerait son nœud : le navigateur le dit
     (`MutationObserver`), et le jumeau reprend avant l'image suivante — le liseré ne s'éteint pas sous l'œil.
     ⛔ Hors navigateur (le stub des tests n'en a pas), l'appui suivant fait la même reprise (`surAppui`). */
  if (typeof MutationObserver === "function") {
    etat.veille = new MutationObserver(() => { if (deplacementArme === etat && !jeton.isConnected) suivreLObjetArme(); });
    etat.veille.observe(doc, { childList: true, subtree: true });
  }
  deplacementArme = etat;
  return true;
}

/* ══ ⭐ LA MARQUE DE L'ARMEMENT — lot 205, 2026-09-13 ═════════════════════

   🔴 CE QU'ELLE REMPLACE, ET POURQUOI CE N'ÉTAIT PAS TENABLE. La surface d'un
   geste ne doit pas se SÉLECTIONNER : sur un vrai pavé tactile, un glisser
   parti d'un texte sélectionnable démarre une sélection et le navigateur
   ANNULE le pointeur — le geste meurt en silence, et c'est exactement le mode
   de panne que le lot 203 a mesuré pour l'image du dé. Un banc sans vrai
   pavé ne le produit jamais.
   📏 MESURÉ AU BANC LE 13/09 (512 × 900, WebGL), en DÉCOUVRANT les surfaces
   armées par le geste lui-même — un `pointerdown` + `pointermove` sur CHAQUE
   élément peint, et on retient ceux qui répondent — et non par une liste :
       identity ......... 12 × `.glisse-jeton` ............ user-select: none ✅
       boosts SRD ....... 2 × `.glisse-jeton` ............. user-select: none ✅
       boosts FH ........ 1 × `.glisse-creneau` rempli .... user-select: none ✅
       4D6 .............. 6 × `.fs-de` .................... user-select: none ✅
   ⭐ AUCUNE SURFACE ARMÉE N'ÉTAIT DONC À `auto` AUJOURD'HUI, et c'est
   précisément ce qui rendait la situation trompeuse : la règle tenait par
   QUATRE déclarations recopiées à la main dans `shell.css`, une par famille
   d'organe (`.fs-de`, `.glisse-jeton`, `.glisse-creneau[data-rempli]`,
   `.carte-r .grille-jeton`), qui se trouvaient couvrir les QUATRE appels
   d'`armerJeton`. Une coïncidence entretenue à la main : le cinquième organe
   armé n'aurait rien reçu, et rien ne l'aurait dit. *« Une norme qui ne vit
   que dans un document n'existe pas »* — ici elle vivait en quatre copies.

   ⭐⭐ LA MARQUE RENVERSE LA CHARGE : ce n'est plus la feuille qui doit deviner
   QUI est armé, c'est l'armement qui le DÉCLARE. Un organe armé demain porte
   la marque par construction, sans qu'une ligne de style soit écrite.
   ⚠️ ELLE EST POSÉE À L'ARMEMENT, PAS À L'APPUI : `data-glisse` dit « ce jeton
   est en train d'être glissé » (il va et vient), la marque dit « cette surface
   PEUT l'être » (elle reste). Deux états, deux attributs — et c'est la raison
   pour laquelle la seconde ne se déduit pas de la première.
   ⭐ `touch-action` A SUIVI AU LOT 206 : la mesure sur un vrai iPad que ce
   paragraphe réclamait a été faite (iPad Pro 11 pouces, iOS 26.5, Safari, vrais
   événements tactiles), les trois sens du glisser traversent, et les quatre
   copies ont rejoint la marque. Voir `shell.css`, § lot 206. */
/* ══ ⚠️ ET ELLE A CHANGÉ DE NOM AU LOT 206 — UNE COLLISION, PAS UN GOÛT ═══
   `data-arme` avait DÉJÀ un sens dans cette maison, et plus ancien que celui-ci :
   `shell.mjs` le pose sur le bouton d'annulation pour dire *« ce Cancel a
   quelque chose à abandonner »* (Eric, 06/09 : *« le cancel est rouge dès le
   début des tirages »*), et `shell.css:959` le peint en rouge à ce titre.
   ⛔ Le sélecteur de la marque, lui, est NU (`[data-arme="true"]`) : il attrapait
   donc le bouton d'annulation. Inoffensif tant qu'il ne portait que
   `user-select`, il a cessé de l'être quand `touch-action: none` l'a rejoint au
   lot 206 — un doigt posé sur `Cancel` n'aurait plus pu faire défiler la page.
   ⭐ C'EST LE NOUVEAU VENU QUI DÉMÉNAGE, et le nom qu'il prend dit ce que
   l'organe EST, pas ce qu'on lui fait : `data-glissable` — « cette surface PEUT
   être glissée ». Il fait la paire avec `data-glisse`, « elle est EN TRAIN de
   l'être », et la paire se lit d'un coup d'œil. */
const MARQUE_ARME = "glissable";

/* ⛔ LES ATTRIBUTS QUE LE GESTE POSE SUR SON ORGANE — nommés UNE FOIS, parce
   qu'ils sont exactement ce qu'une COPIE ne doit pas emporter (lot 203 : *« un
   attribut décrit ce qu'un élément EST ; l'original est en train d'être
   glissé, la copie EST le glissé »*). Une seconde liste ailleurs divergerait
   au premier attribut ajouté — et c'est le fantôme qui mentirait. */
const ATTRIBUTS_DU_GESTE = ["data-glisse", `data-${MARQUE_ARME}`];

/* ══ ⚡ LE GLISSER PART AU MOUVEMENT, PARTOUT — lot 355, Eric, 2026-09-29 ══════════
   ⚖️ *« désactive le swipe des dalles backpack et réinstaure le drag and drop rapidement actif.
   partout. si c'était pas clair »* · et, à « l'appui long, doigt immobile, arme-t-il encore
   l'objet pour le poser d'un tap ? » : *« Oui, les deux gestes »*.
   🗄️ CE QUI MEURT : le PÉAGE. Revenu le 19/09 avec les dalles du sac (*« 350 ms sur jeton,
   swipe désactivé »*), porté à 500 ms sur toute l'étape Equipment au lot 331, étendu à tous
   les viviers par la grammaire du lot 340 — un doigt qui bougeait avant 500 ms ABANDONNAIT le
   geste. Il n'avait qu'une cause : départager « défiler les dalles » et « prendre l'objet »
   sous le même doigt. Les dalles ne défilent plus au doigt (`sac-ecran.mjs`) : la cause partie,
   le péage part avec — c'est la loi du 20/08 qui revient, *« le glisser partout ! »*.
   ⭐ CE QUI RESTE, ET CE N'EST PLUS UNE ATTENTE : l'APPUI LONG IMMOBILE, sous la grammaire, au
   doigt et au stylet — il ARME (flash, destinations en bleu) sans rien porter, puis un tap pose.
   Deux gestes sur le même doigt, et c'est le mouvement qui les départage, pas l'horloge :
   un doigt qui bouge glisse tout de suite ; un doigt qui reste arme au bout de 500 ms. */
/** ⏱️ LA DURÉE DE L'APPUI LONG QUI ARME — sous la grammaire, au doigt et au stylet (la souris
 *  arme d'un clic). ⛔ Ce n'est plus un péage : aucun écran n'attend avant de glisser (lot 355).
 *  📌 Le nom est resté celui du lot 331, qui l'avait posé sur Equipment ; la grammaire (lot 340)
 *  en a fait la durée de l'appui long partout, et c'est tout ce qu'elle mesure aujourd'hui. */
export const MAINTIEN_EQUIPEMENT_MS = 500;

export function armerJeton(jeton, options) {
  const { onTap, onDepot, onLever, onBouger, onPoser, viseur, onHorsCible, maintien, onDepotVoisin, accepteVoisin, pageVoisine = false,
    /* 🧲 LOT 417 — `aimant: { rayon, vers }` : le créneau le plus proche du point visé, quand il n'en touche aucun (voir
       `creneauProche`). ⛔ Sans lui, le ciblage d'avant. */
    aimant,
    /* 🖐️ LOT 340 — la grammaire « armer puis poser » (NORMES `geste-armer-puis-poser`) : `grammaire`
       l'active ; `onVoir` est le geste VOIR (tap au doigt, clic droit à la souris) ; `portee` et
       `accepte` disent où sont ses destinations. ⛔ Sans `grammaire`, le geste d'avant, inchangé. */
    grammaire = false, onVoir, portee, accepte,
    /* 🎲 LOT 355 — `tapAuDoigt(armer)` : ce que fait le TAP AU DOIGT d'un objet qui n'a pas de fiche à voir. Il
       reçoit `armer` (le geste du clic gauche). ⭐ Eric, 29/09, pour les dés d'Abilities : le dé du podium ou de la
       palette → « Il arme le dé » ; le dé POSÉ → « Revenir au podium ». Sans cette option, le tap VOIT (`onVoir`).
       ⛔ Elle ne touche ni la souris (le clic gauche arme, le clic droit voit) ni l'appui long (il arme). */
    tapAuDoigt,
    /* 🎒 LOT 356 — `clicGauche(armer)` : ce que fait le CLIC GAUCHE À LA SOURIS, quand ce n'est pas armer. ⭐ Eric,
       29/09, à « à la souris, un clic gauche sur un dé POSÉ : l'arme-t-il ou le rend-il ? » : *« Le rend au
       podium »* — comme le tap au doigt. Sans cette option, le clic gauche arme (la grammaire). ⛔ Elle ne touche ni
       le doigt ni le clic droit (il voit). */
    clicGauche,
    /* 🖐️ LOT 361 — `cle` : ce qu'EST l'objet, unique à l'écran (la valeur et son vivier, la ligne et son organe).
       ⭐ C'est ce qui survit à un repeint : l'armement suit la clé, pas le nœud (voir « L'OBJET ARMÉ EST UN
       OBJET » plus haut). ⛔ Sans elle, un objet remplacé se désarme, comme avant. */
    cle } = options;
  /* le geste POSER, commun au clic et au glisser : une destination voisine, ou une des siennes */
  const poserSur = (cible) => {
    if (estUnCreneauVoisin(jeton, cible)) { if (onDepotVoisin) onDepotVoisin(cible.dataset.creneau, cible); return; }
    onDepot(cible.dataset.creneau);
  };
  /* 🖐️ LOT 361 — l'organe retient ce qu'est l'objet et comment l'armer : c'est ce qu'un repeint ne remplace pas */
  armeurs.set(jeton, { cle, armer: (reglages) => allumer(jeton, { portee, accepte, onDepotVoisin, accepteVoisin }, poserSur, reglages) });
  const avecGrammaire = grammaire === true;
  let dernierType = null;
  if (avecGrammaire) {
    /* VOIR À LA SOURIS = clic droit. ⛔ Un appui long au doigt déclenche `contextmenu` sur Android : ce
       n'est pas un « voir », c'est l'armement — on le refuse au menu du navigateur et on ne fait rien. */
    jeton.addEventListener("contextmenu", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      if ((e && e.pointerType && e.pointerType !== "mouse") || dernierType === "touch" || dernierType === "pen") return;
      if (onVoir) onVoir();
    });
  }
  /* ⭐ LA SURFACE DIT QU'ELLE EST ARMÉE — voir la note ci-dessus. C'est la
     seule ligne de ce fichier qui parle à la feuille de style, et elle ne lui
     dit pas comment peindre : elle lui dit ce que cet organe EST. */
  if (jeton && jeton.dataset) jeton.dataset[MARQUE_ARME] = "true";
  /* ⭐ LE JETON NE GARDE QUE L'APPUI. C'est le seul moment où il est
     nécessairement là : on ne peut pas presser un élément absent. Tout ce qui
     SUIT l'appui est écouté sur l'ancre (voir l'incident du 13/09 ci-dessus). */
  jeton.addEventListener("pointerdown", (ev) => {
    if (jeton.disabled) return;
    /* ⛔ Le bouton par défaut d'un clic droit n'arme rien. */
    if (ev.button !== 0 && ev.pointerType === "mouse") return;

    /* ══ ⚠️ UN GESTE EST DÉJÀ VIVANT — ET LA QUESTION N'EST PAS « QUI PASSE
       D'ABORD », C'EST « L'AUTRE EXISTE-T-IL ENCORE » ════════════════════
       🔴 LA FAUTE QUE CE BLOC ÉVITE, ET J'AI COMMENCÉ PAR L'ÉCRIRE : un billet
       unique SANS porte de sortie transforme un geste perdu en ÉCRAN MORT —
       plus jamais un seul glisser, c'est-à-dire une panne pire que celle qu'on
       répare. Le garde 12 bis l'a montré le premier tour : un geste laissé
       ouvert condamnait tous les suivants.
       ⛔ ET LA PORTE NE PEUT PAS ÊTRE UN DÉLAI — « si ça fait plus de N ms,
       c'est sûrement mort » est exactement la pirouette qu'Eric refuse. Elle se
       fonde donc sur DEUX données que le navigateur donne, et sur rien d'autre :
         · `pointerId` — un pointeur ne peut pas presser deux fois sans avoir
           été relâché entre les deux. S'il revient, le geste précédent est mort.
         · `isPrimary` — la spécification Pointer Events dit qu'un pointeur
           primaire est le PREMIER actif de son type. S'il en arrive un, aucun
           autre du même type n'est encore posé : le geste d'avant est mort.
       ⭐ TOUT LE RESTE EST UN VRAI SECOND DOIGT, et il est INERTE : le premier
       geste garde son jeton, son fantôme et sa visée. */
    if (gesteVivant) {
      const remplace = gesteVivant.pointeur === ev.pointerId || ev.isPrimary === true;
      if (!remplace) return;
      gesteVivant.clore();
    }

    const ancre = ancreDuGeste();
    const pointeur = ev.pointerId;
    const x0 = ev.clientX, y0 = ev.clientY;
    dernierType = ev.pointerType || null;
    /* ⏱️ L'APPUI LONG QUI ARME — sous la grammaire, au doigt et au stylet (la souris arme d'un clic,
       lot 339 : *« oui fait la distinction, souris doigt »*). ⚡ LOT 355 : ⛔ ce n'est plus un péage —
       il ne retarde AUCUN glisser. Un doigt qui bouge avant qu'il tombe glisse tout de suite, et
       `bouge` tue le minuteur ; un doigt qui reste arme l'objet au bout de `maintien` (500 ms). */
    const duree = avecGrammaire && ev.pointerType !== "mouse"
      ? (Number.isFinite(maintien) ? maintien : MAINTIEN_EQUIPEMENT_MS) : 0;
    /* l'appui long a tiré : il a armé l'objet (flash, destinations) ou l'a refusé (6b) — le relâcher ne le
       « voit » donc pas */
    let appuiLongTire = false;
    let minuteurDeLAppuiLong = duree > 0
      ? setTimeout(() => {
        minuteurDeLAppuiLong = null;
        appuiLongTire = true;
        armerLObjet(jeton, { basculer: false });
      }, duree)
      : null;
    const arreterLAppuiLong = () => {
      if (minuteurDeLAppuiLong) { clearTimeout(minuteurDeLAppuiLong); minuteurDeLAppuiLong = null; }
    };
    let glisse = false;
    let vise = null;
    /* ⭐ UN GESTE FINI EST FINI — et ce drapeau n'est pas une ceinture, c'est
       la règle. Trois événements peuvent conclure le MÊME geste (`pointerup`,
       `pointercancel`, `lostpointercapture`), et le navigateur en envoie
       souvent DEUX : un relâchement normal libère la capture juste après, donc
       `lostpointercapture` suit tout `pointerup` capturé. Sans ce drapeau, un
       glisser rangerait son fantôme deux fois et pourrait déposer deux fois. */
    let clos = false;

    /* ⛔ LES ÉVÉNEMENTS D'UN AUTRE DOIGT NE NOUS REGARDENT PAS. Sur le jeton,
       la question ne se posait pas ; sur une ancre partagée, tous les pointeurs
       du document passent ici. On lit leur identité, pas leur ordre d'arrivée.
       ⚠️ `undefined` est traité comme « le nôtre » : le stub des tests et
       certains bancs n'émettent pas de `pointerId`, et un geste qui n'existe
       que pour les événements parfaitement formés ne serait pas éprouvable. */
    const dUnAutre = (e) => e && e.pointerId !== undefined && pointeur !== undefined
      && e.pointerId !== pointeur;

    /* 🧊 LE JETON EST TOUJOURS SOULEVÉ. Il attendait 350 ms là où une grille
       défilait sous lui ; plus aucune ne défile (voir la tête du fichier). */
    /* 🔴 LA CAPTURE NE SE PREND PLUS À L'APPUI — voir « L'INCIDENT DU 22/08 » en
       tête de ce fichier. Elle est descendue dans `bouge`, à l'instant où le
       glisser est DÉCIDÉ. La prendre à l'appui annulait le défilement natif
       d'iOS avant que `touch-action: pan-y` ait eu sa chance. */

    /* 🔴 CE QUI EMPÊCHE LA GRILLE DE DÉFILER SOUS UN JETON SOULEVÉ, et c'est
       la SEULE chose qui le peut. `touch-action` est une déclaration prise à
       l'appui : elle ne se renégocie pas en cours de geste. Une fois le jeton
       soulevé, il ne reste donc que le refus explicite du défilement, sur
       l'événement TACTILE (le pointeur, lui, ne le porte pas).
       ⚠️ L'écouteur est posé DÈS L'APPUI, avant même le soulèvement : un
       navigateur décide de défiler au PREMIER `touchmove`, et un écouteur
       arrivé après cette décision n'a plus rien à refuser. Il ne retient
       qu'une fois soulevé — tant que le jeton dort, le doigt défile.
       🔴 IL EST MONTÉ SUR L'ANCRE DEPUIS LE 13/09, avec le reste du geste : posé
       sur le jeton, il mourait avec lui — et un doigt qui tient encore un jeton
       disparu se remettait à faire défiler la page sous le fantôme figé.
       ⚠️ ET IL SE TAIT UNE FOIS LE GESTE CLOS : sur l'ancre, un `touchmove` qui
       n'appartient plus à notre geste appartient à la page, et refuser le
       défilement de la page entière serait une panne, pas une parade. */
    const retenir = (e) => {
      if (clos) return;
      if (typeof e.preventDefault === "function") e.preventDefault();
    };

    /* Le point que ce geste DÉSIGNE — le doigt, sauf si l'écran a déporté ce
       qu'il fait suivre au doigt (voir `viseur` en tête de fonction). */
    const ouVise = (e) => (viseur ? viseur(e.clientX, e.clientY) : [e.clientX, e.clientY]);
    /* 🪟 LOT 307 — la cible que CE geste reconnaît : le créneau sous le point, sauf un
       créneau de la page voisine qui ne se déclare pas receveur, ou que ce jeton ne sait
       pas servir (voir `estUnCreneauVoisin`). */
    const cibleSous = (e) => {
      const p = ouVise(e), c = creneauSous(...p) || (aimant ? creneauProche(p[0], p[1], aimant, jeton) : null);
      const page = () => (pageVoisine && onDepotVoisin ? pageVoisineSous(jeton, ...p) : null);
      if (!c) return page();
      if (!estUnCreneauVoisin(jeton, c)) return c;
      /* ⭐ et le jeton dit LESQUELS il sait servir (`accepteVoisin`) : un achat va au collecteur,
         un objet du sac va sur une case — ⛔ un créneau qu'il ne sert pas ne s'allume pas */
      return onDepotVoisin && c.dataset && c.dataset.recoitVoisin === "true"
        && (!accepteVoisin || accepteVoisin(c)) ? c : page();
    };

    const viser = (creneau) => {
      if (vise === creneau) return;
      if (vise) vise.dataset.vise = "false";
      vise = creneau;
      if (vise) vise.dataset.vise = "true";
    };

    const bouge = (e) => {
      if (clos || dUnAutre(e)) return;
      if (!glisse && Math.hypot(e.clientX - x0, e.clientY - y0) < SEUIL_GLISSER) return;
      if (!glisse) {
        glisse = true;
        /* ⚡ LOT 355 — LE DOIGT A BOUGÉ : C'EST UN GLISSER, TOUT DE SUITE. ⛔ Plus d'abandon avant
           500 ms (lot 331, « porté avant le péage : rien ») : le péage n'arbitrait qu'entre les dalles
           du sac et l'objet, et les dalles ne défilent plus au doigt. ⭐ L'appui long qui n'a pas encore
           tiré meurt ICI — un doigt qui porte n'arme pas en plus. */
        arreterLAppuiLong();
        /* ⭐ LA CAPTURE SE PREND ICI, ET NULLE PART AVANT. Elle garde les
           événements sur CE jeton même si le doigt sort de sa boîte — sans
           elle, `pointerup` se perdrait au premier pixel hors cadre. Mais elle
           n'a de raison d'être qu'une fois le glisser COMMENCÉ : avant, il n'y
           a rien à retenir, et la prendre coûtait le défilement (22/08).
           ⚠️ RIEN N'EST PERDU ENTRE 0 ET 6 PX, et ce n'est pas un pari : un
           pointeur TACTILE est capturé IMPLICITEMENT par sa cible (spécification
           Pointer Events, « implicit pointer capture »), donc les `pointermove`
           du doigt reviennent ici de toute façon. Pour la souris, il n'y a pas
           de capture implicite — mais parcourir six pixels sans quitter un
           jeton d'au moins 44 px n'est pas un cas qu'on ait à couvrir, et la
           souris ne fait pas défiler une liste au `touch-action`.
           ⚠️ FACULTATIVE, ET POUR DEUX RAISONS RÉELLES : un pointeur peut avoir
           cessé d'exister entre l'événement et cet appel (le navigateur jette
           alors `NotFoundError`), et le geste doit rester ÉPROUVABLE hors
           navigateur — sans quoi le seul juge de cet organe serait l'œil. */
        if (typeof jeton.setPointerCapture === "function") {
          try { jeton.setPointerCapture(e.pointerId); } catch { /* pointeur déjà fini */ }
        }
        jeton.dataset.glisse = "true";
        if (onLever) onLever(e.clientX, e.clientY);
        /* 🖐️ LOT 340 — porté, l'objet montre aussi ses destinations (sans refus : on porte, on n'arme pas) */
        if (avecGrammaire) armerLObjet(jeton, { basculer: false, refus: false });
      }
      if (onBouger) onBouger(e.clientX, e.clientY);
      viser(cibleSous(e));
    };

    /* ⭐ CLORE — LE SEUL ENDROIT QUI DÉMONTE LE GESTE, et il ne décide de rien.
       Il retire les écouteurs, rend le billet, éteint le jeton et range le
       fantôme. Les trois fins possibles (dépôt, annulation, capture perdue)
       passent toutes par lui : une fin qui oublierait un morceau du démontage
       est exactement la panne du 13/09.
       ⚠️ LE FANTÔME SE RANGE AVANT TOUTE DÉCISION, et sans condition : un geste
       annulé, renoncé ou relâché dans le vide doit le faire disparaître aussi.
       Un fantôme qui survit à son geste est pire que pas de fantôme du tout.

       ⚖️ L'UNICITÉ DE LA FIN TIENT PAR DEUX ORGANES, ET C'EST MESURÉ, PAS CRU.
       Trois mutations sur le garde 13 ter (« un geste normal reçoit AUSSI
       `lostpointercapture` après coup ») :
         · `clos` retiré, retraits d'écouteurs gardés .... 54/54 VERT
         · retraits retirés, `clos` gardé ................ 54/54 VERT
         · **les deux retirés** ......................... ⛔ 13 ter ROUGE
       ⭐ Chacun suffit seul ; aucun des deux n'est décoratif, et je le dis
       plutôt que de laisser croire qu'une mutation les aurait attrapés
       séparément. C'est le précédent ÉCRIT PLUS BAS dans ce fichier, pour le
       verrou du défilement : *« deux organes indépendants plutôt qu'un — une
       garantie qui tient par une seule déclaration se perd au premier
       sélecteur oublié »*. Ici la déclaration oubliable serait un
       `removeEventListener` de plus qu'on ajouterait sans le retirer. */
    const clore = () => {
      if (clos) return false;
      clos = true;
      /* ⛔ ET L'APPUI LONG MEURT AVEC SON GESTE : un minuteur qui survit armerait un objet sous
         un doigt déjà parti — c'est la faute que ce dépôt a payée trois fois en septembre (le
         repos de la roue, le défilement de la marge, la roue jetée). */
      arreterLAppuiLong();
      ancre.removeEventListener("pointermove", bouge);
      ancre.removeEventListener("pointerup", fini);
      ancre.removeEventListener("pointercancel", fini);
      ancre.removeEventListener("touchmove", retenir);
      jeton.removeEventListener("lostpointercapture", perdu);
      if (gesteVivant === billet) gesteVivant = null;
      delete jeton.dataset.glisse;
      if (glisse && onPoser) onPoser();
      /* 🖐️ LOT 340 — un glisser fini (posé ou non) éteint les destinations qu'il avait allumées */
      if (glisse && avecGrammaire) eteindreLeDeplacement();
      return true;
    };

    /* ══ ⭐ LA CAPTURE PERDUE — LA FIN QUE PERSONNE N'ÉCOUTAIT ════════════
       Quand le jeton capturé quitte le DOM, le navigateur relâche la capture et
       envoie `lostpointercapture` — sur le jeton, détaché ou non. C'est le SEUL
       message qu'on recevait de la panne du 13/09, et il n'était écouté nulle
       part : le geste mourait entre deux événements.
       ⭐ ON LE TRAITE COMME UN RELÂCHEMENT DANS LE VIDE, et c'est la seule
       lecture honnête : on ne sait pas où le doigt ira ensuite, donc on ne peut
       rien déposer. ⛔ Surtout pas « le dernier créneau visé » — inventer un
       dépôt que le joueur n'a pas achevé est pire que n'en faire aucun.
       ⚠️ ET IL ARRIVE AUSSI APRÈS UN GESTE NORMAL : le relâchement d'un pointeur
       capturé libère la capture, donc ce message SUIT chaque `pointerup`. C'est
       `clos` qui fait la différence, pas l'ordre des événements. */
    /* ⛔ PAS DE SECOND `if (clos)` ICI, ET C'EST UNE LIGNE QUE J'AVAIS ÉCRITE :
       `clore()` porte DÉJÀ l'unicité, donc un test qui l'aurait retirée ici
       serait resté vert — une ligne qui ne peut jamais accuser. On lit donc la
       RÉPONSE de `clore()` : elle dit si c'est bien CE message qui a fini le
       geste, et seule cette fois-là il y a une visée à éteindre. */
    /* ══ 🔴 ET LE MESSAGE N'EST PAS TOUJOURS LE NÔTRE — LA PANNE DU DOIGT ══
       Eric, 14/09 : *« ça marche sur mac mais pas sur ipad dans chrome »*, et
       le même jour, précisément : *« LE DÉ NE VEUT PAS QUITTER SON EMPLACEMENT
       DE DÉPART. Et ça marche parfaitement sur Mac. »*

       📏 MESURÉ AU BANC TACTILE (vraies entrées du protocole, Chromium 512×900,
       Abilities → 4D6 → Flash, `podium:0` → `str`) — la SUITE est la preuve :
         gotpointercapture:SPAN.porte-de → lostpointercapture:SPAN.porte-de
         → gotpointercapture:BUTTON.fs-de → … → pointerup (sans dépôt)
       ⭐ UN POINTEUR TACTILE EST CAPTURÉ IMPLICITEMENT PAR SA CIBLE (Pointer
       Events, « implicit pointer capture ») — et sa cible n'est PAS le jeton
       armé : c'est l'ENFANT sous le doigt, le décor du dé (`.porte-de` depuis
       le lot 203, `IMG.fh-cd-static-snap` avant lui — mesuré aux deux). Quand
       `bouge` prend la capture EXPLICITE sur le jeton au 6ᵉ pixel, le
       navigateur RETIRE la capture implicite de l'enfant et lui envoie
       `lostpointercapture`. ⚠️ Or ce message BULLE (mesuré : `bubbles: true`,
       `eventPhase: 3` sur le jeton) : il arrivait donc ici, et `perdu` clôturait
       le geste À L'INSTANT MÊME OÙ IL COMMENÇAIT. Le dé se soulevait une image,
       puis `clore()` le reposait — exactement les mots d'Eric.
       ⛔ ET LA SOURIS NE LE VOIT PAS : il n'y a pas de capture implicite pour un
       pointeur de souris, donc aucune capture à retirer à un enfant, donc aucun
       message avant la fin. Voilà pourquoi vingt bancs à la souris — Chromium
       comme WebKit — ont tous été verts pendant que l'iPad restait bloqué.
       ⛔ CE N'EST PAS UN DÉFAUT WEBKIT : mesuré identique en Chromium tactile.
       Le clivage est doigt/pointeur, pas WebKit/Chromium.

       ⭐ LA PORTE SE FONDE SUR LA DONNÉE QUE LE MESSAGE PORTE — sa CIBLE. Un
       `lostpointercapture` dit de QUI la capture est perdue ; celui d'un enfant
       ne dit rien de la nôtre. On ne lit ni la classe de l'enfant, ni une liste
       de décors : on demande au message s'il parle de CE jeton.
       ⚠️ `target` ABSENTE VAUT « LA NÔTRE », par le même argument que `dUnAutre`
       plus haut : un stub de test n'en émet pas, et un geste qui n'existerait
       que pour les événements parfaitement formés ne serait pas éprouvable. */
    const perdu = (e) => {
      if (dUnAutre(e)) return;
      if (e && e.target && e.target !== jeton) return;
      if (clore()) viser(null);
    };

    function fini(e) {
      if (clos || dUnAutre(e)) return;
      const etaitGlisse = glisse;
      clore();
      /* ⭐ LE DÉPÔT VISE OÙ LE GESTE VISAIT, pas où le doigt s'est levé —
         sinon le créneau allumé pendant tout le glisser ne serait pas celui
         qui reçoit, et le retour visuel deviendrait un mensonge à la
         dernière milliseconde.
         ⚠️ APRÈS `clore()`, donc après le rangement du fantôme : l'ordre est
         celui d'avant ce lot, et il compte — on interroge le point sans que le
         décor du geste soit encore sur le chemin. */
      const cible = etaitGlisse ? cibleSous(e) : null;
      viser(null);
      /* ⭐ LE TAP PORTE SON OUTIL. Eric, 2026-08-16 : *« tap pour info, drag
         and drop to select ; sur desktop clic droit info, gauche select »* —
         le même appui court ne veut donc PAS dire la même chose au doigt et
         à la souris. C'est l'appelant qui tranche (voir `onInfo`), et il ne
         peut trancher que s'il sait avec quoi on a touché. */
      /* 🖐️ LOT 340 — sous la grammaire, le geste court ARME à la souris (clic gauche) et VOIT au doigt
         (tap) ; l'appui long a déjà armé : le relâcher laisse l'objet armé, en attente de sa destination. */
      if (!etaitGlisse && avecGrammaire) {
        if (e.type === "pointercancel") return;
        /* 🖐️ LOT 361 — l'objet, pas le nœud : un repeint pendant l'appui a pu remplacer celui qu'on pressait */
        const armer = () => armerLObjet(jeton);
        if (ev.pointerType === "mouse") { if (clicGauche) clicGauche(armer); else armer(); return; }
        if (appuiLongTire) return;
        if (tapAuDoigt) { tapAuDoigt(armer); return; }   // 🎲 lot 355 — un objet sans fiche décide de son tap
        if (onVoir) onVoir();
        return;
      }
      if (!etaitGlisse) { onTap(ev.pointerType); return; }   // sous le seuil : un tap
      if (e.type === "pointercancel") return;
      if (cible) { poserSur(cible); return; }
      /* ⭐ LÂCHÉ HORS DE TOUTE CIBLE. Pour un jeton du vivier, c'est un
         non-geste : il retourne d'où il vient, et rien ne bouge (c'est le
         comportement d'origine, et il est juste). Pour le contenu d'un
         RÉCEPTEUR, c'est au contraire le geste d'annulation d'Eric — il faut
         donc pouvoir le distinguer, et seul l'appelant le sait. */
      if (onHorsCible) onHorsCible();
    }

    const billet = { pointeur, clore };
    gesteVivant = billet;

    /* ⚠️ `passive: false` EST LE FOND DE L'AFFAIRE : un écouteur `touchmove`
       est passif PAR DÉFAUT sur mobile, et un écouteur passif n'a pas le droit
       de refuser le défilement — son `preventDefault` est ignoré, en silence.
       Le déclarer est la moitié du mécanisme.

       🔴 IL EST POSÉ POUR TOUT LE MONDE DEPUIS LE 2026-08-19, et sans condition
       depuis le 20 — Eric, sur iPad : *« quand je redéplace vers le haut, ça
       fait scroller mon affichage »*. Le verrou reposait sur la SEULE
       déclaration `touch-action: none` de la feuille ; là où elle manquait (le
       récepteur rempli), rien ne retenait le défilement.
       ⭐ DEUX ORGANES INDÉPENDANTS PLUTÔT QU'UN : une garantie qui tient par une
       seule déclaration se perd au premier sélecteur oublié. */
    ancre.addEventListener("touchmove", retenir, { passive: false });

    /* 🔴 SUR L'ANCRE, ET C'EST TOUT LE LOT 199. Ces trois-là sont ce qui faisait
       vivre le geste, et ils étaient posés sur la chose la plus fragile de
       l'écran. Ils vivent maintenant sur ce qui ne peut pas disparaître. */
    ancre.addEventListener("pointermove", bouge);
    ancre.addEventListener("pointerup", fini);
    ancre.addEventListener("pointercancel", fini);
    /* ⛔ CELUI-CI RESTE SUR LE JETON, ET IL LE DOIT : le navigateur envoie
       `lostpointercapture` à l'élément QUI AVAIT LA CAPTURE. Détaché du
       document, ce jeton n'a plus de chemin vers l'ancre — l'écouter ailleurs,
       ce serait ne jamais l'entendre au seul moment où il parle. */
    jeton.addEventListener("lostpointercapture", perdu);
  });
}

/** 🖐️ LOT 347 — UN OBJET QUI NE SE DÉPLACE PAS garde la grammaire (NORMES `geste-armer-puis-poser`, 6b).
 *  ⚖️ Eric, 18/09 : *« l'item reste collé à son collecteur, ne bouge pas »* — un objet VERROUILLÉ ne se lève
 *  pas : ⛔ ni fantôme, ni destination allumée, rien qui promette un dépôt refusé. ⭐ MAIS IL SE VOIT : sa
 *  fiche est l'endroit où on le déverrouille, sans quoi le verrou serait une impasse.
 *  · VOIR — tap au doigt, clic droit à la souris, `Entrée` au clavier (un `click` sans pointeur) ;
 *  · ARMER — le clic gauche : il répond par le bref refus de 6b (halo `--critical`), comme un objet sans
 *    destination.
 *  ⭐ Écrit ICI, une fois : Pack et Gear l'emploient, et deux copies divergeraient au premier réglage. */
export function armerImmobile(jeton, { onVoir } = {}) {
  if (!jeton) return jeton;
  let dernierType = null;
  jeton.addEventListener("pointerdown", (ev) => { dernierType = (ev && ev.pointerType) || null; });
  jeton.addEventListener("contextmenu", (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    /* ⛔ le `contextmenu` d'un appui long au doigt (Android) n'est pas un « voir » */
    if ((e && e.pointerType && e.pointerType !== "mouse") || dernierType === "touch" || dernierType === "pen") return;
    if (onVoir) onVoir();
  });
  jeton.addEventListener("click", (ev) => {
    if (ev && ev.detail === 0) { if (onVoir) onVoir(); return; }   // le clavier voit
    if (dernierType === "mouse") { flasher(jeton, "refus"); return; }
    if (onVoir) onVoir();
  });
  return jeton;
}

/** L'ÉCRAN DE CHOIX À CRÉNEAUX — même entrée que `renderSlotQcm` (carnet.mjs),
 *  autre forme. ⛔ Il ne le REMPLACE pas : le QCM sert encore l'espèce, sa
 *  bourse captive et le don d'origine. Deux formes, un seul contrat.
 *
 *  `slots` : ce que `planSlots` rend — chemin, index, options, `selected`,
 *  verrou. `onAction` reçoit exactement les mêmes actions que le QCM, donc le
 *  moteur ne voit aucune différence entre un choix tapé, glissé ou coché.
 *
 *  🧊 `grille` A DISPARU (2026-08-20) : il n'existait que pour donner au
 *  vivier une fenêtre défilante, et Eric a retiré l'ascenseur. Les trente
 *  sorts de niveau 1 défilent maintenant avec la page. */
/* ══ LE FANTÔME — Eric, 2026-08-19 : *« il faut un fantôme identique à
   l'objet »* ═══════════════════════════════════════════════════════════════

   ⭐ IDENTIQUE VEUT DIRE CLONE, ET C'EST LITTÉRAL. Redessiner un fantôme
   « qui ressemble » au jeton, c'est deux dessins à tenir d'accord : le jour où
   le jeton change de police ou de liseré, le fantôme ment. `cloneNode(true)`
   ne peut pas diverger.

   ⚠️ IL EST INERTE : `aria-hidden` et `pointer-events: none`. Un lecteur
   d'écran annoncerait deux fois le même mot, et un fantôme cliquable
   intercepterait le dépôt qu'il accompagne.

   📌 LA DEMI-TAILLE EST LUE UNE FOIS, à la prise — pas à chaque `pointermove`.
   Mesurer par image force un recalcul de mise en page pendant le seul moment
   de l'écran où il faut être fluide (la leçon du fantôme des dés).

   ⭐ ET LA COPIE NE PORTE PAS L'ATTRIBUT DU GESTE — réparé le 13/09, lot 203.

   🔴 CE QU'ELLE COÛTAIT, MESURÉ AU NAVIGATEUR (et non plus seulement lu) : la
   copie est prise APRÈS qu'`armerJeton` a posé `dataset.glisse`, donc elle
   emportait `data-glisse="true"`. Deux conséquences, la seconde visible :
     · `[data-glisse="true"]` comptait **DEUX** éléments en plein geste
       (`enVol=2` au banc) — tout garde qui aurait compté les jetons en vol
       aurait compté double, et un total juste ne dit rien du contenu ;
     · `.glisse-jeton[data-glisse="true"]` (0,2,0) bat `.glisse-fantome`
       (0,1,0), donc le fantôme se peignait à `opacity: .35` — mesuré — au lieu
       du `.9` que `shell.css` déclare pour lui.
   ⭐ LE REMÈDE EST À LA SOURCE, PAS DANS LA FEUILLE : monter la spécificité du
   fantôme aurait laissé la copie mentir sur son état, et le compte à deux
   intact. **Un attribut décrit ce qu'un élément EST** ; le jeton d'origine est
   en train d'être glissé, la copie ne l'est pas — elle EST le glissé. Elle ne
   peut donc pas porter l'attribut, et la peinture se règle d'elle-même.
   ⛔ RIEN D'AUTRE N'EST RETIRÉ de la copie : `cloneNode(true)` reste littéral,
   c'est ce qui garantit qu'un fantôme ne peut pas diverger de son jeton. Seul
   l'attribut du GESTE part — le geste appartient à l'original. */
let fantomeGlisse = null;
let fantomeDemi = [0, 0];

function fantomeRanger() {
  if (fantomeGlisse) { fantomeGlisse.remove(); fantomeGlisse = null; }
}

/* ⚠️ LA DEMI-TAILLE EST CONNUE, PAS MESURÉE — et c'est le précédent du dépôt,
   pas une commodité : le fantôme des dés (`abilities-step.mjs`) porte lui aussi
   sa cote en dur, avec sa raison écrite — *« lire getBoundingClientRect() à
   chaque pointermove force un recalcul de mise en page par image, pendant le
   seul moment de l'écran où il faut être fluide »*.
   🔴 ET MESURER CASSAIT LA SUITE, ce qui était le bon signal : le stub DOM
   refuse `getBoundingClientRect()` sans géométrie déclarée — *« ce stub ne
   fabrique pas de mise en page »*. Un décor qui exige une mise en page pour
   exister n'a rien à faire dans un chemin que les tests traversent.
   📌 Les deux cotes sont celles du gabarit : `--touch` (44) en hauteur, et la
   colonne minimale de la grille (9rem ≈ 144) en largeur. */
/* ⛔ LES DEUX CONSTANTES SONT PARTIES — lot 125, et elles portaient DEUX
   fautes à elles seules.
     · `FANTOME_L = 144` citait `--glisse-l, 9rem`, un jeton **retiré** du
       dépôt. La feuille peint le fantôme à `--glisse-case`, c'est-à-dire
       **87** : la demi-largeur était donc fausse de `72 − 43,5 = 28,5 blg`,
       et le fantôme flottait d'autant à GAUCHE du doigt. À l'échelle 1 c'est
       ce décalage qu'on mesurait.
     · Et une cote recopiée à côté d'une feuille qui en dit une autre est le
       défaut que §1 ter interdit : **elle se déduit, elle ne s'écrit pas.**
   ⭐ ELLE SE MESURE DONC SUR LA COPIE ELLE-MÊME, une fois montée : `offsetWidth`
   rend la MISE EN PAGE (des blg), exactement l'unité dans laquelle le
   `translate` ci-dessous travaille. Le jour où Eric bouge `--glisse-case`, le
   fantôme suit sans qu'on y revienne.
   ⚠️ Repli à zéro quand il n'y a pas de mise en page (le stub DOM des tests) :
   le fantôme se pose alors par son coin plutôt que par son centre — un décor
   décalé vaut mieux qu'un geste qui jette. */

function fantomeLever(jeton, x, y) {
  fantomeRanger();
  if (!document.body || typeof jeton.cloneNode !== "function") return;
  const copie = jeton.cloneNode(true);
  copie.className = `${jeton.className} glisse-fantome`;
  copie.disabled = true;
  copie.setAttribute("aria-hidden", "true");
  /* ⛔ LES ATTRIBUTS DU GESTE RESTENT À L'ORIGINAL — voir la note ci-dessus. Le
     jeton est GLISSÉ, la copie EST le glissé : elle n'est pas dans cet état,
     elle le représente. `removeAttribute` plutôt qu'une valeur `"false"` :
     `[data-glisse="true"]` ne mord plus dans les deux cas, mais un attribut
     absent dit « sans rapport » là où `"false"` dirait « pas encore ».
     🔵 ET ILS SE LISENT DANS `ATTRIBUTS_DU_GESTE` (lot 205), ils ne se citent
     plus un par un : la marque de l'armement est arrivée le 13/09, et une
     copie qui se dirait « armée » mentirait exactement comme celle qui se
     disait « en train d'être glissée ». La liste est déclarée AVEC l'armement
     qui les pose — deux listes éloignées divergent au premier ajout. */
  if (typeof copie.removeAttribute === "function")
    for (const attr of ATTRIBUTS_DU_GESTE) copie.removeAttribute(attr);
  fantomeGlisse = copie;
  /* 🔴 DANS `.app`, PAS SUR `<body>` — corrigé le 2026-08-30 au soir.
     Le zoom du builder vit sur `.app` (shell.css), et `.app` est un enfant de
     `<body>` : un fantôme posé sur le corps ÉCHAPPE donc à l'échelle. Mesuré
     au cran 3 : l'organe sous le doigt se peignait à 261 px et son fantôme à
     87 — trois fois trop petit, pendant le seul geste où l'œil compare les
     deux. « TOUT LE BUILDER SUIT LE ZOOM » était faux ici, et aucun test ne
     pouvait le dire.

     🔵 ET DANS SON PROPRE BLOC D'ABORD — lot 204, 2026-09-13. `.app` suffisait
     pour l'ÉCHELLE, jamais pour la COTE : la taille d'une case se déclare sur
     le `.choix-glisse` (`--case-vive`, listes.css), et une copie montée deux
     étages plus haut ne l'hérite pas. Elle retombait donc sur le plafond du
     socle — mesuré le 13/09 à 512 × 900, WebGL allumé, dans les deux piles :
     jeton **67,13** peint, fantôme **118,78**, soit 51,65 px de mensonge
     pendant le seul geste où l'œil compare les deux.
     ⭐ MONTER LA COPIE DANS LE BLOC RÈGLE LA COTE PAR L'HÉRITAGE, sans une
     taille écrite en ligne — garde 7, qu'on ne desserre pas. Et elle y gagne
     aussi le reste de l'habit du bloc (`.choix-glisse .glisse-jeton`, son
     rembourrage serré), c'est-à-dire qu'elle devient plus identique, pas moins.
     📏 ET LA POSITION NE BOUGE PAS, VÉRIFIÉ AU BANC AVANT D'Y CROIRE : un
     `position: fixed` ne change de bloc conteneur que sous un ancêtre à
     `transform` / `filter` / `perspective` / `contain` / `will-change`. La
     chaîne `.choix-glisse → .app` n'en porte aucun (relevé le 13/09 : seul
     `.app` déclare quelque chose, son `zoom`), et un témoin posé à
     `translate(100px, 100px)` se peint au MÊME point (136,53) dans les deux
     hôtes. ⚠️ Les deux seuls ancêtres à `perspective`/`will-change` du dépôt
     sont la piste du tambour et les douze cartes de la cérémonie : aucun vivier
     n'y vit. Le jour où l'un en accueillerait un, c'est ICI qu'il faudrait
     revenir.
     ⚠️ Le repli reste, en deux crans — `.app` quand le jeton n'est pas dans un
     bloc, `<body>` quand `.app` n'existe pas (bancs, stub DOM) : un fantôme mal
     placé vaut mieux qu'un geste qui jette. */
  const bloc = typeof jeton.closest === "function" ? jeton.closest(".choix-glisse") : null;
  (bloc || document.querySelector(".app") || document.body).append(copie);
  /* Mesurée APRÈS le montage : avant, la copie n'a pas de mise en page. */
  fantomeDemi = [(copie.offsetWidth || 0) / 2, (copie.offsetHeight || 0) / 2];
  fantomeSuivre(x, y);
}

/** 🔴 LE DOIGT PARLE EN PIXELS PEINTS, LE FANTÔME EN BLG — lot 125.
 *
 *  ⛔ LE DÉFAUT, ET IL GRANDISSAIT AVEC L'ÉCRAN. Le fantôme est monté DANS
 *  `.app`, qui porte le `zoom` : un `translate(N px)` écrit là est donc peint
 *  à `N × zoom`. Les coordonnées d'un pointeur, elles, arrivent en pixels de
 *  FENÊTRE. Les mélanger donnait, mesuré :
 *
 *      écart = x × (z − 1) − 28,5 × z
 *
 *  — nul au cran 1 à la demi-largeur près, et **+493 / +996 px** à l'échelle
 *  2,107, l'écart croissant avec la distance à l'origine. C'est la famille
 *  exacte que `facteurZoom` a été écrit pour fermer (TRAPS : *« les mélanger
 *  donne un résultat faux × le cran »*), et c'était le dernier site du dépôt
 *  qui la portait encore.
 *
 *  ⭐ ON DIVISE DONC AVANT DE POSER, et on mesure le facteur sur la RACINE
 *  D'ÉCHELLE (`facteurZoomCourant`), jamais sur le fantôme : `facteurZoom(n)`
 *  ne peut pas convertir `n` lui-même — la note d'`echelle.mjs` a coûté une
 *  nuit à l'écrire.
 *  ⚠️ Sans `.app` (bancs, stub), le facteur vaut 1 et l'expression retombe
 *  exactement sur celle d'avant ce lot. */
function fantomeSuivre(x, y) {
  if (!fantomeGlisse) return;
  const z = facteurZoomCourant() || 1;
  fantomeGlisse.style.transform =
    `translate(${x / z - fantomeDemi[0]}px, ${y / z - fantomeDemi[1]}px)`;
}

export function renderChoixGlisses({ plan, slots, titre, mot, labelOf, refKind, onAction, consigne, onInfo, reutilisable, unite, parPage, rangee: rangeeStyle, compte, recherche }) {
  if (!plan || !Array.isArray(slots) || slots.length === 0) return null;
  const act = onAction || (() => {});
  /* 🔴 UNE RANGÉE DE SORTS SE RANGE PAR TROIS — Eric, 2026-08-29 : *« je veux
     qu'ils respectent la règle des rangées de 3, max 5 rangées superposées sur
     TOUS les écrans »*, et *« [les cantrips] doivent continuer à se nommer
     cantrips, mais les règles de rangement sont les mêmes que les sorts »*.
     ⚠️ MESURÉ FAUX AVANT : l'écran Cantrips n'est PAS paginé (il tient en une
     page), donc il n'a pas de `.grille-rang` — et la règle des QUATRE, écrite
     pour les collecteurs de skills, l'attrapait : 4-4-4-3 à 1440. Deux écrans
     de sorts se rangeaient différemment selon qu'ils débordaient ou non.
     ⭐ LA NATURE SE DIT, ELLE NE SE DEVINE PAS : `refKind` est déjà la donnée
     qui dit « ce sont des sorts » — le cadre la porte, le style la lit. */
  const bloc = el("section", "choix-glisse");
  /* 🔴 LE RÉGIME DE RANGEMENT SE DIT, IL NE SE DÉDUIT PAS — et il tient en UN
     mot, lu par le style. Trois régimes coexistent (Eric, 2026-08-29) :
       · `sorts`  → trois par rangée, cinq rangées (15 = LISTE_PAR_PAGE) ;
       · `caracs` → les six sur une seule ligne ;
       · `skills` → quatre par rangée, la ligne courte centrée.
     ⛔ POURQUOI UN ATTRIBUT ET PAS TROIS CLASSES QUI S'EXCLUENT : la version
     précédente écrivait chaque régime en `:not()` des deux autres. Elle s'est
     cassée TROIS fois de suite — un `:not()` de plus change la spécificité,
     donc un régime se mettait à battre un autre par accident (les six caracs
     repassées au socle et rangées 3 + 3). Trois valeurs d'un même attribut ont
     la MÊME spécificité et ne peuvent pas se battre : une seule est vraie. */
  /* 🔒 LOT 173 — le régime `sorts` SE DÉCLARE aussi (`rangee: "sorts"`), comme
     `caracs` : le sélecteur d'outils de Skills range ses jetons par trois sans être
     un écran de sorts (Eric, 07/09 : *« 3 rangées de 3 superposées »*). Le mot
     dit le régime, le genre du record ne le devine plus seul. */
  bloc.dataset.rangs = rangeeStyle === "caracs" ? "caracs"
    : (rangeeStyle === "sorts" || refKind === "spell") ? "sorts" : "skills";
  /* 📏 ET LA RANGÉE LA PLUS DENSE SE DÉCLARE — précision du 29/08 au soir.
     La cote cédée divisait par la LOI des collecteurs (4) même quand l'écran
     n'a qu'UN créneau : à 360, Identity rendait des cases de 78 et la tête
     « ALIGNMENT » cassait en deux pour neuf pixels — un prix payé à une
     rangée qui n'existe pas. La rangée la plus dense d'un écran est
     max(3 jetons, ses collecteurs RÉELS plafonnés à la loi) ; l'émetteur la
     connaît, le style la lit. Les six caracs gardent leur mot. */
  /* ⛔ EN ATTRIBUT, JAMAIS EN STYLE EN LIGNE (garde 7) : trois valeurs d'un
     même attribut, même spécificité, lues par listes.css. */
  bloc.dataset.dense = String(rangeeStyle === "caracs" ? 6
    : Math.max(3, Math.min(bloc.dataset.rangs === "sorts" ? 3 : 4,
        Array.isArray(slots) ? slots.length : 1)));
  bloc.dataset.status = plan.status;
  /* ⛔ ON NE NOMME PAS DEUX FOIS (§1 quinquies) — un appelant dont la DALLE
     porte déjà le nom de l'écran passe `titre: null`, et l'organe se tait.
     Les appels existants ne changent pas d'un pixel (lot 77). */
  if (titre) bloc.append(el("h3", null, [text(titre)]));
  /* 🔴 LE COMPTE NE PARAÎT QUE S'IL COMPTE QUELQUE CHOSE — Eric, 2026-08-26 :
     *« dégage les 1 of 1 chosen »*, puis, quand j'avais tout retiré : *« on les
     remet quand c'est utile, PAS LÀ »*.

     ⛔ CE QUE J'AVAIS FAIT ET QUI ÉTAIT TROP : je l'avais supprimé partout, et
     j'avais même écrit dans ce fichier qu'il ne fallait surtout pas le
     remettre pour les choix multiples. Eric a tranché l'inverse, et il a
     raison — la note est réécrite dans son sens, elle ne reste pas debout à
     côté de sa décision.

     ⭐ LE CRITÈRE EST « EST-CE QUE ÇA APPREND QUELQUE CHOSE ? » : à UN créneau,
     « 0 of 1 chosen » n'apprend rien. Le collecteur est sous les yeux du
     joueur — rempli, il porte le doré et le relief ; vide, son liseré
     pointillé et un tiret. **Compter une case que l'on VOIT, c'est dire deux
     fois la même chose**, et ici c'est une ligne entière pour zéro information.
     ⭐⭐ À PLUSIEURS, IL APPREND VRAIMENT : « 2 of 4 chosen » sur quatre
     créneaux se lit d'un coup d'œil là où il faudrait sinon compter les cases
     pleines — et le QCM de classe en a 2, 3 ou 4 selon la classe.

     📌 `unite` reste ce qu'il était (2026-08-20) : deux écrans, deux économies
     — on CHOISIT des sorts, on DÉPENSE des points, et « 3 of 6 chosen » sur une
     bourse dirait au joueur qu'il lui reste trois choix quand il lui reste deux
     points. ⛔ L'organe ne le devine pas : l'appelant le dit. */
  /* ⚖️ `compte: false` — la déviation DÉCLARÉE : l'appelant qui porte le compte
     AILLEURS (le sélecteur de Skills le dit dans son aiguilleur — Eric, 07/09 :
     *« si on dégage le 0 of 4 picked ? l'aiguilleur en haut peut donner des infos
     relatives à ce choix »*) le retire d'ici. Une voix, un lieu ; la ligne gagnée
     (15 + 8) paie la quatrième rangée de jetons. */
  if (plan.expected > 1 && compte !== false) {
    bloc.append(el("p", "choix-glisse-compte",
      [text(`${plan.answered} of ${plan.expected} ${unite || "chosen"}`)]));
  }

  const poser = (valeur, chemin) => act(refKind
    ? { kind: "choose", path: chemin, ref: { kind: refKind, id: valeur } }
    : { kind: "set", path: chemin, value: valeur });

  /* ── LE VIVIER : une pastille par option ──────────────────────────────
     ⭐ Une option DÉJÀ POSÉE est `disabled`, pas marquée « enfoncée » : elle
     n'est pas un interrupteur à deux états, elle est ailleurs. C'est aussi ce
     qui la tient hors du garde `aria-pressed` — un bouton à état devrait
     annoncer le sien, celui-ci n'en a pas. */
  /* ⚠️ `selected` EST UN TABLEAU, PAS UNE VALEUR — lu dans `decisions[]`, pas
     supposé : `catalogueCursor` fait déjà `plan.selected[0]`, et `renderPicker`
     reçoit le tableau entier. Le traiter comme un scalaire passait un objet à
     `query()`, qui a jeté « l'id doit être une chaîne ». Une forme se lit. */
  const choisiDe = (slot) => (Array.isArray(slot.selected) ? slot.selected[0] : slot.selected) || null;
  const posees = new Set(slots.map(choisiDe).filter(Boolean));
  const vivier = el("ul", "glisse-vivier");
  /* 🧊 IL N'Y A PLUS DE SECOND DÉFILEMENT ICI — Eric, 2026-08-20 : *« il ne
     faut plus d'ascenseurs couplés avec des actions drag and drop »*. Le
     vivier déclarait `data-scroller="grille"` parce qu'il en portait un ; il
     n'en porte plus, donc il ne déclare plus rien.
     ⚠️ LA SUITE DE CETTE PHRASE A CHANGÉ LE 2026-08-26, et c'est ce lot-ci :
     elle disait *« la liste défile avec la page »*. Une liste de jetons ne
     défile plus du tout — elle PAGINE (NORMES.md §5). *« On lit un texte de
     haut en bas ; on CHOISIT parmi des jetons, et un jeton hors écran est
     introuvable »* (§5 bis). */
  const toutes = rangesParNom(slots[0].options || [], labelOf);
  /** UN JETON DU VIVIER, AVEC SON GESTE ARMÉ.
   *  ⭐ EXTRAIT POUR LA PAGINATION, ET C'EST LA SEULE RAISON : tourner une page
   *  remplace les `li` du vivier, donc il faut savoir en refabriquer un — armé,
   *  pas seulement dessiné. Une page tournée dont les jetons ne répondent plus
   *  au doigt serait pire qu'une liste sans fin. */
  const faireJeton = (id) => {
    const item = el("li", null);
    const jeton = el("button", "glisse-jeton", [text(abrege(labelOf ? labelOf(id) : id))]);
    jeton.type = "button";
    jeton.dataset.valeur = id;
    /* 🔴 UN JETON DE QUANTITÉ NE S'ÉPUISE PAS — Eric, 2026-08-19 : *« je suis
       bloqué, les +1 sont épuisés, ils devraient être illimités »*.
       ⭐ LA RÈGLE D'ORIGINE RESTE JUSTE POUR CE QU'ELLE VISAIT : un lignage, un
       sort mineur, une compétence ne se prennent qu'une fois — le jeton posé
       est AILLEURS, donc éteint. Mais « +1 » n'est pas un objet unique, c'est
       une VALEUR : on peut en poser sur plusieurs récepteurs. Épuiser une
       valeur après un usage bloquait l'écran, et c'est ce qui est arrivé. Le
       vivier dit donc lui-même s'il se consomme. */
    jeton.disabled = reutilisable ? false : posees.has(id);
    /* 🖐️ LOT 340 — LA GRAMMAIRE « ARMER PUIS POSER » (Eric, 28/09, NORMES `geste-armer-puis-poser`) :
       VOIR = tap / clic droit (l'info, s'il y en a une) ; ARMER = clic gauche / appui long, et les créneaux
       LIBRES s'allument ; POSER = clic ou tap sur un créneau allumé, ou glisser.
       🧊 L'ANCIENNE LOI DU 16/08 EST MORTE ICI : « à la souris le clic gauche POSE au premier créneau
       libre » n'existe plus (réponse 1a : « un clic arme, il ne pose plus »). */
    armerJeton(jeton, {
      grammaire: true,
      portee: bloc,
      /* 🖐️ LOT 361 — la valeur et son vivier : ce qui survit au repeint du `rename` d'Identity */
      cle: `choix:${clefDePage}:${id}`,
      onVoir: onInfo ? () => onInfo(id) : undefined,
      onLever: (x, y) => fantomeLever(jeton, x, y),
      onBouger: (x, y) => fantomeSuivre(x, y),
      onPoser: () => fantomeRanger(),
      onTap: () => {},
      onDepot: (chemin) => poser(id, chemin)
    });
    /* LE CLIC DROIT — l'autre moitié de la même décision. `preventDefault`
       parce qu'un menu contextuel de navigateur par-dessus la fiche n'est
       pas une réponse à « qu'est-ce que ce sort ? ». */
    /* 🖐️ LOT 340 — le clic droit (VOIR) est posé par `armerJeton` lui-même (`onVoir`) : ⛔ plus ici, deux écouteurs ouvriraient deux fois. */
    item.append(jeton);
    return item;
  };

  /* ══ LA PAGINATION — NORMES.md §5, portée du produit ENTIER ═════════════
     🔴 ELLE EST ICI ET PAS DANS LES QUATRE ÉCRANS. Species, Class, Inheritance
     et Identity ne fabriquent pas leur vivier : ils remettent un plan à cet
     organe, qui en tire les jetons. Paginer chez eux, ce serait quatre copies
     de la même arithmétique et quatre jeux de chevrons — exactement ce que
     `tests/listes.test.mjs` existe pour empêcher (*« le premier de ces écrans à
     se construire pouvait écrire 12 ou 20 »*). Un seul organe, quatre écrans
     servis, et le cinquième — les langues de l'Héritage, rendues par la
     coquille — servi sans qu'on ait eu à y toucher.

     ⛔ ET LE NOMBRE NE SE RECOPIE PAS : `pageDeListe` porte le défaut au socle
     (`normes.mjs`). Cet organe n'a aucune raison de dévier, donc il ne passe
     aucun nombre. */
  const clefDePage = slots[0].path;
  let page = pageDuVivier.get(clefDePage) || 0;
  /* 🔎 LOT 426 — LA RECHERCHE, AU-DESSUS DU VIVIER. `recherche: { invite, annonce, texteDe }` est une
     déviation DÉCLARÉE par l'appelant (les dons d'origine) ; les autres viviers ne changent pas d'un pixel.
     ⭐ ELLE NE PARAÎT QUE SI LA LISTE TOURNE DES PAGES : chercher dans neuf jetons qu'on a tous sous
     les yeux, c'est une ligne pour rien. Le nombre de pages se lit sur la liste ENTIÈRE, pas sur ce qui
     reste après le filtre — sinon l'outil disparaîtrait à la première lettre qui le rend utile.
     ⭐ LE NOM D'ABORD, LE TEXTE ENSUITE : « init » trouve Magic Initiate par son nom ; « initiative »
     trouve aussi Alert, par ce qu'il accorde (`texteDe`, lu au record par l'appelant). Les noms trouvés
     passent devant, chaque groupe dans l'ordre du vivier. */
  const pagesEntieres = (parPage ? pageDeListe(toutes, 0, parPage) : pageDeListe(toutes, 0)).pages;
  const cherche = Boolean(recherche) && pagesEntieres > 1;
  /* 📏 LE CHAMP PREND LA PLACE D'UNE RANGÉE, IL NE S'AJOUTE PAS À LA PAGE — mesuré par le fil de mise en ligne avec les
     39 dons de la table d'Eric : cinq rangées PLUS le champ poussaient `Cancel` et `Done` hors de l'écran, et la page
     défilait (515 dans 500 sur iPad). ⛔ *« Pas de scroll dans le builder »* (Eric). Un vivier cherché rend donc une
     rangée de trois au champ : douze par page au lieu de quinze, jetons à la même cote. */
  const parPageVue = cherche ? Math.max(RANGEE_DU_VIVIER_PAGINE, (parPage || LISTE_PAR_PAGE) - RANGEE_DU_VIVIER_PAGINE) : parPage;
  /* 📚 ET LE LIVRE — Eric, 31/12, en voyant le champ seul : *« utilise les filtres de recherches déjà utilisés, search +
     livre »*. C'est l'outil des listes de Manage (la fiche, `page/gestion.js`) : un champ `Search` et un menu des livres,
     en trois lettres, chacun avec son compte. `recherche.livreDe(id)` rend le code du livre ; le menu ne paraît que si
     la liste en mêle au moins deux. Le compte d'un livre suit le mot cherché (comme sur la fiche). */
  const memoire = cherche ? (filtreDuVivier.get(clefDePage) || { mot: "", livre: "" }) : { mot: "", livre: "" };
  let terme = sansCasse(memoire.mot);
  const livreDe = cherche && typeof recherche.livreDe === "function" ? (id) => String(recherche.livreDe(id) || "") : null;
  const livres = livreDe ? [...new Set(toutes.map(livreDe).filter(Boolean))].sort() : [];
  let livre = livres.length > 1 && livres.includes(memoire.livre) ? memoire.livre : "";
  const nomDe = (id) => sansCasse(labelOf ? labelOf(id) : id);
  /** ce qui répond au mot cherché, dans le livre `duLivre` (vide : tous) */
  const retenuesDans = (duLivre) => {
    const base = duLivre ? toutes.filter((id) => livreDe(id) === duLivre) : toutes;
    return parLeMot(base);
  };
  const retenues = () => retenuesDans(livre);
  const parLeMot = (toutes) => {
    if (!terme) return toutes;
    const parNom = toutes.filter((id) => nomDe(id).includes(terme));
    if (!recherche || typeof recherche.texteDe !== "function") return parNom;
    const deja = new Set(parNom);
    /* ⚠️ Dans le texte, le mot doit COMMENCER un mot, et compter trois lettres : « al » est dans
       « all », « also », « equal » — deux lettres prises n'importe où rendaient presque toute la liste. */
    if (terme.length < 3) return parNom;
    const debut = (texte) => (` ${sansCasse(texte)}`).replace(/[^a-z0-9]+/g, " ").includes(` ${terme}`);
    return [...parNom, ...toutes.filter((id) => !deja.has(id) && debut(recherche.texteDe(id)))];
  };
  let options = retenues();
  /* ⛔ LE COMPTE D'OBJETS EST CELUI DE LA LISTE ENTIÈRE, PAS DE LA PAGE : c'est
     ce qui attend le joueur, pas ce qu'il a sous les yeux — et il vient de la
     MÊME source que les jetons. Écriture d'Équipement, au mot près : le total
     à gauche, la page à droite. */
  const totalDesObjets = el("span", "grille-compte", [text(String(options.length))]);
  const compteDesPages = el("span", "grille-compte");

  /* les deux chevrons, tenus ici pour s'éteindre quand le filtre ne laisse qu'une page */
  const fleches = [];
  function remplirVivier() {
    /* ⚖️ `parPage` : la déviation DÉCLARÉE de NORMES §5 — l'appelant qui ne
       peut pas offrir cinq rangées passe SON nombre, et le défaut du socle
       reste seul partout ailleurs. */
    const vue = parPageVue ? pageDeListe(options, page, parPageVue) : pageDeListe(options, page);
    page = vue.page;
    pageDuVivier.set(clefDePage, page);
    /* ⛔ ON NE REMPLACE PAS SOI-MÊME : `tests/socle.test.mjs` tient une liste
       NOIRE — `innerHTML`, `replaceChildren`, `removeChild` — et `socle.mjs`
       est le seul remplaçant du dépôt. Le vivier ne défile plus depuis le
       2026-08-20, donc il n'a aucune position à conserver ; ce n'est pas une
       raison d'ouvrir la porte que ce garde ferme. */
    /* 🔎 LOT 426 — rien ne répond au mot cherché : le vivier le DIT, il ne se vide pas en silence. */
    swapContent(vivier, vue.objets.length > 0 || !(terme || livre)
      ? vue.objets.map((id) => faireJeton(id))
      : [el("li", "glisse-vivier-vide", [text((recherche && recherche.rien) || "No match.")])]);
    compteDesPages.textContent = `${vue.page + 1}/${vue.pages}`;
    totalDesObjets.textContent = String(options.length);
    for (const f of fleches) f.disabled = vue.pages < 2;
    return vue;
  }
  /** le menu des livres : `Any source (39)`, `FHD (4)`, `PHB (10)`… — les comptes se relisent à chaque frappe */
  let menu = null;
  const direLesComptes = () => {
    if (!menu) return;
    for (const o of menu.querySelectorAll("option")) o.textContent = `${o.dataset.mot} (${retenuesDans(o.value).length})`;
    menu.dataset.actif = livre ? "oui" : "non";
  };
  if (cherche) {
    const outil = el("div", "glisse-outil");
    outil.setAttribute("role", "search");
    const champ = el("input", "glisse-recherche");
    champ.type = "search";
    champ.placeholder = recherche.invite || "Search…";
    /* le nom dit le VIVIER cherché : c'est aussi l'identité que `repeint.mjs` relit après un repeint */
    champ.setAttribute("aria-label", recherche.annonce || `Search ${clefDePage}`);
    champ.setAttribute("autocomplete", "off");
    champ.setAttribute("autocapitalize", "off");
    champ.setAttribute("spellcheck", "false");
    champ.setAttribute("enterkeyhint", "search");
    champ.value = memoire.mot;
    /* ⭐ À CHAQUE FRAPPE, ET SANS `onAction` — la raison du tambour et de la page tournée : la coquille
       répond à toute action par un repeint, qui démonterait le champ sous les doigts. Le vivier se
       remplit lui-même ; le carnet n'a rien à savoir d'un mot cherché. */
    const filtrer = () => {
      filtreDuVivier.set(clefDePage, { mot: champ.value, livre });
      terme = sansCasse(champ.value);
      options = retenues();
      page = 0;
      remplirVivier();
      direLesComptes();
    };
    champ.addEventListener("input", filtrer);
    outil.append(champ);
    if (livres.length > 1) {
      /* ⭐ Un `<select>` natif : le menu du système, au doigt comme à la souris. Son habit est dessiné par sa boîte
         (`appearance: none`, chevron tracé) — sous le moteur de Safari un select rhabillé ne peint pas son texte
         autrement (leçon de la fiche, lot 410). */
      const boite = el("span", "glisse-livre");
      menu = el("select", "glisse-livre-menu");
      menu.setAttribute("aria-label", recherche.motLivre || "Any source");
      for (const [valeur, mot] of [["", recherche.motLivre || "Any source"], ...livres.map((l) => [l, l])]) {
        const o = el("option", null, [text(mot)]);
        o.value = valeur;
        o.dataset.mot = mot;
        if (valeur === livre) o.selected = true;
        menu.append(o);
      }
      menu.value = livre;
      menu.addEventListener("change", () => { livre = menu.value; filtrer(); });
      boite.append(menu);
      outil.append(boite);
      direLesComptes();
    }
    bloc.append(outil);
  }
  const vue = remplirVivier();

  /* ⏳ LES CHEVRONS S'EFFACENT QUAND IL N'Y A QU'UNE PAGE — et ce point n'est
     PAS tranché par Eric (NORMES.md §5, *« les flèches quand il n'y a qu'une
     page : disparaissent-elles ? »*). Le choix le plus SOBRE est pris ici, et
     il est dit plutôt que masqué : deux flèches qui ne mènent nulle part sont
     deux cibles tactiles mortes, et surtout elles coûtent 96 px de largeur à
     une rangée qui n'en a que 20 de reste. ⭐ Sa conséquence mesurée : sept des
     neuf viviers du personnage-témoin ne changent pas d'un pixel.
     🔴 UN MOT D'ERIC LE RENVERSE — il suffit de rendre la rangée toujours. */
  /* 🔎 LOT 426 — un vivier cherché GARDE sa rangée à chevrons même quand le filtre tient en une page :
     la rangée porte la cote des jetons (`:has(.grille-rang)`, listes.css), et un jeton qui changerait de
     taille à la troisième lettre serait pire qu'une flèche éteinte. */
  if (vue.pages > 1 || cherche) {
    const gauche = el("div", "grille-gouttiere");
    const avant = chevron("‹", "Previous page", () => tournerPage(-1));
    const apres = chevron("›", "Next page", () => tournerPage(1));
    fleches.push(avant, apres);
    for (const f of fleches) f.disabled = vue.pages < 2;
    gauche.append(avant, totalDesObjets);
    const droite = el("div", "grille-gouttiere");
    droite.append(apres, compteDesPages);
    const rang = el("div", "grille-rang");
    rang.append(gauche, vivier, droite);
    bloc.append(rang);
  } else {
    bloc.append(vivier);
  }

  /* ⭐ TOURNER UNE PAGE NE PASSE PAS PAR `onAction`, ET C'EST LA MÊME RAISON
     QU'AU TAMBOUR : la coquille répond à toute action par un `refresh()` qui
     reconstruit la carte entière. Une page tournée qui dispatcherait ferait
     démonter le vivier sous le doigt. On se met à jour soi-même ; le carnet
     n'a rien à savoir d'un numéro de page — ce n'est pas une décision de
     personnage. */
  function tournerPage(sens) {
    page += sens;
    remplirVivier();
  }

  /* ── LES CRÉNEAUX : les cibles du glisser, et le seul endroit qui vide ──
     🔴 `rangee: "caracs"` — Eric, 2026-08-29 : *« tous les collecteurs avec
     les 6 caracs : STR DEX CON INT WIS CHA, règle spécifique, là on met tout
     sur une ligne »*. L'appelant le DIT, le style ne le devine pas : compter
     six créneaux aurait rangé sur une ligne n'importe quel écran qui en porte
     six, et une exception se NOMME (loi de cette feuille). */
  const rangee = el("div", "glisse-creneaux"
    + (rangeeStyle === "caracs" ? " glisse-creneaux--caracs" : ""));
  for (const slot of slots) {
    const creneau = el("button", "glisse-creneau");
    creneau.type = "button";
    creneau.dataset.creneau = slot.path;
    const choisi = choisiDe(slot);
    creneau.dataset.creneau = slot.path;
    creneau.dataset.rempli = choisi ? "true" : "false";
    /* 🔴 VERT POSÉ, ROUGE INVALIDE — Eric, 2026-08-19 : *« quand un objet est
       posé dans son contenant il devient vert, un objet non valide est
       rouge »*. L'invalidité est PRONONCÉE PAR LE CARNET (`slot.lock`), jamais
       devinée ici : un écran qui jugerait tout seul ce qui est valide serait un
       second juge, et les deux divergeraient. */
    creneau.dataset.invalide = slot.lock ? "true" : "false";
    /* ⭐ UN CRÉNEAU PEUT SE NOMMER LUI-MÊME (2026-08-19). Numéroter convient
       quand les créneaux sont interchangeables — trois sorts mineurs, deux
       compétences de classe. Mais la bourse d'espèce a des récepteurs qui SONT
       des compétences nommées : « Skill 1 » y perdait l'information qu'on
       vise. Un `mot` posé sur le créneau gagne donc sur la numérotation. */
    /* 🔴 ET L'INDEX NE SE POSE QUE S'IL Y A DE QUOI COMPTER — 26/08. Un
       créneau unique s'appelait « Gender 1 » : ⛔ **un « 1 » qui n'est jamais
       suivi d'un « 2 » ne numérote rien** — il occupe une ligne pour ne rien
       distinguer, et cette ligne est exactement celle qui faisait déborder le
       collecteur de son gabarit. */
    const nom = slot.mot || (slots.length > 1
      ? `${mot || "Choice"} ${slot.index + 1}`
      : (mot || "Choice"));
    creneau.append(el("span", "glisse-creneau-nom", [text(nom)]));
    creneau.append(el("span", "glisse-creneau-valeur", [
      /* Le récepteur abrège comme le vivier : c'est la MÊME case, et un nom
         qui déborderait ici déborderait de la réponse, pas de la question. */
      /* 🔴 VIDE, LA CASE DIT CE QU'ELLE ATTEND — Eric, 2026-08-26 : *« drop it
         here, en T1, dans le collecteur ; ça disparaît quand c'est rempli »*.

         ⭐ ET ÇA VIENT JUSTE APRÈS LE RETRAIT DU POINTILLÉ, ce qui n'est pas un
         hasard : tant qu'un contour tireté entourait la case, le tiret suffisait
         — la BOÎTE disait « dépose ici », le tiret disait « rien encore ». Le
         contour parti, il ne restait qu'un tiret pour porter les deux messages,
         et un tiret ne dit pas ce qu'on attend de vous.
         ⭐⭐ Le mot le fait, et il ne coûte rien de plus : il occupe la ligne
         que le tiret occupait déjà, dans le même corps.
         ⚠️ IL S'EFFACE AU REMPLISSAGE, c'est la seconde moitié de la consigne —
         une consigne qui reste après avoir été suivie devient du bruit, et pire,
         elle ferait douter de ce qui est posé. */
      text(choisi ? abrege(labelOf ? labelOf(choisi) : choisi) : "drop here")
    ]));
    /* 🔴 ON N'ANNULE PLUS EN TAPANT — Eric, 2026-08-19, et sa raison est une
       PRÉVISION, pas un goût : *« clic annule : non, car si on implémente le
       clic point A / clic point B = A va sur B, ça va foutre la merde »*. Il a
       raison : le jour où le tap sert à DÉSIGNER une cible, un tap qui vide
       aussi rendrait le même geste ambigu selon l'état de la case. On ne
       construit pas une porte qu'il faudra murer.

       ⭐ ON ANNULE EN RESSORTANT L'OBJET : glisser le contenu d'un récepteur
       hors de lui le rend au vivier. C'est le geste inverse du dépôt, donc
       personne n'a à l'apprendre — et Eric le note comme un défaut GLOBAL du
       site, pas comme une demande locale.
       ⚠️ « Hors de lui » et pas « sur le vivier » : viser une zone précise pour
       jeter est plus dur que de lâcher n'importe où. */
    if (choisi) {
      creneau.setAttribute("aria-label", `${nom} — drag out to clear`);
      armerJeton(creneau, {
        /* 🖐️ LOT 340 — la même grammaire : armé, il montre les créneaux libres où le déplacer */
        grammaire: true,
        portee: bloc,
        cle: `creneau:${slot.path}`,   // 🖐️ LOT 361 — le créneau rempli est l'objet qu'on déplace
        onVoir: onInfo ? () => onInfo(choisi) : undefined,
        onLever: (x, y) => fantomeLever(creneau, x, y),
        onBouger: (x, y) => fantomeSuivre(x, y),
        onPoser: () => fantomeRanger(),
        onTap: () => {},
        onDepot: (chemin) => {
          /* Lâché AILLEURS : on vide. Lâché sur un autre récepteur : on
             déplace — poser puis vider, dans cet ordre, pour qu'aucune image
             ne montre la valeur nulle part. */
          if (chemin && chemin !== slot.path) poser(choisi, chemin);
          act({ kind: "clear", path: slot.path });
        },
        onHorsCible: () => act({ kind: "clear", path: slot.path })
      });
    } else {
      creneau.setAttribute("aria-label", `${nom} — empty`);
    }
    rangee.append(creneau);
  }
  bloc.append(rangee);
  /* Tout posé, rien d'invalide : le bloc le DIT (⏳ la phrase d'Eric sur ce
     point est arrivée coupée — « quand tout le drop down est valide… » — donc
     le bloc porte l'état et l'écran en fera ce qu'Eric décidera). */
  /* 🔴 DÉPASSÉ = ROUGE, ET C'EST LE CARNET QUI LE DIT — Eric, 2026-08-19, sur
     capture : trois « +1 » posés sur un budget de DEUX, compteur « 3 of 2 », et
     tout en vert. Le rouge existait et ne se levait jamais : il attendait un
     `lock`, que rien ne produit ici.

     ⭐ L'ÉCRAN NE JUGE TOUJOURS RIEN. Le plan publie `answered` et `expected` ;
     comparer deux nombres qu'on lui donne n'est pas prononcer une règle, c'est
     lire celle qu'il a déjà prononcée. Un écran qui déciderait lui-même du
     budget serait un second juge — celui-ci ne fait que cesser d'ignorer le
     premier.

     ⛔ ET DÉPASSÉ N'EST PAS COMPLET : un `Done` vert sur un budget explosé
     inviterait à valider une faute. */
  /* 🚨 ET LE VERROU DU NOYAU COMPTE AUTANT QUE LE NOMBRE — Eric, 2026-08-29 :
     *« SB3 Wizard : blocage des boutons oui mais PAS DE GENDARME putain ! »*
     ⚠️ MESURÉ : `answered > expected` compare des RÉPONSES. Sur une bourse, on
     peut remplir deux collecteurs (2 de 2 répondus, donc « pas trop ») en
     dépensant cinq points pour deux — le budget explose, l'écran reste calme.
     Le noyau, lui, l'avait dit : il posait `plan.lock`. Personne ne l'écoutait.
     ⭐ MÊME LOI QU'AU PIED (le `Done` désarmé sous verrou, corrigé le même
     jour) : quand le noyau refuse, l'écran le DIT — le rouge signale, et le mot
     dit lequel. Un blocage sans explication laisse le joueur deviner. */
  const trop = Boolean(plan.lock)
    || (Number.isInteger(plan.answered) && Number.isInteger(plan.expected)
      && plan.answered > plan.expected);
  bloc.dataset.trop = String(trop);
  /* 🟢 « TOUT POSÉ » EST LE VERDICT DU PLAN, PAS LE COMPTE DES CASES — Eric,
     lot 123, 2026-09-02 : *« le liseré autour des collecteurs ne passe pas de
     bleu à vert quand j'ai dépensé tout le budget »*.

     ⛔ CE QUI ÉTAIT ÉCRIT : `slots.every(choisiDe)` — « complet » y voulait
     dire TOUTES LES CASES REMPLIES. NORMES §2 ter dit *« tout posé »*,
     c'est-à-dire **le choix est fini**. Les deux se confondent tant qu'il y a
     autant de points que de cases, et divergent dès qu'il y en a moins.
     📏 MESURÉ : Elestu, 2 points pour TROIS collecteurs. `+2` sur Delve →
     la consigne dit « 2 of 2 points spent », le `Done` du pied est vert, et
     `data-complet` rend **`false`** : Delve reste bleu `rgb(95,144,199)`, les
     deux autres transparents. Même chose sur l'Elfe avec `+1` puis `+1`.
     ⭐ LE VERT ÉTAIT STRUCTURELLEMENT INATTEIGNABLE sur toute bourse captive :
     on ne remplit jamais trois cases avec deux points. Ce n'était donc pas un
     réglage manquant, c'était une condition qu'aucun personnage ne pouvait
     satisfaire.

     ⭐ ET LA VÉRITÉ ÉTAIT DÉJÀ LÀ, DEUX LIGNES PLUS HAUT : `plan.answered` et
     `plan.expected`, que `trop` lisait déjà pour rougir. L'écran ne se met pas
     à juger — il finit de lire le seul juge, au lieu de compter des cases.
     C'est mot pour mot le test que `budgetDepense` (species-step) porte depuis
     le 27/08 pour la porte du SB : `answered === expected`, refusé sous verrou.
     ⚠️ D'où la porte VERTE au-dessus de collecteurs BLEUS : deux organes du
     même écran répondaient à deux questions différentes.

     ⛔ TROIS REFUS SURVIVENT, et chacun a payé son incident :
       · `!trop` — un budget explosé ne devient jamais vert (19/08, « 3 of 2 ») ;
       · `!s.lock` — une mauvaise pose garde le rouge, elle ne se laisse pas
         recouvrir par un vert d'ensemble (NORMES §2 ter) ;
       · `attendu > 0` — même garde que `budgetDepense` : un plan qui n'attend
         rien ne se déclare pas satisfait, sinon un champ vide naîtrait vert.
     ⚠️ ET LE REPLI RESTE LE COMPTE DES CASES pour un plan qui ne publie aucun
     nombre utilisable — il n'y a alors rien d'autre à lire, et c'est
     exactement ce que faisait la ligne d'avant. */
  const attendu = Number(plan.expected);
  const chiffre = Number.isFinite(attendu) && attendu > 0;
  const fini = chiffre ? Number(plan.answered) === attendu : slots.every((s) => choisiDe(s));
  bloc.dataset.complet = String(!trop && fini && slots.every((s) => !s.lock));

  /* Le mot du gendarme REMPLACE la consigne : une consigne qui explique
     comment faire, sous un refus, dit la mauvaise chose au mauvais moment. */
  const motDuPied = plan.lock ? refusalWord(plan.lock) : consigne;
  if (motDuPied) bloc.append(el("p", "glisse-consigne", [text(motDuPied)]));
  return bloc;
}

/* ══ LOT 212 — LE FANTÔME S'EXPORTE ═══════════════════════════════════════
   Eric, 16/09, sur l'écran R : *« ils ont un fantôme »*. Les jetons posés sur
   le pantin se glissent (vers le collecteur, vers un autre emplacement) et
   doivent suivre le doigt comme ceux d'un vivier. ⛔ Pas une seconde copie
   du fantôme dans `gear-ecran.mjs` : les trois gestes ci-dessus sont LE
   fantôme du dépôt, ils s'exportent tels quels. La copie porte les classes
   du jeton d'origine + `glisse-fantome` : c'est l'habit de l'organe copié qui
   la peint (`.gear-emplacement` pour R), montée dans `.app` pour l'échelle. */
export const fantome = { lever: fantomeLever, suivre: fantomeSuivre, ranger: fantomeRanger };
