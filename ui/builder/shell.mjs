/* ══ LA COQUILLE DU BUILDER — lots 30/31/33, REFONDUE AU LOT 58 ═══════
   Zéro framework, zéro build (loi Q3 du chantier) : DOM natif, ESM natif.

   🔴 CE QUI A CHANGÉ AU LOT 58, ET C'EST LA FONDATION DU RESTE.
   Jusqu'ici, `render()` faisait `app.innerHTML = ""` : toute l'application
   était détruite et reconstruite à chaque clic, et RIEN ne conservait la
   position de défilement. C'était la cause commune de « ça saute » et « ça
   remonte vers le haut » (ERGONOMIE-BUILDER.md, partie A §0), et ça
   détruisait exactement les cinq choses que les invariants exigent de
   garder.

   ⛔ LE CADRE EST MAINTENANT CONSTRUIT UNE FOIS ET NE MEURT JAMAIS :
   `mountFrame()`, plus bas. On y écrit des ATTRIBUTS, jamais des nœuds.
   Seul l'intérieur de la fiche est encore remplacé d'un coup — et
   `swapContent` (socle.mjs) y conserve le défilement.

   📌 LES RÈGLES SONT ÉCRITES À CÔTÉ DU CODE : `ui/builder/SOCLE.md`. Qui
   possède l'état · les trois verbes (`refresh` / `openSurface` / rien) ·
   ce qui ne se redessine jamais · ce qui doit survivre. Un lot d'écran lit
   ce fichier-là au lieu de deviner. */

import { bootEngine, loadDocSchema } from "./engine.mjs?v=958";
import { swapContent, keepInView, watchSnap, mountChevrons, EVENEMENT_RECADRER } from "./socle.mjs?v=958";
/* 🪙 LOT 316 — la bourse rend la monnaie, et chaque transaction s'annonce une seconde */
import { payerAvecMonnaie, enCuivre, annoncerLEcart } from "./monnaie.mjs?v=958";
import { mountPopup } from "./popup.mjs?v=958";
import { renderLorePanel } from "./lore.mjs?v=958";
import { nomDeFichier, renderReviewStep, renderSheetIncomplet, reviewValidate } from "./review-step.mjs?v=958";
/* 🃏 LOT 395 — LA FICHE V2 (maquette) : le hub de Sheet et la fiche en jeu. */
import { direSansFiche, adresseDeLaFiche, PAGE_DES_FICHES, MOTS_DE_SHEET } from "./sheet-hub.mjs?v=958";
import { creerLesNiveaux, donEnCours, echangeEnCours, drapeauxDuRecopie, ecranDesNiveaux, etapeRegleeParLesNiveaux, etapesAllumees, etapesDuNiveau, etapesFacultatives, evolue, motDeLaTuile, niveauEnCours, BILAN, RACINE_DES_NIVEAUX } from "./niveaux.mjs?v=958";
import { renderNiveaux, renderCatalogueDesNiveaux, renderCreationRecopiee, renderRailDesNiveaux, sortieDesNiveaux } from "./niveaux-ecran.mjs?v=958";
/* ⭐ LE VOYANT DU BELT LIT LA SIGNATURE DU JOUEUR, plus le carnet — voir
   `paintBelt`. `etapeFaite` reste l'organe de Review et n'est plus importé
   ici : deux réponses à deux questions différentes, chacune chez elle. */
import { estConfirme, refusDuDone, etatDeLEtape, etapeAchevee, itemsDeLEtape, refsMortsDeLEtape, refusSansFiche, ETAT, itemRepondu } from "./parcours.mjs?v=958";
import { DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DU_DON, DRAPEAU_DE_L_ECHANGE, STEPS, ceinture, cransAlignes, drapeauDeLEtapeDuNiveau, manqueDuCran } from "./etapes.mjs?v=958";
/* 🔴 LOT 201 — UN ÉCRAN VIDE SE NOMME. `ecran-mort.mjs` couvre l'écran qui
   REFUSE de se dessiner ; celui-ci couvre l'écran qui s'est dessiné VIDE
   (mesuré le 13/09 sur Species, capture d'Eric : belt, fond, `?`, rien).
   Un seul écrivain, dans `poserLaSortie` — le point que traversent les deux
   rendus. */
import { nommerLeVide } from "./ecran-vide.mjs?v=958";
import { renderGuideSpecifique, renderItem as renderItemDalle, renderBilan, renderGuideGeneral, motDe } from "./parcours-ecrans.mjs?v=958";
import {
  tutorielActif, setTutorielActif, generalVu, setGeneralVu,
  guideVu, setGuideVu,
  renderTutorielGeneral, renderTutorielSpecifique, renderPointInterrogation
} from "./tutoriel.mjs?v=958";
/* ⭐ LA MÉMOIRE DU NAVIGATEUR (2026-08-20) — elle n'est PAS l'export disque.
   Celle-ci reprend là où on en était ; `fichier.mjs` sort une copie qui
   survit au nettoyage du navigateur. Voir la tête de `memoire.mjs`. */
import { lirePersonnage, ecrirePersonnage, oublierPersonnage, lireBase, ecrireBase, oublierBase } from "./memoire.mjs?v=958";
import { lireLeFichier } from "./ouvrir.mjs?v=958";
/* ⭐ L'ÉCHELLE (2026-08-30) — le zoom du builder. Ce module possède le cran,
   la grandeur et les deux seuils ; la coquille ne fait que l'appliquer et le
   proposer au Menu. Voir `echelle.mjs`, et `tokens.css` pour le **blg**. */
import {
  appliquerEchelle, laPlaceDuDouble,
  /* ⭐ LE CRAN D'INTERFACE (lot 136) — la SURCHARGE du joueur, et l'état que
     l'écran Display affiche. ⛔ `etatDeLEchelle` est lu ICI et passé à l'écran :
     un écran qui referait l'arithmétique de l'échelle pourrait annoncer un
     cran que le builder ne sert pas. */
  setCranVoulu, etatDeLEchelle,
  /* ⭐ LE TEXTE GARDE SA TAILLE (20/09) — la sonde se pose ICI, une fois : la
     coquille est l'écrivain du DOM, `echelle.mjs` ne fait que la lire. */
  poserSondeTexte
} from "./echelle.mjs?v=958";
/* ══ LA VUE — un panneau, ou deux (lot 120) ════════════════════════════════
   Eric, 2026-09-02, croquis à l'appui. La PRÉFÉRENCE vit dans `vue.mjs` (une
   clef de navigateur, comme le tutoriel) ; la PLACE se demande à `echelle.mjs`,
   seul endroit qui connaît les cotes et le facteur. ⛔ Les deux ne se
   confondent pas : l'une dit ce que le joueur VEUT, l'autre ce que la fenêtre
   PORTE. Spec : vault `FH-WEB/FHPC/FHPCv2 double affichage.md`. */
import { vueDoubleVoulue, setVueDoubleVoulue } from "./vue.mjs?v=958";
/* ══ LES COLLECTIONS DE FONDS — lot 134 ════════════════════════════════════
   Eric, 2026-09-02 : *« On a déjà deux collections jour nuit, nous en aurons
   une 3e. Tu vas les stocker pour qu'on puisse les changer dans le menu. »*
   Même famille que la vue et le tutoriel : une PRÉFÉRENCE DE LECTEUR, gardée
   dans le navigateur, jamais un fait du personnage. ⛔ Et deux axes qui ne se
   confondent pas — la COLLECTION dit quelle paire, le THÈME de l'appareil dit
   laquelle des deux images ; le second reste une media query de `tokens.css`,
   sans une ligne ici. */
import {
  fondVoulu, setFondVoulu, chargerRegistre, collections, collectionServie, appliquerCollection
} from "./fonds.mjs?v=958";
/* ⭐ 2026-08-20 — la coquille rend UN écran de choix : les deux langues de
   l'Héritage. Ce n'est pas une entorse à « la coquille ne dessine pas » : le
   parcours de l'Inheritance vit ICI (elle n'a pas de catalogue), et son
   `itemCorps` y est déjà. */
import { planAt, planSlots } from "./carnet.mjs?v=958";
import { motDesAcquis } from "./deja-acquis.mjs?v=958";   // LOT 401
import { renderChoixGlisses } from "./glisser.mjs?v=958";
import { avantLeRepeint, champDeTexteActif } from "./repeint.mjs?v=958";
import { renderConceptStep } from "./concept-step.mjs?v=958";
/* ⚖️ LOT 350 — `creerUnPersonnage` et `popupDuJeu` sont partis avec le popup « SRD or
   Fate's Hand? » : la fenêtre `New character` et sa séquence les remplacent. */
import { renderUniverseStep, currentStack, fhRefChoices, FH_LAYER_IDS, sauvegarderPuisEteindre, NOM_DE_LA_VERSION_FH,
  popupNouveauPersonnage, nouveauPersonnageSelonLaVoie, personnageEnCours, ceQuiFaitLePersonnage, REGLAGES_DE_LA_PREMIERE_VISITE, NOM_DU_PERSONNAGE_NEUF,
  /* LOT 351 — la question du maître, peinte en FENÊTRE par `paintPopup` (voir là-bas). */
  renderConfirmationPile } from "./universe-step.mjs?v=958";
/* LOT 188 — les gestes PURS de `Layers` : ranger la pile montée sur le document,
   écrire son manifeste ; la coquille ne fait que monter ce que les fonctions rendent.
   🔄 LOT 351 — `couchesApresLeGeste` (le geste d'un enfant) est parti avec les six
   interrupteurs ; entre la question qui précède l'effacement d'un livre. */
/* 📚 LOT 393 — les catalogs connus, que la feuille des interrupteurs apprend de la coquille (seul écrivain), et la
   table des noms réservés de l'app (le juge du catalog) qui les sépare d'une couche de l'app. */
import { connaitreLesCatalogues, connaitreLesLivresDeLaTable, estUnLivreDeLaTable } from "./interrupteurs.mjs?v=958";
/* 📚 LOT 408 — les livres que le MJ ouvre : ce que le serveur donne, gardé ici, accordé au personnage. */
import { lireLesLivresDeLaTable, demanderLesLivres, accordDesLivres, livresDUneNaissance, avecLesLignes, lignesAPrendre, demanderUneLigne } from "./livres-de-la-table.mjs?v=958";
import { MOT_LIGNE_ABSENTE } from "./mot-du-choix.mjs?v=958";
import { estUnNomDeLApp } from "../../src/catalog/juge.mjs?v=958";
import { gestesDAlignement, manifesteDeLaPile, popupEffacerUnLivre, LIVRES_DU_JOUEUR, MOTS_DE_LAYERS,
  texteDuRefusDImport } from "./layers-ecran.mjs?v=958";
/* LOT 183 — la phrase de l'écran qui ne peut pas se dessiner. Sortie d'ici
   parce qu'une phrase choisie par une condition mérite un test qui la LIT,
   et que `shell.mjs` n'a aucun harnais de rendu (`tests/shell-wiring.test.mjs`). */
import { motDeLEcranMort, MOT_CRAN_NON_MONTE, MOT_SANS_NIVEAU_EN_COURS, motDesChoixNonResolus } from "./ecran-mort.mjs?v=958";
/* LOT 191 — LE MOT D'UN CHOIX, UN SEUL ORGANE : le nom du record s'il se
   résout, sinon le slug humanisé et le refus nommé. ⛔ `recordName` (qui
   rendait l'id nu) n'existe plus ; voir la tête de `mot-du-choix.mjs`. */
import { motDuChoix, motDUnRecordAbsent, motHumainDeLId } from "./mot-du-choix.mjs?v=958";
import { renderSkillsStep, skillsValidate, motDuVerrou, skillsCheminsDeReset, skillsReinitialiserEcran, skillsFermerAjout, skillsAnnulerAjout } from "./skills-step.mjs?v=958";
import {
  catalogueCursor, catalogueOptions, catalogueValidate, renderCatalogueRail, renderCatalogueCards, imageDeFiche
} from "./catalogue.mjs?v=958";
import { prechauffer } from "./images.mjs?v=958";
import { CLASS_CATALOGUE, renderClassCardBody, renderClassChoices, classPalier2 } from "./class-step.mjs?v=958";
import { SPECIES_CATALOGUE, renderSpeciesCardBody, renderSpeciesChoices, speciesPalier2 } from "./species-step.mjs?v=958";
/* LOT 187 — l'arrière-plan du SRD : le même catalogue que Species, servi quand
   `fh.inheritance` n'est PAS levé (voir `parcoursInheritance`). */
import { BACKGROUND_CATALOGUE, renderBackgroundCardBody, renderBackgroundChoices, backgroundPalier2, inheritanceMontee } from "./background-step.mjs?v=958";
/* 📍 LOT 190 — le blurb de Fate's Hand sur les fiches SRD, « pour le moment »
   (Eric, 09/09). Chargé au démarrage, à côté du moteur ; voir sa tête. */
import { chargerLaFicheDeSecours } from "./fiche-secours.mjs?v=958";
import { renderInheritanceStep, inheritanceValidate, renderBoostGlisse,
  renderFeatGlisse, renderFeatListeGlisse, renderFeatSortsGlisse,
  featSousLabel, featInfo,
  /* 🧬 LOT 364 — le B emboîté du don vaut pour toute racine de don (Versatile) */
  estRacineDeDon, donABranches, renderFeatMaitrisesGlisse, RACINE_DON_ARRIERE_PLAN } from "./inheritance-step.mjs?v=958";
/* 🧬 LOT 373 — « une valeur parmi N » : la caractéristique d'incantation du don, branche du B emboîté */
import { renderCaracteristiqueGlisse, caracPosee } from "./caracteristique-glisse.mjs?v=958";
import {
  renderAbilitiesStep, emptyAbilityAssign, abilitiesValidate, lotSansDes,
  /* 🌱 LOT 169 — le chemin où le trait s'écrit, et la lecture du drapeau des dés.
     Une seule source pour les deux : la coquille ne recopie ni le chemin ni la
     condition, elle les prend là où l'écran des caractéristiques les publie. */
  lotRattrape, CHEMIN_TRAIT_TARDIF
} from "./abilities-step.mjs?v=958";
/* ⭐ L'ORDRE SRD des six clefs — c'est lui qui donne son créneau à chaque
   caractéristique en `FREE` (voir `abilityFreeDirect`). Lu au moteur, jamais
   recopié : une seconde liste de six clefs finirait par diverger. */
import { ABILITY_KEYS } from "../../src/build/index.mjs?v=958";
import {
  renderDestinyStep, renderDestinyFinal, destinyValidate, currentArcanaId, drawArcana,
  DESTINY_ARCANA_PATH, arcanaNumeral
} from "./destiny-step.mjs?v=958";
import { renderCeremonie, DUREES as DESTINY_DUREES } from "./destiny-ceremonie.mjs?v=958";
import { renderEquipmentStep, equipmentValidate, currentCurrency, nextGearIndex, currentGearLines,
         currentSections, nextSectionIndex, boiteDeSection, nomDeSectionParDefaut, cheminDuDehors,
         butinDuDepart, departRepondu, cheminDuDepart,
         lignesDeSection, premierePlaceLibre, lieuDeLaBoite, seRange, cheminDuRang,
         boitesDehors, scinderLaLigne, retirerLaLigne, accorderLEquipe, appliquerLeButin, verserLeKit,
         pageActiveDeLEquipement, pageVoisineDeLEquipement, choisirLeSatellite,
         rangerParSend, placeLibreDans, materialiserLesDepots, disposerLeSac, MOT_SECTION_PLEINE,
         normaliserLeSac, nomDuProchainDepot, cheminDuDepot, chaineDeLaBoite,
         sectionPleine, ecritureDeLaDestruction } from "./equipment-step.mjs?v=958";
/* 🪟 LOT 307 — LE DOUBLE ÉCRAN DE L'ÉTAPE EQUIPMENT : l'organe unique qui dit QUAND deux
   pages s'ouvrent et OÙ chacune se pose. La coquille monte, elle ne décide pas. */
import { regimeDeLaVue, pagesDuDoubleEcran, construireLaLune, MOT_UN_SEUL_ECRAN } from "./double-ecran.mjs?v=958";
/* 🗄️ LOT 356 — `CASES_DU_SAC` N'EST PLUS IMPORTÉ ICI : il bornait la place neuve d'un objet
   (`placeNeuveDans`), et c'est désormais le sac tel qu'on le voit qui la dit (`placeLibreDans`,
   `rangerParSend`, `equipment-step.mjs`). La taille de la grille vient toujours du plan. */
import { poserLesDalles } from "./sac-ecran.mjs?v=958";
/* ⭐ MÊME LOI POUR LES ROUES DE WARES : un ruban posé sur un nœud détaché ne bouge pas. */
import { poserLesRoues } from "./wares-ecran.mjs?v=958";
/* ⭐ LE PLAFOND VIENT DE L'ÉCRAN QUI LE DESSINE, il ne se retape pas ici : une
   seconde constante divergerait le jour où le SRD ou Eric la bougerait. */
import { PLAFOND_HARMONISATION } from "./x1-ecran.mjs?v=958";
/* le panier du document — mêmes lecteurs que les écrans, jamais une copie */
import { currentCartLines, nextCartIndex } from "./equipement-pipeline.mjs?v=958";
import { CURRENCY_KEYS } from "../../src/build/index.mjs?v=958";
/* LOT 54, §1 — PAS `createDoc` : ce bloc refuse de se construire sans
   magasin, et le navigateur n'en a aucun (voir la tête de
   `src/doc/store.mjs` et `universe-step.mjs`). `createDocWriters` est
   PUR — ni magasin ni bus — importé directement de `writers.mjs`, jamais
   via `src/doc/index.mjs` (qui, lui, importe `store.mjs` et donc
   `node:crypto` : un import que le navigateur ne sait pas résoudre). */
import { createDocWriters } from "../../src/doc/writers.mjs?v=958";
/* ⛔ LOT 65 — `renderFiche` N'EST PLUS IMPORTÉ ICI, et c'est la fin d'une
   histoire : l'étape Review l'appelait pour déverser `resolved` en entier
   (lot 40, une CHAÎNE posée par `innerHTML`). B9 demande un masque, pas un
   dump. **La coquille ne contient donc plus AUCUN `innerHTML`** — les trois
   sites ont disparu l'un après l'autre : `app.innerHTML = ""` au lot 58,
   les crans de la molette au même lot, la fiche de Review ici.
   📌 `src/tools/render-fiche.mjs` VIT TOUJOURS et reste testé (35 tests) :
   c'est l'outil autonome de rendu de fiche, il n'a simplement plus de raison
   d'être appelé depuis le builder.

   ── ⭐ LOT 67 — ET IL EN A RETROUVÉ UNE, HORS DE LA PAGE ─────────────────
   B9.5 demande « un accès à un MODE EXPERT », B9.4 « possiblement un export
   HTML ». Les deux sont ce rendu-là : chaque valeur avec son chemin. Il
   revient donc — mais **jamais dans la coquille** : il part dans un onglet
   ou dans un fichier. C'est ce qui permet de le rendre sans rouvrir le seul
   `innerHTML` du dépôt, et ce n'est pas un contournement : une page autonome
   est précisément ce que `src/tools/fiche.mjs` produit déjà en ligne de
   commande. Le builder fait la même chose, avec le personnage vivant. */
import { injecte, render as renderFiche } from "../../src/tools/render-fiche.mjs?v=958";
/* `canonical.mjs` et pas `serialize.mjs` : le second importe `node:crypto`
   pour `digest` (même piège que `store.mjs` ci-dessous). Le premier est le
   corps de `toBytes`, sorti au lot 67 exactement pour cette page. */
import { canonicalText } from "../../src/doc/canonical.mjs?v=958";
/* ⭐ LOT 193 — L'HORLOGE DU BLOC `doc`, ET PAS UNE SECONDE ÉCRITE ICI.
   `composer` refuse de dater un document lui-même (il est PUR) : l'appelant
   le date. `platformNow` est LA forme que `$defs/timestamp` accepte — ISO 8601
   UTC à la seconde — et `src/doc/clock.mjs` est le seul fichier de `src/doc/`
   autorisé à nommer `Date`. Un `new Date().toISOString()` écrit dans cette
   coquille aurait été une seconde horloge, libre de rendre les millisecondes
   que le motif refuse. ⚠️ Il ne tire ni `node:crypto` ni magasin : le
   navigateur sait le résoudre, contrairement à `store.mjs`. */
import { platformNow } from "../../src/doc/clock.mjs?v=958";
/* 🎲 LOT 367 — l'identifiant d'un personnage neuf, tiré de `getRandomValues` (voir `personnageNeuf`). */
import { uuidDuNavigateur } from "./identifiant.mjs?v=958";
/* ⚖️ LOT 367 — le recalage : un perso sauvé avant une mise à jour des règles s'ouvre sur les
   couches d'aujourd'hui, sauvé aussitôt, et le Menu le dit (voir `recalerSurLaPileMontee`). */
import { recalageDeLaPile, marqueDuRecalage, marqueVivante, garderLesLivresAbsents } from "./recalage.mjs?v=958";
import { lireRecalage, ecrireRecalage, oublierRecalage } from "./memoire.mjs?v=958";
import { ouvrirOnglet, telecharger } from "./fichier.mjs?v=958";
/* ══ 🗄️ LOT 374 — L'ORGANE DU STOCKAGE (refait sur le magasin du lot 195) ═══════════════
   ⚖️ Eric, 28/09 : *« une gestion à l'intérieur […] un sauvegarde à la fin du process de
   création. puis le cache est totalement vidé »* ; § 10 : la sauvegarde automatique, et l'app
   qui vérifie avant d'écrire.
   ⛔ UN SEUL ÉCRIVAIN D'OCTETS DE PERSONNAGE VERS UN LIEU CHOISI : `exporterJson`, plus bas — et
   UN seul écrivain de la copie de l'app : `envoyerALApp`. Aucun écran ne touche l'organe.
   🔄 LOT 377 — le lieu de rencontre (Dropbox) en reçoit un second, et un seul : le COURRIER de la sauvegarde
   automatique (`envoyerAuLoin`) ; la synchro, elle, écrit par les séquences de magasin.mjs. */
import { creerStockage, adaptateurAppareil, adaptateurFichier, adaptateurDossier, baseIndexedDb,
  reprendreLesAnciennesSauvegardes, aLaReouverture, sauverDansLesDeux, effacerSelonLeStockage,
  dossierPossible, dossierRetenu, choisirUnDossier, rienNaChange, lieuRetenu, choisirUnLieu, LIEUX,
  repereDe, synchroniser, trancherLaSynchro, lireLesCommuns, poserUnCommun, creerCourrier,
  creerLibrairie, librairieAppareil, livresDuLieu, MOT_BASE_TENUE_AILLEURS, MOT_BASE_CEDEE, MOT_RIEN_N_EST_PERDU
} from "./magasin.mjs?v=958";
/* ⚖️ LOT 377 — Dropbox : la connexion (PKCE), le gardien des jetons, l'adaptateur. */
import { adaptateurDropbox, gardienDesJetons, preparerLaConnexion, retirerLeRetour, terminerLaConnexion, httpAvecRepli,
  librairieDropbox } from "./dropbox.mjs?v=958";
import { popupEffacerUnPersonnage, popupDeLaReouverture, ligneDuPersonnage } from "./mes-personnages.mjs?v=958";
/* 🏰 LOT 396 — la campagne : le carnet partagé avec le site, la porte du serveur, l'adaptateur, la synchro bornée
   aux personnages rattachés, les fenêtres. Ici, le câblage seul. */
import { creerCarnet, ouvrirLaCampagne, adaptateurCampagne, synchroniserLaCampagne, lieuDeLaCampagne,
  lireLesRattaches, rattacher, estRattache, popupRejoindre, popupBienvenue, popupApporter, popupApporterAuCompte, popupQuitter, motDuNouveau, nomPropre,
  lireLArrivee, retirerLArrivee } from "./campagne.mjs?v=958";
/* 👤 LOT 398 — le compte : qui est connecté, ce qui a été choisi sur le site, l'adaptateur. */
import { CODE_DU_COMPTE, CODE_A_PART, lireLeCompte, retenirLeCompte, oublierLeCompte, prendreLaNaissance, ouvrirLeCompte,
  adaptateurDuCompte, porteDuCompte, motDuNouveauAuCompte } from "./compte.mjs?v=958";
/* Lot 75 — la coquille est un chargement d'EXÉCUTION : elle doit porter la
   version du graphe comme les imports, sinon le cache peut servir la
   coquille d'avant avec un moteur neuf. Voir la tête de `version.mjs`. */
import { versionQuery } from "./version.mjs?v=958";
/* ══ 🌱 LOT 197 — L'ÉTAT NEUF, ET LA REMISE À ZÉRO QUI EN DÉCOULE ══════════
   ⚖️ Eric, 10/09 : *« Quand je fais reset ou Build a character, je veux tout à
   la racine R et rien de déjà construit ! »* ⛔ La déclaration de `state` ne
   vit plus ici : elle est la SOURCE d'où la remise à zéro repart, et un organe
   que la coquille garderait pour elle ne serait comptable devant aucun garde
   (personne n'importe `shell.mjs`). Lire la tête de `etat-neuf.mjs`. */
import { etatNeuf, remettreAZero } from "./etat-neuf.mjs?v=958";
/* 🧭 LOT 330 — l'astrolabe : la molette de la souris sur les chevrons horizontaux */
import { armerEngrenage } from "./engrenage.mjs?v=958";
/* 📱 LOT 403 — l'app Sowlreach, et le point de retour vers le site */
import { LICENCE_DU_SRD, fenetreQuiPart, lApp, pointDeRetour, retourVersLApp } from "./app-lien.mjs?v=958";

/* 🔒 LOT 377 — AVANT TOUT LE RESTE : le `code` et le `state` d'un retour de Dropbox quittent l'adresse
   (`history.replaceState`) — la première instruction de la coquille. Ni l'historique, ni un lien copié,
   ni un rechargement ne les garde ; la connexion se termine plus bas, quand la base est ouverte. */
const RETOUR_DE_CONNEXION = typeof window !== "undefined" && window.location && window.history
  ? retirerLeRetour(window.location, window.history) : null;
/* 📱 LOT 403 — parti de l'app, on y revient : c'est elle qui tend la réponse à SON builder (`app-lien.mjs`). Celui-ci s'en va,
   il n'y touche pas — un `code` ne s'échange qu'une fois. */
const VERS_L_APP = RETOUR_DE_CONNEXION ? retourVersLApp(window, RETOUR_DE_CONNEXION) : null;
if (VERS_L_APP) window.location.replace(VERS_L_APP);

/* Mots d'interface en ANGLAIS (arbitrage d'Eric, 2026-08-10) : la table joue
   en anglais, décidé de longue date pour la couche FH — l'écran réel qui
   servira à la table doit être dans la même langue dès le départ, pas
   traduit après coup. */
/* 🔀 L'ORDRE EST CELUI QU'ERIC A DÉCIDÉ LE 2026-08-14 (ERGONOMIE-BUILDER.md,
   « LE NOUVEL ORDRE DES ÉTAPES »). Quatre écrans changent de place, six ne
   bougent pas : Abilities monte de la 5ᵉ à la 2ᵉ, Destiny de la 6ᵉ à la 4ᵉ,
   Inheritance descend de la 4ᵉ à la 5ᵉ, Class de la 2ᵉ à la 6ᵉ.

   ✅ MESURÉ SAIN AVANT D'ÊTRE APPLIQUÉ : les deux seuls écrans qui LISENT la
   classe (`skills-step`, `equipment-step`) restent APRÈS elle ; les quatre
   qui passent devant en comptent zéro occurrence. Et `REVIEW_INDEX` se
   trouve par l'id (loi du lot 40) — c'est précisément le scénario que cette
   loi protège, donc réordonner ce tableau SUFFIT.

   ⛔ « Concept » N'EST PAS RENOMMÉ EN « Identity », alors que la décision
   d'Eric le prévoit : `resolved.identity` existe DÉJÀ dans `fh-char/1` et ne
   désigne pas la même chose (ERGONOMIE-BUILDER.md le signale lui-même :
   « à trancher avant de coder, sinon c'est le piège des deux échelles
   typographiques qui recommence »). Deux « identity » qui divergent ont déjà
   coûté une fois sur ce chantier. Le renommage attend son arbitrage ; l'ordre
   n'attendait rien. */
/* ⭐ L'ORDRE DE CRÉATION, ARRÊTÉ PAR ERIC LE 2026-08-18 — et c'est le MÊME que
   celui des chapitres du site. C'est toute l'idée : un seul ordre, parcouru
   deux fois — une fois qu'on le FAIT ici, une fois qu'on le LIT là-bas. Les
   chapitres cessent d'avoir leur ordre à eux.

   ⚠️ CE QUI A BOUGÉ, et le mouvement n'est pas cosmétique : **Abilities passe
   de la 2ᵉ à la 6ᵉ place**. On lançait les dés avant de savoir qui on est ;
   on choisit désormais espèce, héritage, destinée et classe AVANT de connaître
   ses scores. Species monte de 3 à 2, Inheritance de 5 à 3, Class de 6 à 5.

   ⛔ ET RIEN ICI N'EST LU PAR POSITION. Tout le pli travaille sur `id`
   (`STEPS[state.step].id === "skills"`, `findIndex(id === "review")`) ; seul
   l'enchaînement d'étape suit le tableau, et c'est exactement ce qui devait
   changer. Réordonner cette liste réordonne le parcours, rien d'autre.
   ⚖️ LOT 186 — et cet enchaînement ne compte plus « + 1 » : il demande le cran
   VOISIN SUR LA CEINTURE VISIBLE (`cranVoisin`), parce qu'un cran peut ne pas
   être monté. Le tableau reste l'ordre ; il n'est plus la distance.

   📌 LES DEUX BOUTS NE SONT PAS DES ÉTAPES (voir `mountFrame`) : le premier et
   le dernier sortent de la ceinture et deviennent des onglets.

   ⭐ ET ILS N'ONT QU'UN SEUL NOM CHACUN — corrigé le 2026-08-19, quand Eric a
   dit ce qu'ils CONTIENNENT :

     Menu  — retour au menu · réglages d'interface et de connexions · le site
             Fate's Hand · les réglages du MJ
     Sheet — l'état d'avancement ET la vérification des fichiers, en même
             temps · les fonctions d'export · le mode expert · l'accès à la
             fiche interactive

   « Settings » était donc faux : c'est un MENU qui contient des réglages, pas
   des réglages. Et « Character » désigne le CHAPITRE du site, pas cet écran-ci
   — l'écran montre l'état d'un dossier, le chapitre explique un personnage.
   Deux noms pour un écran est un défaut ; deux noms pour deux choses n'en est
   pas un. */
/* 🔴 LA LISTE ELLE-MÊME A DÉMÉNAGÉ DANS `etapes.mjs` (lot 129) — la coquille
   n'est plus la seule à avoir besoin de l'ordre : le texte vert de portage,
   sur l'écran Species, NOMME l'étape où un effet se règle (« step 3,
   Inheritance »). Recopier ce numéro et ce mot là-bas aurait donné deux voix
   pour un même ordre. ⛔ Rien d'autre ne change : `STEPS` se lit ici comme
   avant, et tout ce qui suit continue de travailler sur l'`id`. */
/* LOT 40 — trouvé PAR l'id, jamais par la position. `STEPS.length - 1`
   désigne le même index aujourd'hui (review est le dernier pas de la
   ceinture), mais le bouton final (§3c) doit mener à Review PARCE QUE c'est
   Review, pas parce qu'un index de tableau coïncide avec elle. */
const REVIEW_INDEX = STEPS.findIndex((step) => step.id === "review");

/* ⚖️ LOT 200 — ERIC, 13/09 : *« quand je fais Build a character, je veux me
   retrouver dans le CHAPITRE 1. »*
   📏 MESURÉ AVANT : la voie atterrissait bien sur Identity, mais SEULEMENT une
   fois le popup répondu — entre l'appui et la réponse, l'écran du dessous
   restait le MENU. Le joueur pressait « Build a character » et continuait de
   regarder la page qu'il venait de quitter.
   ⭐ ET C'EST LA VOIE DE CRÉATION SEULE : `remettreAZero` sert AUSSI à ouvrir
   un personnage rangé, et celui-là revient au Menu (le rang R du magasin, lot
   195). Poser le cran dans l'état neuf aurait déplacé les deux.
   ⛔ TROUVÉ PAR L'ID, jamais par la position — la loi de `REVIEW_INDEX` juste
   au-dessus : Identity est le premier chapitre PARCE QUE c'est Identity. */
const CONCEPT_INDEX = STEPS.findIndex((step) => step.id === "concept");

/** 🔴 LES DRAPEAUX DE LA PILE MONTÉE — LE SEUL CHEMIN, ET IL EXISTAIT DÉJÀ.
 *
 *  ⚖️ Lot 186 : la ceinture ne lit pas le NOM de la pile, elle lit ce qui est
 *  MONTÉ (voir `etapes.mjs`). `layers.verbs.flags()` est le verbe prévu pour
 *  ça depuis le bloc `layers` (§L7, « les drapeaux levés par la pile active :
 *  ce module tourne-t-il ? ») ; ⛔ il n'avait AUCUN lecteur dans `ui/` avant ce
 *  lot — mesuré au `grep`, zéro appel. Rien n'a donc eu à être ouvert dans le
 *  bloc : le chemin propre était là, inemployé.
 *
 *  ⚠️ MOTEUR PAS ENCORE LÀ = AUCUN DRAPEAU, et ce n'est pas un repli : au
 *  chargement il n'y a réellement aucune couche montée. La ceinture affiche
 *  alors sa forme SRD — huit crans de décision — puis se repeint dès que
 *  `bootEngine` a résolu, comme n'importe quel autre état du rendu. */
function drapeauxMontes() {
  /* ⬆️ LOT 399 — un personnage RECOPIÉ dont on monte les niveaux suit ses règles à lui (`niveaux.mjs`) : le document ouvert à
     côté n'est pas le sien, et aucun écran de ce document ne se dessine pendant ce temps. */
  const pile = drapeauxDuRecopie(state.niveaux) || (state.engine ? state.engine.layers.verbs.flags() : []);
  /* ⬆️ LOT 406 — pendant un level up, la ceinture ne garde que les étapes de ce niveau (`etapes.mjs`, `ceinture`). ⛔ Et toujours
     celle où l'on est : une étape qu'on regarde ne disparaît pas sous le doigt. */
  const duNiveau = niveauEnCours(state.niveaux) ? [DRAPEAU_DU_COURS, ...(donEnCours(state.niveaux) === null ? [] : [echangeEnCours(state.niveaux) ? DRAPEAU_DE_L_ECHANGE : DRAPEAU_DU_DON]), ...[...etapesDuNiveau(state.niveaux), STEPS[state.step].id].map(drapeauDeLEtapeDuNiveau)] : [];
  return [...pile, ...(evolue(state.niveaux) ? [DRAPEAU_DES_NIVEAUX] : []), ...duNiveau];
}

/** LE CRAN VOISIN **SUR LA CEINTURE VISIBLE**, dans le sens donné.
 *
 *  ⛔ IL REMPLACE `state.step ± 1`, ET C'EST OBLIGATOIRE : avec un cran non
 *  monté, l'arithmétique nue dépose le joueur SUR le cran caché. Il n'y verrait
 *  ni belt qui le désigne, ni écran qui marche — sur Destiny en pile SRD, il
 *  verrait le R des arcanes et un bouton `Draw` qui ne fait rien (mesuré :
 *  `drawArcana([])` rend `null`).
 *  ⭐ Il rend `state.step` quand il n'y a plus de voisin ; `goToStep` sort alors
 *  tout seul (« if (target === state.step) return »), exactement comme le
 *  faisait le clamp d'avant en bout de course. */
function cranVoisin(sens) {
  const table = cransAlignes(drapeauxMontes());
  for (let rang = state.step + sens; rang >= 0 && rang < table.length; rang += sens) {
    if (table[rang]) return rang;
  }
  return state.step;
}
/** 🌱 LOT 198 — LE MOT DU CRAN VOISIN, tel que la ceinture le montre, ou
 *  `null` en bout de course. Un écran qui veut dire « Next moves on to … »
 *  le REÇOIT d'ici : écrit en dur, « Skills » mentait en pile SRD (mesuré). */
function motDuCranVoisin(sens) {
  const rang = cranVoisin(sens);
  const cran = rang === state.step ? null : cransAlignes(drapeauxMontes())[rang];
  return cran ? cran.mot : null;
}

/** 🌱 LOT 198 — CE QUE LA COQUILLE SAIT DU PERSONNAGE, tendu aux crans.
 *  ⛔ IL N'Y A PLUS DE LISTE D'ÉCRANS PAR NOM ICI. Six écrans étaient nommés
 *  (`ECRANS_QUI_LISENT_LA_FICHE`) et tués ensemble dès que la dérivation était
 *  impossible — dont Abilities, l'écran qui POSE les scores que la dérivation
 *  exige : le personnage neuf ne pouvait jamais en sortir. Le cran déclare
 *  ce qu'il lit (`lit`, etapes.mjs) ; la coquille ne fait que tendre les
 *  FAITS, lus sur la donnée : le refus de `rebuild`. Un seul fait, parce
 *  qu'un seul chapitre déduit (Eric, 10/09) — le premier passage en tendait
 *  un second (le choix `class`, pour Equipment), retiré avec son lecteur. */
function faitsDuPersonnage() {
  return { derivable: !state.derivationImpossible };
}

/** 🔴 LOT 201 — CE QUE LA COQUILLE SAIT DE L'ÉCRAN, tendu au mot de l'écran
 *  vide (`ecran-vide.mjs`). ⛔ Aucun jugement ici : des FAITS lus sur
 *  `state`, que le mot recopie. Le nom du cran est celui de la ceinture
 *  VISIBLE (`cransAlignes`, `motSi`) — « Inheritance » et pas « Background »
 *  quand c'est ce que le joueur lit au-dessus de la carte. */
function faitsDeLEcran() {
  const step = STEPS[state.step];
  const cran = cransAlignes(drapeauxMontes())[state.step];
  const doc = state.document;
  return {
    etape: cran && cran.mot ? cran.mot : step.label,
    rang: state.step,
    palier: state.palier,
    item: state.parcoursItem ? state.parcoursItem.path : null,
    lore: Boolean(state.lore),
    moteur: state.engine ? "loaded" : (state.engineError ? `failed to load — ${state.engineError}` : "still loading"),
    document: Boolean(doc),
    pile: doc ? currentStack(doc) : null,
    couches: doc ? (((doc.build || {}).layers) || []).length : 0,
    derivation: state.derivationImpossible,
    plans: Array.isArray(state.decisions) ? state.decisions.length : 0
  };
}

/* 🌱 LOT 197 — LA DÉCLARATION DE `state` A DÉMÉNAGÉ DANS `etat-neuf.mjs`, ET
   ELLE Y EST DEVENUE LA SOURCE DE LA REMISE À ZÉRO. Lire la tête de ce
   fichier-là avant d'ajouter un champ ici : depuis ce lot, **un champ neuf est
   remis à zéro par défaut**, et le faire SURVIVRE demande de l'inscrire
   nommément dans `CHAMPS_QUI_SURVIVENT`, avec son argument. ⛔ Le sens de la
   liste s'est inversé — 📏 elle en remettait 18 sur 41, elle en remet 31.
   ⭐ ET ELLE EST SORTIE D'ICI POUR QU'UN GARDE PUISSE LA COMPTER : personne
   n'importe `shell.mjs` (SOCLE, garde F de `tests/socle.test.mjs`), donc aucun
   test ne pouvait énumérer les clefs RÉELLES de `state` tant qu'elles vivaient
   dans ce fichier. `tests/etat-neuf.test.mjs` les compte maintenant sur la
   donnée, jamais sur une liste recopiée. */
const state = etatNeuf();
const app = document.getElementById("app");

/** Re-runs `rebuild` on the current document and refreshes `decisions`.
 *  The ONLY place that mutates `state.document`/`state.decisions` — every
 *  skill click goes through this, never touches the document by hand.
 *  LOT 39 — also runs `validate()` right after: the Skills step displays its
 *  refusals (§3d of its command), and `validate()` needs the freshly rebuilt
 *  document, not the one before the click.
 *  LOT 40 — also keeps the WHOLE rebuild() output as `state.report`: the
 *  Review step passes it straight to `render()`, unread and unrecomputed. */
/* ══ QUAND LA DÉRIVATION EST IMPOSSIBLE — 2026-08-20 ═══════════════════════
   🔴 MESURÉ DANS LA PAGE, PAS DANS UN TEST : `I changed my mind` (le `Cancel`
   d'aujourd'hui, renommé le 05/09 — NORMES « DEUX MOTS, PAS TROIS ») sur l'étape
   Class ne faisait RIEN. La cause, à l'octet — `parcoursCancel` efface le
   choix `class`, appelle `rebuild()`, et `derive` JETTE (*« un personnage sans
   classe n'est pas une dérivation incomplète, c'est une dérivation
   impossible »*). Le jet remonte dans l'écouteur de clic : `refresh()` n'est
   jamais atteint, l'écran reste figé sur la classe qu'on vient de quitter, et
   plus AUCUN geste ne repasse ensuite — le document est resté sans classe.
   ⚠️ Species n'en souffrait pas, et ce n'est pas un hasard : `derive` accepte
   un personnage sans espèce, jamais sans classe. Une seule étape sur huit
   pouvait tomber dans ce trou, et c'est celle-là.

   ⛔ ON NE DÉSARME PAS LE REFUS DE `derive` — il a raison, et la loi du dépôt
   est qu'un garde qui gêne se RÉÉCRIT à la nouvelle vérité. La nouvelle vérité
   est ici : **un personnage en cours de création n'est pas toujours
   dérivable**, et la coquille doit savoir le porter. C'est exactement l'état
   dans lequel un personnage NEUF arrivera le jour où on en ouvrira un (la page
   part aujourd'hui d'un exemple complet — c'est ce qui a caché le trou).

   ⭐ CE QU'ON GARDE QUAND MÊME : le CARNET. `verbs.decisions` le projette sans
   dériver, donc l'étape Class retrouve ses douze fiches — c'est-à-dire le
   moyen de RÉPARER l'état où l'on est. Ce qu'on perd est la fiche dérivée, et
   on le perd franchement : `resolved` et `report` passent à `null` plutôt que
   de laisser traîner ceux de la classe abandonnée. */
function rebuild() {
  const verbs = state.engine.build.verbs;
  const avant = state.violations.map((v) => v.key + (v.path || "")).join("|");
  let out;
  try {
    out = verbs.rebuild({ document: state.document });
  } catch (error) {
    /* ⚠️ SEULEMENT LES REFUS DU MOTEUR. Une TypeError de la coquille doit
       continuer de casser bruyamment : l'avaler ferait exactement le « faux
       magasin » que ce dépôt interdit. */
    if (!error || error.name !== "BuildError") throw error;
    state.derivationImpossible = error.message;
    state.decisions = verbs.decisions({ document: state.document }).decisions || [];
    state.resolved = null;
    state.report = null;
    /* ⚖️ LOT 359 — LE SILENCE N'EST PLUS UNE RÉPONSE. Ici valait `violations = []` :
       un Araag mort, sans classe, disait « settled » et la ceinture signait vert.
       `validate` ne jette pas, et il nomme ce qui ne lit que les CHOIX (refs morts,
       verrous du carnet) ; ce qui juge `document.resolved` — la tranche de
       l'ancienne classe, la raison du silence d'avant — est écarté par le CHEMIN
       du refus (`refusSansFiche`, parcours.mjs), jamais par son code. */
    state.violations = refusSansFiche(verbs.validate({ document: state.document }).violations);
    return;
  }
  state.derivationImpossible = null;
  state.document = out.document;
  state.decisions = out.decisions || [];
  state.resolved = out.resolved;
  state.report = out;
  state.violations = verbs.validate({ document: state.document }).violations || [];
  /* ══ B7.7c — LE POPUP « SE RÉVEILLE À CHAQUE ÉCART » ═══════════════════
     « Chaque fois que le joueur tente quelque chose que les règles
     refusent. » Le moteur sait déjà quand il y a écart : `validate()` publie
     ses refus en `{key, params, path}`. Le popup a donc une SOURCE, il n'a
     pas à deviner.
     ⚠️ On compare aux refus D'AVANT : un refus qui PERSISTE n'est pas un
     écart neuf. Sans ça, le popup se rouvrirait à chaque clic tant que le
     pool reste dépassé — impossible à refermer, donc insupportable. */
  const apres = state.violations.map((v) => v.key + (v.path || "")).join("|");
  if (apres && apres !== avant) {
    const mot = motDeRefus();
    if (mot) state.popup = { texte: mot };
  }
}

/** Le MOT d'un refus appartient à l'écran (chacun a son vocabulaire) — la
 *  coquille ne fait que demander. Un écran qui n'en fournit pas n'ouvre
 *  simplement pas de popup : mieux vaut aucun mot qu'une clef machine. */
function motDeRefus() {
  const v = state.violations[state.violations.length - 1];
  if (!v) return null;
  /* 🧊 LOT 171 — plus de popup de refus sur Skills : le gendarme parle DANS la
     case de l'aiguilleur (Eric, 07/09 : *« le gendarme superpose temporairement
     l'aiguilleur »*). Un popup en plus était deux voix pour un refus. `motDuVerrou`
     reste importé : c'est lui que l'écran lit. */
  void surCompetences; void motDuVerrou;
  return null;
}

/** `true` si CE personnage porte au moins un choix Fate's Hand nommable
 *  (`fhRefChoices`, `universe-step.mjs`) — la seule question qu'il faut
 *  trancher AVANT de savoir si passer à SRD mérite une confirmation. */
function fhRefChoicesPresent(document) {
  return fhRefChoices(document, state.engine.layers.verbs.query).length > 0;
}

/** LOT 54, §2b — CHANGE DE PILE, EN DEUX GESTES QUI VONT ENSEMBLE :
 *  1. `layers.enable`/`disable` sur les quatre couches FH — c'est CE QUE
 *     `build.verbs.rebuild` LIT (`dispatch("layers.stack")`, filtré sur
 *     `enabled`), jamais `document.build.layers` en amont.
 *  2. `document.build.layers = []` : `src/build/block.mjs` documente noir
 *     sur blanc qu'un `build.layers` VIDE fait ADOPTER la pile montée SANS
 *     RIEN ÉCRASER (« un document dont build.layers est VIDE n'a jamais
 *     été construit ») — c'est la porte que ce lot emploie pour BASCULER
 *     une pile déjà déclarée, pas seulement pour en adopter une la
 *     première fois. Aucun verbe `build`/`doc` ne pose ce champ
 *     directement : `build.layers` est STRUCTUREL (le schéma dit « l'ordre
 *     est la pile »), pas un point de décision de `build.choices`. */
/* 🔴 LOT 77 — ON DÉMONTE UNE PILE PAR LE HAUT, ON LA MONTE PAR LE BAS, et
   ce n'est pas une élégance : c'est une MESURE. `fh-fiche-en` patche les
   trois espèces que `fh-species-en` AJOUTE (araag, elestu, loroka). Éteindre
   dans l'ordre de la liste éteignait `fh-species-en` d'abord, et la pile
   jetait aussitôt — « la couche fh-fiche-en patche species fh:species:en:
   araag, qui n'est dans aucune couche sous elle » (§L7.2, et le refus a
   raison). Passer de « SRD + FH » à « SRD » plantait donc l'écran Universe.
   ⛔ Ne remets pas les deux boucles dans le même sens : à l'allumage, une
   couche haute posée avant sa base jetterait par l'autre bout. */
function applyLayerStack(value) {
  monterLesCouches(value === "srdfh" ? FH_LAYER_IDS : []);
}

/** ⭐ LOT 188 — LE GESTE GÉNÉRAL : monter EXACTEMENT ces couches Fate's Hand,
 *  et aucune autre. `applyLayerStack` en est le cas « tout ou rien » ; les six
 *  interrupteurs de `Layers` en sont les sous-ensembles.
 *
 *  🔴 L'ORDRE DU LOT 77 TIENT TOUJOURS : on éteint par le HAUT (`FH_LAYER_IDS`
 *  à l'envers), on allume par le BAS (dans l'ordre), et JAMAIS dans l'ordre de
 *  l'interrupteur — `fh-fiche-en` patche ce que `fh-species-en` ajoute, et la
 *  pile jetterait. Les deux boucles courent sur la liste ENTIÈRE : une couche
 *  déjà dans l'état voulu est un `changed: false` du bloc, pas une erreur.
 *
 *  ⚠️ L'ORDRE DES MUTATIONS EST AUSSI CE QUI FAIT QU'UN ÉCHEC LAISSE LA PILE
 *  ENTIÈRE : le bloc `layers` refuse une pile qui ne se plie pas et revient où
 *  il était (`commit`, stack.mjs) — jamais une pile à moitié montée. */
function monterLesCouches(voulues) {
  const layersVerbs = state.engine.layers.verbs;
  const avant = state.document.build.layers;                 // 📚 LOT 393 — ce que le perso déclarait
  const voulu = new Set(voulues);
  for (const id of [...FH_LAYER_IDS].reverse()) if (!voulu.has(id)) layersVerbs.disable({ id });
  for (const id of FH_LAYER_IDS) if (voulu.has(id)) layersVerbs.enable({ id });
  state.document = { ...state.document, build: { ...state.document.build, layers: [] } };
  rebuild();
  /* 🔴 LOT 350 — ET LA PILE RESTE DÉCLARÉE QUAND `rebuild` JETTE. 📏 Vu au banc le 29/09
     (port 8977) : un perso né par `New character` (sans classe, donc `derive` refuse),
     Fate's Hand coupé dans `Layers`, retour au Menu → `build.layers` VIDE, et R accusait
     EN ROUGE « doesn't match either ruleset » un perso parfaitement en SRD ; rechargé, il
     aurait retrouvé la pile entière (`alignerLaPileSurLeDocument` n'aligne rien sur une
     pile vide). Le chemin du popup (193-201) déclarait ; les gestes de `Layers` non — et
     la fenêtre du 29/09 dit justement « réglez vos Layers d'abord ». ⭐ Le MÊME organe
     que la naissance, au MÊME moment : après `rebuild`, jamais avant (il déclarerait la
     pile d'avant). */
  declarerLaPileMontee();
  reposerLesLivresAbsents(avant);
}

/** 📚 LOT 188 — UN LIVRE DU JOUEUR s'allume ou s'éteint SEUL : c'est du
 *  contenu, il n'a ni dépendance ni ordre à tenir (il se monte entre `srfh` et
 *  les couches FH dès le boot, `engine.mjs`). Même second temps que les
 *  règles : `build.layers = []` pour que `rebuild` adopte la pile montée — et,
 *  depuis le lot 350, la même déclaration quand `rebuild` jette (voir ci-dessus). */
function monterLeLivre(id, on) {
  const layersVerbs = state.engine.layers.verbs;
  const avant = state.document.build.layers;                 // 📚 LOT 393 — ce que le perso déclarait
  if (on) layersVerbs.enable({ id });
  else layersVerbs.disable({ id });
  state.document = { ...state.document, build: { ...state.document.build, layers: [] } };
  rebuild();
  declarerLaPileMontee();
  reposerLesLivresAbsents(avant);
}

/** 📚 LOT 393 — UN INTERRUPTEUR DE LAYERS NE TOUCHE QUE SON LIVRE : après le geste (un livre, ou Fate's Hand), les
 *  livres que le perso déclarait et que cet appareil n'a pas sont REPOSÉS dans `build.layers`, à leur place
 *  (`garderLesLivresAbsents`, recalage.mjs — l'organe pur). ⛔ Sinon le perso perd sa déclaration du PHB dès qu'on
 *  allume un autre livre, en silence (vu au banc du lot 390). Le perso le garde jusqu'à ce que le joueur l'éteigne
 *  lui-même, là où le livre est monté. */
/** 📚 LOT 393 — LES CATALOGS QUE LE MOT D'UN CHOIX PEUT NOMMER : ceux que le lieu porte (leur nom), puis ceux que
 *  le perso déclare et que l'appareil n'a pas (leur id) — exactement ce que Layers montre. */
function cataloguesConnus() {
  const duLieu = (state.cataloguesDuLieu || []).map((c) => ({ id: c.id, nom: c.nom }));
  const declares = ((state.document && state.document.build && state.document.build.layers) || [])
    .map((c) => c && c.id)
    .filter((id) => typeof id === "string" && !estUnNomDeLApp(id) && !estUnLivreDeLaTable(id) && !duLieu.some((c) => c.id === id))
    .map((id) => ({ id, nom: id }));
  return [...duLieu, ...declares];
}

function reposerLesLivresAbsents(avant) {
  const layers = garderLesLivresAbsents(state.document.build.layers, avant, state.engine.layers.verbs.stack());
  if (layers !== state.document.build.layers) state.document = { ...state.document, build: { ...state.document.build, layers } };
}

/** 🔴 LOT 188 — LA PILE MONTÉE SE RANGE SUR CE QUE LE DOCUMENT DÉCLARE.
 *
 *  📏 LE DÉFAUT, MESURÉ LE 09/09 SUR LA VRAIE PILE (sonde, puis garde dans
 *  `tests/ecran-layers.test.mjs`) : un personnage gardé en « SRD seul » et
 *  RECHARGÉ retrouvait au boot la pile complète montée ; `rebuild` compare la
 *  pile déclarée à la pile active, refuse (« la pile montée ne correspond pas
 *  à build.layers »), et les six écrans tombaient sur l'écran mort — pendant
 *  que le Menu, lui, affichait « SRD » allumé. Le geste d'éteindre Fate's Hand
 *  ne survivait pas à un rechargement.
 *
 *  ⭐ ON MONTE CE QUE LE DOCUMENT DEMANDE, ON N'ÉCRIT RIEN DEDANS. C'est
 *  l'inverse exact de ce que `ecran-mort.mjs` refuse (réécrire `build.layers`
 *  d'un personnage que personne n'a touché) : ici le document fait FOI, et la
 *  pile montée se met à sa hauteur. Ne bougent que les couches PILOTABLES —
 *  Fate's Hand et le contenu (livres, homebrew) ; ⛔ le SRD et `srfh` restent
 *  montés quoi que le document dise : ils sont le plancher.
 *
 *  ⚠️ UNE COUCHE DÉCLARÉE MAIS ABSENTE (le DMG d'un autre appareil) ne peut pas
 *  se monter : `rebuild` la nommera comme avant, et l'écran mort dira sa
 *  phrase muette — ce cas attend encore son mot (lot 183, « ce qui reste
 *  muet est nommé comme muet »). */
function alignerLaPileSurLeDocument() {
  const declares = ((state.document.build || {}).layers || []).map((layer) => layer.id);
  if (declares.length === 0) return;                  // jamais construit : `rebuild` adopte la pile montée
  const layersVerbs = state.engine.layers.verbs;
  const gestes = gestesDAlignement(layersVerbs.stack(), declares);
  for (const id of gestes.eteindre) layersVerbs.disable({ id });
  for (const id of gestes.allumer) layersVerbs.enable({ id });
}

/* ══ ⚖️ LOT 193 — FAIRE NAÎTRE UN PERSONNAGE ══════════════════════════════
   ⚖️ Eric, 10/09 (`ARCHITECTURE.md`, § « LE PREMIER PAS ») : *« le perso du
   navigateur est sauvegardé automatiquement et dégage du navigateur ; tous les
   choix des étapes sont réinitialisés »*. Trois organes, chacun avec son
   pourquoi ; la SÉQUENCE, elle, est pure et vit dans `universe-step.mjs`
   (`creerUnPersonnage`), comme celle du 192.
   🔄 LOT 350 — les trois organes restent ; la séquence s'appelle désormais
   `nouveauPersonnageSelonLaVoie` (la fenêtre `New character`, dictée le 29/09),
   et le popup « SRD or Fate's Hand? » est parti : la pile est celle de `Layers`. */

/** LE MANIFESTE DE LA PILE MONTÉE. ⛔ LA FORME N'EST PAS ÉCRITE ICI : elle vit
 *  dans `manifesteDeLaPile` (layers-ecran.mjs), PURE et gardée contre celle que
 *  `rebuild` adopte. Cette coquille ne fournit que ce qu'elle POSSÈDE — la pile
 *  montée. */
function manifesteDeLaPileMontee() {
  return manifesteDeLaPile(state.engine.layers.verbs.stack());
}

/** 🔴 LA PILE RESTE DÉCLARÉE MÊME QUAND LA DÉRIVATION EST IMPOSSIBLE.
 *
 *  📏 MESURÉ SUR LE CHEMIN DU LOT 193 : `monterLesCouches` VIDE `build.layers`
 *  pour que `rebuild` ADOPTE la pile montée — mais `rebuild` n'adopte rien
 *  quand il JETTE, et un personnage NEUF le fait toujours : il n'a pas de
 *  classe, et `derive` refuse (« pas une dérivation incomplète, une dérivation
 *  impossible »). Le champ serait donc resté VIDE juste après que le joueur a
 *  choisi son jeu — `currentStack` aurait rendu `null`, `compositionFh` aurait
 *  perdu son socle, et le Menu aurait accusé EN ROUGE (« doesn't match either
 *  ruleset ») un personnage qui venait de répondre à la question.
 *
 *  ⭐ ON DÉCLARE DONC CE QUE `rebuild` AURAIT ADOPTÉ, et seulement quand il ne
 *  l'a pas fait : une cote DONNÉE bat une cote déduite, et un personnage sans
 *  classe joue quand même à un jeu. */
function declarerLaPileMontee() {
  if (state.document.build.layers.length > 0) return;      // `rebuild` a adopté : rien à redire
  state.document = { ...state.document, build: { ...state.document.build, layers: manifesteDeLaPileMontee() } };
}

/** LE PERSONNAGE NEUF — un document `fh-char/1` qui ne porte que son niveau
 *  de naissance (lot 198 : un personnage naît au niveau 1, et c'est `composer`
 *  qui l'écrit — voir sa tête), fabriqué par l'écrivain PUR du bloc `doc`
 *  (`composer`, src/doc/writers.mjs), le MÊME que `doc.create` appelle. ⛔ Pas un objet littéral écrit ici : deux formes du
 *  même document auraient divergé au premier champ ajouté au schéma, et celle
 *  du navigateur en silence.
 *
 *  ⛔ ET ON NE VIDE PAS LES CHAMPS DU PERSONNAGE D'AVANT UN PAR UN. « Repartir
 *  à zéro » est un document NEUF : la liste des choses à effacer serait juste
 *  aujourd'hui et incomplète du champ qu'on ajoutera demain.
 *
 *  📏 CE QUI EST HÉRITÉ, ET POURQUOI CE N'EST PAS UN DÉFAUT DEVINÉ : la langue
 *  et les unités viennent du personnage qu'on vient de ranger. Le bloc `doc`
 *  refuse de les inventer (décision D3, `composer` jette si l'une manque), et
 *  il a raison — un joueur qui joue en `fr`/mètres ne doit pas repartir en
 *  `en`/pieds parce qu'il a créé un personnage. `name`, lui, est EXIGÉ par le
 *  schéma : voir `NOM_DU_PERSONNAGE_NEUF` (universe-step.mjs).
 *
 *  ⚖️ LOT 366 — ET LA PREMIÈRE VISITE N'A RIEN À HÉRITER : un navigateur sans
 *  personnage ouvre désormais une fiche vierge, née ICI (Eric, 30/09 : « Fiche
 *  vierge »). Sa langue et ses unités ne sont plus un mot attendu : c'est un mot
 *  REÇU, le 30/09 — *« Anglais + pieds/livres »* — écrit une fois
 *  (`REGLAGES_DE_LA_PREMIERE_VISITE`, universe-step.mjs) ; `precedent` vaut `null`.
 *  `New character` hérite toujours du personnage qu'on range. */
function personnageNeuf(precedent) {
  fermerLesLivresDeLaTable();   // 📚 lot 408 — avant le manifeste : il ne déclare pas les livres de celui qu'on range
  const reglages = precedent || REGLAGES_DE_LA_PREMIERE_VISITE;
  return state.docWriters.composer({
    name: NOM_DU_PERSONNAGE_NEUF,
    lang: reglages.lang,
    units: { ...reglages.units },
    layers: manifesteDeLaPileMontee(),
    /* L'IDENTIFIANT. `doc.create` le tire de `node:crypto` ; le motif de `id`
       (`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`) accepte un UUID v4.
       🗄️ PREMIER ÂGE : le navigateur appelait `crypto.randomUUID`, et « aucun repli
       inventé » — un navigateur sans lui faisait refuser `composer`, refus DIT.
       ⚖️ SECOND ÂGE, LOT 367 (décision d'ARCHI 35, 30/09) : `randomUUID` n'existe qu'en
       contexte sécurisé, et une page servie en `http://` par l'IP du Mac (un iPad sur
       le réseau local) échouait à la première visite. L'UUID v4 est tiré de
       `crypto.getRandomValues`, présent partout (`uuidDuNavigateur`, identifiant.mjs).
       ⭐ Ce n'est PAS le repli que le premier âge refusait : c'est LE MÊME hasard
       cryptographique, mis en forme v4. ⛔ Sans générateur du tout, le refus reste
       nommé — jamais `Math.random`, jamais un id fabriqué à la main. */
    id: uuidDuNavigateur(),
    at: platformNow()
  });
}

/** 🔴 CE QUI APPARTENAIT AU PERSONNAGE D'AVANT, REMIS À ZÉRO — UN SEUL ÉCRIVAIN.
 *
 *  ⭐ LOT 193 — CETTE LISTE ÉTAIT ÉCRITE DANS `ouvrirUnFichier`, ET UN SECOND
 *  GESTE VENAIT D'EN AVOIR BESOIN. Sa propre tête disait le piège : *« les
 *  remettre un par un marcherait aujourd'hui et raterait le onzième qu'on
 *  ajoutera demain, EN SILENCE »* — deux copies de la liste l'auraient raté
 *  DEUX fois, et l'une des deux sans que personne le voie. Un organe que N
 *  écrans fabriquent est un organe qu'on oublie : il n'y en a plus qu'un.
 *
 *  🌱 LOT 197 — ET LE ONZIÈME ÉTAIT DÉJÀ ARRIVÉ QUATORZE FOIS. 📏 Mesuré le
 *  10/09 sur v620 : `state` portait 41 champs, ce chemin en remettait 18, et
 *  **23 survivaient** — dont la fiche dérivée du personnage précédent, sa
 *  branche de Menu, sa méthode d'abilities, son panneau d'Inheritance déplié.
 *  ⛔ LA LISTE N'A PAS ÉTÉ RALLONGÉE, ELLE A ÉTÉ INVERSÉE : `remettreAZero`
 *  (`etat-neuf.mjs`) RECONSTRUIT l'état depuis sa déclaration et ne garde que
 *  ce que `CHAMPS_QUI_SURVIVENT` nomme. Rallonger aurait laissé le défaut
 *  intact — une liste PAR NOM ne dit jamais qu'elle est incomplète, et le champ
 *  ajouté demain aurait été oublié pareil, en silence.
 *  ⇒ **Ajouter un champ à `state` ne demande plus rien ici.** Le faire
 *  SURVIVRE, en revanche, est une décision qui s'écrit à côté de son nom.
 *
 *  ⛔ IL NE TOUCHE PAS AU DOCUMENT : c'est de l'état d'ÉCRAN, et l'appelant
 *  pose le document lui-même (un fichier ouvert, un personnage neuf). C'est
 *  `document` qui porte cet argument dans `CHAMPS_QUI_SURVIVENT`, pas une
 *  exception muette ici.
 *
 *  ⚠️ LE MINUTEUR RESTE ICI, ET IL NE PEUT PAS PARTIR : `annulerDestiny` tient
 *  une fermeture de la coquille (`destinyTimer`), pas un champ de `state`.
 *  Remettre `destinyPhase` à « porte » sans tuer le minuteur laisserait la
 *  cérémonie du personnage d'avant repeindre l'écran du personnage neuf. */
function remettreLEcranAZero() {
  annulerDestiny();
  remettreAZero(state);
}

/* ══ 📂 UN PERSONNAGE QUI VIENT D'AILLEURS DEVIENT LE PERSONNAGE COURANT ═══
   ⭐ LOT 195 — UN SEUL ÉCRIVAIN POUR DEUX PORTES. Ces quinze lignes vivaient
   dans `ouvrirUnFichier`, et le magasin venait d'en avoir besoin MOT POUR MOT :
   rouvrir une entrée de la page et ouvrir un fichier du disque, c'est le même
   atterrissage. ⛔ Deux copies auraient raté le même champ à des dates
   différentes — la leçon du 193 sur `remettreLEcranAZero`, appliquée un cran
   plus haut. *Un organe que N écrans fabriquent sera oublié.*

   🔴 POURQUOI ON REPASSE PAR LE DÉMARRAGE. `state` porte trente et un faits
   qui appartiennent au personnage COURANT (la carte tirée de Destiny, le lot de
   dés d'Abilities, le palier, le curseur…), et un rechargement de page les pose
   TOUS par construction — c'est le seul chemin dont on n'a rien à mesurer.
   On confie donc le personnage à la mémoire du navigateur, et la page
   redémarre dessus.
   ⛔ ET ON NE RECHARGE QUE SI LA MÉMOIRE A ACCEPTÉ : recharger sur un magasin
   qui refuse (navigation privée) jetterait le personnage qu'on vient d'ouvrir.

   🌱 LOT 197 — LA BRANCHE SANS RECHARGEMENT SOUFFRAIT DU MÊME DÉFAUT QUE
   `Build a character`, ET ELLE EST RÉPARÉE PAR LE MÊME ORGANE. Mesuré le
   10/09 : elle remettait à zéro les mêmes 18 champs sur 41, donc un personnage
   ouvert par-dessus un autre héritait de son écran — ⛔ et elle le faisait
   APRÈS un premier rendu, si bien que l'ancien écran était peint une fois avec
   le nouveau document dedans. La remise à zéro passe désormais AVANT ce rendu,
   une seule fois, pour les deux branches. *Un organe que N écrans fabriquent
   sera oublié.* */
/** 🎒 LOT 356 — LE TROP-PLEIN DU SAC S'ÉCRIT À L'OUVERTURE, et c'est le seul organe qui le fait (le démarrage et
 *  `poserLeDocumentOuvert` l'appellent). ⚖️ Eric, 29/09, à « Un vieux personnage a plus de 12 objets dans une
 *  section : que fait-on ? » : *« quand il y a un trop plein, il doit créer des nouveaux "containers" »*.
 *  ⭐ `normaliserLeSac` rend le MÊME document quand rien ne déborde. ⛔ Sans moteur (il n'a pas chargé), rien
 *  à écrire : le document passe tel quel, et l'écran mort le dit déjà. */
function leSacNormalise(document) {
  const verbs = state.engine && state.engine.build ? state.engine.build.verbs : null;
  return verbs && document ? normaliserLeSac({ document, verbs }) : document;
}
/** ⚖️ LOT 367 — LE RECALAGE, À L'OUVERTURE. Eric, 30/09, à « comment le perso s'ouvre-t-il ? »
 *  → **« Tout seul, et sauvé aussitôt »**. Un document dont une empreinte de couche ne
 *  correspond plus à la pile montée (un lot a édité la couche depuis la sauvegarde) adopte la
 *  pile d'aujourd'hui AVANT de dériver : `rebuild` jetait sur l'écart, et l'écran mort se
 *  taisait (le mot muet du premier âge, `ecran-mort.mjs`). ⭐ Les choix restent tels quels ; ce qui ne se
 *  résout plus se nomme sur son étape (lots 191, 359). La copie du navigateur est réécrite au
 *  rendu qui suit (`memoriser`), et c'est voulu : c'est la réponse d'Eric.
 *  ⚠️ APRÈS `alignerLaPileSurLeDocument` (le document choisit d'abord ses livres allumés) et
 *  AVANT `rebuild`. Rend le recalage (`recalageDeLaPile`), ou `null` si rien n'a bougé. */
function recalerSurLaPileMontee() {
  const recalage = recalageDeLaPile(state.document.build.layers, manifesteDeLaPileMontee());
  if (recalage) state.document = { ...state.document, build: { ...state.document.build, layers: recalage.layers } };
  return recalage;
}

/** ⚖️ LOT 367 — LA MARQUE, APRÈS LA DÉRIVATION : posée par un recalage (et gardée sous sa clef),
 *  ou reprise de la mémoire tant que le joueur n'a fait aucun geste depuis ; sinon oubliée.
 *  Le Menu la lit (`MOT_DES_REGLES_MISES_A_JOUR`) ; `memoriser` la fait tomber au premier geste. */
function poserLaMarque(recalage, marqueGardee) {
  if (recalage) {
    state.recalage = marqueDuRecalage({ couches: recalage.changees, at: platformNow(), document: state.document });
    ecrireRecalage(state.recalage);
    return;
  }
  state.recalage = marqueVivante(marqueGardee, state.document) ? marqueGardee : null;
  if (marqueGardee && !state.recalage) oublierRecalage();
}

/** @param {object} document
 *  @param {{revision?: string|null}} [dansLApp]  ⚖️ LOT 374 — la révision de sa copie dans My characters
 *    (ouvert depuis la liste, ou un fichier qui vient d'y entrer) ; absente = il n'y est pas. Elle ne
 *    sert qu'à la branche SANS rechargement : l'autre la relit au démarrage, par la base gardée. */
function poserLeDocumentOuvert(document, { revision } = {}) {
  state.document = leSacNormalise(document);
  /* 🌱 LOT 197 — AVANT LE PREMIER RENDU, ET C'EST UN CHANGEMENT D'ORDRE.
     Ce `refresh()` peignait le personnage NEUF dans l'écran de l'ANCIEN : le
     cran, le palier, la fiche dérivée et la branche de Menu d'avant étaient
     encore là. Sur la branche qui recharge, personne ne le voyait ; sur celle
     qui ne recharge pas (magasin refusé, navigation privée), c'était l'écran
     que le joueur gardait. ⛔ Les deux nulls écrits ici à la main
     (`ouvertureRefusee`, `memoireIgnoree`) sont partis avec : l'organe les
     porte, et deux écrivains pour le même champ est ce que ce lot retire. */
  remettreLEcranAZero();
  refresh();                                  // `memoriser()` garde le personnage neuf
  const garde = ecrirePersonnage(canonicalText(state.document));
  if (garde && garde.ok && typeof window !== "undefined" && window.location && window.location.reload) {
    window.location.reload();
    return;
  }
  /* ⛔ PLUS DE SECONDE REMISE À ZÉRO ICI : elle a eu lieu avant le rendu
     ci-dessus, une fois, pour les DEUX branches. */
  if (typeof revision === "string") state.copieDeLApp = { etat: "dans-l-app", revision };
  alignerLaPileSurLeDocument();                 // LOT 188 — même loi qu'au boot
  const recalage = recalerSurLaPileMontee();    // LOT 367 — même loi qu'au boot
  rebuild();
  poserLaMarque(recalage, null);
  refresh();
}

/** ⚖️ LOT 374 — UN FICHIER OUVERT ENTRE DANS MY CHARACTERS (Q3 posée à Eric par ARCHI 35) : le
 *  joueur a choisi CE fichier, sa copie de l'app en prend donc la place — sur la révision que l'app
 *  tient (lue ici), jamais à l'aveugle. ⛔ Un lieu qui refuse n'empêche pas d'ouvrir : le perso
 *  s'ouvre hors de la liste, et My characters dira la panne de sa base. */
async function ouvrirUnDocumentVenuDAilleurs(document) {
  const doc = leSacNormalise(document);
  let revision;
  if (state.stockage && typeof doc.id === "string") {
    const lu = await state.stockage.appareil.lire(doc.id);
    if (lu.etat !== "refus") {
      const issue = await state.stockage.appareil.ecrire(canonicalText(doc), { revision: lu.etat === "lu" ? lu.revision : null });
      if (issue.ok) { revision = issue.revision; ecrireBase({ id: doc.id, revision }); }
    }
  }
  poserLeDocumentOuvert(doc, { revision });
}

/* ══ LOT 67 — LES TROIS PORTES DE REVIEW ═════════════════════════════════
   B9.4 et B9.5. Elles sortent des octets ; elles ne redessinent rien.

   ⚠️ LA COQUILLE EST CHERCHÉE PAR `fetch`, ET ÇA MARCHE EXACTEMENT QUAND LE
   BUILDER MARCHE. `fiche.shell.html` prévient qu'un `fetch` échoue en
   `file://` — mais cette page-ci est en modules ESM, que `file://` refuse
   AUSSI. Il n'existe donc aucun cas où le builder tourne et où la coquille
   serait hors de portée. Elle est lue UNE fois et gardée : deux exports
   d'affilée ne font pas deux allers-retours. */
let coquilleCache = null;
async function coquille() {
  if (coquilleCache === null) {
    /* ⚠️ La query se colle au CHEMIN, pas à la base : `new URL(relatif, base)`
       JETTE la query de la base (mesuré lot 75) — `import.meta.url` seul ne
       suffit donc pas à transmettre `?v=<N>`. */
    const reponse = await fetch(new URL(`../../src/tools/fiche.shell.html${versionQuery(import.meta.url)}`, import.meta.url));
    if (!reponse.ok) throw new Error(`${reponse.status} ${reponse.statusText}`);
    coquilleCache = await reponse.text();
  }
  return coquilleCache;
}

/** Le refus, DIT. ⛔ Jamais un `console.error` : le joueur ne lit pas la
 *  console, et un bouton qui ne fait rien en silence est le faux magasin que
 *  le mandat interdit. */
/** 📚 LOT 388 — REDÉMARRER SUR LES LIVRES DU LIEU : la sauvegarde en attente part d'abord (la copie de travail
 *  est déjà écrite à chaque geste), puis la page repart — la pile ne se monte qu'au démarrage. */
async function redemarrerSurLesLivres() {
  await envoyerMaintenant();
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") window.location.reload();
}

function porteEnPanne(quoi, cause) {
  state.popup = { titre: quoi, role: "gendarme", texte: `This did not work: ${cause}\n\nNothing was written, and your character is untouched.` };
  refresh();
}

/* ══ 🗄️ LOT 374 — LES ORGANES DU STOCKAGE : CE QUE LA COQUILLE LEUR DONNE, ET RIEN DE PLUS ═══════
   ⭐ `indexedDB` et `Blob` n'existent NI dans `node:test` NI dans le `dom-stub` : ils sont PASSÉS
   aux adaptateurs (la loi de `fichier.mjs` et de `memoire.mjs`), et la LOGIQUE se prouve sur des
   fixtures (`tests/sauvegarde-374.test.mjs`). Ce qui reste ici est un câblage, pas une décision. */
function baseDuStockage() {
  const fenetre = typeof window === "undefined" ? null : window;
  return baseIndexedDb(fenetre ? fenetre.indexedDB : undefined, { signaler: quandLaBaseSignale });
}

/* ══ 🔄 LOT 388 — LES DEUX ONGLETS : la cause et la sortie, jamais un « Loading… » muet ═══════════════════
   ⚖️ `socle-perso-sauve-s-ouvre-toujours` : *« Aucun chemin ne mène plus à un écran mort sans cause ni
   sortie »* (ARCHI 35, 30/09). La base SIGNALE (`baseIndexedDb`, magasin.mjs) ; ici on le dit :
     · `bloquee` — un onglet d'une version plus ancienne tient la base : la fenêtre dit la cause et la sortie ;
       la page s'ouvre SEULE dès qu'il la lâche (`ouverte`), et la fenêtre tombe si c'est encore la sienne ;
     · `cedee` — une version plus neuve l'a demandée ailleurs : la base s'est fermée ; la fenêtre dit de
       recharger, et My characters le dit aussi (chaque verbe refuse désormais avec ce mot). */
let fenetreDuBlocage = null;
function quandLaBaseSignale(etat) {
  if (etat === "bloquee") {
    fenetreDuBlocage = { titre: "My characters", role: "gendarme", texte: MOT_BASE_TENUE_AILLEURS };
    state.popup = fenetreDuBlocage;
    refresh();
  } else if (etat === "ouverte") {
    if (fenetreDuBlocage === null) return;
    if (state.popup === fenetreDuBlocage) state.popup = null;
    fenetreDuBlocage = null;
    refresh();
  } else if (etat === "cedee") {
    state.popup = { titre: "My characters", role: "gendarme", texte: `${enPhrase(MOT_BASE_CEDEE)}\n\n${MOT_RIEN_N_EST_PERDU}` };
    state.personnagesListe = { etat: "refus", raison: MOT_BASE_CEDEE };
    refresh();
  }
}

/** LE LIEU CHOISI — ⚖️ la fenêtre New character (29/09) : *« Save écrit dans le stockage choisi, ou
 *  dans un fichier si rien n'est réglé »*. ⚖️ LOT 376 — le lieu se choisit dans VAULT (`lieuRetenu`,
 *  magasin.mjs, le seul lecteur du réglage) et désigne son adaptateur par cette TABLE : un lieu câblé =
 *  une entrée. Aujourd'hui le fichier seul — et, derrière lui, le dossier retenu une fois (Chrome et
 *  Edge sur ordinateur, lots 195 et 202 ; `Save location`, dans Vault). ⛔ Aucun reniflage de
 *  navigateur : `dossierPossible` demande à la fenêtre ce qu'elle sait faire.
 *  ✅ LOT 377 — Vault câble Dropbox : UNE entrée de plus ici, et `cable: true` dans `LIEUX`. */
function fenetreDuStockage() { return typeof window === "undefined" ? null : window; }
const ADAPTATEURS_DES_LIEUX = {
  dropbox: async (base) => creerStockage(adaptateurDropbox({ http: httpDuNavigateur, jetons: jetonsDe(base) })),
  fichier: async (base) => {
    const poignee = await dossierRetenu({ base, possible: dossierPossible(fenetreDuStockage()) });
    if (poignee) return creerStockage(adaptateurDossier(poignee));
    return creerStockage(adaptateurFichier({
      telecharger: (fichier) => telecharger(fichier),
      nomDuFichier: (document, version) => nomDeFichier(document, "fh-char.json", version)
    }));
  }
};
async function lieuChoisi(base) {
  return ADAPTATEURS_DES_LIEUX[await lieuRetenu(base)](base);
}

/* ══ 📚 LOT 388 — LA LIBRAIRIE DU LIEU : où vivent les livres du joueur ═══════════════════════════════════
   ⚖️ Eric, 29/09 : *« La poubelle d'un livre efface son contenu de son lieu de stockage. Ce lieu de stockage est
   décidé par le bouton vault. »* ; 30/09 : le PHB *« sur son compte uniquement »*. ⭐ UNE ENTRÉE PAR LIEU CÂBLÉ,
   comme les adaptateurs : Dropbox → son dossier `books/` ; le fichier (aucun lieu en ligne) → l'appareil.
   ⭐ LUE AU MOMENT DU GESTE (`librairieChoisie`), jamais gardée : le joueur change de lieu dans Vault, et
   le livre suivant va dans le lieu d'alors. */
const LIBRAIRIES_DES_LIEUX = {
  dropbox: async (base) => creerLibrairie(librairieDropbox({ http: httpDuNavigateur, jetons: jetonsDe(base) })),
  fichier: async (base) => creerLibrairie(librairieAppareil(base))
};
async function librairieChoisie(base) {
  return LIBRAIRIES_DES_LIEUX[await lieuRetenu(base)](base);
}
/* ⭐ LE MOTEUR ATTEND LE STOCKAGE POUR MONTER LES LIVRES — une promesse que `monterLeStockage` tient dès que la
   base est ouverte (avant d'attendre le moteur à son tour : aucune attente croisée), et qu'une panne du
   stockage tient aussi (`null`) : ⛔ jamais un démarrage suspendu à un stockage qui ne répond pas. */
let signalerStockagePret = () => {};
const stockagePret = new Promise((resoudre) => { signalerStockagePret = resoudre; });
async function livresPourLeMoteur() {
  const stockage = await stockagePret;
  if (!stockage) return { etat: "liste", livres: [], illisibles: [] };
  const librairie = await librairieChoisie(stockage.base);
  const issue = await livresDuLieu(librairie);
  /* le refus porte le NOM du lieu : l'écran le dit (« Your books could not be read from your Dropbox… ») */
  return issue.etat === "refus" ? { ...issue, lieu: librairie.capacites.lieu } : issue;
}

/* ══ 📚 LOT 408 — LES LIVRES QUE LE MJ OUVRE, DANS LES ÉTAPES ════════════════════════════════════════
   ⚖️ Eric, 28/12 : *« Les feats des livres n'apparaissent pas dans le builder »*. Ce qui DÉCIDE vit dans
   `livres-de-la-table.mjs` ; ici, le câblage : monter ce que l'appareil garde, demander ce qui manque, accorder la pile. */
const lignesRecues = new Map();                    // id → la ligne que le joueur a ouverte, d'un moteur à l'autre
const demarrerLeMoteur = () => bootEngine({ livresDuLieu: livresPourLeMoteur, livresDeLaTable: livresGardesDeLaTable,
  completer: (verbs) => avecLesLignes(verbs, lignesRecues) });
async function livresGardesDeLaTable() {
  const s = await stockagePret, livres = s ? await lireLesLivresDeLaTable(s.base) : [];
  lignesRecues.clear();
  for (const l of livres) for (const [id, data] of Object.entries(l.lignes || {})) lignesRecues.set(id, data);
  return livres;
}
const porteDeSonCompte = (c) => porteDuCompte({ http: httpDuNavigateur, qui: { name: c.name, code: c.secret } });
/** ✉️ OUVRIR UNE LIGNE — au doigt (l'info d'un jeton), ou parce qu'elle est prise. ⭐ Une ligne ne se demande qu'une fois ; une
 *  demande restée sans réponse se refait à la prochaine réponse du compte (`suivreLeCompte`) ou au prochain toucher. */
const lignesDemandees = new Map();
function ouvrirUneLigne({ id, livre }) {
  if (lignesRecues.has(id)) return Promise.resolve(lignesRecues.get(id));
  const c = campagneOuverte();
  if (!c || !c.compte || !state.stockage) return Promise.resolve(null);
  if (!lignesDemandees.has(id)) lignesDemandees.set(id, demanderUneLigne({ base: state.stockage.base, porte: porteDeSonCompte(c), livre, id }).catch(() => null)
    .then((data) => { if (data) { lignesRecues.set(id, data); lignesDemandees.delete(id); } return data; }));
  return lignesDemandees.get(id);
}
/** La carte sous les yeux du joueur (espèce, arrière-plan), quand sa ligne manque encore. */
function ligneRegardee() {
  const cfg = catalogueCourant(), id = cfg && catalogueOptions(state.decisions, cfg.path)[state.cursor];
  const vue = id && state.engine.layers.verbs.query({ kind: cfg.kind, id });
  return vue && vue.record.data && vue.record.data.ligne ? { id, livre: vue.record.data.ligne } : null;
}
/** Après chaque repeint, et quand le rail se pose sur une carte : les lignes que le personnage a prises, et celle qu'il regarde —
 *  ⛔ pas celles des cartes voisines. Une ligne prise change la fiche : on dérive de nouveau, une seule fois pour toutes. */
function lireLesLignesUtiles() {
  if (!state.engine || !state.document || !state.document.build.layers.some((l) => estUnLivreDeLaTable(l.id))) return;
  const neuves = [...lignesAPrendre(state.document, state.engine.layers.verbs.query), ligneRegardee()]
    .filter((l) => l && !lignesDemandees.has(l.id));
  if (neuves.length === 0) return;
  void Promise.all(neuves.map(ouvrirUneLigne)).then((recues) => {
    if (!recues.some(Boolean)) return;
    rebuild();
    refresh();
  });
}
/** Le moteur et ce qu'il dit de ses livres : ⭐ un seul écrivain, au démarrage comme quand un livre arrive. */
function poserLeMoteur(engine) {
  state.engine = engine;
  connaitreLesLivresDeLaTable(engine.livresDeLaTable);
  state.livresRefuses = engine.livresRefuses;
  state.lieuDesLivres = engine.lieuDesLivres;
  state.cataloguesDuLieu = engine.cataloguesDuLieu;
}
/** Un personnage qui naît n'hérite pas des livres de celui qu'on range : sa place les rallume (`accorderLesLivresDeLaTable`). */
function fermerLesLivresDeLaTable() {
  const verbs = state.engine.layers.verbs;
  for (const c of verbs.stack()) if (c.enabled && estUnLivreDeLaTable(c.id)) verbs.disable({ id: c.id });
}
/** LA PILE DU PERSONNAGE OUVERT SUIT CE QUE SA PLACE LUI OUVRE — à l'entrée dans le compte, à sa naissance, et quand le MJ
 *  change ses livres. ⛔ Un personnage que le compte ne connaît pas ne bouge pas. ⚔️ L'un après l'autre : deux réponses du
 *  compte qui se croisent monteraient deux moteurs. Une couche neuve entre À SA PLACE dans la pile, sous Fate's Hand — l'ordre
 *  est celui de l'enregistrement — donc le moteur se remonte, une fois, quand un livre arrive. */
let accordEnCours = Promise.resolve();
function accorderLesLivresDeLaTable() {
  accordEnCours = accordEnCours.then(accorderLaTable).catch((cause) => { console.warn("the campaign's books could not be opened", cause); });
  return accordEnCours;
}
async function accorderLaTable() {
  const livresDeSaPlace = () => {
    const c = campagneOuverte(), place = c && c.compte && state.engine && state.document ? placeDuPersonnage(c, state.document.id) : null;
    return place ? place.books.map((b) => (c.livres || []).find((l) => l.id === b.id) || b) : null;
  };
  let livres = livresDeSaPlace();
  if (!livres) return;
  const c = campagneOuverte(), { base } = state.stockage;
  const recus = await demanderLesLivres({ base, livres, ici: state.engine.livresDeLaTable,
    porte: porteDeSonCompte(c) });
  const engine = recus.length > 0 ? await demarrerLeMoteur() : null;
  livres = livresDeSaPlace();                      // l'attente a pu changer de personnage, ou fermer un livre
  if (engine) {
    poserLeMoteur(engine);
    alignerLaPileSurLeDocument();
    const recalage = recalerSurLaPileMontee();
    rebuild();
    poserLaMarque(recalage, lireRecalage());
  }
  if (livres) {
    const verbs = state.engine.layers.verbs, avant = state.document.build.layers;
    const { allumer, eteindre, oublies } = accordDesLivres({ pile: verbs.stack(), declares: avant.map((l) => l.id), livres });
    if (allumer.length + eteindre.length + oublies.length > 0) {
      for (const id of eteindre) verbs.disable({ id });
      for (const id of allumer) verbs.enable({ id });
      state.document = { ...state.document, build: { ...state.document.build, layers: [] } };
      rebuild();
      declarerLaPileMontee();
      reposerLesLivresAbsents(avant.filter((l) => !oublies.includes(l.id)));
    } else if (!engine) return;
  }
  refresh();
}

/* ══ ⚖️ LOT 377 — DROPBOX, LE LIEU DE RENCONTRE DES APPAREILS ══════════════════════════════════════
   Ce qui DÉCIDE vit dans les organes (`dropbox.mjs` : la connexion, les jetons, l'adaptateur ; `magasin.mjs` :
   la synchro pure, son exécution, le courrier) ; ici, le câblage. ⛔ Aucun test sur le NOM d'un lieu : sa
   donnée dit s'il faut s'y connecter (`LIEUX[].connexion`), s'il est un point de rencontre
   (`capacites.rencontre`), et d'où vient l'autre version (`capacites.ailleurs`). */
function maintenant() { return Date.now(); }
/** Le `fetch` du navigateur, CONFIÉ à l'organe de Dropbox (`httpAvecRepli` : le repli de `keepalive` est son
 *  affaire). ⛔ La coquille ne parle jamais elle-même à Dropbox. */
const httpDuNavigateur = httpAvecRepli(typeof fetch === "function" ? fetch.bind(globalThis) : null);
function jetonsDe(base) { return gardienDesJetons({ base, http: httpDuNavigateur, maintenant }); }
/** Les lieux qui exigent une connexion : savoir s'il l'est, et y partir. Une entrée par lieu `connexion`. */
const CONNEXIONS_DES_LIEUX = {
  dropbox: {
    connecte: (base) => jetonsDe(base).connecte(),
    adresse: (base) => preparerLaConnexion({ crypto: fenetreDuStockage().crypto, base, location: fenetreDuStockage().location })
  }
};
/** Le lieu choisi est-il le point de rencontre des appareils ? SA DONNÉE le dit. */
function lieuDeRencontre() { return Boolean(state.stockage && state.stockage.choisi && state.stockage.choisi.capacites.rencontre); }

/* ⚔️ UNE FILE POUR LE LIEU DE RENCONTRE — la synchro, le courrier et `Save character` lisent la révision
   commune PUIS écrivent : deux d'entre eux ensemble liraient la même, et le second se croirait en conflit
   avec le premier — un faux « changé sur un autre appareil ». ⭐ L'ordre des deux files est fixe : celle
   du lieu DEHORS, celle de l'app DEDANS ; la file de l'app n'attend jamais celle du lieu. */
let fileDuLoin = Promise.resolve();
function enFileDuLoin(geste) {
  const promesse = fileDuLoin.then(geste, geste);
  fileDuLoin = promesse.then(() => undefined, () => undefined);
  return promesse;
}

/** Le mot d'une copie qu'un autre appareil a changée — ⚠️ brouillon anglais à Eric. */
const MOT_CHANGE_SUR_UN_AUTRE_APPAREIL = "it was also changed on another device — you will choose which version to keep when the app reopens";

/** ✉️ LE COURRIER — ⚖️ mandat 377, § 5 : jamais deux envois en vol pour le même perso, le plus récent gagne
 *  (`creerCourrier`, magasin.mjs). Ce qui part est ce que l'app tient AU MOMENT DU DÉPART. */
const courrier = creerCourrier((id, options) => enFileDuLoin(() => envoyerAuLoin(id, options)));
async function envoyerAuLoin(id, { urgent = false } = {}) {
  if (!lieuDeRencontre()) return { ok: true };
  const { base, appareil, choisi, lieu } = state.stockage;
  const courant = state.document && state.document.id === id ? state.document : null;
  const lu = courant ? null : await appareil.lire(id);
  const document = courant || (lu && lu.etat === "lu" ? lu.document : null);
  if (!document) return { ok: true };                                  // sorti de l'app entre-temps
  const repere = repereDe(document);
  const commun = (await lireLesCommuns(base, lieu))[id] || null;
  /* ⚖️ LOT 375 — rien ne part quand rien n'a changé : le lieu tient déjà ce personnage. */
  if (commun && commun.repere === repere) return { ok: true, inchange: true };
  const issue = await choisi.ecrire(canonicalText(document), { revision: commun ? commun.revision : null, urgent });
  const mot = choisi.capacites.lieu;
  if (issue.ok) {
    await poserUnCommun(base, lieu, id, { revision: issue.revision, repere });
    if (state.envoi.etat === "refus" && state.envoi.lieu === mot) state.envoi = { etat: "a-jour" };
  } else {
    /* ⚖️ § 10 — l'arrière-plan ne pose pas de question : rien n'est écrasé, la copie de l'app garde tout,
       et la question viendra à la réouverture (ou à l'ouverture de My characters). Le Menu le dit. */
    state.envoi = { etat: "refus", raison: issue.conflit ? MOT_CHANGE_SUR_UN_AUTRE_APPAREIL : issue.raison, lieu: mot };
  }
  return issue;
}

/* ══ 🏰 LOT 396 — LA CAMPAGNE, CÔTÉ COQUILLE ═════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« Connecte le builder on peut mettre le code de campagne et créer un perso dans la
   campagne »*. Ce qui DÉCIDE vit dans `campagne.mjs` ; ici, le câblage : la fenêtre, le courrier, la synchro.
   ⭐ ELLE S'AJOUTE AU LIEU DE VAULT, elle ne le remplace pas ; et seuls les personnages RATTACHÉS y vont.
   ⚔️ LA MÊME FILE QUE LE LIEU DE RENCONTRE (`enFileDuLoin`) : les deux synchros écrivent la copie de l'app. */
const memoireDuSite = (() => { try { return window.localStorage; } catch (_) { return null; } })();
const carnet = creerCarnet(memoireDuSite);
/** La campagne où l'on est ENTRÉ (le serveur a répondu), ou `null`. */
function campagneOuverte() { return state.campagne && state.campagne.etat === "ouverte" ? state.campagne : null; }
function lieuDeCetteCampagne(c) {
  if (c.compte) return creerStockage(adaptateurDuCompte({ http: httpDuNavigateur, qui: { name: c.name, code: c.secret }, suivre: (vue) => suivreLeCompte(c, vue),
    placeDe: async (id) => (await lireLesRattaches(state.stockage.base))[id] || null }));
  return creerStockage(adaptateurCampagne({ http: httpDuNavigateur, titre: c.titre, qui: c }));
}
/** Écrire au carnet la fiche que la campagne tient : le site la montrera dans « My characters ». */
function noterAuCarnet(c, document) {
  if (c.compte) return;   // le site lit le compte lui-même : aucune ligne à lui laisser
  const ligne = document ? ligneDuPersonnage(document, state.engine ? state.engine.layers.verbs.query : null) : null;
  carnet.retenir({ role: c.role, code: c.code, name: c.name, title: c.titre, ...(c.key ? { key: c.key } : {}),
    ...(ligne && c.role !== "dm" ? { sheet: { id: ligne.id, name: ligne.nom, quoi: ligne.quoi } } : {}) });
}

/** ✉️ Porter un personnage rattaché dans sa campagne — la loi d'`envoyerAuLoin` : rien ne part quand rien n'a
 *  changé, et ce qui part est ce que l'app tient AU MOMENT DU DÉPART. */
const courrierDeLaCampagne = creerCourrier((id, options) => enFileDuLoin(() => envoyerALaCampagne(id, options)));
async function envoyerALaCampagne(id, { urgent = false } = {}) {
  const c = campagneOuverte();
  if (!c || !state.stockage) return { ok: true };
  const { base, appareil } = state.stockage;
  if (!estRattache(await lireLesRattaches(base), id, c.code)) return { ok: true };
  const courant = state.document && state.document.id === id ? state.document : null;
  const lu = courant ? null : await appareil.lire(id);
  const document = courant || (lu && lu.etat === "lu" ? lu.document : null);
  if (!document) return { ok: true };
  const repere = repereDe(document);
  const lieu = lieuDeLaCampagne(c.code);
  const commun = (await lireLesCommuns(base, lieu))[id] || null;
  if (commun && commun.repere === repere) return { ok: true, inchange: true };
  const issue = await lieuDeCetteCampagne(c).ecrire(canonicalText(document), { revision: commun ? commun.revision : null, urgent });
  if (issue.ok) {
    await poserUnCommun(base, lieu, id, { revision: issue.revision, repere });
    if (state.envoi.etat === "refus" && state.envoi.lieu === c.titre) state.envoi = { etat: "a-jour" };
    if (c.role !== "dm" && !c.compte) { c.libre = false; c.fiche = { id, nom: document.name, auBuilder: true }; }
    noterAuCarnet(c, document);
  } else {
    state.envoi = { etat: "refus", raison: issue.conflit ? MOT_CHANGE_DANS_LA_CAMPAGNE : issue.raison, lieu: c.titre };
  }
  return issue;
}
/** Le mot d'une fiche changée là-bas — ⚠️ brouillon anglais à Eric. */
const MOT_CHANGE_DANS_LA_CAMPAGNE = "it was also changed in the campaign — you will choose which version to keep when the app reopens";

/** 🔄 La synchro de la campagne — bornée aux personnages rattachés (`synchroniserLaCampagne`). */
async function synchroniserCetteCampagne() {
  const c = campagneOuverte();
  if (!c || !state.stockage) return;
  const { base, appareil } = state.stockage;
  const loin = lieuDeCetteCampagne(c);
  const issue = await enFileDuLoin(() => synchroniserLaCampagne({ appareil, loin, base, code: c.code, role: c.role,
    aPart: (id) => Boolean(c.compte) && c.fiches.some((f) => f.id === id && !f.auBuilder) }));
  if (issue.etat === "refus") { state.envoi = { etat: "refus", raison: issue.raison, lieu: c.titre }; refresh(); return; }
  const rate = issue.faits.find((f) => !f.ok);
  if (rate) state.envoi = { etat: "refus", raison: rate.raison, lieu: c.titre };
  for (const q of issue.questions) if (!questionsDeSynchro.some((x) => x.id === q.id)) questionsDeSynchro.push({ ...q, campagne: true, ailleurs: loin.capacites.ailleurs });
  const courant = state.document && typeof state.document.id === "string" ? state.document.id : null;
  if (courant && state.copieDeLApp.etat !== "hors-app" && issue.faits.some((f) => f.ok && f.geste === "recevoir" && f.id === courant)) {
    versionRecueRouvre = true;
    applyDecisionAction({ kind: "ouvrirUnPersonnage", id: courant });
    return;
  }
  if (issue.partis.length > 0 && !state.popup) {
    state.popup = { titre: c.compte ? nomPropre(c.name) : c.titre, role: "guide", texte: `One of your characters left ${c.compte ? "your account" : "the campaign"}. It stays in My characters.` };
  }
  poserLaQuestionSuivante();
  refresh();
}

/* ══ 👤 LOT 398 — LE COMPTE, CÔTÉ COQUILLE ═══════════════════════════════════════════════════════════
   ⭐ IL PREND LA PLACE DE LA CAMPAGNE dans la même machinerie (courrier, synchro, questions) : `state.campagne` porte
   alors `compte: true`, le code `@compte`, et ce que le compte vient de répondre (`campagnes`, `fiches`). */
function suivreLeCompte(c, vue) {
  c.campagnes = vue.campagnes; c.fiches = vue.fiches; c.livres = vue.livres;
  lignesDemandees.clear();
  if (campagneOuverte() === c) void accorderLesLivresDeLaTable();
}
/** Où joue ce personnage : ce que le compte en dit, sinon ce qui a été choisi à sa naissance. `null` : hors du compte.
 *  ⛔ Un choix de naissance ne garde pas un livre que le MJ a refermé depuis : ses livres se relisent au compte. */
function placeDuPersonnage(c, id) {
  if (!c || !c.compte) return null;
  const f = (c.fiches || []).find((x) => x.id === id), ne = placesDeNaissance[id];
  if (f) return f.place;
  return ne && ne.code === c.code ? { ...ne, books: livresDUneNaissance(c, ne) } : null;
}
/** Les rattachements, relus à l'entrée : un personnage pas encore envoyé garde sa place d'un rechargement à l'autre. */
let placesDeNaissance = {};
/** @returns {Promise<{entre:boolean, inconnu?:boolean, absent?:boolean, raison?:string}>} */
async function entrerDansLeCompte(qui, { auDemarrage = false } = {}) {
  const avant = state.campagne;
  const c = { compte: true, code: CODE_DU_COMPTE, titre: "your account", name: qui.name, role: qui.role || "player", libre: true, fiche: null, livres: [], campagnes: [], fiches: [] };
  state.campagne = { ...c, etat: "ouverture" };
  refresh();
  const vue = await ouvrirLeCompte({ http: httpDuNavigateur, qui });
  if (vue.etat !== "ouvert") {
    state.campagne = auDemarrage ? { ...c, etat: "injoignable", raison: vue.inconnu ? "your name or your code has changed: sign in again" : vue.horsLigne ? null : vue.raison } : avant;
    refresh();
    return { entre: false, inconnu: vue.inconnu, absent: vue.absent, raison: vue.raison };
  }
  suivreLeCompte(c, vue);
  state.campagne = Object.assign(c, { etat: "ouverte", name: vue.name, role: vue.role, secret: qui.code });
  retenirLeCompte(memoireDuSite, { name: vue.name, code: qui.code, role: vue.role });
  if (state.stockage) { placesDeNaissance = await lireLesRattaches(state.stockage.base); await synchroniserCetteCampagne(); await rafraichirLesPersonnages(); void accorderLesLivresDeLaTable(); }
  refresh();
  return { entre: true };
}

/** 🚪 ENTRER — code + nom (+ clé du MJ). `auDemarrage` : le navigateur s'en souvenait, on rentre sans un mot ;
 *  ⛔ hors ligne, la campagne n'est pas oubliée : le Menu dit qu'elle n'a pas répondu. */
async function entrerDansLaCampagne(qui, { auDemarrage = false } = {}) {
  const avant = state.campagne;
  state.campagne = { ...qui, etat: "ouverture", titre: qui.title || qui.code };
  refresh();
  const vue = await ouvrirLaCampagne({ http: httpDuNavigateur, qui });
  if (vue.etat !== "ouverte") {
    if (auDemarrage) state.campagne = { ...qui, etat: "injoignable", titre: qui.title || qui.code, raison: vue.etat === "clef" ? "the DM key is needed" : vue.horsLigne ? null : vue.raison };
    else {
      state.campagne = avant;
      demanderLaCampagne({ ...qui, refus: vue.etat === "clef" ? "the DM signs in with the DM key" : vue.horsLigne ? vue.raison : "this name and this code do not go together; check both, or ask your DM" });
    }
    refresh();
    return;
  }
  const c = { etat: "ouverte", role: vue.role, code: qui.code, name: qui.name, ...(qui.key ? { key: qui.key } : {}),
    titre: vue.titre, livres: vue.livres, libre: vue.libre, fiche: vue.fiche };
  state.campagne = c;
  carnet.entrer(c);
  noterAuCarnet(c, null);
  if (state.stockage) {
    const { base } = state.stockage;
    /* le code retapé à la main rappelle la fiche qu'on avait mise à la poubelle ICI */
    if (!auDemarrage && vue.fiche && ((await lireLesRattaches(base))[vue.fiche.id] || {}).parti) await rattacher(base, vue.fiche.id, null);
    await synchroniserCetteCampagne();
    await rafraichirLesPersonnages();
  }
  if (!auDemarrage && !state.popup) {
    const enCours = personnageEnCours(state.document, state.docWriters && state.docWriters.composer);
    state.popup = popupBienvenue({ titre: c.titre, vue, name: nomPropre(c.name), enCours, faire: (voie) => applyDecisionAction({ kind: "dansLaCampagne", voie }) });
  }
  refresh();
}
function demanderLaCampagne({ code = "", name = "", refus = null } = {}) {
  state.popup = popupRejoindre({ code, name, refus, annuler: refresh,
    ouvrir: (v) => applyDecisionAction({ kind: "ouvrirLaCampagne", ...v }) });
}

/** ⭐ LE PERSONNAGE COURANT ENTRE DANS LA CAMPAGNE : rattaché, et son document en porte le titre (la ligne de My
 *  characters le lit). Sans nom encore, il prend celui sous lequel le joueur est entré. */
function donnerALaCampagne(document, c, titre = c.titre) {
  let doc = document;
  /* 👤 LOT 398 — dans un compte, le nom du joueur n'est pas celui du personnage, et la ligne dit la campagne CHOISIE */
  if (c.compte) return titre ? state.docWriters.describe({ document: doc, campaign: titre.slice(0, 80) }) : doc;
  if (doc.name === NOM_DU_PERSONNAGE_NEUF && c.role !== "dm") doc = state.docWriters.rename({ document: doc, name: nomPropre(c.name) });
  return state.docWriters.describe({ document: doc, campaign: c.titre.slice(0, 80) });
}

/** 🏰 UN PERSONNAGE QUI NAÎT PENDANT QU'ON EST DANS UNE CAMPAGNE lui appartient. ⛔ Un joueur qui y
 *  a déjà sa fiche en crée un autre À PART (la fenêtre `New character` le lui dit) ; le MJ y met tous les siens. */
function naitreDansLaCampagne(document, choix = null) {
  const c = campagneOuverte();
  if (c && c.compte && state.stockage) {
    const place = { campaign: choix ? choix.campaign : null, title: choix ? choix.title : null, books: choix ? choix.books : [], player: choix ? choix.player : null };
    placesDeNaissance[document.id] = { code: c.code, rules: place.campaign ? choix.rules : null, ...place };
    void rattacher(state.stockage.base, document.id, placesDeNaissance[document.id]);
    return donnerALaCampagne(document, c, place.title);
  }
  if (!c || !state.stockage || !(c.role === "dm" || c.libre)) return document;
  void rattacher(state.stockage.base, document.id, { code: c.code });
  return donnerALaCampagne(document, c);
}

/** 🏰 UN PERSONNAGE D'AVANT, rouvert alors que le joueur n'a pas encore de fiche dans sa campagne : l'y mettre ?
 *  @returns {Promise<{document:object, revision:string}|null>} ce qu'il faut ouvrir — `null` : une fenêtre a pris la main */
async function passerParLaCampagne(issue, action) {
  const c = campagneOuverte();
  if (!c || c.role === "dm" || !c.libre || action.voie === "a-part") return issue;
  const { base, appareil } = state.stockage;
  if (action.voie === "hors-du-compte") { await rattacher(base, action.id, { code: CODE_A_PART }); return issue; }
  if (action.voie !== "apporter") {
    if ((await lireLesRattaches(base))[action.id]) return issue;
    if (c.compte) {
      state.popup = popupApporterAuCompte({ nom: issue.document.name, faire: (voie) => applyDecisionAction({ ...action, voie }) });
      refresh();
      return null;
    }
    state.popup = popupApporter({ titre: c.titre, nom: issue.document.name, faire: (voie) => applyDecisionAction({ ...action, voie }) });
    refresh();
    return null;
  }
  const document = donnerALaCampagne(leSacNormalise(issue.document), c, c.compte ? null : c.titre);
  const ecrit = await appareil.ecrire(canonicalText(document), { revision: issue.revision });
  if (!ecrit.ok) { porteEnPanne(c.titre, ecrit.raison); return null; }
  await rattacher(base, document.id, { code: c.code });
  if (await rangerDansLaCampagne(document.id, c.titre)) return { document, revision: ecrit.revision };
  await rafraichirLesPersonnages();
  return null;
}

/* ⚖️ LES QUESTIONS DE LA SYNCHRO — une à la fois ; elles attendent qu'aucune autre fenêtre ne soit ouverte. */
const questionsDeSynchro = [];
function poserLaQuestionSuivante() {
  if (state.popup || questionsDeSynchro.length === 0 || !state.stockage) return;
  const q = questionsDeSynchro.shift();
  state.popup = popupDeLaReouverture({
    nom: q.nom, genre: q.genre, ailleurs: state.stockage.choisi.capacites.ailleurs,
    ...(q.ailleurs ? { ailleurs: q.ailleurs } : {}),
    choisir: (voie) => applyDecisionAction({ kind: "trancherLaSynchro", id: q.id, nom: q.nom, genre: q.genre, campagne: q.campagne === true, voie })
  });
}

/** 🔄 SYNCHRONISER — ⚖️ au démarrage et à l'ouverture de My characters (mandat 377, § 3). La décision est
 *  pure (`decisionDeSynchro`) ; ici on dit ce qui s'est passé. `clic` : vue dans un clic, la question se
 *  pose tout de suite ; au démarrage aussi — c'est la réouverture. */
async function synchroniserLeLieu({ clic = false } = {}) {
  if (!lieuDeRencontre()) return;
  const issue = await enFileDuLoin(() => {
    const { base, appareil, choisi, lieu } = state.stockage;
    return synchroniser({ appareil, loin: choisi, base, lieu });
  });
  const mot = state.stockage.choisi.capacites.lieu;
  if (issue.etat === "refus") { state.envoi = { etat: "refus", raison: issue.raison, lieu: mot }; refresh(); return; }
  const rates = issue.faits.filter((f) => !f.ok);
  if (rates.length > 0) state.envoi = { etat: "refus", raison: rates[0].raison, lieu: mot };
  /* ⭐ « REPARTI À LA RÉOUVERTURE » SE DIT : un perso déjà rapproché que l'app avait changé sans que le lieu
     le reçoive — c'est un envoi qui avait raté (§ 10, 374). */
  else if (!clic && issue.faits.some((f) => f.ok && f.geste === "envoyer" && f.avaitUnCommun)) state.envoi = { etat: "repris", lieu: mot };
  else if (state.envoi.etat === "refus" && state.envoi.lieu === mot) state.envoi = { etat: "a-jour" };
  for (const q of issue.questions) if (!questionsDeSynchro.some((x) => x.id === q.id)) questionsDeSynchro.push(q);
  const courant = state.document && typeof state.document.id === "string" ? state.document.id : null;
  /* Le perso EN COURS a reçu la version d'un autre appareil : la réouverture a déjà fait partir ce qu'il
     avait ici, la copie de travail n'a donc rien à perdre — elle rouvre la version reçue. */
  if (courant && issue.faits.some((f) => f.ok && f.geste === "recevoir" && f.id === courant)) {
    versionRecueRouvre = true;
    applyDecisionAction({ kind: "ouvrirUnPersonnage", id: courant });
    return;
  }
  if (courant && issue.faits.some((f) => f.ok && f.geste === "retirer-ici" && f.id === courant)) {
    state.copieDeLApp = { etat: "hors-app" };
    oublierBase();
  }
  poserLaQuestionSuivante();
  refresh();
}

/** 🔌 PARTIR SE CONNECTER — dans le clic sur `Dropbox`. ⭐ La sauvegarde en attente part d'abord : la
 *  copie de travail est déjà écrite à chaque geste, rien de la fiche en cours ne se perd au retour. */
async function partirSeConnecter(connexion) {
  await envoyerMaintenant();
  let adresse;
  try { adresse = await connexion.adresse(state.stockage.base); } catch (cause) {
    porteEnPanne("Vault", cause && cause.message ? cause.message : String(cause));
    return;
  }
  fenetreQuiPart(fenetreDuStockage()).location.assign(adresse);
}

/** 🔌 LE RETOUR — ⚖️ mandat 377, § 4 : un refus du joueur chez Dropbox le ramène à Vault, son lieu d'avant
 *  reste le sien, et un mot le dit ; une connexion réussie le ramène à Vault, le lieu choisi. */
/** Un mot de panne (un fragment, pensé pour « This did not work: … ») posé seul dans un popup : une phrase. */
function enPhrase(mot) { return `${mot.charAt(0).toUpperCase()}${mot.slice(1)}${/[.!?]$/.test(mot) ? "" : "."}`; }
async function revenirDeLaConnexion(issue) {
  const base = state.stockage.base;
  if (issue.etat === "connecte") {
    const choix = await choisirUnLieu(base, issue.lieu, { connecte: true });
    if (choix.etat === "choisi") {
      state.stockage.lieu = choix.id;
      state.stockage.choisi = await lieuChoisi(base);
    } else {
      state.popup = { titre: "Vault", role: "gendarme", texte: enPhrase(choix.raison) };
    }
  } else {
    state.popup = { titre: "Vault", role: "gendarme", texte: enPhrase(issue.raison) };
  }
  goToStep(STEPS.findIndex((step) => step.id === "universe"));
  state.palier = 2;
  state.menuBranche = "vault";
  openSurface();
}

/* ⭐ LE RENDEZ-VOUS DES DEUX DÉMARRAGES. Le stockage monte SANS le moteur (sa liste n'a pas besoin de
   dériver un personnage), mais la RÉOUVERTURE lit le personnage courant, que seul le démarrage du
   moteur pose. Elle attend donc les deux. ⛔ Pas un minuteur : une promesse que le moteur tient. */
let signalerMoteurPret = () => {};
const moteurPret = new Promise((resoudre) => { signalerMoteurPret = resoudre; });
/* Le REPÈRE de la copie de travail TEL QU'ELLE ÉTAIT GARDÉE, lu au démarrage AVANT que le recalage (367)
   ou le sac (356) ne la retouchent : c'est lui qui dit si un envoi avait raté. */
let travailAuDemarrage = null;
/** ⚖️ LE REPÈRE D'UN PERSONNAGE — ce qui le fait (`ceQuiFaitLePersonnage`, lot 350 : sans `modified` ni
 *  `resolved`), aux octets du moteur. ⛔ Comparer le texte entier ferait de chaque ouverture un « envoi
 *  raté » : la dérivation estampille l'heure de son calcul (ARCHI 35, 30/09). */
function repereDuPersonnage(document) { return repereDe(document); }
/* ⚖️ LOT 375 — AUCUN ENVOI QUAND RIEN NE CHANGE (ARCHI 35, 30/09). La dérivation réestampille le document à
   chaque ouverture ; l'appareil n'en fait déjà plus une révision (lot 374), mais la coquille l'APPELAIT
   quand même — pour Dropbox, un aller-retour réseau à chaque ouverture. ⭐ Elle retient donc le REPÈRE que
   la copie de l'app tient (`{id, repere}` : ce qui fait le personnage, `repereDuPersonnage`), et n'envoie
   pas un personnage dont le repère n'a pas bougé. ⛔ `null` = inconnu : on envoie (l'organe tranchera). */
let repereDeLApp = null;

/** MONTER — au démarrage. ⚠️ UNE PANNE DU STOCKAGE NE TUE PAS LE BUILDER : elle se dit dans My
 *  characters (`personnagesListe`) et, pour la copie du perso courant, au Menu (`envoi`). */
async function monterLeStockage() {
  const base = baseDuStockage();
  /* ⚖️ LOT 377 — le retour de Dropbox se termine TÔT (l'échange du `code`), et atterrit après le moteur. */
  const retourDeConnexion = RETOUR_DE_CONNEXION && !VERS_L_APP
    ? terminerLaConnexion({ retour: RETOUR_DE_CONNEXION, base, http: httpDuNavigateur, maintenant })
    : null;
  /* ⚖️ La reprise des sauvegardes datées (lots 195 à 373), une fois. Sa panne n'empêche rien : la
     liste dira celle de la base, si la base en a une. */
  try { await reprendreLesAnciennesSauvegardes(base); } catch (_) { /* dit par `lister()` */ }
  state.stockage = {
    base,
    appareil: creerStockage(adaptateurAppareil(base)),
    choisi: await lieuChoisi(base),
    /* ⚖️ LOT 376 — le lieu choisi dans Vault (son id), pour que la page le désigne. */
    lieu: await lieuRetenu(base),
    /* ⭐ `Save location` lit CE QUE LE NAVIGATEUR PEUT, pas quel lieu est choisi. */
    choisissable: dossierPossible(fenetreDuStockage())
  };
  /* 📚 LOT 388 — le moteur peut monter les livres du lieu. */
  signalerStockagePret(state.stockage);
  await rafraichirLesPersonnages();
  await moteurPret;
  if (retourDeConnexion) await revenirDeLaConnexion(await retourDeConnexion);
  await reouvrirLaCopieDeTravail();
  /* ⚖️ LOT 377 — APRÈS la réouverture : ce que la copie de travail avait est déjà dans l'app ; la synchro
     rapproche ensuite l'app et le lieu de rencontre. */
  await synchroniserLeLieu();
  await rafraichirLesPersonnages();
  /* 🏰 LOT 396 — la campagne où l'on était, puis ce que le site a demandé en ouvrant le builder. */
  const compte = lireLeCompte(memoireDuSite), retenue = compte ? null : carnet.courante();
  if (compte) await entrerDansLeCompte(compte, { auDemarrage: true });
  if (retenue) await entrerDansLaCampagne(retenue, { auDemarrage: true });
  await arriverDuSite();
}

/** 🚪 LOT 396 — « My characters », sur le site, ouvre le builder SUR un personnage (`#open=<id>`) ou sur la fenêtre
 *  `New character` (`#new`). ⚠️ Ouvrir recharge la page (`poserLeDocumentOuvert`), et le fragment survit au
 *  rechargement : la seconde fois, le personnage est le courant — sa fiche s'ouvre, et l'adresse se vide.
 *  ⛔ Un personnage en cours jamais sauvé n'est pas perdu pour autant : il entre d'abord dans My characters. */
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  /* le site rouvre LA MÊME fenêtre (« fhpc-builder ») : seul le fragment change, et rien ne se chargerait. On recharge : la
     campagne où l'on est a pu changer aussi, et la copie de travail est déjà rangée. */
  window.addEventListener("hashchange", () => { if (lireLArrivee(window.location)) window.location.reload(); });
}
/** 🔄 LOT 414 — la synchro vient de recevoir une version plus neuve du personnage en cours : la page va se recharger dessus. */
let versionRecueRouvre = false;
async function arriverDuSite() {
  const arrivee = typeof window === "undefined" ? null : lireLArrivee(window.location);
  if (!arrivee) return;
  /* ⛔ LOT 414 — un niveau pris ailleurs (la vue globale de la fiche, un autre appareil), puis `Level up` : le geste se jouait sur
     l'ancienne version, le fragment s'effaçait, et le rechargement retombait sur le Menu. On n'y touche pas : il survit au
     rechargement, et le geste se joue sur la version reçue. */
  if (versionRecueRouvre) return;
  if (arrivee.geste !== "nouveau" && !(state.document && state.document.id === arrivee.id)) {
    let la = await state.stockage.appareil.lire(arrivee.id);
    /* 👤 LOT 398 — il est au compte et pas encore ici (la table du MJ, un autre appareil) : on le reçoit d'abord. */
    const c = campagneOuverte();
    if (la.etat !== "lu" && c && c.compte && c.fiches.some((f) => f.id === arrivee.id && f.auBuilder)) {
      await rattacher(state.stockage.base, arrivee.id, { code: c.code });
      await synchroniserCetteCampagne();
      la = await state.stockage.appareil.lire(arrivee.id);
    }
    if (la.etat === "lu") {
      if (state.copieDeLApp.etat === "hors-app" && personnageEnCours(state.document, state.docWriters.composer)) await envoyerALApp();
      applyDecisionAction({ kind: "ouvrirUnPersonnage", id: arrivee.id });
      return;
    }
    retirerLArrivee(window.location, window.history);
    /* ⬆️ LOT 399 — ni sur cet appareil, ni un document de builder : une fiche recopiée. La page du site la tient, elle monte quand même. */
    if (arrivee.geste === "monter") { monterDUnNiveau(arrivee.id, arrivee.classe); return; }
    if (arrivee.geste === "modifier") { modifierLePersonnage(arrivee.id, arrivee.vers); return; }   /* lot 406 */
    applyDecisionAction({ kind: "ouvrirLeMagasin" });
    return;
  }
  retirerLArrivee(window.location, window.history);
  if (arrivee.geste === "monter") { monterDUnNiveau(arrivee.id, arrivee.classe); return; }
  if (arrivee.geste === "modifier") { modifierLePersonnage(arrivee.id, arrivee.vers); return; }
  if (arrivee.geste === "nouveau") {
    /* 👤 LOT 398 — *« Un fois cela validé on va dans le builder »* : ce qui a été choisi sur le site n'est pas redemandé.
       Le personnage en cours entre d'abord dans My characters ; ⛔ s'il ne peut pas, on ne l'efface pas, on le dit. */
    const choix = prendreLaNaissance(memoireDuSite);
    if (!choix || !state.engine || !state.docWriters) { applyDecisionAction({ kind: "ouvrirNouveauPersonnage" }); return; }
    if (personnageEnCours(state.document, state.docWriters.composer)) {
      const issue = await envoyerALApp();
      if (!issue.ok) { porteEnPanne("New character", issue.conflit ? MOT_CHANGE_AILLEURS : issue.raison); return; }
    }
    applyDecisionAction({ kind: "naitreSelonLeSite", choix });
    return;
  }
  /* ⭐ LOT 398 — à la première étape : il vient de sa fiche (`Modify`, « Species, class, background, spells »), et c'est à ses
     choix qu'il veut revenir. 🗄️ Lot 396 : sur `List`, quand le builder n'avait pas encore la vraie fiche au bout du menu. */
  goToStep(CONCEPT_INDEX);
}

/** REDEMANDER LA LISTE. ⭐ UN SEUL ÉCRIVAIN de `personnagesListe`. */
async function rafraichirLesPersonnages() {
  if (!state.stockage) return;
  state.personnagesListe = await state.stockage.appareil.lister();
  refresh();
}

/** ⚖️ § 10 — À LA RÉOUVERTURE : un envoi raté REPART, et le Menu le dit ; un autre onglet a écrit →
 *  LA QUESTION (l'écriture en arrière-plan ne pouvait pas la poser). La décision est pure
 *  (`aLaReouverture`, magasin.mjs) ; ici on l'exécute. */
async function reouvrirLaCopieDeTravail() {
  if (!state.stockage || !state.document || typeof state.document.id !== "string") return;
  const id = state.document.id;
  const lu = await state.stockage.appareil.lire(id);
  if (lu.etat === "refus") { state.envoi = { etat: "refus", raison: lu.raison }; refresh(); return; }
  const app = lu.etat === "lu" ? { texte: repereDuPersonnage(lu.document), revision: lu.revision } : null;
  const base = lireBase();
  const decision = aLaReouverture({ travail: travailAuDemarrage === null ? null : { id, texte: travailAuDemarrage }, base, app });
  if (decision.geste === "rien" && app === null) return;               // pas de copie de travail gardée
  if (decision.geste === "hors-app") { state.copieDeLApp = { etat: "hors-app" }; oublierBase(); refresh(); return; }
  if (decision.geste === "question") {
    state.copieDeLApp = { etat: "conflit", revision: decision.revision };
    state.popup = popupDeLaReouverture({
      nom: state.document.name,
      ailleurs: state.stockage.appareil.capacites.ailleurs,
      choisir: (voie) => applyDecisionAction({ kind: "trancherLaReouverture", voie, revision: decision.revision })
    });
    refresh();
    return;
  }
  state.copieDeLApp = { etat: "dans-l-app", revision: decision.revision };
  ecrireBase({ id, revision: decision.revision });
  /* ⚖️ LOT 375 — ce que l'app tient, lu à l'instant : c'est lui qui dira si la suite a quelque chose à envoyer. */
  repereDeLApp = { id, repere: app.texte };
  /* ⭐ « RENVOYER » SE DIT — quand une base existait pour ce perso : c'est alors un envoi qui avait
     raté. Sans base (la reprise des sauvegardes datées, au premier démarrage du lot 374), ou pour un
     simple écart dû au recalage ou au sac (le démarrage a retouché le document, et c'est voulu :
     « sauvé aussitôt », 367), l'envoi part en silence — ce n'était pas un envoi raté. */
  const aEnvoyer = repereDuPersonnage(state.document) !== (app ? app.texte : null);
  if (aEnvoyer) {
    const issue = await envoyerALApp();
    const unEnvoiAvaitRate = decision.geste === "renvoyer" && base !== null && base.id === id;
    if (issue.ok && unEnvoiAvaitRate) state.envoi = { etat: "repris" };
  }
  refresh();
}

/* ⚔️ UNE FILE POUR LA COPIE DE L'APP, CÔTÉ COQUILLE — et ce n'est pas la file de l'organe. L'organe
   rend « lire la révision du LIEU, décider, écrire » indivisible ; mais la révision ANNONCÉE, c'est la
   coquille qui la lit dans `copieDeLApp`. Deux écritures lancées ensemble (la sauvegarde automatique
   en vol, et un `Save character`) liraient la même, et la seconde se croirait en conflit avec la
   première — un faux « changé ailleurs » que le joueur n'aurait jamais compris. ⭐ Chaque écriture
   attend la précédente, et lit SA révision après elle. */
let fileDeLApp = Promise.resolve();
function enFileDeLApp(geste) {
  const promesse = fileDeLApp.then(geste, geste);
  fileDeLApp = promesse.then(() => undefined, () => undefined);
  return promesse;
}

/** ✉️ ÉCRIRE LA COPIE DE L'APP DU PERSONNAGE COURANT — UN SEUL ÉCRIVAIN, sur la révision qu'il tient.
 *  ⛔ Le texte et l'`id` sont pris AU MOMENT OÙ L'ÉCRITURE PART (dans la file) : un personnage neuf
 *  né entre-temps ne recevra pas la révision de l'autre.
 *  ⚖️ LOT 377 — une copie de l'app qui a VRAIMENT changé part ensuite vers le lieu de rencontre (Dropbox),
 *  par le courrier : aux mêmes moments, jamais deux envois en vol pour le même perso. */
function envoyerALApp({ urgent = false } = {}) {
  return enFileDeLApp(async () => {
    if (!state.stockage || !state.document) return { ok: false, raison: "the store is not open yet" };
    const id = state.document.id;
    const texte = canonicalText(state.document);
    const repere = repereDuPersonnage(state.document);
    const revision = state.copieDeLApp.etat === "dans-l-app" ? state.copieDeLApp.revision : null;
    if (revision !== null && rienNaChange(repereDeLApp, { id, repere })) {
      return { ok: true, revision, inchange: true };
    }
    const issue = await state.stockage.appareil.ecrire(texte, { revision });
    if (state.document && state.document.id === id) suivreLaCopieDeLApp(id, issue, repere);
    if (issue.ok && lieuDeRencontre()) void courrier.poster(id, { urgent }).then(direSiLeMenuChange(state.envoi.etat));
    if (issue.ok && campagneOuverte()) void courrierDeLaCampagne.poster(id, { urgent }).then(direSiLeMenuChange(state.envoi.etat));
    return issue;
  });
}

/** Ce qu'une écriture de la copie de l'app a répondu, porté UNE fois dans l'état (le seul endroit).
 *  @param {string} [repere]  ⚖️ LOT 375 — le repère de ce qui vient d'être écrit : l'app le tient désormais. */
function suivreLaCopieDeLApp(id, issue, repere) {
  if (issue.ok && typeof repere === "string") repereDeLApp = { id, repere };
  if (issue.ok) {
    state.copieDeLApp = { etat: "dans-l-app", revision: issue.revision };
    ecrireBase({ id, revision: issue.revision });
    if (state.envoi.etat === "refus") state.envoi = { etat: "a-jour" };
  } else if (issue.conflit) {
    /* ⚖️ § 10 — rien n'est écrasé ; la version d'ici reste ici (la copie de travail), et la question
       se pose à la réouverture. Le Menu le dit d'ici là. */
    state.copieDeLApp = { etat: "conflit", revision: issue.revision };
    state.envoi = { etat: "refus", raison: MOT_CHANGE_AILLEURS };
  } else {
    state.envoi = { etat: "refus", raison: issue.raison };
  }
}

/** Le mot d'une copie qu'un autre onglet a changée — ⚠️ brouillon anglais à Eric. */
const MOT_CHANGE_AILLEURS = "it was also changed in another window — you will choose which version to keep when the app reopens";

/* ══ ⚖️ LA SAUVEGARDE AUTOMATIQUE — § 10 : « à chaque modification, et au passage en arrière-plan »
   ⭐ LA COPIE DE TRAVAIL s'écrit déjà à chaque geste, en synchrone (`memoriser`). LA COPIE DE L'APP
   suit, en différé, SEULEMENT pour un personnage qui est dans My characters (`dans-l-app`) : un perso
   jamais sauvé vit dans la copie de travail seule (Q3 posée à Eric par ARCHI 35 ; la fenêtre New
   character le dit : *« le perso en cours sera effacé »*).
   ⚠️ LE DERNIER MOMENT FIABLE EST LE PASSAGE EN ARRIÈRE-PLAN (MDN, § 10 : la fermeture n'envoie aucun
   signal) : `visibilitychange` → `hidden`, et `pagehide`. L'envoi en attente part LÀ, sans attendre
   son minuteur. S'il est coupé en vol, la copie de travail (synchrone) le garde, et la réouverture le
   renvoie. */
const DELAI_ENVOI_MS = 800;
let minuteurDEnvoi = null;
function planifierLEnvoi() {
  if (state.copieDeLApp.etat !== "dans-l-app") return;
  if (minuteurDEnvoi !== null) clearTimeout(minuteurDEnvoi);
  minuteurDEnvoi = setTimeout(() => { minuteurDEnvoi = null; void envoyerEtDire(); }, DELAI_ENVOI_MS);
}
/* ⚖️ LOT 377 — `urgent` : le passage en arrière-plan. L'envoi vers Dropbox part alors en `keepalive` (sous
   son plafond, `dropbox.mjs`) ; coupé quand même, la réouverture le rattrape et le dit. Rend la promesse :
   partir chez Dropbox l'attend. */
function envoyerMaintenant() {
  if (minuteurDEnvoi === null) return Promise.resolve();
  clearTimeout(minuteurDEnvoi);
  minuteurDEnvoi = null;
  return envoyerEtDire({ urgent: true });
}
/* ⭐ On ne repeint que si ce que le Menu DIT a changé : un envoi réussi sur un envoi réussi ne touche
   pas l'écran que le joueur est en train d'utiliser. */
async function envoyerEtDire({ urgent = false } = {}) {
  const avant = state.envoi.etat;
  await envoyerALApp({ urgent });
  direSiLeMenuChange(avant)();
}
/** 🖐️ LOT 361 — ⛔ pas sous la frappe : ce repeint ne vient d'aucun geste, il attend que le champ perde le
 *  focus. ⚖️ LOT 377 — le MÊME pour le courrier de Dropbox (un seul chemin de repeint sans geste). */
function direSiLeMenuChange(avant) {
  return () => {
    if (state.envoi.etat === avant) return;
    const champ = champDeTexteActif();
    if (champ) champ.addEventListener("blur", refresh, { once: true });
    else refresh();
  };
}
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") envoyerMaintenant(); });
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("pagehide", envoyerMaintenant);
}

/** `Save character` (Sheet — l'ex-`Export JSON`, et l'ex-`Save` du Menu, lot 350) — UN SEUL ORGANE,
 *  et il rend `true` quand tout est rangé, `false` quand il a refusé (et il l'a dit).
 *  ⭐ LOT 374 — IL RANGE DANS LES DEUX LIEUX, dans l'ordre de `sauverDansLesDeux` (magasin.mjs) : la
 *  copie de l'app (le perso ENTRE dans My characters), puis le lieu choisi (le fichier aujourd'hui).
 *  ⭐ LOT 192 — `version` : la troisième voie de la confirmation du maître sauvegarde LA VERSION
 *  FATE'S HAND avant d'éteindre, et le nom du fichier le dit (`nomDeFichier`, review-step.mjs).
 *  ⭐ LOT 193 — `quoi` : LE REFUS NOMME LA PORTE QUE LE JOUEUR A POUSSÉE.
 *  ⛔ LE VERDICT RESTE UN VERDICT : `sauvegarderPuisEteindre` et `nouveauPersonnageSelonLaVoie`
 *  l'attendent avant d'effacer quoi que ce soit. */
async function exporterJson({ version, quoi = "Save character" } = {}) {
  if (!state.document) { porteEnPanne(quoi, "the engine has not finished loading."); return false; }
  if (!state.stockage) { porteEnPanne(quoi, "the store is not open yet."); return false; }
  /* ⭐ LES OCTETS DU MOTEUR, PAS UN `JSON.stringify` D'ÉCRAN (`canonical.mjs`, lot 67) : la copie de
     l'app et le fichier portent les MÊMES octets — « lisible par la nouvelle fiche » (Eric, 30/09). */
  const id = state.document.id;
  /* ⚔️ DANS LA FILE DE LA COPIE DE L'APP : la révision annoncée est lue APRÈS l'envoi automatique
     qui serait en vol (voir `enFileDeLApp`). */
  /* ⚔️ LOT 377 — la file du lieu de rencontre DEHORS, celle de l'app dedans (voir `enFileDuLoin`). */
  const rencontre = lieuDeRencontre();
  const issue = await enFileDuLoin(() => enFileDeLApp(async () => {
    const { base, lieu } = state.stockage;
    const repere = repereDuPersonnage(state.document);
    /* ⚖️ LOT 377 — la révision que le lieu de rencontre partage avec l'app (Dropbox : son `rev`). */
    const commun = rencontre ? (await lireLesCommuns(base, lieu))[id] || null : null;
    const verdict = await sauverDansLesDeux({
      appareil: state.stockage.appareil, choisi: state.stockage.choisi,
      texte: canonicalText(state.document),
      revisionApp: state.copieDeLApp.etat === "dans-l-app" ? state.copieDeLApp.revision : null,
      revisionLoin: commun ? commun.revision : null,
      /* ⭐ le lieu tient DÉJÀ ce personnage (le courrier l'a porté) : seule la version datée part. */
      loinAJour: Boolean(commun && commun.repere === repere),
      version,
      /* ⚖️ Q1 b — l'heure du Save : la version datée qu'il garde derrière la ligne. */
      quand: platformNow()
    });
    if (verdict.ok || verdict.ou === "choisi") suivreLaCopieDeLApp(id, { ok: true, revision: verdict.revision }, repere);
    if (verdict.ok && rencontre) await poserUnCommun(base, lieu, id, { revision: verdict.revisionLoin, repere });
    return verdict;
  }));
  void rafraichirLesPersonnages();
  if (issue.ok) return rangerDansLaCampagne(id, quoi);
  if (issue.ou === "app") { porteEnPanne(quoi, issue.conflit ? MOT_CHANGE_AILLEURS : issue.raison); return false; }
  /* ⚖️ § 10 — VU DANS UN CLIC, la question se pose TOUT DE SUITE : la synchro la trouve et la pose. */
  if (issue.conflit && rencontre) { void synchroniserLeLieu({ clic: true }); return false; }
  if (rencontre) {
    state.popup = { titre: quoi, role: "gendarme", texte: `My characters keeps it, but ${state.stockage.choisi.capacites.lieu} did not get it: ${issue.raison}` };
    refresh();
    return false;
  }
  /* ⚠️ La copie de l'app EST rangée : le refus porte sur le fichier seul — on ne dit pas « rien n'a
     été écrit ». */
  state.popup = { titre: quoi, role: "gendarme", texte: `My characters keeps it, but the file was not written: ${issue.raison}` };
  refresh();
  return false;
}

/** 🏰 LOT 396 — ET LA CAMPAGNE, quand ce personnage y est rattaché. ⛔ MÊME VERDICT QUE LE RESTE : un refus se dit, et
 *  il ne vide pas le cache — le joueur corrige (son nom, le plus souvent) et sauve à nouveau. */
async function rangerDansLaCampagne(id, quoi) {
  if (!campagneOuverte()) return true;
  const { titre } = campagneOuverte();
  const issue = await courrierDeLaCampagne.poster(id);
  if (issue.ok) return true;
  if (issue.conflit) { void synchroniserCetteCampagne(); return false; }
  state.popup = { titre: quoi, role: "gendarme", texte: `My characters keeps it, but ${titre} did not get it: ${issue.raison}` };
  refresh();
  return false;
}

/** ⚖️ `Save character` EN FIN DE CRÉATION, PUIS LE CACHE EST VIDÉ — Eric, 28/09 : *« un sauvegarde à
 *  la fin du process de création. puis le cache est totalement vidé, plus de Ilyra Duskleaf »*.
 *  ⭐ Le perso est rangé (`exporterJson`), la copie de travail est oubliée — avec sa base et sa marque
 *  de recalage, qui lui appartiennent —, et la page redémarre : un navigateur SANS personnage ouvre la
 *  fiche vierge (lot 366, `menu-r-premiere-visite-fiche-vierge`). Le perso se rouvre depuis My
 *  characters. ⛔ Un Save refusé ne vide RIEN. */
async function sauverPuisViderLeCache() {
  if (!(await exporterJson())) return false;
  if (minuteurDEnvoi !== null) { clearTimeout(minuteurDEnvoi); minuteurDEnvoi = null; }
  oublierPersonnage();
  oublierBase();
  oublierRecalage();
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") window.location.reload();
  return true;
}

/** `Export HTML` et `Expert view` — LA MÊME PAGE, deux sorties. Une seule
 *  fonction : deux chemins qui rendent « la même page » divergeraient. */
function exporterFiche(sortie) {
  const quoi = sortie === "tab" ? "Expert view" : "Export HTML";
  if (!state.document || !state.report) return porteEnPanne(quoi, "the engine has not finished loading.");
  coquille().then((html) => {
    /* La LANGUE vient du document (`lang` est un champ racine REQUIS de
       `fh-char/1`, lot 54) — jamais de l'écran, dont les mots sont en
       anglais par arbitrage et ne disent rien du personnage. */
    const page = injecte(html, renderFiche(state.document, state.report, state.document.lang));
    const fichier = { nom: nomDeFichier(state.document, "fiche.html"), type: "text/html;charset=utf-8", contenu: page };
    if (sortie === "download") return telecharger(fichier);
    if (!ouvrirOnglet(fichier)) {
      porteEnPanne(quoi, "your browser blocked the new tab. Use Export HTML instead — the file is the same page.");
    }
    return undefined;
  }).catch((cause) => porteEnPanne(quoi, cause.message));
}

/* 🪙 LOT 316 — L'ANNONCE D'UNE TRANSACTION. ⚖️ Eric, 27/09 : *« Lorsqu'il y a une transaction.
   Qu'une petite animation qui persiste 1 seconde qui montre un +34gp & 2sp en vert, - 56gp & 5 sp
   en rouge. Cette animation doit persister d'un écran à l'autre »*.
   ⭐ UN SEUL POINT D'ÉCOUTE, ET IL NE CONNAÎT AUCUN GESTE : toute décision passe ici, on lit la
   bourse avant et après. Un achat, une vente, un craft payé, un kit remboursé s'annoncent donc
   tous — y compris ceux qui n'existent pas encore. ⛔ Sauf `setCurrency` : c'est le joueur qui
   règle sa bourse au `+`/`−`, pas une transaction — l'annonce y serait du bruit à chaque tap.
   ⭐ Seul l'appel le plus EXTÉRIEUR annonce : une décision qui en déclenche une autre ne compte
   pas deux fois. */
let profondeurDesDecisions = 0;
function applyDecisionAction(action) {
  const mesurer = profondeurDesDecisions === 0 && action && action.kind !== "setCurrency";
  let avant = 0;
  try { avant = mesurer ? enCuivre(currentCurrency(state.document)) : 0; } catch { /* pas de document */ }
  profondeurDesDecisions += 1;
  try {
    return appliquerLaDecision(action);
  } finally {
    profondeurDesDecisions -= 1;
    if (mesurer) {
      try {
        const ecart = enCuivre(currentCurrency(state.document)) - avant;
        if (ecart) annoncerLEcart(ecart);
      } catch { /* une annonce ne casse jamais une décision */ }
    }
  }
}

function appliquerLaDecision(action) {
  /* LOT 54 — CONCEPT : `rename` écrit `document.name` par l'écrivain PUR
     (`state.docWriters.rename`, `src/doc/writers.mjs`), jamais par
     `build.set` (`name` n'est pas un point de décision — voir la tête de
     `store.mjs`, lot 47). AUCUN `rebuild()` : `derive.mjs` ne lit ni `name`
     ni `gender`/`alignment`/`campaign` (mesuré — zéro occurrence dans
     `src/build/derive.mjs`), donc rien de dérivable n'a changé, même
     patron que `roll`/`destinyMode` plus bas. Un refus (nom vide, plus de
     200 caractères) NE TOUCHE PAS `state.document` — il se pose dans
     `state.fieldErrors`, affiché par `concept-step.mjs`, jamais un silence
     ni une valeur à moitié écrite. */
  if (action.kind === "rename") {
    try {
      state.document = state.docWriters.rename({ document: state.document, name: action.name });
      state.fieldErrors = { ...state.fieldErrors, name: null };
    } catch (error) {
      state.fieldErrors = { ...state.fieldErrors, name: motDuRefus(error, action.name, "name") };
    }
    refresh();
    return;
  }
  /* LOT 54 — CONCEPT (genre, alignement) ET UNIVERSE (campagne) : les trois
     champs facultatifs de `describableFields(schema)`, un à la fois
     (`action.field` ∈ {gender, alignment, campaign}). Même discipline que
     `rename` juste au-dessus : aucun `rebuild()`, un refus reste dans
     `state.fieldErrors` sans toucher `state.document`. */
  if (action.kind === "describe") {
    try {
      state.document = state.docWriters.describe({ document: state.document, [action.field]: action.value });
      state.fieldErrors = { ...state.fieldErrors, [action.field]: null };
    } catch (error) {
      state.fieldErrors = { ...state.fieldErrors, [action.field]: motDuRefus(error, action.value, action.field) };
    }
    refresh();
    return;
  }
  /* LOT 54 — UNIVERSE, LA PILE DE RÈGLES (§2b de la commande). Un clic sur
     un des deux boutons DEMANDE d'abord (`requestLayerStack`) : si aucun
     choix Fate's Hand n'est en jeu (mesuré dans `universe-step.mjs`,
     `fhRefChoices`), ou si la cible est « SRD + FH » (toujours sûr —
     n'ENLÈVE jamais de couche), le changement s'applique tout de suite.
     Sinon `state.pendingStack` s'ouvre et la coquille peint la confirmation EN
     FENÊTRE (`paintPopup`, lot 351 ; `confirm.mjs`, même composant que Class au
     lot 46) — `confirmLayerStack`/`cancelLayerStack` la referment. */
  if (action.kind === "requestLayerStack") {
    if (currentStack(state.document) === action.value) { refresh(); return; } // déjà cette pile : rien à faire
    const needsConfirm = action.value === "srd" && fhRefChoicesPresent(state.document);
    if (needsConfirm) {
      state.pendingStack = "srd";
      refresh();
      return;
    }
    applyLayerStack(action.value);
    refresh();
    return;
  }
  /* ══ LOT 188 — UN LIVRE ══════════════════════════════════════════════════
     ⭐ SANS CONFIRMATION, ET C'EST VOULU : une couche éteinte DÉGRADE, elle
     n'efface rien (mesuré au lot 184 : le moteur déclare le manque et
     continue) — et l'écran `Layers` le dit en tête. La confirmation reste à
     Fate's Hand, le seul geste qui met tout le jeu en pause d'un coup.
     🗄️ LOT 351 — `requestLayerSwitch` (le geste d'un enfant du maître) EST PARTI :
     Eric, 29/09, *« Tout ou rien »* — `Layers` ne porte plus qu'un interrupteur
     Fate's Hand, et plus rien n'émettait ce verbe (loi §0.6). */
  if (action.kind === "requestBookSwitch") {
    monterLeLivre(action.id, Boolean(action.value));
    refresh();
    return;
  }
  /* ══ ⚖️ LOT 351 — LA POUBELLE D'UN LIVRE ══════════════════════════════════════
     Eric, 29/09, à « Delete a book : comment choisit-on le livre à effacer ? » : *« tout
     simplement, pas de bouton delete a book, juste une poubelle à côté comme My
     Characters »* — et Delete a book *« demande aussi une confirmation »*.
     La poubelle DEMANDE ; la fenêtre (`popupEffacerUnLivre`, layers-ecran.mjs) pose la
     question ; la voie choisie revient ici. ⛔ Jamais sur le SRD ni sur Fate's Hand : la
     poubelle n'existe que sur la ligne d'un livre du joueur, et l'id se vérifie contre la
     table des livres. */
  if (action.kind === "demanderEffacerUnLivre") {
    /* 📚 LOT 390 — un livre connu (PHB, DMG) ou un catalog de créateur monté depuis le lieu ; ⛔ jamais une
       couche de l'app (le SRD, Fate's Hand), qui n'a pas de poubelle. */
    const catalogue = (state.cataloguesDuLieu || []).find((c) => c.id === action.id);
    const livre = LIVRES_DU_JOUEUR.find((l) => l.id === action.id) || (catalogue ? { id: catalogue.id, nom: catalogue.nom } : null);
    if (!livre) return;
    const monte = state.engine.layers.verbs.stack().find((c) => c && c.id === livre.id);
    /* 📚 LOT 388 — la question nomme le lieu que le livre quitte, par la donnée de la librairie du lieu. */
    (async () => {
      const lieu = state.stockage ? (await librairieChoisie(state.stockage.base)).capacites.lieu : undefined;
      state.popup = popupEffacerUnLivre({
        nom: (monte && monte.name) || livre.nom, lieu,
        choisir: (voie) => applyDecisionAction({ kind: "effacerUnLivre", id: livre.id, voie })
      });
      refresh();
    })();
    return;
  }
  if (action.kind === "effacerUnLivre") {
    /* `Cancel` : rien ne bouge — seul le repeint ôte la fenêtre.
       ✅ LOT 388 — `Delete` EFFACE LE LIVRE DE SON LIEU DE STOCKAGE — Eric, 29/09 : « La poubelle d'un livre
       efface son contenu de son lieu de stockage. Ce lieu de stockage est décidé par le bouton vault. »
       ⛔ Jamais le fichier servi à la page : la poubelle n'est allumée que pour un livre que le lieu porte.
       Puis la page redémarre : le livre quitte la pile montée par le seul chemin qui la monte. */
    if (action.voie !== "delete" || !state.stockage) { refresh(); return; }
    const id = action.id;
    (async () => {
      const librairie = await librairieChoisie(state.stockage.base);
      const issue = await librairie.effacer(id);
      if (!issue.ok) { porteEnPanne("Delete", issue.raison); return; }
      await redemarrerSurLesLivres();
    })();
    return;
  }
  /* ══ 📚 LOT 388 — « IMPORT A BOOK » : le joueur donne le fichier d'un livre UNE fois ══════════════════════
     Le sélecteur de fichier, comme `Open a file…` (l'écran émet, la coquille touche le monde). Les OCTETS
     tels quels (l'empreinte d'un livre est celle de ses octets), le juge d'abord (`creerLibrairie.ranger` →
     `validerUnLivre`), puis le lieu choisi dans Vault. ⛔ Un fichier refusé se dit, avec la raison du juge ;
     fermer le sélecteur n'est pas un refus. Rangé, la page redémarre : le livre se monte par le démarrage,
     ÉTEINT — c'est le document du perso qui dit ce qui est allumé. */
  if (action.kind === "importerUnLivre") {
    /* 📚 LOT 390 — le refus d'un catalog de créateur porte CHAQUE faute (`issue.fautes`) : la fenêtre en dit
       les premières, avec leur chemin, et renvoie au vérificateur pour le reste (`texteDuRefusDImport`). */
    if (typeof document === "undefined" || !document.createElement || !state.stockage) return;
    const choix = document.createElement("input");
    choix.type = "file";
    choix.accept = ".json,application/json";
    choix.addEventListener("change", async () => {
      const fichier = choix.files && choix.files[0];
      if (!fichier) return;                       // sélecteur fermé : pas un refus
      let octets;
      try { octets = new Uint8Array(await fichier.arrayBuffer()); } catch (_) {
        porteEnPanne(MOTS_DE_LAYERS.importer, "this file could not be read");
        return;
      }
      const librairie = await librairieChoisie(state.stockage.base);
      const issue = await librairie.ranger(octets);
      if (!issue.ok) {
        state.popup = { titre: MOTS_DE_LAYERS.importer, role: "gendarme", texte: texteDuRefusDImport(issue) };
        refresh();
        return;
      }
      await redemarrerSurLesLivres();
    });
    choix.click();
    return;
  }
  if (action.kind === "confirmLayerStack") {
    applyLayerStack("srd");
    state.pendingStack = null;
    refresh();
    return;
  }
  /* ══ LOT 192 — LA TROISIÈME VOIE : « Save the Fate's Hand version first » ══
     Eric, 10/09 : *« au moins poser la question : voulez-vous garder une
     sauvegarde de la version FH ? »*. ⭐ LE MÊME ORGANE QUE `Save`
     (`exporterJson`, juste au-dessus de `exportJson` plus bas) — jamais un
     second chemin d'écriture — appelé AVANT `applyLayerStack("srd")` : le
     document porte encore ses couches Fate's Hand, le fichier est la version
     FH. La séquence est pure et gardée (`sauvegarderPuisEteindre`,
     universe-step.mjs) : un Save qui a refusé n'éteint pas, et la question
     reste posée (`pendingStack` ne bouge pas) — le refus est déjà dit. */
  if (action.kind === "saveAndConfirmLayerStack") {
    /* ⏳ LOT 195 — LA SÉQUENCE ATTEND, parce que ranger une entrée touche un
       dossier ou une base et que les deux répondent en différé. La RÈGLE, elle,
       n'a pas bougé d'un mot : un Save qui a refusé n'éteint pas, et la
       question reste posée. */
    sauvegarderPuisEteindre({
      sauvegarder: () => exporterJson({ version: NOM_DE_LA_VERSION_FH }),
      eteindre: () => applyLayerStack("srd")
    }).then((eteint) => {
      if (eteint) state.pendingStack = null;
      refresh();
    });
    return;
  }
  if (action.kind === "cancelLayerStack") {
    /* Annuler NE TOUCHE RIEN — même loi que Class (lot 46, `confirm.mjs`
       en tête) : aucun verbe, aucune mutation du document ni de la pile
       montée dans `layers`. */
    state.pendingStack = null;
    refresh();
    return;
  }
  /* LOT 45 — DEUX GESTES QUI NE TOUCHENT JAMAIS LE DOCUMENT, traités ICI et
     RENDUS AVANT tout appel de verbe : `roll` régénère le lot de dix dés
     (`state.abilityRoll`), `destinyMode` bascule l'onglet Destinée
     (`state.destinyMode`) — ni l'un ni l'autre n'est un choix `fh-char/1`
     (voir l'en-tête de `abilities-step.mjs`/`destiny-step.mjs`). Aucun
     `rebuild()` : rien dans le document n'a changé. */
  /* ══ LOT 63 — LES TROIS GESTES DE B5, AUCUN NE TOUCHE LE DOCUMENT ═════ */
  /* ══ LOT 64 — OUVRIR ET FERMER UN PANNEAU D'INHERITANCE (B4.1/B4.2) ═══
     ⭐ L'ORDRE EST LIBRE (Eric, B4.1c) : rien ici n'impose de commencer par
     l'un ou par l'autre. */
  if (action.kind === "inheritanceOpen") {
    state.inheritanceOpen = action.value;
    openSurface();
    return;
  }
  if (action.kind === "abilityMethod") {
    /* 🔴 REVENIR À LA RACINE N'INTERROMPT RIEN — Eric, 2026-08-16, mot pour
       mot : *« à cette racine je n'interromps rien en revenant en arrière »*.
       ⛔ ET CE N'ÉTAIT PAS VRAI QUAND IL L'A DIT. Cette action remettait le
       lot à zéro À CHAQUE clic de tuile, y compris quand la tuile était CELLE
       QU'ON VENAIT DE QUITTER : `BACK` puis `FREE` effaçait les dés déjà
       posés, en silence, et le joueur repartait d'une palette vide sans
       comprendre ce qu'il avait perdu. Sa phrase décrivait l'intention ; le
       code faisait l'inverse.
       ⭐ LE REMÈDE EST DE NE RIEN FAIRE QUAND RIEN NE CHANGE : seul un
       CHANGEMENT de méthode jette le lot — et c'est légitime, un lot de dés
       n'a aucun sens dans une autre méthode. Rouvrir la même page retrouve
       son état intact. */
    const memeMethode = state.abilityMethod === action.value;
    if (!memeMethode) {
      state.abilityMethod = action.value;
      /* ⚠️ `abilities.mode` RESTE ÉCRIT AU DOCUMENT, comme au lot 45. Aucune
         règle ne le consomme (Review le classe dans « player choices no rule
         consumed »), mais c'est un champ du schéma que le joueur a rempli :
         cesser de l'écrire serait perdre une intention en silence. */
      state.document = state.engine.build.verbs
        .set({ document: state.document, path: "abilities.mode", value: action.value }).document;
      rebuild();
      /* ⭐ LES DEUX MÉTHODES SANS DÉS POSENT LEUR LOT D'EMBLÉE — `ARRAY`
         (six valeurs fixes) et `FREE` (seize valeurs, un vivier inépuisable).
         Elles passent par la MÊME machinerie d'affectation que les deux
         méthodes à dés : c'est tout l'intérêt de l'entonnoir unique.
         ⛔ C'est `abilities-step.mjs` qui sait lequel — jamais un `if` sur un
         id ici (`lotSansDes`). */
      state.abilityRoll = lotSansDes(action.value);
      state.abilityRevele = 0;
      leverLaSignatureDAbilities();   // un autre lot, d'autres scores : l'étape n'est plus signée
    }
    /* 🔴 CHOISIR UNE MÉTHODE OUVRE SA PAGE — Eric, 2026-08-16 : *« on arrive
       sur FREE quand on clique sur le bouton FREE, qui est une AUTRE page »*.
       C'est un PALIER, pas un état d'écran : `BACK` le redescend tout seul
       (`pressBack`), et `goToStep` le remet à 1 en arrivant sur l'étape, donc
       on retrouve toujours le choix des méthodes en revenant.
       ⛔ Et le palier s'avance ICI plutôt que par `pressDone` : le geste du
       joueur est la TUILE, pas le bouton de sortie. `pressDone` garde son
       enchaînement (I.4) ; il n'y a toujours qu'un propriétaire par porte. */
    state.palier = 2;
    state.abilityBilan = false;   // on rouvre une page : le bilan n'est plus l'écran de la racine
    openSurface();
    return;
  }
  /* ⭐ LE PANNEAU DE LORE (lot 82) — et il appelle `openSurface`, PAS
     `refresh` : le lore REMPLACE la scène par une page de deux cents mots. On
     arrive donc sur une surface neuve, et on doit arriver EN HAUT — sinon la
     page s'ouvre au milieu d'un paragraphe, à la hauteur où le catalogue
     était resté. Le retour repart en haut lui aussi, pour la même raison. */
  if (action.kind === "lore") {
    state.lore = action.ref || null;
    openSurface();
    return;
  }
  /* ══ LE SEUL GESTE PROPRE À `FREE` : LA PALETTE POSE SUR UNE CARAC ═══════
     TRANCHÉ PAR ERIC, 2026-08-16 : sa page FREE a DEUX dalles — la FF1
     (explication + palette) et, dessous, celle qui contient la ZONE DE
     RÉCEPTION. Pas d'étape intermédiaire : on glisse de la palette aux six
     caractéristiques.

     ⭐ POURQUOI CE VERBE EXISTE, ET POURQUOI IL EST LE SEUL. `assignAbilityRoll`
     suppose qu'un dé EXISTE déjà dans le lot et qu'on lui donne une clef ; ici
     la valeur NAÎT du geste — elle n'est nulle part avant qu'on la lâche. Ce
     bloc fait donc les deux d'un coup : il inscrit la valeur dans le créneau
     de cette clef (hors document, il meurt avec le lot) ET la pose au document
     par le `set` ORDINAIRE, celui que les trois autres méthodes empruntent
     déjà. Aucun champ nouveau, aucune règle nouvelle — c'est la saisie
     manuelle avec la peau du glisser-déposer, comme le §4.4 l'annonçait.

     ⛔ ET RECOUVRIR REMPLACE, là où les trois autres ÉCHANGENT (§5.3,
     divergence VOULUE) : un échange n'a de sens qu'entre dés en nombre fini.
     Ici le vivier est inépuisable, il n'y a rien à rendre.
     📌 Le créneau d'une clef est son RANG (`str` → 0, `dex` → 1, …) : chaque
     caractéristique a le sien, donc deux ne peuvent jamais se disputer un
     index — et le piège du §4.4 (« deux caracs, la même valeur ») ne se pose
     pas, puisque ce sont deux créneaux distincts. */
  if (action.kind === "abilityFreeDirect") {
    const lot = state.abilityRoll;
    if (!lot) return;
    const creneau = ABILITY_KEYS.indexOf(action.key);
    if (creneau < 0) return;
    state.abilityRoll = {
      ...lot,
      rolls: lot.rolls.map((r) => (r.index === creneau ? { ...r, total: action.value } : r)),
      assign: { ...(lot.assign || {}), [action.key]: creneau }
    };
    state.document = state.engine.build.verbs
      .set({ document: state.document, path: `abilities.${action.key}`, value: action.value }).document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "abilityLot") {
    state.abilityRoll = { ...action.lot, assign: emptyAbilityAssign() };
    /* ⭐ LA SEULE EXCEPTION, ET ELLE EST MESURÉE. Sans ce `refresh()`, l'écran
       est une IMPASSE : vérifié au navigateur, `flash roll` remplissait bien
       les dix cases et marquait les six gardés — et les six lignes
       d'affectation restaient à ZÉRO. Le joueur jetait, puis n'avait nulle
       part où poser ses dés.

       ⛔ LA RÈGLE « LE PLATEAU NE REDESSINE JAMAIS » N'EST PAS VIOLÉE : elle
       protège les canvas WebGL d'un remplacement EN PLEINE ANIMATION.
       `onNouveauLot` ne part qu'une fois le lot COMPLET — après la pause de
       2 500 ms du dixième jet, donc après que `settleSizePx` a figé chaque dé
       en image ET libéré son contexte. C'est le seul instant de la séquence
       où il n'y a rien à casser. `abilityRevele`, lui, part à CHAQUE jet : il
       ne redessine toujours pas.

       ⚠️ CE QUE ÇA COÛTE, ET QU'ERIC DOIT TRANCHER : le redessin vide le
       plateau, parce qu'un dé ne naît que d'un GESTE. Le joueur garde ses dix
       totaux et ses six gardés, mais les trois dés s'effacent. Le croquis B
       les montre posés. La reprise appartient au lot des 4 dalles. */
    refresh();
    return;
  }
  if (action.kind === "abilityRevele") {
    state.abilityRevele = action.valeur;
    return;                       // ⛔ pas de refresh non plus
  }
  if (action.kind === "abilityClear") {
    /* CLEAR « même en plein milieu » (Eric, 2026-08-15) : le lot ET son
       assignation partent. Ici on REDESSINE, parce que les six
       caractéristiques doivent se vider avec lui. */
    state.abilityRoll = null;
    state.abilityRevele = 0;
    state.abilityBilan = false;
    leverLaSignatureDAbilities();
    openSurface();
    return;
  }
  /* 🏁 `Cancel` SUR LE BILAN REND LE CHOIX (R1) — Eric, 06/09 : *« le cancel
     revient à R1 »*. Le lot et ses poses restent : rouvrir la même méthode les
     retrouve (la règle du 16/08), en changer les jette (la même). */
  if (action.kind === "abilityBilanCancel") {
    state.abilityBilan = false;
    state.palier = 1;
    leverLaSignatureDAbilities();
    openSurface();
    return;
  }
  /* ⛔ L'ACTION `roll` A DISPARU AU LOT 80, ET AVEC ELLE LE DERNIER JETEUR
     CONCURRENT. Elle servait le bouton `Roll` des pastilles plates de `4d6`,
     seul organe que le plateau ne savait pas rendre. Le plateau sert
     désormais les DEUX mécaniques (`ROLLING_METHODS`, dice.mjs) et produit
     son lot lui-même : il ne reste qu'un jeteur, celui que le joueur presse.
     📌 C'est la deuxième fois que ce fichier perd un jeteur — le premier
     était le palier de `Validate` (lot 79). À chaque fois pour la même
     raison : deux propriétaires du même lot se contredisent au premier
     redessin. */
  /* ⭐ LE RETOUR — 05/09 au soir, Eric : *« le drag and drop doit se faire en
     aller-retour »*. La clef quitte la carte `assign` et RIEN D'AUTRE ne bouge :
     pas de `set`, pas de `rebuild` (le document garde sa dernière valeur —
     `derive.mjs` jette sur une valeur manquante, et c'est la porte qui compte
     les poses). Un redessin, pour que le collecteur se vide et que le dé
     réapparaisse sur son podium. */
  /* 🔁 UNE PLACE DU PODIUM — Eric, 05/09 : *« manque la possibilité de se déplacer
     d'un podium à l'autre »*. `podium` est l'ordre des pastilles (index de jets),
     hors document comme `assign`. Lâcher le jet `rollIndex` sur la pastille du jet
     `slotOf` ÉCHANGE leurs places ; si le dé venait d'un collecteur (`key`), il
     en sort aussi. Rien n'atteint le document : c'est un rangement. */
  if (action.kind === "abilityPodium") {
    const lot = state.abilityRoll;
    if (!lot || !Array.isArray(lot.rolls)) return;
    const gardes = lot.rolls.filter((r) => r.kept !== false).map((r) => r.index);
    const podium = Array.isArray(lot.podium) && lot.podium.length === gardes.length ? [...lot.podium] : gardes;
    const a = podium.indexOf(action.rollIndex), b = podium.indexOf(action.slotOf);
    if (a < 0 || b < 0) return;
    [podium[a], podium[b]] = [podium[b], podium[a]];
    const assign = { ...(lot.assign || {}) };
    if (action.key && action.key in assign) delete assign[action.key];
    state.abilityRoll = { ...lot, podium, assign };
    refresh();
    return;
  }
  if (action.kind === "unassignAbilityRoll") {
    const lot = state.abilityRoll;
    if (!lot || !lot.assign || !(action.key in lot.assign)) return;
    const assign = { ...lot.assign };
    delete assign[action.key];
    state.abilityRoll = { ...lot, assign };
    refresh();
    return;
  }
  if (action.kind === "assignAbilityRoll") {
    /* LOT 50, §2a, ÉTENDU AU LOT 51 (§1b/§1d) — DEUX gestes qui ne touchent
       jamais le même endroit, traités ICI et RENDUS AVANT tout appel de
       verbe, même patron que `roll`/`destinyMode` juste au-dessus :
       1. la carte `state.abilityRoll.assign` reçoit l'INDEX du dé — hors
          document, elle meurt avec le lot (§2a, non négociable) ;
       2. le document reçoit la VALEUR, par le verbe `set` ORDINAIRE — même
          chemin que la saisie manuelle (`abilities.<key>`).
       Si `state.abilityRoll` est vide (aucun tirage), il n'y a rien à
       cartographier : seule la valeur est posée — ne devrait pas arriver
       (aucune option n'existe sans lot, voir `optionsForRow`), mais un
       geste qui ne peut QUE poser un score reste toujours correct.

       ⭐ LOT 51, §1b — LE dé cliqué peut déjà être tenu par une AUTRE clef
       (`abilities-step.mjs` offre maintenant les SIX dés à chaque rangée,
       voir son en-tête). `holderKey` la retrouve dans `assign` (jamais
       recalculée : c'est la SEULE carte qui sait « qui tient quoi »).
       Si elle existe, c'est un ÉCHANGE : `holderKey` reprend l'index que
       `action.key` tenait AVANT ce clic (`prevIndex`, `null` si `action.key`
       n'avait encore rien reçu — §1b, le cas limite d'une rangée non
       servie qui échange quand même). §1d — le document ne gagne toujours
       AUCUN champ : au plus DEUX `set`, jamais un troisième chemin. Le
       second `set` (celui de `holderKey`) ne part QUE si `prevIndex` désigne
       un vrai dé — sinon `holderKey` n'a RIEN à recevoir en retour (`action.key`
       ne lui cède qu'un `null`), et sa ligne redevient simplement « pas de ce
       tirage », sur la valeur qu'elle portait déjà (jamais effacée, jamais
       reposée pour rien : un `set` qui écrirait la même valeur ne prouverait
       rien de plus, voir INVENTAIRE-LOT-51.md pour la mesure de ce choix). */
    const verbs = state.engine.build.verbs;
    let document = state.document;
    if (state.abilityRoll) {
      const assign = state.abilityRoll.assign || {};
      const prevIndex = assign[action.key] ?? null;
      let holderKey = null;
      for (const [otherKey, otherIndex] of Object.entries(assign)) {
        if (otherKey !== action.key && otherIndex === action.rollIndex) { holderKey = otherKey; break; }
      }
      const newAssign = { ...assign, [action.key]: action.rollIndex };
      if (holderKey) newAssign[holderKey] = prevIndex; // §1b — l'échange : jamais deux clefs sur le même index

      document = verbs.set({ document, path: `abilities.${action.key}`, value: action.value }).document;
      if (holderKey && prevIndex !== null) {
        const prevDie = (state.abilityRoll.rolls || []).find((roll) => roll.index === prevIndex);
        if (prevDie) {
          document = verbs.set({ document, path: `abilities.${holderKey}`, value: prevDie.total }).document;
        }
      }
      state.abilityRoll = { ...state.abilityRoll, assign: newAssign };
    } else {
      document = verbs.set({ document, path: `abilities.${action.key}`, value: action.value }).document;
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "destinyMode") {
    state.destinyMode = action.value;
    if (action.value === "choice") state.cursor = destinyCursorDepart();
    refresh();
    return;
  }
  /* ══ LOT 61 — LES TROIS GESTES DE DESTINY, ET AUCUN NE TOUCHE LE DOCUMENT
     (B6.2). Même patron que `roll`/`destinyMode` : traités ICI, rendus AVANT
     tout appel de verbe. */
  /* LOT 62 — DEUX GESTES DE POPUP, ET AUCUN NE TOUCHE LE DOCUMENT (III.4). */
  /* Le raccourci de la molette de catégories (B7.1) : il AMÈNE la section
     dans le champ, il ne filtre rien — les six sont rendues ensemble. Aucun
     redessin : c'est un déplacement, pas un changement d'état. */
  if (action.kind === "snapTo") {
    const cibles = frame.stage.querySelectorAll("[data-snap]");
    if (cibles[action.index]) keepInView(frame.stage, cibles[action.index], "y-start");
    return;
  }
  /* ⭐ CH4 — LE RAIL SE TAPE COMME LA CEINTURE (Eric, 2026-08-15 : « ce serait
     bien de reporter ce fonctionnement aux classes et species »). Il n'y a
     RIEN de plus à écrire ici : un cran de rail émet le `snapTo` ci-dessus, le
     même que la molette de Compétences. Aucune action propre au rail n'existe,
     et c'est le fond de l'affaire — taper un cran DÉPLACE LE CHAMP, il ne
     choisit pas. Le record reste acté par le cran d'aimantation, donc par le
     spy (II.3), donc par le défilement (II.1). */
  /* ══ CH6 — `CHOOSE` EST LA VALIDATION DES DEUX ÉCRANS À FICHE ═══════════
     L'arbitrage qu'Eric a délégué (« CHOOSE et Validate ouvrent la même
     porte — lequel reste ? ») : CHOOSE reste, `Validate` disparaît de ces
     écrans-là (voir `renderSortieEtape`, et le pied de `catalogue.mjs` pour
     les trois raisons).
     ⭐ LE CURSEUR EST POSÉ AVANT LA PORTE, et c'est le geste qui compte : le
     bouton pressé APPARTIENT à une fiche, et cette fiche-là connaît son
     index. Lire le curseur du spy à la place marcherait presque toujours —
     « presque » étant l'instant où le spy n'a pas relu (un volet masqué gèle
     `requestAnimationFrame`). Le doigt tranche, jamais l'observateur.
     ⛔ Aucun appel de verbe ici : `pressDone` possède l'enchaînement des
     paliers (I.4) et c'est LUI qui choisit — dupliquer sa logique donnerait
     deux propriétaires de la même porte, la faute que `rollBatch` a payée. */
  /* DONE — le dernier mot de la séquence Choose d'Eric (2026-08-18). Il
     traverse jusqu'à `pressDone()`, LE MÊME geste que le palier de
     `Validate` : le panneau ne sort pas par une seconde porte. */
  if (action.kind === "done") { pressDone(); return; }
  /* ══ LES QUATRE GESTES DU PARCOURS D'ÉTAPE (Eric, 2026-08-19) ═══════════
     Spec : vault `FH-WEB/FHPC/FHPCv2 parcours d'etape.md`. Ils sont écrits en
     vocabulaire de RACINE — « species », « class », « background » — et pas un
     seul nom d'étape n'est en dur : le jour où l'Inheritance les emploie, il
     n'y a rien à ajouter ici. */

  /* Ouvrir un item. Le retour et la signature sont dans `pressBack`/`pressDone`,
     là où l'emboîtement des crans est déjà écrit. */
  /* ══ LES TROIS GESTES DU TUTORIEL (Eric, 2026-08-19) ═══════════════════
     ⛔ AUCUN N'ÉCRIT DANS LE DOCUMENT : ce sont des préférences de lecteur,
     pas des faits du personnage (voir la tête de `tutoriel.mjs`). */
  if (action.kind === "tutoBascule") { setTutorielActif(Boolean(action.value)); refresh(); return; }
  /* ══ 🗄️ OUBLIER LE PERSONNAGE GARDÉ — Eric, 2026-09-06 ; déménagé le 29/09 ════
     *« un bouton reset du perso, dans le menu, qui permet de vider le cache
     quand ça bloque »* — c'était `Forget`, qui OUBLIAIT (`memoire.mjs`) puis
     RECHARGEAIT sur l'exemple, et c'était ce rechargement qu'Eric appelait
     « débloquer ».
     ⚖️ LOT 350 — Eric, 29/09 : `Forget` devient le `Delete` de la fenêtre `New
     character` (verbe `nouveauPersonnage`, plus bas). ⭐ La sortie de secours
     demeure, par un autre chemin : oublier la copie du navigateur, puis faire
     naître un perso vierge avec les Layers en place — l'écran est remis à zéro par
     l'organe du lot 197 (`remettreAZero` reconstruit TOUT l'état depuis sa
     déclaration), ce que le rechargement faisait par construction. Le verbe
     `oublierPersonnage` n'a plus d'émetteur : son gestionnaire est parti avec lui. */
  /* ══ 📂 OUVRIR UN PERSONNAGE DEPUIS UN FICHIER — Eric, 2026-09-06 ════════
     ⚖️ *« chacun est propriétaire de ses données […] je choisis où je range
     mes persos »*. Le fichier vient d'où le joueur l'a rangé : l'app Fichiers,
     un cloud, un disque. Le builder ne sait pas d'où, et c'est le but.

     🔴 POURQUOI LA COQUILLE ET PAS L'ÉCRAN. Lire un fichier demande trois
     choses qui n'existent ni dans `node:test` ni dans le `dom-stub` — un
     `<input type="file">`, la liste `.files`, et `.text()`. Même loi que
     `fichier.mjs` en sortie : l'écran ÉMET un verbe, la coquille touche le
     monde. L'écran reste ainsi testable en entier, et le garde `D6` du Menu
     l'exige déjà pour l'autre bouton.

     ⛔ L'INPUT NE VIT PAS DANS LE DOCUMENT. Il est créé, cliqué, et abandonné
     au ramasse-miettes : un `<input>` posé dans la page passerait sous les
     yeux du `spy` du socle et compterait un point d'aimantation de plus —
     exactement ce que `telecharger()` évite depuis le lot 67.

     ⚠️ ET UN FICHIER QU'ON N'A PAS CHOISI N'EST PAS UN REFUS : fermer le
     sélecteur ne doit rien afficher. Seul un fichier CHOISI et illisible parle.

     ⭐ CE QUI ARRIVE APRÈS, ET C'EST LE POINT DÉLICAT : on ne pose pas le
     document à la main au milieu d'un écran vivant. `state` porte une dizaine
     de faits qui appartiennent au personnage COURANT (la carte tirée de
     Destiny, le lot de dés d'Abilities, le palier, le curseur…). Les remettre
     un par un marcherait aujourd'hui et raterait le onzième qu'on ajoutera
     demain, EN SILENCE. On repasse donc par le seul chemin qui les pose tous :
     celui du DÉMARRAGE. `refresh()` confie le personnage à la mémoire du
     navigateur (`memoriser()`), puis la page redémarre dessus.
     ⛔ ET ON NE RECHARGE QUE SI LA MÉMOIRE A ACCEPTÉ : recharger sur un
     magasin qui refuse (navigation privée) jetterait le fichier que le joueur
     vient d'ouvrir. Dans ce cas seulement, on l'installe en mémoire vive et on
     remet à zéro ce qui appartenait au personnage d'avant. */
  if (action.kind === "ouvrirUnFichier") {
    if (typeof document === "undefined" || !document.createElement) return;
    const choix = document.createElement("input");
    choix.type = "file";
    choix.accept = ".json,application/json";
    choix.addEventListener("change", async () => {
      const fichier = choix.files && choix.files[0];
      if (!fichier) return;                       // sélecteur fermé : pas un refus
      let texte;
      try { texte = await fichier.text(); } catch (_) {
        state.ouvertureRefusee = "this file could not be read";
        refresh();
        return;
      }
      const issue = lireLeFichier(texte);
      if (issue.etat !== "lu") {
        state.ouvertureRefusee = issue.raison;
        refresh();
        return;
      }
      void ouvrirUnDocumentVenuDAilleurs(issue.document);
    });
    choix.click();
    return;
  }
  /* ══ L'INTERRUPTEUR DU DOUBLE AFFICHAGE — lot 120 ════════════════════════
     Même famille que le tutoriel : une PRÉFÉRENCE DE LECTEUR, jamais un fait
     du personnage (voir la tête de `vue.mjs`).
     ⭐ `refresh()` et pas `openSurface()` : allumer un second panneau ne
     renvoie pas le joueur en haut de l'écran qu'il lisait — exactement comme
     `resize`, et pour la même raison. Le cran du second panneau est posé ICI
     parce que c'est le seul instant où la vue s'allume : le peintre, lui, ne
     ferait que rattraper une collision. */
  if (action.kind === "vueBascule") {
    const voulue = Boolean(action.value);
    if (voulue && state.stepSecond === state.step) state.stepSecond = cranSecondParDefaut();
    setVueDoubleVoulue(voulue);
    refresh();
    return;
  }
  /* ══ LE CHOIX DE COLLECTION DE FOND — lot 134 ═══════════════════════════
     Même famille encore : une préférence de lecteur. ⭐ LE DÉCOR CHANGE
     AVANT LE `refresh()`, et l'ordre compte : `appliquerCollection` repose
     deux custom properties sur `<html>` — aucun nœud n'est touché, donc le
     joueur voit son fond changer sans que l'écran qu'il lisait bouge d'un
     pixel. Le `refresh()` qui suit n'est là que pour rallumer la bonne ligne
     du sélecteur. */
  if (action.kind === "fondChoisi") {
    setFondVoulu(action.value);
    appliquerCollection(collectionServie(state.registreFonds, action.value), document.documentElement);
    refresh();
    return;
  }
  /* ══ 🚪 LA PORTE DE DISPLAY — lot 136 ═══════════════════════════════════
     Le Menu gagne un rang. ⛔ AUCUN MÉCANISME NEUF : c'est `state.palier`, le
     même compteur que tous les sous-écrans du dépôt — donc `pressBack` sait
     déjà remonter, `renderSortieEtape` sait déjà poser un `Back`, et
     `goToStep` sait déjà le remettre à 1 en quittant l'étape. Un second
     mécanisme de rang aurait dû réapprendre les trois. */
  if (action.kind === "ouvrirDisplay") { state.palier = 2; state.menuBranche = "display"; openSurface(); return; }
  /* ══ 🗂️ MY CHARACTERS — la branche de rang B du Menu (dictée du 29/09, lot 374) ══════════════
     ⭐ ON REDEMANDE LA LISTE À CHAQUE OUVERTURE — ⛔ jamais une liste gardée depuis la dernière
     visite : un second onglet a pu écrire entre-temps, et une liste qui ment est pire qu'une lente.
     🗄️ Le popup de la destination du lot 195 est parti avec sa page : le lieu se choisit dans Vault
     (dictée du 29/09 ; Q2 posée à Eric par ARCHI 35 pour le dossier de Chrome). */
  if (action.kind === "ouvrirLeMagasin") {
    state.palier = 2;
    state.menuBranche = "characters";
    state.personnagesListe = { etat: "chargement" };
    /* ⚖️ LOT 377 — My characters montre ce que le lieu de rencontre tient : la synchro d'abord, dans le
       clic (sa question se pose tout de suite). */
    void synchroniserLeLieu({ clic: true }).then(() => rafraichirLesPersonnages());
    /* 🏰 LOT 396 — et ce que la campagne tient (la même file, donc après) ; restée sans réponse, on y retourne ici. */
    void (state.campagne && state.campagne.etat === "injoignable"
      ? state.campagne.compte && lireLeCompte(memoireDuSite) ? entrerDansLeCompte(lireLeCompte(memoireDuSite), { auDemarrage: true }) : entrerDansLaCampagne(carnet.courante() || state.campagne, { auDemarrage: true })
      : synchroniserCetteCampagne().then(() => rafraichirLesPersonnages()));
    openSurface();
    return;
  }
  /* ══ 🏰 LOT 396 — LE CODE DE CAMPAGNE ══════════════════════════════════════════════════════════════════
     ⚖️ Eric, 27/12 : *« on peut mettre le code de campagne et créer un perso dans la campagne »* ; 🔄 lot 398, le même
     jour : *« le DM décide du nom du joueur et du code perso »*. `Sign in` ouvre la fenêtre : un nom, un code. */
  if (action.kind === "seConnecter") { demanderLaCampagne(); refresh(); return; }
  /* 👤 LOT 398 — UNE SEULE PORTE, le compte d'abord. Un nom et un code qu'il ne connaît pas peuvent encore ouvrir une
     fiche sans joueur : le code de sa campagne et le nom du personnage (lot 396). */
  if (action.kind === "ouvrirLaCampagne") {
    const code = String(action.code || "").trim(), name = String(action.name || "").trim();
    if (!code || !name) { demanderLaCampagne({ code, name, refus: "your name and your code are both needed" }); refresh(); return; }
    void entrerDansLeCompte({ name, code }).then((issue) => {
      if (issue.entre) return undefined;
      if (issue.inconnu || issue.absent) return entrerDansLaCampagne({ code: code.toUpperCase(), name });
      demanderLaCampagne({ code, name, refus: issue.raison }); refresh();
      return undefined;
    });
    return;
  }
  /* 🚪 LOT 397 — `Sign out` : ⚖️ Eric, 27/12, *« ai je la possibilité de me déloguer ? »*. Il demande, puis cet appareil
     oublie la campagne ET la clé du MJ ; « My characters » du site lit le même carnet, il l'oublie du même coup. */
  if (action.kind === "demanderADeconnecter") {
    const c = state.campagne;
    if (c) state.popup = popupQuitter({ titre: c.titre, compte: Boolean(c.compte), role: c.role || (carnet.courante() || {}).role, annuler: refresh, quitter: () => applyDecisionAction({ kind: "quitterLaCampagne" }) });
    refresh();
    return;
  }
  if (action.kind === "quitterLaCampagne") {
    const c = state.campagne;
    if (c && c.compte) { oublierLeCompte(memoireDuSite); carnet.toutOublier(); state.campagne = null; refresh(); return; }
    carnet.deconnecter(carnet.courante() || (c && c.role ? c : null));
    state.campagne = null;
    refresh();
    return;
  }
  /* ⭐ LOT 397 — `Continue` : l'étape d'où l'on est venu au Menu, ou la première. */
  if (action.kind === "reprendreLePersonnage") {
    goToStep(state.cranDAvant > 0 ? state.cranDAvant : STEPS.findIndex((step) => step.id === "concept"));
    return;
  }
  /* CE QUE LE JOUEUR FAIT EN ENTRANT — `apporter` : le personnage en cours y va, et entre dans My characters. */
  if (action.kind === "dansLaCampagne") {
    const c = campagneOuverte();
    if (action.voie === "nouveau") { applyDecisionAction({ kind: "ouvrirNouveauPersonnage" }); return; }
    if (action.voie === "ouvrir" && c && c.fiche) { applyDecisionAction({ kind: "ouvrirUnPersonnage", id: c.fiche.id }); return; }
    if (action.voie !== "apporter" || !c || !state.stockage) { refresh(); return; }
    state.document = donnerALaCampagne(state.document, c);
    rattacher(state.stockage.base, state.document.id, { code: c.code }).then(async () => {
      const issue = await envoyerALApp();
      if (!issue.ok) porteEnPanne(c.titre, issue.raison); else await rangerDansLaCampagne(state.document.id, c.titre);
      await rafraichirLesPersonnages();
    });
    return;
  }
  /* 📂 `Open` — ROUVRIR UN PERSONNAGE DE LA LISTE : le MÊME atterrissage qu'un fichier ouvert
     (`poserLeDocumentOuvert`), et la révision qu'il porte devient la BASE de la copie de travail —
     c'est elle que la sauvegarde automatique annoncera en écrivant. */
  if (action.kind === "ouvrirUnPersonnage") {
    if (!state.stockage) return;
    state.stockage.appareil.lire(action.id).then(async (issue) => {
      if (issue.etat !== "lu") {
        state.ouvertureRefusee = issue.etat === "absent" ? "this character is no longer in My characters" : issue.raison;
        refresh();
        return;
      }
      issue = await passerParLaCampagne(issue, action);
      if (!issue) return;
      ecrireBase({ id: issue.document.id, revision: issue.revision });
      poserLeDocumentOuvert(issue.document, { revision: issue.revision });
    });
    return;
  }
  /* 🗑️ LA POUBELLE D'UNE LIGNE — elle DEMANDE (`bouton-famille-defaire`), et la question suit le
     lieu choisi, par sa DONNÉE (`popupEffacerUnPersonnage`, mes-personnages.mjs). */
  if (action.kind === "demanderEffacerUnPersonnage") {
    if (!state.stockage) return;
    const liste = state.personnagesListe;
    const trouve = liste && Array.isArray(liste.personnages) ? liste.personnages.find((p) => p.id === action.id) : null;
    const lieu = state.stockage.choisi.capacites;
    state.popup = popupEffacerUnPersonnage({
      nom: trouve && trouve.document ? trouve.document.name : "",
      lieuEfface: lieu.efface, lieu: lieu.lieu,
      /* 🏰 LOT 396 — la campagne garde sa fiche : la question le dit (son titre est sur le document). */
      campagne: trouve && trouve.document && campagneOuverte() && (campagneOuverte().compte ? campagneOuverte().fiches.some((f) => f.id === action.id) : trouve.document.campaign === campagneOuverte().titre) ? campagneOuverte().titre : null,
      choisir: (voie) => applyDecisionAction({ kind: "effacerUnPersonnage", id: action.id, voie })
    });
    refresh();
    return;
  }
  /* LA VOIE CHOISIE. `Cancel` ne fait que repeindre (c'est lui qui ôte la fenêtre). `Delete` suit
     la séquence pure (`effacerSelonLeStockage`) ; si c'est le personnage COURANT, il sort de My
     characters — sa copie de travail reste (la fenêtre New character dira qu'elle sera effacée), mais
     plus rien ne l'y renvoie tout seul. */
  if (action.kind === "effacerUnPersonnage") {
    if (action.voie !== "delete" || !state.stockage) { refresh(); return; }
    enFileDuLoin(() => effacerSelonLeStockage({ appareil: state.stockage.appareil, choisi: state.stockage.choisi, id: action.id })).then(async (issue) => {
      if (!issue.ok) { porteEnPanne("Delete", issue.raison); return; }
      /* ⚖️ LOT 377 — sa révision commune part avec lui. */
      if (lieuDeRencontre()) await poserUnCommun(state.stockage.base, state.stockage.lieu, action.id, null);
      /* 🏰 LOT 396 — sa fiche reste dans la campagne, et ne revient pas ici toute seule. */
      const lien = (await lireLesRattaches(state.stockage.base))[action.id];
      if (lien) {
        await rattacher(state.stockage.base, action.id, { ...lien, parti: true });
        await poserUnCommun(state.stockage.base, lieuDeLaCampagne(lien.code), action.id, null);
      }
      if (state.document && state.document.id === action.id) {
        state.copieDeLApp = { etat: "hors-app" };
        oublierBase();
      }
      return rafraichirLesPersonnages();
    });
    return;
  }
  /* 🗄️ LOT 376 — VAULT, la branche B2 du Menu (dictée du 29/09) : la page où le joueur choisit son
     stockage, une fois. Même compteur, même `pressBack` que les autres rangs B. */
  if (action.kind === "ouvrirVault") { state.palier = 2; state.menuBranche = "vault"; openSurface(); return; }
  /* ⚖️ CHOISIR UN LIEU DANS VAULT — le réglage s'écrit par l'organe (`choisirUnLieu`, qui refuse un lieu
     non câblé), puis le lieu choisi est REMONTÉ derrière, jamais rapiécé : `Save character` et la
     sauvegarde automatique écrivent alors là. */
  if (action.kind === "choisirUnLieu") {
    if (!state.stockage) return;
    /* ⚖️ LOT 377 — un lieu qui exige une connexion (sa DONNÉE, `connexion`) : pas encore connecté, on part
       s'y connecter (une fois par appareil) ; le retour le choisira. */
    const connexion = LIEUX.some((l) => l.id === action.id && l.connexion === true) ? CONNEXIONS_DES_LIEUX[action.id] : null;
    (async () => {
      const connecte = connexion ? await connexion.connecte(state.stockage.base) : false;
      if (connexion && !connecte) { await partirSeConnecter(connexion); return; }
      const issue = await choisirUnLieu(state.stockage.base, action.id, { connecte });
      if (issue.etat !== "choisi") { porteEnPanne("Vault", issue.raison); return; }
      state.stockage.lieu = issue.id;
      state.stockage.choisi = await lieuChoisi(state.stockage.base);
      refresh();
      await synchroniserLeLieu({ clic: true });
    })();
    return;
  }
  /* ⚖️ « SAVE LOCATION » (Eric, 10/09 : *« un bouton reste présent : save location »* ; Q2 → a) — la
     boîte du système, sur un vrai clic, et SEULEMENT là. Le lieu choisi est REMONTÉ derrière, jamais
     rapiécé. ⭐ Fermer la boîte n'est pas une panne (`decline`) ; un vrai refus se dit. */
  if (action.kind === "choisirLeLieu") {
    if (!state.stockage) return;
    const fenetre = fenetreDuStockage();
    choisirUnDossier({
      base: state.stockage.base,
      showDirectoryPicker: fenetre && typeof fenetre.showDirectoryPicker === "function" ? (o) => fenetre.showDirectoryPicker(o) : undefined
    }).then(async (issue) => {
      if (issue.etat === "refus") { porteEnPanne("Save location", issue.raison); return; }
      if (issue.etat === "choisi") state.stockage.choisi = await lieuChoisi(state.stockage.base);
      refresh();
    });
    return;
  }
  /* ⚖️ § 10 — LA QUESTION DE LA RÉOUVERTURE, RÉPONDUE. `ici` : la version de cette fenêtre REMPLACE
     l'autre — sur la révision que l'app tient, lue au moment de la question (un troisième écrivain
     entre-temps la fera reposer). `ailleurs` : la version rangée s'ouvre, par l'atterrissage commun. */
  if (action.kind === "trancherLaReouverture") {
    if (!state.stockage || !state.document) return;
    if (action.voie === "ici") {
      state.copieDeLApp = { etat: "dans-l-app", revision: action.revision };
      void envoyerALApp().then(() => { void rafraichirLesPersonnages(); });
      poserLaQuestionSuivante();                 // ⚖️ LOT 377 — celles de la synchro attendaient
      refresh();
      return;
    }
    applyDecisionAction({ kind: "ouvrirUnPersonnage", id: state.document.id });
    return;
  }
  /* ⚖️ LOT 377 — LA QUESTION DE LA SYNCHRO, RÉPONDUE (`trancherLaSynchro`, magasin.mjs). Le perso en cours
     suit : la version reçue se rouvre, un perso retiré sort de My characters. Puis la question suivante. */
  if (action.kind === "trancherLaSynchro") {
    if (!state.stockage) return;
    const { base, appareil } = state.stockage;
    /* 🏰 LOT 396 — la question vient du lieu choisi, ou de la campagne : la réponse retourne d'où elle vient. */
    const c = action.campagne ? campagneOuverte() : null;
    if (action.campagne && !c) { refresh(); return; }
    const loin = c ? lieuDeCetteCampagne(c) : state.stockage.choisi;
    const lieu = c ? lieuDeLaCampagne(c.code) : state.stockage.lieu;
    enFileDuLoin(() => trancherLaSynchro({ appareil, loin, base, lieu, id: action.id, genre: action.genre, voie: action.voie })).then((issue) => {
      const courant = state.document && state.document.id === action.id;
      if (!issue.ok) {
        if (issue.question) questionsDeSynchro.unshift({ id: action.id, nom: action.nom, genre: issue.question, ...(c ? { campagne: true, ailleurs: loin.capacites.ailleurs } : {}) });
        else state.popup = { titre: "My characters", role: "gendarme", texte: `This did not work: ${issue.raison}\n\nNothing was overwritten.` };
      } else if (courant && issue.geste === "recevoir") {
        applyDecisionAction({ kind: "ouvrirUnPersonnage", id: action.id });
        return undefined;
      } else if (courant && issue.geste === "retirer-ici") {
        state.copieDeLApp = { etat: "hors-app" };
        oublierBase();
      }
      poserLaQuestionSuivante();
      return rafraichirLesPersonnages();
    });
    return;
  }
  /* 🎛️ LAYERS — la troisième branche de rang B du Menu (Eric, 09/09) : le
     tableau de commande des couches. Même compteur, même `pressBack`. */
  if (action.kind === "ouvrirLayers") { state.palier = 2; state.menuBranche = "layers"; openSurface(); return; }
  /* 🎲 LOT 357 — DUNGEON MASTER, la quatrième branche de rang B du Menu (le B3 de la
     dictée du 29/09) : une page de places réservées — `Create campaign` · `Campaign
     items` · `Homebrew` · `Connect to VTT`. Même compteur, même `pressBack`. */
  if (action.kind === "ouvrirDungeonMaster") { state.palier = 2; state.menuBranche = "dm"; openSurface(); return; }
  /* 🗄️ LOT 357 — `ouvrirLaCreation` EST PARTI. Il portait `Create character` (lot 350) :
     *« Bouton - Create character- (vers Etape 1 du builder) »*, l'étape 1 DU PERSO EN
     COURS, sans rien créer. Eric l'a redicté le même jour : *« create Character on garde
     (nomme le plutôt new character) »* — et à « que fait-il ? » : *« La fenêtre, puis
     l'étape 1 »*. Le grand bouton émet donc `ouvrirNouveauPersonnage` ; plus aucun écran
     n'émettait ce verbe-ci. L'étape 1 du perso en cours reste au belt (Identity). */
  /* ══ ⚖️ LOT 350 — « NEW CHARACTER » : LA FENÊTRE, PUIS LA NAISSANCE ═════════════
     ⚖️ Eric, 29/09 (la tête de section de `universe-step.mjs` porte la dictée et
     chaque réponse avec sa question) : une fenêtre prévient de trois choses et offre
     `Cancel · Delete · Save` — `Cancel · Start` sans perso en cours — puis *« on
     arrive directement dans le 1 du processus de création. Les réglages du nouveau
     perso sont ceux des Layers en place. »*
     🗄️ CE QU'ELLE REMPLACE : `construireLePersonnage` et `choisirLeJeu` (lots 193 et
     201) — sauver, repartir à zéro, puis le popup « SRD or Fate's Hand? » qui
     réglait le maître. ⛔ Plus de question : l'état de `Layers` fait foi.
     ⛔ LE MOTEUR PAS CHARGÉ EST UNE PORTE EN PANNE, comme pour `Save` : sans schéma il
     n'y a pas de `composer`, sans pile il n'y a pas de manifeste. Un bouton qui ne
     ferait rien en silence est le faux magasin que le mandat interdit. */
  if (action.kind === "ouvrirNouveauPersonnage") {
    /* 🏰 LOT 396 — LE CODE TAPÉ, PUIS `New character` SANS PASSER PAR `Entrée` : le champ perd la main, sa fenêtre vient de
       s'ouvrir, et ce même clic l'aurait remplacée — le code perdu, le personnage né hors de la campagne (mesuré le
       27/12). ⛔ Une question qui attend sa réponse ne se remplace pas ; une fois entré, la bienvenue offre `New character`. */
    if (state.popup && state.popup.exigeUneReponse) { refresh(); return; }
    if (!state.engine || !state.docWriters) {
      porteEnPanne("New character", "the engine has not finished loading.");
      return;
    }
    state.popup = popupNouveauPersonnage({
      enCours: personnageEnCours(state.document, state.docWriters.composer),
      campagne: campagneOuverte() && campagneOuverte().compte ? motDuNouveauAuCompte(campagneOuverte().role) : motDuNouveau(state.campagne),
      choisir: (voie) => applyDecisionAction({ kind: "nouveauPersonnage", voie })
    });
    refresh();
    return;
  }
  /* LA VOIE CHOISIE. La séquence est PURE et gardée (`nouveauPersonnageSelonLaVoie`,
     universe-step.mjs) : `Save` d'abord, et un Save refusé n'efface RIEN (règle du
     192) ; `Delete` oublie la copie du navigateur (le geste de l'ancien `Forget`) ;
     `Start` n'a rien à ranger ; `Cancel` ne fait que repeindre, et c'est lui qui ôte
     la fenêtre de l'écran (lot 201 : un popup que rien ne repeint reste affiché).
     ⭐ `Save` est le MÊME écrivain que Sheet (`exporterJson`), jamais un second chemin
     d'écriture — et son refus porte le nom de la porte poussée (`quoi`, lot 193).
     ⭐ LA NAISSANCE, dans l'ordre du lot 193, moins la question :
       · `personnageNeuf` — un document NEUF qui déclare la pile MONTÉE : ce sont
         « les Layers en place » ;
       · `remettreLEcranAZero` — l'organe du lot 197, qui reconstruit l'état d'écran
         depuis sa déclaration ;
       · `goToStep(CONCEPT_INDEX)` — l'étape 1, par son id ;
       · `rebuild()` — le carnet se garnit tout de suite (lot 201 : un document vivant
         a son carnet, quoi qu'il arrive ensuite) ;
       · `declarerLaPileMontee()` — un perso sans classe fait JETER `derive`, et
         `rebuild` n'adopte rien quand il jette : la pile reste déclarée quand même. */
  /* 👤 LOT 398 — la même naissance, avec les règles et la place choisies sur le site. ⚔️ La pile se règle APRÈS : sur le
     personnage neuf, jamais sur celui qu'on vient de ranger. */
  if (action.kind === "naitreSelonLeSite") {
    try {
      oublierBase();
      state.document = naitreDansLaCampagne(personnageNeuf(state.document), action.choix);
      remettreLEcranAZero();
      goToStep(CONCEPT_INDEX);
      applyLayerStack(action.choix.rules === "fh" ? "srdfh" : "srd");
      void accorderLesLivresDeLaTable();
      refresh();
    } catch (cause) { porteEnPanne("New character", cause.message); }
    return;
  }
  if (action.kind === "nouveauPersonnage") {
    const precedent = state.document;
    nouveauPersonnageSelonLaVoie({
      voie: action.voie,
      sauvegarder: () => exporterJson({ quoi: "New character" }),
      oublier: () => { oublierPersonnage(); oublierBase(); },
      naitre: () => {
        state.document = naitreDansLaCampagne(personnageNeuf(precedent));
        remettreLEcranAZero();
        goToStep(CONCEPT_INDEX);
        rebuild();
        declarerLaPileMontee();
      }
    }).then(() => refresh(),
      /* ⛔ UN REFUS DE `composer` SE DIT — il ne casse pas la page en silence. */
      (cause) => porteEnPanne("New character", cause.message));
    return;
  }
  /* ⭐ LE CRAN D'INTERFACE — la chaîne vide rend la main à l'automatique.
     🔴 L'ORDRE EST CELUI DU REDIMENSIONNEMENT, ET IL N'EST PAS NÉGOCIABLE :
     changer le cran change l'échelle, donc la place, donc la PORTE du double
     affichage. `surRedimensionnement` fait déjà exactement ces trois gestes
     dans le bon ordre (vue, échelle, rendu) — l'appeler évite d'écrire une
     seconde séquence qui divergerait de lui au premier réglage.
     ⛔ Et c'est un `refresh()` (dans `surRedimensionnement`), pas un
     `openSurface()` : changer la taille ne renvoie pas le joueur en haut de
     l'écran qu'il lisait, exactement comme `resize` (garde E ter). */
  if (action.kind === "cranChoisi") {
    setCranVoulu(action.value === "" || action.value === null ? null : action.value);
    surRedimensionnement();
    return;
  }
  if (action.kind === "tutoCompris") { setGeneralVu(true); refresh(); return; }
  if (action.kind === "tutoDesactiver") { setTutorielActif(false); refresh(); return; }
  /* ══ LE `?` OUVRE LE GUIDE DE L'ÉTAPE — §7, sorti du standby le 26/08 ═════
     Eric : *« le point d'entrée au guide `?` doit être fait par contre »*.
     Une aide OPTIONNELLE, en POPUP-parchemin (*« le guide est un popup, il ne
     vit jamais dans le flux »*), qu'on congédie d'un tap dehors.

     ⛔ IL NE BASCULE PLUS LA PRÉFÉRENCE DE TUTORIEL, et c'est un changement
     qu'il faut lire en entier. Ce geste faisait `setTutorielActif(true)` +
     `setGeneralVu(false)` — c'est-à-dire qu'il RALLUMAIT DE FORCE une
     préférence que le joueur venait peut-être d'éteindre, et qu'il rejouait le
     tutoriel d'accueil depuis le début. Mesuré à 360 : sur neuf écrans sur
     dix, ces deux écritures ne changeaient RIEN À L'ÉCRAN — seule Identity
     rend encore des dalles de tutoriel. Le `?` était donc un bouton qui, vu du
     joueur, ne faisait rien, et qui, vu du réglage, défaisait son choix.

     ✅ ET `Turn tutorials off` RESTE RÉVERSIBLE — la seconde moitié existe
     depuis le 19/08 : Menu › Tutorials, l'interrupteur de `universe-step.mjs`,
     nommé et trouvable. C'est lui le filet de sécurité, pas ce bouton-ci.
     Vérifié au rendu : l'interrupteur bascule On/Off et le tutoriel d'Identity
     revient avec lui.

     ⛔ ET IL N'OUVRE RIEN QUAND IL N'Y A RIEN — même garde que la pose du `?`
     dans `renderCard`, même lecteur (`guideDeLEtape`). Un `?` sans guide n'est
     pas censé exister ; s'il existait quand même, il ne mentirait pas deux
     fois. */
  if (action.kind === "tutoRouvrir") {
    const guide = guideDeLEtape();
    if (!guide) return;
    /* 🔴 VU AVANT MONTRÉ, ET DANS CET ORDRE. `refresh()` redessine le `?` :
       marquer après aurait laissé un parchemin plein au-dessus d'un guide
       ouvert, jusqu'au prochain redessin. L'aspect doit être vrai à l'instant
       où le joueur regarde. */
    setGuideVu(guide.etape);
    state.popup = { titre: guide.titre, role: "guide", texte: guide.texte };
    refresh();
    return;
  }

  if (action.kind === "parcoursItem") {
    state.parcoursRefus = null;
    /* 🔴 LE DON D'ORIGINE EST UN ITEM COMME LES AUTRES DEPUIS LE LOT 77 —
       Eric, 2026-08-28 : *« le choix des feats ça devient un choix de token »*
       · *« et on sera sur une page ff »*. Le catalogue F (rail + cartes) est
       mort ; l'item ouvre sa dalle FF et le glisser fait le reste. */
    state.parcoursItem = { racine: action.racine, path: action.path };
    openSurface();
    return;
  }

  /* Le `Done` du guide. ⛔ IL N'EST JAMAIS GRISÉ : s'il manque une signature,
     il REFUSE et NOMME — *« done lance un message et ne valide pas si tout
     n'est pas coché »*. Le message vit dans l'état, pas dans une alerte : une
     alerte se ferme et emporte l'information avec elle. */
  if (action.kind === "parcoursDone") {
    /* ⛔ LE REFUS NE COMPTE QUE CE QUI SE CHOISIT. Une ligne « gagné d'office »
       ne porte aucune signature — l'exiger bloquerait le `Done` pour toujours. */
    const refus = refusDuDone({
      decisions: state.decisions, document: state.document, racine: action.racine, violations: state.violations
    });
    /* 🔴 IL N'ÉCRIT PLUS RIEN DANS LE DOCUMENT — Eric, 2026-08-19 : *« il y a
       une double validation inutile »*. Il signait la racine ; le `Next` qui
       le remplaçait aussitôt demandait un second clic pour le même « oui ».
       Désormais c'est `Next` qui signe (voir plus bas), et ce bouton n'existe
       plus que dans l'état où il REFUSE. S'il n'a rien à refuser, il ne peut
       pas s'afficher : ce dernier `refresh` n'efface qu'un vieux message.
       ⭐ ET LA LOI DU MOTEUR TIENT : un seul écrivain pour une question. La
       signature de la racine avait deux prétendants pendant trois lignes ;
       elle n'en a plus qu'un. */
    state.parcoursRefus = refus ? refus.manquants : null;
    refresh();
    return;
  }

  /* `Cancel` du parcours (il s'appelait `I changed my mind` jusqu'au 05/09 —
     NORMES « DEUX MOTS, PAS TROIS » ; ✍️ recousu le 30/09, lot 369). Il VIDE
     l'étape, choix de la racine compris : mesuré le 30/09 sur Species conclu,
     on retombe au catalogue. Il ne rouvre donc pas une étape — il la défait.
     — DEUX ORGANES, ET C'EST VOULU. Les signatures
     s'effacent par `revoke` (écrivain de document) ; les choix s'effacent par
     `clear` (verbe du bloc `build`, qui seul sait ce qu'un choix entraîne).
     Les fondre en un seul geste ferait écrire des règles à un écrivain qui
     n'en connaît aucune.
     ⚠️ ET LES DEUX BALAYENT LE MÊME PRÉFIXE : la racine et tout ce qui vit
     dessous. Une signature qui survivrait à son choix rallumerait un voyant
     sur un item vide. */
  /* ⚖️ LOT 371 — `CANCEL` DÉFAIT, DONC IL DEMANDE D'ABORD (`bouton-famille-defaire` : « rouge, toujours, et
     toujours accompagnée d'un popup »). 📏 Relevé au lot 370 : le `Cancel` d'entrée (Species, Background,
     Class, le don emboîté) et celui de Destiny effaçaient sans un mot — la dette que ce fichier avouait
     lui-même (« rouge ET confirmé : la dette est la même sur les cinq écrans »).
     ⭐ UNE SEULE QUESTION POUR LES DEUX EFFACEURS : elle NOMME ce qui part (le patron de `confirm.mjs`,
     lot 46 — jamais un compte, jamais « êtes-vous sûr ? »), EXIGE une réponse
     (`popup-question-exige-une-reponse`) et, confirmée, REJOUE le même geste avec `confirme: true` —
     l'effaceur reste le seul à effacer.
     ⚠️ LA BORNE « S'IL Y A QUELQUE CHOSE À PERDRE » EST LA CONDITION DE VÉRITÉ DE LA QUESTION (A-TRANCHER
     §C24) : rien de posé sous la racine → aucune question, le geste passe tel quel.
     ✍️ Les mots sont des BROUILLONS (Eric arrête ce que le joueur lit) : ils vivent ici, une fois. */
  function questionAvantDEffacer(rejouer, perdus) {
    const MOTS = { titre: "Cancel", texte: "This clears what you chose on this step:", garder: "Keep", effacer: "Clear" };
    state.popup = {
      titre: MOTS.titre,
      role: "aiguilleur",
      exigeUneReponse: true,
      texte: [MOTS.texte, ...perdus.map((p) => `· ${p}`)].join("\n"),
      actions: [
        { mot: MOTS.garder, faire: () => refresh() },
        { mot: MOTS.effacer, defait: true, faire: () => appliquerLaDecision({ ...rejouer, confirme: true }) }
      ]
    };
    refresh();
  }
  /** Le mot d'un choix posé, tel que le joueur l'a lu : le nom de son record, sinon son libellé, sinon la
   *  clef de son chemin mise en mots, avec sa valeur (`class.skillBudget.arcana` = `novice` → « Arcana (novice) »).
   *  ⛔ Jamais une valeur nue : « novice » seul ne dit pas CE qui part. */
  function motDUnePerte(choix) {
    const query = state.engine && state.engine.layers && state.engine.layers.verbs.query;
    if (choix.ref && choix.ref.id) return motDuChoix(query, choix.ref.kind, choix.ref.id);
    if (typeof choix.label === "string" && choix.label) return choix.label;
    const clef = motHumainDeLId(String(choix.path).split(".").pop().replace(/\[\d+\]$/, ""));
    return choix.value === undefined ? clef : `${clef} (${choix.value})`;
  }
  if (action.kind === "parcoursCancel") {
    const racine = action.racine;
    const sous = (chemin) => chemin === racine ||
      chemin.startsWith(`${racine}.`) || chemin.startsWith(`${racine}[`);
    if (action.confirme !== true) {
      const perdus = ((state.document && state.document.build && state.document.build.choices) || [])
        .filter((c) => c && typeof c.path === "string" && sous(c.path)).map(motDUnePerte);
      if (perdus.length > 0) { questionAvantDEffacer(action, perdus); return; }
    }
    if (state.docWriters && state.document) {
      state.document = state.docWriters.revoke({ document: state.document, path: racine });
    }
    const verbs = state.engine && state.engine.build && state.engine.build.verbs;
    if (verbs && state.document) {
      const poses = (state.document.build && state.document.build.choices) || [];
      let document = state.document;
      /* La liste est FIGÉE avant la boucle : on efface pendant qu'on la lit. */
      for (const chemin of poses.map((c) => c && c.path).filter((c) => typeof c === "string" && sous(c))) {
        document = verbs.clear({ document, path: chemin, kind: "choice" }).document;
      }
      state.document = document;
      rebuild();
    }
    /* 🚪 `Cancel` (ex-« I changed my mind », 05/09) sur le B EMBOÎTÉ du don (lot 77) ne quitte
       pas l'item : le don efface, on retombe sur le choix du jeton — c'est
       le retour au catalogue du species complexe, en une dalle. */
    state.parcoursItem = racineEmboitee(action.racine)
      ? { racine: parcoursRacineCourante(), path: action.racine }
      : null;
    state.parcoursRefus = null;
    state.palier = 1;
    openSurface();
    return;
  }

  /* `Next` — le bilan invite à continuer, et c'est le même pas que partout.
     🔴 ET C'EST LUI QUI SIGNE LA RACINE depuis le 19/08. Avancer EST la
     conclusion de l'étape : le `Done` qui la signait juste avant faisait
     répéter le même « oui » deux fois. La signature ne dit donc plus « tout
     est rempli » (ça, `etapeAchevee` le lit dans le carnet) mais « le joueur
     est reparti d'ici » — et c'est exactement ce qu'il faut savoir pour ne
     plus rien lui proposer à valider quand il revient. */
  if (action.kind === "parcoursNext") {
    if (state.docWriters && state.document && !estConfirme(state.document, action.racine)) {
      state.document = state.docWriters.confirm({ document: state.document, path: action.racine });
    }
    /* 🚪 LE NEXT D'UN B EMBOÎTÉ (le don, lot 77) NE QUITTE PAS L'ÉTAPE : il
       signe l'item et remonte au guide de l'Inheritance — le « Done, direction
       R pour valider la totalité » du species complexe, pas un pas d'étape. */
    if (racineEmboitee(action.racine)) {
      state.parcoursItem = null;
      openSurface();
      return;
    }
    goToStep(cranVoisin(1));
    return;
  }

  if (action.kind === "ficheChoose") {
    state.cursor = action.index;
    pressDone();
    return;
  }
  /* B9 — une ligne de Review mène à son écran. Voir qu'il manque quelque
     chose sans pouvoir y aller ferait de Review un constat, pas un
     récapitulatif. */
  /* ⛔ `equipmentCategory` et `equipmentSearch` ne sont plus dispatchées par
     personne depuis que la barre du haut de l'Équipement a dégagé (23/08). */
  if (action.kind === "goToStepId") {
    goToStep(STEPS.findIndex((step) => step.id === action.value));
    return;
  }
  /* LOT 212 — LA FENÊTRE OUVERTE, écrite par le chapitre qui ouvre (lot 207 :
     « un seul champ, écrit par le chapitre qui ouvre, lu par le belt »). Les
     branches l'écrivent (Gear · Backpack · Wares · Tally) ; ⛔ une fiche
     d'objet (X1, X2) n'écrit jamais — Eric, 16/09 : « les x ne s'inscrivent
     pas dans le belt ». `null` rend la main au mot déclaré du cran. */
  if (action.kind === "fenetre") {
    state.fenetre = typeof action.mot === "string" ? action.mot : null;
    refresh();
    return;
  }
  if (action.kind === "popup") {
    /* 📚 LOT 408 — la ligne d'un livre du MJ : la fenêtre s'ouvre, la ligne arrive, la fenêtre se relit — si elle est encore là. */
    if (action.ligne) {
      state.popup = { texte: action.texte, titre: action.titre, role: "guide", actions: null, exigeUneReponse: false };
      refresh();
      const fenetre = state.popup;
      lignesDemandees.delete(action.ligne.id);
      void ouvrirUneLigne(action.ligne).then((data) => {
        if (state.popup === fenetre) applyDecisionAction(data ? action.ligne.relire() : { kind: "popup", titre: action.titre, texte: MOT_LIGNE_ABSENTE });
      });
      return;
    }
    /* §7 (26/08) — le RÔLE voyage avec l'état : guide (parchemin, défaut —
       il ne signale rien) · aiguilleur (bleu, il prévient) · gendarme
       (rouge, il dit l'erreur). La teinte vit en CSS, jamais ici. */
    /* 🪟 LOT 307 — `exigeUneReponse` VOYAGE AVEC LE POPUP : le dépôt voisin pose une question
       (« Craft this item for … GP? »), et une question ne se referme pas d'un clic à côté
       (`popup-question-exige-une-reponse`). ⛔ Il était jeté ici — seul `popupDuJeu` le
       portait, parce qu'il écrivait `state.popup` à la main. */
    state.popup = action.texte
      ? { texte: action.texte, titre: action.titre || null, role: action.role || "guide", actions: action.actions || null,
          exigeUneReponse: action.exigeUneReponse === true }
      : null;
    refresh();
    return;
  }
  /* ══ LOT 67 — LES TROIS PORTES DE REVIEW (B9.4, B9.5) ═══════════════════
     Aucune ne touche le document, aucune ne redessine : elles SORTENT des
     octets. Le seul retour à l'écran est un popup, et seulement quand ça
     rate — un bouton qui échoue en silence est un faux magasin. */
  /* ⭐ LOT 195 — `void` : le bouton `Save` n'a rien à faire du verdict (l'organe
     DIT lui-même son refus, `porteEnPanne`), contrairement aux deux gestes qui
     effacent quelque chose derrière et qui, EUX, l'attendent. */
  /* ⚖️ LOT 374 — `Save character` (Sheet, `porteSaveCharacter`) EST LA FIN DE LA CRÉATION : il
     range, PUIS vide le cache (Eric, 28/09 : *« puis le cache est totalement vidé »*). Les deux
     autres écrivains (le `Save` de New character, la version FH du 192) rangent sans vider : ils ont
     leur propre suite. */
  /* 🃏 LOT 406 — Sheet mène à la fiche du site (`servirLaFiche`) : les gestes du hub encadré (liste, enclume, en grand) sont partis. */
  if (action.kind === "niveau") { void niveaux.faire(action); return; }   /* lot 399 */
  if (action.kind === "exportJson") { void sauverPuisViderLeCache(); return; }
  if (action.kind === "exportHtml") { exporterFiche("download"); return; }
  if (action.kind === "expertView") { exporterFiche("tab"); return; }
  /* ══ LA CÉRÉMONIE DU TIRAGE — lot 109 ═══════════════════════════════════
     Les minuteurs qui font avancer les phases vivent ICI et nulle part
     ailleurs : la coquille est la seule à savoir quand le joueur quitte
     l'écran, donc la seule à pouvoir les annuler. Un minuteur posé par un
     écran survit à son écran — c'est la fuite classique du builder. */
  if (action.kind === "destinyDraw") {
    tirerUneCarte();
    state.destinyPhase = "seq1";
    state.destinySeq2 = "melange";
    state.destinyDezoom = false;
    state.destinyTaps = [];
    programmerDestiny(DESTINY_DUREES.seq1, () => {
      state.destinyPhase = "seq2";
      state.destinySeq2 = "melange";
      refresh();
      /* le mélange, PUIS le grossissement : deux temps du même écran, donc
         deux minuteurs enchaînés et non deux phases (le nœud ne doit pas être
         reconstruit entre les deux, sinon les cartes repartent de leur
         dispersion). */
      programmerDestiny(DESTINY_DUREES.melange, () => {
        const pile = document.querySelector(".ceremonie-pile");
        if (pile) pile.dataset.etape = "grossit";
        programmerDestiny(DESTINY_DUREES.grossit, () => {
          state.destinyPhase = "seq3";
          refresh();
        });
      });
    });
    refresh();
    return;
  }
  /* 🔴 TROIS TAPS RAPIDES RÉSOLVENT — Eric, 2026-08-30 : *« un petit tap ou
     clic au mauvais moment ne change rien »* · *« succession rapide de 3 =
     résolution immédiate »*. Le compte se garde dans une fenêtre glissante :
     hors fenêtre, il repart de zéro — c'est ce qui distingue l'insistance de
     la distraction. */
  if (action.kind === "destinyTap") {
    const maintenant = Date.now();
    state.destinyTaps = [...state.destinyTaps, maintenant]
      .filter((t) => maintenant - t <= DESTINY_DUREES.tripleTap);
    if (state.destinyTaps.length >= 3) {
      state.destinyTaps = [];
      annulerDestiny();
      state.destinyFace = "up";
      state.destinyPhase = "final";
      refresh();
    }
    return;
  }
  if (action.kind === "destinyFlip") {
    state.destinyFace = "up";
    annulerDestiny();
    refresh();
    /* la carte reste retournée, puis dézoome, puis le fondu vers l'écran
       final — les trois temps du croquis, dans l'ordre. */
    programmerDestiny(DESTINY_DUREES.retournee, () => {
      state.destinyDezoom = true;
      refresh();
      programmerDestiny(DESTINY_DUREES.dezoom, () => {
        state.destinyPhase = "final";
        refresh();
      });
    });
    return;
  }
  /* 🔴 `Cancel` EFFACE TOUT (Eric, 2026-08-30 : *« oui rouge efface
     tout »*) et rend au **R**, pas à l'étape d'avant : le joueur y retrouve
     ses deux portes.
     ✍️ 2026-09-30, lot 369 : ce bloc nommait `I changed my mind` (deux fois),
     retiré le 05/09 — NORMES « DEUX MOTS, PAS TROIS ». Le verbe est le même.
     📌 IL EFFACE SANS DEMANDER, comme les `Cancel` du parcours
     (`parcoursCancel`) — le builder n'a aucun organe de confirmation, et en
     inventer un ici en ferait un geste à part. ⏳ La norme §6 veut « rouge ET
     confirmé » : la dette est la même sur les cinq écrans qui portent ce mot,
     elle se paiera d'un coup ou pas du tout. */
  if (action.kind === "destinyReset") {
    /* 🔴 UN SEUL EFFACEUR POUR LES DEUX SORTIES — Eric, 2026-09-06 : *« répare la
       boucle de validation de Destiny B1 et B2, c'était en cours et pas fini »*.
       ⛔ CE QUI ÉTAIT CASSÉ, ET POURQUOI ÇA A TENU SANS QU'UNE LIGNE NE BOUGE :
       la sortie B2 ci-dessous a été écrite le 2026-09-03, **quand aucun `Done`
       n'existait sur cet écran**. Son commentaire disait vrai ce jour-là — *« il
       n'efface pas plus que Back : la carte n'est actée qu'au Done »*. Le `Done`
       du 06/09 a rendu cette phrase FAUSSE sans toucher ce bloc : depuis, un
       joueur venu du catalogue pouvait signer, changer d'avis, et repartir avec
       **la pastille verte allumée sur une étape qu'il vient d'abandonner**, et
       l'arcane encore écrit à sa fiche. ⭐ Une phrase vraie le jour où on l'écrit
       devient un mensonge le jour où l'écran d'à côté gagne un bouton.
       ⭐⭐ LA RÉPARATION N'EST PAS UN SECOND EFFACEMENT DANS LA BRANCHE B2 : c'est
       UN SEUL effaceur que les deux sorties traversent. Deux effacements écrits
       côte à côte divergent à la première correction — c'est la loi du dépôt
       (« un organe, un seul écrivain »), et c'est elle qui a coûté cette panne.
       ⚖️ CE QUI NE CHANGE PAS : la DESTINATION reste au rang. B2 rend au
       catalogue (Eric, 03/09 : *« en SB2, I changed my mind revient à B2 »* —
       le bouton cité est `Cancel` depuis le 05/09), B1
       rend à la porte. Le rang décide d'OÙ l'on repart, jamais de ce qu'on
       efface — sans quoi le même bouton rouge tiendrait deux promesses. */
    const effacerLaDestinee = () => {
      annulerDestiny();
      /* IL LÈVE LA SIGNATURE — sinon la pastille resterait verte sur une étape
         qu'on vient de vider. Même loi que `leverLaSignatureDAbilities` : tout
         geste qui peut encore changer le résultat éteint le voyant. */
      if (state.docWriters && state.document && estConfirme(state.document, "destiny")) {
        state.document = state.docWriters.revoke({ document: state.document, path: "destiny" });
      }
      /* et la carte déjà écrite au document part avec le reste — sinon l'écran
         dirait « tu n'as rien » pendant que la fiche porterait encore l'arcane. */
      if (state.engine && currentArcanaId(state.document)) {
        state.document = state.engine.build.verbs.clear({
          document: state.document, path: DESTINY_ARCANA_PATH, kind: "choice"
        }).document;
        rebuild();
      }
    };
    /* ⚖️ LOT 371 — la même question que `parcoursCancel`, s'il y a un arcane à perdre (voir plus haut). */
    if (action.confirme !== true && state.engine && currentArcanaId(state.document)) {
      const arcane = (((state.document && state.document.build && state.document.build.choices) || [])
        .find((c) => c && c.path === DESTINY_ARCANA_PATH)) || null;
      if (arcane) { questionAvantDEffacer(action, [motDUnePerte(arcane)]); return; }
    }
    if (state.destinyRang === "SB2") {
      effacerLaDestinee();
      state.destinyMode = "choice";
      state.destinyPhase = "porte";
      state.destinyDraw = null;
      state.destinyRang = null;
      state.palier = 1;
      refresh();
      return;
    }
    effacerLaDestinee();
    state.destinyPhase = "porte";
    state.destinyMode = "draw";
    state.destinyDraw = null;
    state.destinyFace = "down";
    state.destinyDezoom = false;
    state.destinyTaps = [];
    state.destinyRang = null;
    state.palier = 1;
    refresh();
    return;
  }
  /* `Next` ACTE LA CARTE puis avance — c'est le seul point d'écriture de
     l'étape (B6.2 tient depuis le lot 61). */
  /* 🟢 LE `DONE` DE DESTINY — Eric, 2026-09-06 : *« il faut un Done pour allumer la
     pastille verte de R2 »* · *« tu devras toujours cliquer un Done pour avoir droit
     à un Next »*. Il fait DEUX choses et il reste sur place : il ACTE la carte dans
     le document, et il SIGNE l'étape. C'est la signature que la ceinture lit
     (`estConfirme(document, "destiny")`) — rien ne la posait avant ce jour, et c'est
     tout le défaut qu'Eric a vu : *« Destiny ne validait pas l'étape 4 par un feu
     vert dans le belt »*.
     ⛔ IL NE NAVIGUE PAS. Le `Next` qui le remplace ensuite s'en charge : deux gestes,
     deux verbes, la loi de `NORMES` (*« Done acte, Next navigue »*). */
  if (action.kind === "destinyDone") {
    annulerDestiny();
    const id = state.destinyDraw || currentArcanaId(state.document);
    if (id && state.engine && currentArcanaId(state.document) !== id) {
      const suivant = state.engine.build.verbs.choose({
        document: state.document, path: DESTINY_ARCANA_PATH, ref: { kind: "arcana", id }
      });
      state.document = suivant.document || suivant;
    }
    if (state.docWriters && state.document && !estConfirme(state.document, "destiny")) {
      state.document = state.docWriters.confirm({ document: state.document, path: "destiny" });
    }
    rebuild();
    /* 🔴 ET IL REDESSINE — c'est le défaut qu'Eric voyait, et il rendait le
       `Done` du 06/09 INVISIBLE : `rebuild()` recalcule la fiche, il ne rend
       RIEN à l'écran. Sans ce `refresh()`, la signature était bel et bien
       posée au document (mesuré : `data-fait` passait à `true` dès qu'un
       autre geste forçait un rendu) — mais le joueur voyait un bouton qui ne
       faisait rien, et le `Next` n'apparaissait jamais. Il ne pouvait donc
       plus circuler : la boucle était coupée là.
       ⚠️ `destinyNext` n'en a pas besoin, lui : `goToStep()` redessine en
       partant. `Done` reste sur place — c'est TOUTE la différence entre les
       deux mots, et c'est exactement ce qui a été oublié en les séparant. */
    refresh();
    return;
  }
  if (action.kind === "destinyNext") {
    annulerDestiny();
    const id = state.destinyDraw || currentArcanaId(state.document);
    if (id && state.engine && currentArcanaId(state.document) !== id) {
      const suivant = state.engine.build.verbs.choose({
        document: state.document, path: DESTINY_ARCANA_PATH, ref: { kind: "arcana", id }
      });
      state.document = suivant.document || suivant;
      rebuild();
    }
    goToStep(cranVoisin(1));
    return;
  }
  const verbs = state.engine.build.verbs;
  /* Chaque verbe REND `{document}` — il ne mute pas en place (contracts/
     build.md). C'est ce document-là qui doit passer à `rebuild`, jamais
     celui d'avant. */
  /* 🔒 LOT 173 — le `Done` du sélecteur d'outils / trainings de Skills : il ferme le
     sélecteur (les collecteurs entrent dans la page, vides), il n'écrit rien au
     personnage — donc pas de `rebuild`, un redessin. Le bouton est celui du pied,
     déclaré par l'hôte (`data-sortie-verbe`), fabriqué par la coquille. */
  if (action.kind === "skillsAjoutFermer") {
    skillsFermerAjout();
    refresh();
    return;
  }
  if (action.kind === "skillsAjoutAnnuler") {
    skillsAnnulerAjout();
    refresh();
    return;
  }
  /* Le sélecteur s'OUVRE : l'écran a changé son état, la coquille redessine — le pied
     change de paire, et c'est elle qui la fabrique. Aucune écriture au personnage. */
  if (action.kind === "skillsRedessiner") { refresh(); return; }
  /* 🪟 LOT 307 — en double écran, une page de l'Équipement qui change de vue sans écrire au
     belt (une fiche X) doit repeindre les DEUX moitiés : sa voisine et les côtés en dépendent. */
  if (action.kind === "equipementRedessiner") { refresh(); return; }
  if (action.kind === "resetSkills") {
    /* LOT 39, décision n°2 — *Reset* ne rend que les points DÉPENSÉS : une
       suite de `clear` sur le MÊME document, un seul `rebuild` à la fin.
       `clear` sur un chemin jamais posé n'est pas une faute (`build.mjs`),
       donc balayer les 62 chemins possibles ne coûte rien de plus qu'un
       clear unique. */
    let document = state.document;
    /* 🔒 LOT 171 — les chemins sont LUS dans le document (tout ce qui est libre,
       rien de ce qui est lié) quand le bouton du pied ne les porte pas ; `Reset`
       lève aussi la signature (le compte va changer) et l'écran oublie les
       lignes ajoutées sans point. */
    const chemins = Array.isArray(action.paths) ? action.paths : skillsCheminsDeReset(document);
    for (const path of chemins) {
      document = verbs.clear({ document, path, kind: "choice" }).document;
    }
    if (state.docWriters && estConfirme(document, "skills")) {
      document = state.docWriters.revoke({ document, path: "skills" });
    }
    skillsReinitialiserEcran();
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  /* LOT 49 — poser une LIGNE D'ÉQUIPEMENT, trois chemins d'un coup
     (`gear[N]`, `.quantity`, `.equipped` — §0.2 de sa commande : les trois
     vont ensemble, sinon `derive.mjs` déclare la ligne incomplète et la
     saute). Même patron que `resetSkills` juste au-dessus : une suite de
     verbes sur le MÊME document, un seul `rebuild` à la fin. L'INDEX est
     calculé ICI par `nextGearIndex` (importée d'`equipment-step.mjs`, jamais
     une seconde copie) — du bookkeeping d'écran pur (où placer le prochain
     élément d'un tableau), aucune règle de jeu. */
  /* ══ LOT 214 — LES SECTIONS DU SAC ══════════════════════════════════════
     ⚖️ Eric, 18/09 : *« le bouton + crée, le bouton - supprime »* · *« possibilité
     de supprimer une section si elle est vide »*.
     ⭐ TROIS VERBES ET PAS UN DE PLUS : créer, renommer, supprimer. Le PLACEMENT
     d'un objet dans une section n'en est pas un — c'est `placerGearLine`, qui pose
     déjà `gear[N].boite` sur l'écran R. Un second écrivain pour la même
     appartenance ferait diverger le sac et le dressing. */
  if (action.kind === "ajouterSection") {
    const index = nextSectionIndex(state.document);
    /* ⛔ `Storage N`, PAS `Section N` — Eric, 19/09 : *« change `section` par : storage
       1, storage 2 »* · *« pas backpack storage, juste storage »*. ⭐ Et le nom se
       demande à l'organe qui le sait (`nomDeSectionParDefaut`) : une seconde écriture
       ici aurait diverge de celle du socle au premier renommage de la règle. */
    state.document = verbs.set({ document: state.document,
      path: `backpack.sections[${index}].name`, value: nomDeSectionParDefaut(index) }).document;
    /* ⚖️ ET LE `+` DORÉ ÉCRIT LE GENRE — Eric, 2026-09-19 : *« outside your gear (horse,
       chest, house) »* · 20/09 : *« je veux mon doré pour les other »*.
       🔴 C'ÉTAIT LE TROU : les deux `+` créaient la MÊME chose. Le liseré doré existait, le
       genre existait à l'écran, et rien ne l'ÉCRIVAIT — donc il mourait au premier
       repeint, et un objet rangé « hors du sac » pèsait quand même. ⛔ Un genre qui ne
       persiste pas n'est pas un genre, c'est une couleur.
       ⭐ UN SCALAIRE, la même forme que le rang — *« set n'accepte qu'un scalaire »*. */
    if (action.dehors === true) {
      state.document = verbs.set({ document: state.document,
        path: cheminDuDehors(index), value: 1 }).document;
    }
    /* 🎒 LOT 356 — ET LE `+ Backpack dropdown` ÉCRIT LE SIEN : Eric, 29/09 : *« Certains joueurs ne vont jamais rien
       ranger, ils vont donc avoir des successions de backpack dropdown […] donc rajouter "+backpack dropdown" »*.
       ⭐ Son nom est celui que Send lui aurait donné (`nomDuProchainDepot`, le premier numéro libre), et son GENRE
       s'écrit : c'est lui qui le met dans la chaîne où Send range. */
    if (action.depot === true) {
      const pris = new Set(disposerLeSac(state.document).sections.map((s) => String(s.nom)));
      state.document = verbs.set({ document: state.document,
        path: `backpack.sections[${index}].name`, value: nomDuProchainDepot(pris) }).document;
      state.document = verbs.set({ document: state.document, path: cheminDuDepot(index), value: 1 }).document;
    }
    rebuild(); refresh(); return;
  }
  if (action.kind === "renommerSection") {
    const mot = String(action.nom ?? "").slice(0, 22).trim();
    /* ⛔ UN NOM VIDE NE S'ÉCRIT PAS : une section sans nom serait un cran muet sur
       la roue, et le joueur ne saurait plus où il est. 22 signes, la cote du cran
       sur deux étages — au-delà le mot serait tronqué à l'écran sans le dire. */
    if (!mot) return;
    state.document = verbs.set({ document: state.document,
      path: `backpack.sections[${action.index}].name`, value: mot }).document;
    rebuild(); refresh(); return;
  }
  /* ⚖️ VIDER UNE SECTION SANS LA RETIRER — Eric, 2026-09-19 : *« si moins de 5 items
     dans le tambour, n'efface pas la tuile, juste nomme-la blank, quand on efface »*.
     ⭐ LA PLACE SURVIT À SON NOM, et c'est tout le sens : sous cinq crans la roue cesse
     de boucler et montre des trous aux deux bouts. Un tiroir vidé qui reste en place
     garde la roue pleine — et il dit vrai : la place existe, elle ne contient rien.
     ⛔ C'EST LE SEUL POINT QUI ÉCRIT UN NOM VIDE. `renommerSection` les refuse, et il a
     raison : un cran muet qu'on aurait TAPÉ serait une faute de frappe. Vidé par le
     `×`, c'est une intention — deux gestes, deux verbes. */
  if (action.kind === "viderSection") {
    state.document = verbs.set({ document: state.document,
      path: `backpack.sections[${action.index}].name`, value: "" }).document;
    rebuild(); refresh(); return;
  }
  if (action.kind === "supprimerSection") {
    /* ⛔ SEULEMENT SI ELLE EST VIDE — Eric, 18/09. Toute autre règle demanderait une
       politique de migration (vers où vont les douze jetons ? et s'il n'y a de place
       nulle part ?), et chacune peut échouer au pire moment. *« Vide-la d'abord »*
       ne perd rien et se comprend sans être écrit. */
    /* 🗑️ LOT 380 — PLEINE, OÙ QU'ELLE SOIT RANGÉE (ARCHI 35, 30/09) : ce filtre ne comptait que les objets
       portés au sac (`location: backpack`), et une section « Other » pleine (ses objets sont `storage`)
       passait pour vide. ⭐ « Pleine » se lit désormais comme l'écran la montre : la plaque de la section
       (`disposerLeSac`, le sac tel qu'on le voit) — un seul lecteur, jamais un second filtre. */
    if (sectionPleine(state.document, action.index)) {
      state.popup = { titre: "Section", role: "gendarme",
        texte: "This section still holds items. Empty it before deleting it.", actions: null };
      refresh(); return;
    }
    /* 🗑️ LOT 380 — UNE SECTION DE BASE SE DÉTRUIT PAR SON MARQUEUR (elle naît du modèle, son nom retiré la
       ferait revenir en « Storage N ») ; une section ajoutée, par son nom retiré, comme avant. */
    const ecriture = ecritureDeLaDestruction(action.index);
    state.document = ecriture.verbe === "set"
      ? verbs.set({ document: state.document, path: ecriture.path, value: ecriture.value }).document
      : verbs.clear({ document: state.document, path: ecriture.path, kind: "choice" }).document;
    rebuild(); refresh(); return;
  }

  /* ══ LOT 213 — LE VERROU REFUSE, ET IL LE DIT ════════════════════════════
     Eric, 2026-09-18 : *« lock : l'item reste collé à son collecteur, ne bouge
     pas, ne peut être vendu, ni détruit tant qu'il est locked »*.
     ⭐ UN SEUL POINT POUR QUATRE VERBES, ET C'EST POURQUOI IL EST ICI. Déplacer
     (`moveGearLine`), placer au doigt sur R (`placerGearLine`), scinder
     (`splitGearLine`) et jeter (`removeGearLine`) sont quatre gestes venus de
     TROIS écrans — le glisser du dressing, les portes de X1, la corbeille.
     L'interdit écrit dans chaque écran ferait trois copies, et trois copies
     divergent : la quatrième porte qu'on ajoutera un jour l'oublierait.
     ⛔ ET IL NE REFUSE PAS EN SILENCE (loi §0.5) : un verrou muet se lit comme
     une panne — le joueur tape, rien ne bouge, et rien ne dit pourquoi. Il lève
     donc le GENDARME (le popup rouge, §7), qui dit l'état et le geste qui le
     défait. Les écrans désarment déjà leurs boutons : ce refus-ci est le
     dernier rempart, pas le premier.
     ⭐ CE QUI N'EST PAS CONCERNÉ, ET POURQUOI : `attuned` ne déplace rien, donc
     il reste libre. Et `locked` lui-même reste libre — ⛔ un verrou qui
     s'interdirait d'être ouvert serait une porte murée, pas un verrou. */
  if (VERBES_QUI_DEPLACENT.has(action.kind)) {
    const ligne = currentGearLines(state.document).find((l) => l.index === action.index);
    if (ligne && ligne.locked === true) {
      state.popup = { titre: "Locked", role: "gendarme",
        texte: "This item is locked: it stays in its slot, and it cannot be sent, split or thrown away. " +
               "Open its sheet and turn Lock off first.", actions: null };
      refresh();
      return;
    }
  }
  /* ⚖️ LOT 292 — `equipped` NE S'ÉCRIT QUE PAR `accorderLEquipe` (`equipment-step.mjs`) :
     Eric, 26/09 : « seul un item sur les cases valide du gear, peuvent porter le symbole
     équipé, dès qu'elles le quittent elle ne sont plus équipées ». ⭐ Chaque geste dit ce
     qu'il DEMANDE pour sa ligne, la fonction tranche selon la case. ⛔ Aucun verbe ci-dessous
     n'écrit plus `gear[N].equipped` à `true` lui-même : une ligne NEUVE (achat, kit,
     scission) y écrit le `false` de naissance — le chemin est requis par `derive.mjs` — et
     `accorder` passe derrière chacun. */
  const accorder = (document, index, voulu) => accorderLEquipe({ document, verbs,
    query: state.engine && state.engine.layers ? state.engine.layers.verbs.query : null, index, voulu });
  if (action.kind === "addGearLine") {
    const index = nextGearIndex(state.document);
    let document = state.document;
    document = verbs.choose({ document, path: `gear[${index}]`, ref: action.ref }).document;
    document = verbs.set({ document, path: `gear[${index}].quantity`, value: action.quantity }).document;
    /* ⭐ LOT 292 — le chemin existe dès la pose (sinon `derive.mjs` déclare la ligne
       incomplète), et il naît `false` : c'est `accorder`, plus bas, qui dit si la case
       permet ce que l'écran demande. */
    document = verbs.set({ document, path: `gear[${index}].equipped`, value: false }).document;
    /* ⭐ PIPELINE (24/08) — la POSITION d'une ligne : self | backpack | storage.
       Mesurée AVANT d'écrire : les verbes l'acceptent, zéro violation au
       rebuild. Facultative — les lignes d'avant ce champ se lisent
       « backpack » (rien n'est porté sans geste). */
    if (action.location) {
      document = verbs.set({ document, path: `gear[${index}].location`, value: action.location }).document;
    }
    /* ⭐ LOT 265 — L'OBJET CRAFTÉ ENTRE PAR LA MÊME PORTE QU'UN ACHAT. ⛔ Pas un
       second verbe « crafter » : une ligne craftée EST une ligne d'équipement (sa
       base), plus sa recette. Le nom, le prix et le poids ne s'écrivent pas — le
       moteur les recompose (`src/build/objet-crafte.mjs`). */
    const recette = action.recette;
    if (recette) {
      if (typeof recette.bonus === "string" && recette.bonus) {
        document = verbs.set({ document, path: `gear[${index}].bonus`, value: recette.bonus }).document;
      }
      (recette.pouvoirs || []).forEach((ref, k) => {
        document = verbs.choose({ document, path: `gear[${index}].powers[${k}]`, ref }).document;
      });
      if (recette.plan) {
        document = verbs.choose({ document, path: `gear[${index}].plan`, ref: recette.plan }).document;
      }
      if (typeof recette.note === "string" && recette.note) {
        document = verbs.set({ document, path: `gear[${index}].note`, value: recette.note }).document;
      }
      /* ⭐ LOT 277 — la VARIANTE d'un plan à variante (`Ioun Stone` → « Awareness ») : la
         ligne pointe sur le plan, ce mot dit lequel des objets il est devenu. */
      if (typeof recette.variante === "string" && recette.variante) {
        document = verbs.set({ document, path: `gear[${index}].variant`, value: recette.variante }).document;
      }
      /* ⭐ LOT 285 — le SORT d'un parchemin (`Spell Scroll` → Fireball) : une RÉFÉRENCE au record
         du sort ; le moteur en tire le nom, l'écran le niveau, donc le prix et la rareté. */
      if (recette.sort) {
        document = verbs.choose({ document, path: `gear[${index}].spell`, ref: recette.sort }).document;
      }
      /* ⭐ LOT 402 — une pièce du Soulforge : sa créature, sa part, sa gemme — des RÉFÉRENCES. */
      for (const champ of ["creature", "catalyst", "gem"]) {
        if (recette[champ]) document = verbs.choose({ document, path: `gear[${index}].${champ}`, ref: recette[champ] }).document;
      }
    }
    /* ⚖️ LOT 301 — UN KIT QUI ARRIVE SE VERSE DANS SA PAGE « Kit <nom> » (Eric, 26/09 : *« Pour
       tous les kits on verse le contenu dans un storage »*). ⭐ Le même écrivain que le départ
       (`verserLeKit`, `equipment-step.mjs`) ; il retire la ligne du kit et relit l'état équipé
       lui-même. ⛔ Donc pas d'`accorder` sur `index` derrière lui : il réécrirait un chemin
       `gear[index].equipped` sur une ligne qui n'existe plus. Pas un kit → le MÊME document. */
    const verse = verserLeKit({ document, verbs, index,
      query: state.engine && state.engine.layers ? state.engine.layers.verbs.query : null });
    if (verse !== document) state.document = verse;
    else {
      /* 🎒 LOT 356 — UN OBJET QUI ARRIVE AU SAC Y EST RANGÉ PAR SEND : Backpack dropdown, puis un 2e s'il est
         plein (Eric, 29/09). ⛔ Sauf si l'appelant le pose lui-même juste après (`posePrevue` : une case
         désignée, le Party bag) — le ranger d'abord pourrait créer un dropdown vide une seconde plus tard. */
      const auSac = (action.location || "backpack") === "backpack" && action.posePrevue !== true;
      const range = auSac ? rangerParSend({ document, verbs, index }) : document;
      state.document = accorder(range, index, action.equipped === true);
    }
    rebuild();
    refresh();
    return;
  }
  /* PIPELINE (24/08) — DÉPLACER une ligne à l'intérieur du personnage :
     self ↔ backpack ↔ storage. `equipped` SUIT la position (porté = self, ET sur une
     case qui convient à l'objet — lot 292), jamais l'inverse — une seule écriture de la
     vérité. */
  /* LOT 212 — PLACER une ligne dans un emplacement de R, au doigt (Eric, 16/09 :
     « les items peuvent se déplacer dans tous les sens »). La boîte est un CHOIX
     du personnage (`gear[N].boite`), comme la position. Le sol (`sol1`, `sol2`)
     est le troisième état d'une boîte — *« ground : tu portes pas, tu n'équipes
     pas »* : `location: "ground"`, jamais équipé. Ailleurs sur R : porté. */
  if (action.kind === "placerGearLine") {
    let document = state.document;
    /* ⚖️ LE LIEU VIENT DE LA LOI, ⛔ IL NE SE REFAIT PAS ICI — `lieuDeLaBoite`
       (`equipment-step.mjs`). Cette décision vivait dans ce fichier, qui n'exporte
       RIEN : aucun garde ne pouvait l'interroger, et une faute y a vécu jusqu'au
       19/09 au soir — le test portait sur la FORME de la clef (`/^s\d+$/`), or celle
       du party bag est un MOT, donc un objet déposé dans le sac commun ressortait
       **équipé sur le personnage**. ⭐ Sortie d'ici, elle a un témoin. */
    /* ⚖️ ET LE DOCUMENT DIT QUELLES BOÎTES SONT DEHORS — la loi ne peut pas le deviner
       d'un nom de boîte : c'est le joueur qui l'a dit, en tapant le `+` doré. */
    const range = seRange(action.boite);
    /* 🎒 LOT 356 — POSÉ DANS UN DROPDOWN QUE SEUL L'ÉCRAN MONTRAIT (le débord d'un vieux personnage), IL
       L'ÉCRIT : c'est le geste du joueur qui l'autorise. ⛔ Une boîte au-delà des sections, qui n'est pas un
       dropdown montré, ne reçoit rien — un objet n'entre pas dans une section qui n'existe pas. */
    const numero = /^s(\d+)$/.exec(String(action.boite));
    if (range && numero && Number(numero[1]) >= nextSectionIndex(document)) {
      document = materialiserLesDepots({ document, verbs, index: Number(numero[1]) });
      if (Number(numero[1]) >= nextSectionIndex(document)) return;
    }
    /* ⚖️ ET LA PLACE S'ÉCRIT — Eric, 18/09 : *« le rangement fait partie des caracs
       du perso »*. ⭐ `action.place` quand l'écran DÉSIGNE une case (un dépôt sur un
       creux précis) ; sinon la première libre, *« prochain emplacement dispo »*. */
    /* ⛔ `seRange` ET NON `dansLeSac` : le party bag a une grille comme les autres, et
       tester la forme de la clef lui refusait sa place — l'objet y serait entré sans
       rangement, donc il aurait sauté à la première case libre au prochain rendu. */
    /* 🔴 LA BOÎTE PAR DÉFAUT EST LE DÉPÔT, ⛔ JAMAIS LA BOÎTE VISÉE — faute mesurée
       dans l'application le 19/09 au soir : le second argument de `lignesDeSection`
       dit où vivent les lignes qui NE NOMMENT PAS leur boîte, et on lui passait
       `action.boite`. Envoyer au `Party bag` faisait donc compter tout le sac comme
       étant DÉJÀ dans le party : la première place libre tombait à 7, et l'objet
       atterrissait au milieu d'une section vide.
       ⭐ C'est encore *« un défaut exprimé par une POSITION »* — ici la position
       d'un argument. Le dépôt se NOMME (`lignesDeSection`, lu par `disposerLeSac`). */
    /* 🎒 LOT 356 (seconde passe) — SANS CASE DÉSIGNÉE, UN CONTENEUR D'UNE CHAÎNE RANGE COMME SEND : le Party bag,
       un Backpack dropdown. Eric, 29/09, à « Send vers le Party bag, et il est plein : ? » : *« tu crées un party
       bag 2 »* — et *« Party bag fait la même chose que backpack dropdown »*. ⭐ La première case libre de la
       chaîne, et le conteneur suivant s'il faut (`rangerParSend`, `vers`). */
    const chaine = range && !Number.isInteger(action.place) ? chaineDeLaBoite(document, action.boite) : null;
    if (chaine) {
      document = rangerParSend({ document, verbs, index: action.index, vers: chaine });
      state.document = accorder(document, action.index, false);
      rebuild();
      refresh();
      return;
    }
    /* 🎒 LOT 356 — ET UNE AUTRE SECTION PLEINE REFUSE, PAR LE GENDARME : ⛔ plus de *« voire ça crée une page
       supplémentaire »* (18/09) — une section n'a que ses douze cases (Eric, 29/09). ⭐ La case libre se lit
       dans le sac TEL QU'ON LE VOIT (`placeLibreDans`), débord compris : jamais sous un objet qu'on y montre.
       C'est le dernier rempart : aucun écran n'envoie sans case vers un rangement. */
    const place = !range ? null
      : (Number.isInteger(action.place) ? action.place : placeLibreDans(document, action.boite, action.index));
    if (range && place === null) {
      const vue = disposerLeSac(document).sections.find((s) => boiteDeSection(s.index) === String(action.boite));
      state.popup = { titre: (vue && vue.nom) || "Section", role: "gendarme", texte: MOT_SECTION_PLEINE, actions: null };
      refresh();
      return;
    }
    /* ⭐ les places dorées se lisent au document d'avant le geste — sauf si ce geste vient d'écrire un conteneur
       montré (un Party bag né ne pèse pas : son genre n'est qu'au document écrit) */
    const lieuAvant = lieuDeLaBoite(action.boite, boitesDehors(state.document));
    const lieu = document === state.document ? lieuAvant : lieuDeLaBoite(action.boite, boitesDehors(document));
    document = verbs.set({ document, path: `gear[${action.index}].boite`, value: action.boite }).document;
    document = verbs.set({ document, path: `gear[${action.index}].location`, value: lieu }).document;
    if (range) {
      document = verbs.set({ document, path: `gear[${action.index}].place`, value: place }).document;
    } else {
      document = verbs.clear({ document, path: `gear[${action.index}].place`, kind: "choice" }).document;
    }
    /* ⚖️ LOT 292 — poser sur le corps DEMANDE l'équipement ; la case le permet ou non. */
    state.document = accorder(document, action.index, lieu === "self");
    rebuild();
    refresh();
    return;
  }
  /* ══ RANGER UNE SECTION — le bouton `Sort` ═══════════════════════════════════
     ⚖️ Eric, 18/09 : *« on garde un sort local plus simple »* · *« tighten up ok »*
     · *« le rangement fait partie des caracs du perso ; ça doit survivre à la
     session »*. ⭐ Le verbe reçoit les places DÉJÀ CALCULÉES par l'écran, qui seul
     sait lire un nom et un prix ; lui n'écrit que ce qu'on lui donne. ⛔ Une règle
     de tri ici aurait mis du vocabulaire de catalogue dans la coquille. */
  if (action.kind === "rangerSection") {
    const places = Array.isArray(action.places) ? action.places : [];
    let document = state.document;
    for (const { index, place } of places) {
      if (!Number.isInteger(index) || !Number.isInteger(place)) continue;
      document = verbs.set({ document, path: `gear[${index}].place`, value: place }).document;
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  /* ══ DÉPLACER UNE SECTION DANS LA ROUE — Eric, 2026-09-19 au soir ═════════════
     ⚖️ *« edit mode comprenant le déplacement des storage »*, et pour le sac du groupe :
     *« on peut changer sa position, mais pas l'effacer ni la renommer »* — donc l'ordre
     le porte lui aussi.
     ⭐ IL RENUMÉROTE TOUT, comme `rangerSection` le fait des places. ⛔ Écrire le seul
     rang qui bouge laisserait un ordre à trous, où deux sections peuvent porter le même
     nombre : le tri redeviendrait dépendant de l'ordre d'arrivée, et l'écran bougerait
     sans qu'on sache pourquoi.
     📏 LE CHEMIN EST MESURÉ CONTRE LE MOTEUR (protocole P1, 19/09) : scalaire accepté,
     0 violation, `unconsumed`, `clear` propre. ⛔ ET LA LISTE A ÉTÉ REFUSÉE — *« set
     n'accepte qu'un scalaire, une structure serait une règle déguisée »*. D'où N
     écritures et pas un tableau, et d'où `cheminDuRang`, qui sait que le party bag n'a
     pas d'index. */
  if (action.kind === "ordonnerSections") {
    const ordre = Array.isArray(action.ordre) ? action.ordre : [];
    if (!ordre.length) { refresh(); return; }
    let document = state.document;
    ordre.forEach((clef, rang) => {
      document = verbs.set({ document, path: cheminDuRang(clef), value: rang }).document;
    });
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "moveGearLine") {
    let document = state.document;
    document = verbs.set({ document, path: `gear[${action.index}].location`, value: action.location }).document;
    /* 🔴 ET LA BOÎTE SE VIDE, parce qu'elle appartient au LIEU qu'on quitte —
       dette révélée en mesurant les chemins des sections (18/09) : `moveGearLine`
       n'y touchait pas, donc un objet parti de `tete1` vers le sac gardait
       `boite: "tete1"`. Personne ne le voyait tant que seul R lisait ce champ ; le
       jour où le sac le lit, c'est une section fantôme.
       ⛔ On l'EFFACE plutôt que de la réécrire : où l'objet atterrit dans son
       nouveau lieu est une décision de l'écran d'arrivée, pas de ce verbe. */
    document = verbs.clear({ document, path: `gear[${action.index}].boite`, kind: "choice" }).document;
    /* ⛔ ET LA PLACE PART AVEC LA BOÎTE : elle numérote une case DANS une section.
       Un objet qui quitte le sac n'a plus de place, et celui qui y revient en
       recevra une neuve — la première libre. */
    document = verbs.clear({ document, path: `gear[${action.index}].place`, kind: "choice" }).document;
    /* 🎒 LOT 356 — ET CELUI QUI ARRIVE AU SAC Y EST RANGÉ PAR SEND, ICI : Backpack dropdown, puis un 2e s'il est
       plein (Eric, 29/09 : *« le seul moment où on ne place pas un token à la main, c'est par send »*). ⭐ Sa
       boîte et sa case S'ÉCRIVENT — ⛔ plus une ligne sans place qu'on montrerait où la grille a de la
       place : le jour où le dépôt est plein, elle ne serait écrite nulle part. */
    if (action.location === "backpack") document = rangerParSend({ document, verbs, index: action.index });
    /* ⚖️ LOT 292 — porté, il DEMANDE l'équipement, et la case que l'écran lui donnera par
       son slot le permet ou non ; rangé, il ne l'est plus. */
    state.document = accorder(document, action.index, action.location === "self");
    rebuild();
    refresh();
    return;
  }
  /* ══ LOT 213 — SCINDER UNE PILE ══════════════════════════════════════════
     Eric, 2026-09-17 : *« c'est un tu choisis combien »* · *« un item Qty 2 peut
     devenir 2 items qty 1 »* · *« oui scinder »*.
     ⛔ CE N'EST PAS UNE FORME DE DONNÉE NEUVE, et c'est ce qui rend ce verbe
     court : `addGearLine` n'a JAMAIS fusionné. Deux lignes du même record
     existent déjà dans tout document où la même chose a été achetée deux fois —
     j'avais écrit l'inverse au rapport du lot, et c'était faux.
     ⭐ LA PART DÉTACHÉE NAÎT NUE — Eric : *« la part détachée perd tous ces :
     attunned locked equiped »*. Ces trois états parlent de L'EXEMPLAIRE QU'ON
     GARDE : une dague harmonisée ne se duplique pas parce qu'on coupe la pile en
     deux. Le verbe ne les recopie donc pas — il ne les EFFACE pas non plus, il
     ne les écrit simplement jamais sur la ligne neuve.
     ⛔ ET IL NE SCINDE PAS CE QU'IL NE PEUT PAS : `n` hors de `1 … qte − 1` n'est
     pas une scission, c'est un déplacement — l'appelant l'envoie alors à
     `moveGearLine`, et ce verbe refuse plutôt que d'inventer une pile de 0.
     🔴 LOT 288 — ET LA RECETTE SUIT (défaut signalé par le lot 285) : la séquence vit dans
     `scinderLaLigne` (`equipment-step.mjs`), qui recopie `CHAMPS_DE_RECETTE` — la liste que
     `currentGearLines` lit. ⭐ Sortie d'ici, elle a un témoin qui rejoue le vrai moteur. */
  if (action.kind === "splitGearLine") {
    const source = currentGearLines(state.document).find((l) => l.index === action.index);
    const total = Number(source && source.quantity) || 1;
    const part = Math.floor(Number(action.quantity));
    if (!source || !(part >= 1) || part >= total) return;
    const neuve = nextGearIndex(state.document);
    let document = scinderLaLigne({ document: state.document, verbs, source, part,
      index: neuve, location: action.location });
    /* 🎒 LOT 356 — la part envoyée au sac y est rangée par Send, comme la pile entière (`moveGearLine`) */
    if (action.location === "backpack" && document !== state.document) {
      document = rangerParSend({ document, verbs, index: neuve });
    }
    /* ⚖️ LOT 292 — la part qui reste garde son état ; la part détachée naît nue ; et
       `accorder` relit tout, car la part qui arrive sur le corps peut déplacer une autre. */
    state.document = accorder(document);
    rebuild();
    refresh();
    return;
  }
  /* ══ LOT 213 — LES DEUX ÉTATS QUE X1 ÉCRIT ═══════════════════════════════
     `attuned` (l'harmonisation du SRD) et `locked` (« empêche un item d'être
     bougé de son emplacement ou vendu », Eric 17/09) sont des CHOIX du
     personnage que rien ne déduit. ⛔ `equipped` n'entre pas ici : il est le
     revers de la position (`moveGearLine` juste au-dessus le pose), et lui
     ouvrir un second écrivain ferait diverger l'état et le lieu.

     📏 MESURÉ AVANT D'ÉCRIRE, sur le personnage d'exemple : les deux chemins
     passent les verbes, `rebuild` rend **zéro violation** et ils ressortent
     dans `unconsumed` — au même titre que `species.lineage`, `feat.extra` et
     les `gear[N].location` / `.boite` du pipeline. ⭐ Ce qui veut dire ce que
     ça dit : la fiche de personnage ne les LIT pas encore. Le jour où
     l'harmonisation compte (le plafond du SRD), c'est `derive.mjs` qui
     consommera `attuned`, et ce verbe n'aura pas à changer. */
  if (action.kind === "setGearChamp") {
    /* ⛔ UNE LISTE BLANCHE, ET ELLE DIT AUSSI LE TYPE : deux drapeaux qu'on inverse,
       un mot qu'on choisit. ⭐ `is` est entré le 17/09 au soir (*« is est un
       dropdown »*) : un menu ÉCRIT, sinon ce n'est pas un menu. */
    const booleen = action.champ === "attuned" || action.champ === "locked";
    if (!booleen && action.champ !== "is") return;
    /* ⛔ LE PLAFOND DU SRD, ET LE MÊME DERNIER REMPART QUE LE VERROU — Eric, 18/09 :
       *« a creature can be attuned to a maximum of 3 magic items at once ; attempting
       to attune to a 4th has no effect until one is unattuned »*.
       ⭐ La fiche éteint déjà l'interrupteur ; ceci tient le chemin, pour le jour où
       une autre porte écrira `attuned`. ⛔ Et il compte les AUTRES lignes : rallumer
       un objet déjà harmonisé n'est pas une quatrième harmonisation. */
    if (action.champ === "attuned" && action.value === true) {
      const ailleurs = currentGearLines(state.document)
        .filter((l) => l.index !== action.index && l.attuned === true).length;
      if (ailleurs >= PLAFOND_HARMONISATION) {
        state.popup = { titre: "Attunement", role: "gendarme",
          texte: `A creature can be attuned to ${PLAFOND_HARMONISATION} magic items at once. ` +
                 "Turn one off before attuning this.", actions: null };
        refresh();
        return;
      }
    }
    state.document = verbs.set({
      document: state.document,
      path: `gear[${action.index}].${action.champ}`,
      value: booleen ? action.value === true : String(action.value)
    }).document;
    rebuild();
    refresh();
    return;
  }
  /* PIPELINE (24/08) — PAYER : soustrait un coût de la bourse, les quatre
     clefs d'un coup. ⛔ REFUSE de produire un négatif — l'écran vérifie avant
     (`bourseCouvre`), ce garde-ci est la ceinture : si une clef manque, RIEN
     n'est écrit (jamais une bourse à moitié débitée). */
  if (action.kind === "payer") {
    /* ⚖️ LOT 316 — « La bourse doit rendre la monnaie » (Eric, 27/09) : la pièce qu'il faut est
       cassée, la monnaie revient dans les petites (`payerAvecMonnaie`). ⛔ Toujours ceinture :
       une bourse qui ne couvre pas le TOTAL n'est pas touchée. */
    const apres = payerAvecMonnaie(currentCurrency(state.document), action.cout);
    if (!apres) { refresh(); return; }
    let document = state.document;
    for (const key of CURRENCY_KEYS) {
      document = verbs.set({ document, path: `currency.${key}`, value: apres[key] }).document;
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  /* ══ LE PANIER AU DOCUMENT (24/08, « ok on fait le 2 ») — quatre gestes,
     même patron que gear : une suite de verbes, un rebuild, un refresh.
     Mesuré avant d'écrire : `cart[N]`/.quantity/.gratuit passent les verbes,
     zéro violation. `derive` ne lit pas `cart` — le panier n'est pas une
     possession, c'est une intention qui SURVIT avec le personnage. */
  if (action.kind === "cartAdd") {
    const lignes = currentCartLines(state.document);
    const deja = lignes.find((l) => l.ref && l.ref.id === action.ref.id);
    let document = state.document;
    if (deja) {
      document = verbs.set({ document, path: `cart[${deja.index}].quantity`, value: (deja.quantity || 1) + 1 }).document;
    } else {
      const index = nextCartIndex(document);
      document = verbs.choose({ document, path: `cart[${index}]`, ref: action.ref }).document;
      document = verbs.set({ document, path: `cart[${index}].quantity`, value: 1 }).document;
      document = verbs.set({ document, path: `cart[${index}].gratuit`, value: false }).document;
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "cartSetQuantity") {
    let document = state.document;
    if (action.quantity <= 0) {
      for (const suffix of ["", ".quantity", ".gratuit"]) {
        document = verbs.clear({ document, path: `cart[${action.index}]${suffix}`, kind: "choice" }).document;
      }
    } else {
      document = verbs.set({ document, path: `cart[${action.index}].quantity`, value: action.quantity }).document;
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "cartToggleFree") {
    const ligne = currentCartLines(state.document).find((l) => l.index === action.index);
    if (!ligne) { refresh(); return; }
    state.document = verbs.set({ document: state.document, path: `cart[${action.index}].gratuit`, value: !ligne.gratuit }).document;
    rebuild();
    refresh();
    return;
  }
  if (action.kind === "cartClear") {
    let document = state.document;
    for (const l of currentCartLines(document)) {
      for (const suffix of ["", ".quantity", ".gratuit"]) {
        document = verbs.clear({ document, path: `cart[${l.index}]${suffix}`, kind: "choice" }).document;
      }
    }
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  /* ══ 🔴 LE DÉPART SE POSE POUR DE VRAI — lot 245, 21/09 ═══════════════════
     ⚖️ Eric : *« que l'équipement donné par la classe se mette POUR DE VRAI
     dans Gear »*, *« et après il faut que ce choix soit implémenté, ce qui
     n'est pas le cas »*.

     🔴 CE QUE `choisirDepart` FAISAIT, ET L'ASYMÉTRIE ÉTAIT TOTALE :
       · `purse` enchaînait `addStartingPurse` — l'or tombait vraiment ;
       · `kit`  écrivait `depart: "kit"` **et rien d'autre**. Aucun
         `addGearLine`. Les objets du kit n'atterrissaient nulle part,
         pendant que le popup annonçait *« already listed »*.
     ⭐ `derive.mjs` le disait déjà, en toutes lettres et depuis le 08/09 :
     *« un ORPHELIN — `depart` (kit ou bourse), un choix qui DEVAIT avoir un
     effet et n'en avait pas »*. Il en a un ici.

     ⭐ LA COQUILLE NE COMPOSE RIEN : `butinDuDepart` est le MÊME lecteur que
     celui dont le popup peint son récapitulatif. ⛔ Le montant, les refs et
     les quantités ne sont pas recalculés ici — c'est la propriété payée par
     le lot 182 (*« un écran qui annonce un montant et en pose un autre »*),
     étendue des pièces aux objets.

     ⚠️ ET LA PRUDENCE DU LOT 182 EST TENUE DES DEUX CÔTÉS : *« un clic, pas
     un effet de rendu, pour ne jamais réécrire une bourse déjà dépensée »*.
     ⛔ `departRepondu` refuse un SECOND départ — y compris sur un personnage
     sauvegardé qui porte encore le scalaire `depart` d'avant ce lot. Sans ce
     garde, rouvrir la question poserait un second kit par-dessus le premier.
     ⛔ Et l'or s'AJOUTE clef par clef à ce qui est là, jamais par écrasement
     (le piège de §0.2 : `gp` seul ne produit aucune bourse dérivée). */
  if (action.kind === "poserLeDepart") {
    if (departRepondu(state.document)) { refresh(); return; }
    const q = state.engine && state.engine.layers ? state.engine.layers.verbs.query : null;
    const butin = q ? butinDuDepart({ query: q, document: state.document, reponses: action.reponses }) : null;
    /* ⛔ UN QCM INCOMPLET N'ÉCRIT RIEN — pas même la moitié qui est répondue :
       un document qui porterait `depart.class` sans son kit ne reposerait
       jamais la question, et le personnage resterait nu pour toujours. */
    if (!butin || !butin.complet) { refresh(); return; }
    /* ⭐ LOT 299 — UN SEUL ÉCRIVAIN DU KIT : `appliquerLeButin` (`equipment-step.mjs`) écrit
       les réponses, pose les lignes (au sac, sauf ce qui s'équipe — Eric, 26/09), relit l'état
       équipé et AJOUTE l'or lu, clef par clef. Les harnais des tests l'appellent aussi : ils
       prouvent donc le VRAI code, plus une copie. */
    const document = appliquerLeButin({ document: state.document, verbs, query: q, butin });
    state.document = document;
    rebuild();
    refresh();
    return;
  }
  /* PIPELINE (24/08) — LA BOURSE DE B3, une clef à la fois (les +/− du
     croquis). Plancher à zéro : une bourse n'a pas de dette. */
  if (action.kind === "setCurrency") {
    const valeur = Math.max(0, Math.trunc(action.value));
    if (!CURRENCY_KEYS.includes(action.key) || !Number.isFinite(valeur)) { refresh(); return; }
    state.document = verbs.set({ document: state.document, path: `currency.${action.key}`, value: valeur }).document;
    rebuild();
    refresh();
    return;
  }
  /* Symétrique — MESURÉ sûr (INVENTAIRE-LOT-49.md, commande §3 test 7) :
     `clear` sur `gear[N]` ne fait PAS jeter `rebuild`, contrairement aux six
     caractéristiques (lot 45, `abilities.*`). Les trois chemins partent
     ensemble pour ne laisser aucune entrée orpheline dans `build.choices`
     (le `gear[N].quantity` qui resterait sans son `gear[N]`, mesuré dans
     `tests/build-derive.test.mjs`, « SRD PUR »). */
  if (action.kind === "removeGearLine") {
    /* LOT 212 : `.location` et `.boite` partent avec la ligne — deux orphelines de
       plus, sinon (une boîte sans objet, une position sans rien à poser).
       🔴 LOT 288 — LA LISTE DE CINQ SUFFIXES OUBLIAIT TOUT LE RESTE : la recette (`bonus`,
       `powers[K]`, `plan`, `note`, `variant`, `spell`) et les états (`attuned`, `locked`,
       `is`, `place`) restaient orphelins. ⭐ Une liste par nom de ce qu'on efface est
       incomplète par construction : `retirerLaLigne` efface TOUT chemin `gear[N]…` lu dans le
       document. */
    /* ⭐ LOT 306 — `query` : le retrait emporte aussi les overrides de la ligne et ré-ancre ceux
       d'une ligne promue à l'id nu ; l'ancre se lit dans le record. */
    const document = retirerLaLigne({ document: state.document, verbs, query: state.engine.layers.verbs.query, index: action.index });
    state.document = accorder(document);
    rebuild();
    refresh();
    return;
  }
  /* ⛔ `addStartingPurse` A ÉTÉ RETIRÉ ICI — lot 245, et c'est la suppression
     du SECOND ÉCRIVAIN, pas un nettoyage. Il posait l'or de la DERNIÈRE option
     de chaque source, ce qui n'a de sens que pour le geste GLOBAL d'hier
     (« je prends la bourse, partout »). Le QCM pose une question par source :
     l'or est celui des options CHOISIES, et `poserLeDepart` l'écrit dans le
     même geste que les objets. ⭐ Deux écrivains de la même bourse auraient
     divergé au premier panachage.
     📌 `orDuDepart` survit dans `equipment-step.mjs` et n'est plus appelé par
     aucun écran : il sert de SECONDE LECTURE, en sens inverse, dans les gardes
     — « la bourse du QCM quand chaque source répond par sa dernière lettre
     doit valoir, à la pièce près, ce que l'ancien lecteur rendait ». Une
     bijection fausse est cohérente ; seule la lecture inverse l'attrape. */
  /* 🔁 REMPLACER LE DON EFFACE SES BRANCHES — lot 77. La règle du « retour
     qui efface » (Eric, 2026-08-20 : les choix de l'ancien don n'ont plus
     d'objet dès qu'on repart en choisir un autre), portée au glisser : la
     liste, les sorts et LEURS SIGNATURES tombent avec l'ancien don. La racine
     survit — le nouveau `ref` la remplit dans la foulée, et `revoke` balaye
     déjà le préfixe entier (même paire d'organes que `parcoursCancel`). */
  /* 🧬 LOT 364 — sous la racine du don posé, quelle qu'elle soit (Versatile aussi). */
  if (action.kind === "choose" && estRacineDeDon(action.path)
      && action.ref && state.document) {
    const courant = choixDeDon(action.path);
    if (courant && courant !== action.ref.id) {
      if (state.docWriters) {
        state.document = state.docWriters.revoke({ document: state.document, path: action.path });
      }
      const prefixe = `${action.path}.`;
      const poses = (state.document.build && state.document.build.choices) || [];
      let document = state.document;
      for (const chemin of poses.map((c) => c && c.path).filter((c) => typeof c === "string" && c.startsWith(prefixe))) {
        document = verbs.clear({ document, path: chemin, kind: "choice" }).document;
      }
      state.document = document;
    }
  }
  /* LOT 42, §0.3 — MESURÉ : cette fonction ne savait poser que `set`/`clear`,
     jamais un RECORD. Class et Species posent leur choix avec `choose`
     (`{path, ref:{kind, id}}`, `src/build/block.mjs`) — même forme que les
     deux autres : le verbe rend `{document}`, c'est CE document qui repart
     au `rebuild`, jamais l'ancien (test 6 de la commande). */
  const out = action.kind === "choose"
    ? verbs.choose({ document: state.document, path: action.path, ref: action.ref })
    : action.kind === "set"
      ? verbs.set({ document: state.document, path: action.path, value: action.value })
      : verbs.clear({ document: state.document, path: action.path, kind: "choice" });
  state.document = out.document;
  /* 🔒 LOT 171 — UNE DÉPENSE APRÈS `Done` DÉ-SIGNE SKILLS. Eric, 07/09 : un rond
     vert se vide d'un second tap, même après validation ; une étape dont le compte
     peut encore bouger n'est pas complète (même loi que le bilan d'Abilities). */
  if (typeof action.path === "string" && action.path.startsWith("fh.skills.")
    && state.docWriters && estConfirme(state.document, "skills")) {
    state.document = state.docWriters.revoke({ document: state.document, path: "skills" });
  }
  rebuild();
  refresh();
}

/* ══ DESTINY — le tirage, et le délai théâtral ═══════════════════════════
   ⚠️ ERIC A RÉVISÉ SA PROPRE SPEC LE 2026-08-15. B6.1d disait « le texte
   apparaît UNE SECONDE APRÈS le retournement » ; à l'usage, il a mesuré
   l'inverse de ce qu'il voulait :

     *« On doit avoir le temps de la voir entière avant qu'elle rapetisse. »*

   Le chiffre expliquait pourquoi. Le retournement dure **0,45 s** (`.card-face`,
   `transition: transform .45s`) et le texte arrivait à 1 s : il restait
   **550 ms** de carte entière. Et à cet instant `.card-face { flex: 0 1 auto }`
   la fait rétrécir **d'un coup** — la transition du CSS porte sur `transform`,
   pas sur la taille.

   **Sa réponse : 3 secondes.** Le rétrécissement reste brutal ; c'est le délai
   qu'il a choisi de corriger, pas la transition — l'option lui a été posée. */
export const DESTINY_REVEAL_MS = 3000; // B6.1d RÉVISÉ par Eric, 2026-08-15
let destinyTimer = null;

/* ══ COMPÉTENCES — un `ctx` composé UNE FOIS pour le contenu ET la barre
   fixe : les deux doivent lire le même pool, sinon la barre afficherait un
   compte que la grille contredit. */
function skillsCtx() {
  return {
    /* 🌱 LOT 198 — le document, pour que l'écran NOMME ce qui manque à la
       fiche (`motDuManque`, ecran-mort.mjs) à la place du pool quand elle
       n'existe pas — Skills vit sans fiche, il ne ment pas et ne meurt pas. */
    document: state.document,
    resolved: state.resolved, decisions: state.decisions, violations: state.violations,
    /* 🧾 LOT 379 — les drapeaux montés : la cause de la fiche absente nomme l'ÉTAPE d'un choix mort
       (`causeDesChoixMorts`), et le mot d'une étape suit la pile (Background / Inheritance). */
    drapeaux: drapeauxMontes(),
    query: state.engine.layers.verbs.query, cursor: state.cursor,
    /* 🟢 LA SIGNATURE VIENT DE LA COQUILLE, JAMAIS DE L'ÉCRAN (lot 171) — même
       partage qu'avec `destiny-step`. */
    signe: Boolean(state.docWriters && state.document && estConfirme(state.document, "skills"))
  };
}
/** Les quatre verbes qu'un objet VERROUILLÉ refuse — Eric, 18/09. ⛔ Nommés une
 *  fois : la cinquième porte qui déplacera un objet s'ajoute ICI, ou elle passe
 *  au travers du verrou sans que rien ne rougisse. */
const VERBES_QUI_DEPLACENT = new Set(["moveGearLine", "placerGearLine", "splitGearLine", "removeGearLine"]);

function equipmentCtx() {
  const ctx = {
    document: state.document, resolved: state.resolved, query: state.engine.layers.verbs.query
  };
  /* 🪟 LOT 307 — la moitié d'écran de CE rendu, en double écran seulement. ⛔ En vue simple
     la clef n'existe pas : le ctx est celui d'avant, octet pour octet. */
  if (demiEcranEnCours) ctx.demiEcran = demiEcranEnCours;
  /* 🌕 la LUNE ne se montre que si la place existe — ⛔ en dessous, la clef n'existe pas */
  if (laPlaceExiste()) ctx.placeDuDouble = true;
  return ctx;
}
function surCompetences() {
  return Boolean(state.engine) && STEPS[state.step].id === "skills";
}

function arcanaCatalog() {
  return state.engine ? (state.engine.layers.verbs.query({ kind: "arcana" }) || []) : [];
}
/** Tire une carte AU HASARD et la pose de dos. ⛔ Aucun verbe, aucun
 *  document : B6.2. `drawArcana` vient de `dice.mjs`, la même source d'aléa
 *  que le reste du builder. */
function tirerUneCarte() {
  const carte = drawArcana(arcanaCatalog(), Math.random);
  state.destinyDraw = carte ? carte.id : null;
  state.destinyFace = "down";
}

/* ⏱️ LES MINUTEURS DE LA CÉRÉMONIE — un seul à la fois, et il s'annule.
   ⚠️ Ils n'écrivent QUE dans `state` avant de rappeler `refresh()` : aucun ne
   retient un nœud, donc un remplacement de contenu ne les casse pas (SOCLE,
   « ce qui doit survivre »). Mais un joueur qui quitte l'étape en pleine
   cérémonie doit les voir mourir — d'où `annulerDestiny`, appelé à chaque
   changement d'étape. */

function annulerDestiny() {
  if (destinyTimer !== null) { clearTimeout(destinyTimer); destinyTimer = null; }
}
function programmerDestiny(ms, suite) {
  annulerDestiny();
  destinyTimer = setTimeout(() => { destinyTimer = null; suite(); }, ms);
}
/** En mode « Choose yourself », le catalogue s'ouvre devant la carte déjà
 *  actée s'il y en a une — même loi que Class et Species. */
function destinyCursorDepart() {
  const options = arcanaCatalog().map((v) => v.id);
  const pose = currentArcanaId(state.document);
  const i = options.indexOf(pose);
  return i >= 0 ? i : 0;
}

/* ══ LES DEUX ÉCRANS À CATALOGUE (B2 et B3) ══════════════════════════════
   Eric : « l'étape 3 va être identique à la 2 ». Cette table est la SEULE
   chose qui les distingue dans la coquille — le reste (fiches aimantées,
   rail, paliers) vit dans `catalogue.mjs`, écrit une fois. Ajouter un
   troisième écran à catalogue serait une ligne de plus ici. */
const CATALOGUES = {
  class: { ...CLASS_CATALOGUE, cardBody: renderClassCardBody, choices: renderClassChoices, palier2: classPalier2 },
  species: { ...SPECIES_CATALOGUE, cardBody: renderSpeciesCardBody, choices: renderSpeciesChoices, palier2: speciesPalier2 },
  /* ⚖️ LOT 187 — L'ARRIÈRE-PLAN DU SRD EST UN CATALOGUE, comme Species. Eric,
     09/09 : *« je ne comprends pas où est ton problème »* — quatre records dans
     la pile, donc l'écran qui les montre. ⛔ Il n'est SERVI que quand
     `fh.inheritance` n'est pas levé : `catalogueCourant` le tait sinon, et
     c'est le MÊME drapeau qui donne son mot au cran 3 (`etapes.mjs`). */
  background: { ...BACKGROUND_CATALOGUE, cardBody: renderBackgroundCardBody, choices: renderBackgroundChoices, palier2: backgroundPalier2 },
  /* Destiny n'a qu'UN palier : `palier2` rend `null`, donc `Validate` acte la
     carte et passe à l'étape suivante (voir `pressDone`). */
  destiny: {
    path: "fh.destiny.arcana", kind: "arcana", label: "Major Arcana",
    /* 🔴 LA FICHE DU CATALOGUE **EST** L'ÉCRAN FINAL — Eric, 2026-09-03 : la
       fiche B2 est le FF dézoomé à 0,85, moins le voyant, le Score et la paire
       de boutons, plus une rangée à 100 %.
       ⛔ CE QUI EST DÉFAIT : `renderArcanaCardBody`, une SECONDE mise en page de
       la même carte (image, trois lignes, un bouton). Deux écrans qui montrent
       la même chose et qu'on doit corriger deux fois divergent — c'est
       exactement ce que le garde du lot 60 interdit pour les catalogues.
       ⭐ Un seul organe, deux gabarits : `apercu` RETIRE, il ne recopie pas. */
    cardBody: (query, id) => [renderDestinyFinal({
      gabarit: "apercu", query, drawnId: id,
      document: state.document, resolved: state.resolved
    }, applyDecisionAction)],
    choices: () => el("div", "catalogue-choices"), palier2: () => null,
    /* 🔤 LE RAIL DES 22 PORTE LE CHIFFRE ET LE NOM — Eric, 2026-09-03, après
       cinq jeux de pictogrammes jugés et refusés : *« les symboles sont super
       moches »*, puis *« le numéro en T2, le nom en T1 »*.
       ⛔ CE QUI EST RETIRÉ : `railImage`, et avec lui les 22 SVG. Ils vivent
       toujours dans le vault et dans l'historique — mais un asset que l'écran
       n'appelle plus est une dette, pas une réserve.
       ⭐ ET LE NOM RÈGLE LES TROIS REPROCHES D'UN COUP : plus de dessin à juger,
       plus de couleur de trait à accorder au jour et à la nuit (du texte prend
       l'encre du thème par construction), et le scrollspy dit enfin QUOI et
       plus seulement OÙ. */
    railEtiquette: (id) => arcanaNumeral(state.engine.layers.verbs.query, id),
    railEtroit: true,
    titreDansLaFiche: true,
    /* le corps rend sa propre dalle : la rangée reste nue (un seul voile) */
    corpsEstUneDalle: true,
    /* ⬅️ ce catalogue s'ouvre DEPUIS le R de son étape : reculer doit rendre le
       R, pas l'étape d'avant. Le seul à le déclarer aujourd'hui. */
    retourInterne: true,
    /* ⛔ et pas de `Done` : c'est `Choose` qui ouvre, et le `Next` de SB2 qui acte */
    sansDone: true,
    /* ⚖️ `Cancel`, pas `Back` : on ABANDONNE la lecture des 22, on ne recule pas
       d'un palier — et rien n'est effacé, puisque rien n'a été posé. */
    motDuRetour: "Cancel"
  }
};
/** Le don que le joueur a posé, ou `null`. Lu au document — la seule source
 *  d'un choix (le carnet, lui, dit ce qui RESTE à faire). */
function choixDeDon(racine = FEAT_RACINE) {
  const choices = (state.document && state.document.build && state.document.build.choices) || [];
  const choix = choices.find((c) => c && c.path === racine && c.ref && c.ref.kind === "feat");
  return choix ? choix.ref.id : null;
}

function catalogueCourant() {
  if (!state.engine) return null;
  /* ⭐ B6.1g — « Choose yourself fait défiler les cartes comme B2/B3 ». Le
     mode « choice » de Destiny EST donc un catalogue, et il passe par le
     module partagé : le garde du lot 60 interdit d'en écrire un second, et
     c'est exactement ce qu'il doit faire ici.
     ⚠️ Une seule différence, mesurée au lot 45 : Destiny n'a AUCUN plan dans
     `decisions[]`, ses 22 options viennent donc du catalogue de couches
     (`ctx.options`, voir `catalogueOptions`). */
  if (STEPS[state.step].id === "destiny") {
    return state.destinyMode === "choice" ? CATALOGUES.destiny : null;
  }
  /* ⚖️ LOT 187 — LE CRAN 3 A DEUX ÉCRANS, ET UN SEUL SIGNAL LES DÉPARTAGE :
     l'Inheritance (pas un catalogue — elle ne se choisit pas) quand
     `fh.inheritance` est levé, les cartes du SRD sinon. ⛔ Sans cette clause,
     le catalogue passerait AVANT la branche d'Inheritance dans `renderCard`
     et la pile Fate's Hand verrait un catalogue à une seule carte. */
  if (STEPS[state.step].id === "background" && parcoursInheritance()) return null;
  return CATALOGUES[STEPS[state.step].id] || null;
}
/** Le `ctx` que les deux écrans et le catalogue partagent — composé ICI pour
 *  qu'aucun appelant n'en oublie un morceau. */
function catalogueCtx(cfg) {
  return {
    decisions: state.decisions, query: state.engine.layers.verbs.query,
    path: cfg.path, kind: cfg.kind, label: cfg.label,
    /* 🔴 LOT 190 — LE DOCUMENT, ET C'ÉTAIT LE FANTÔME QUI « NE POSAIT PAS ».
       Eric, 09/09, sur l'arrière-plan SRD : *« fantôme marche pas, pas
       possible de poser dans les collecteurs »*.
       📏 MESURÉ (375 × 812, Acolyte, glisser +1 sur INT) : le dépôt ÉCRIVAIT
       — `background.boost.int = 1` au document, « 1 of 3 chosen » sur l'écran
       — et le collecteur restait « drop here », `data-rempli="false"`.
       `renderBoostGlisse` lit la valeur posée DANS LE DOCUMENT
       (`currentBoostValue(ctx.document, key)` : le sous-plan d'un bonus ne
       publie pas de nombre), et ce ctx-ci ne le portait pas — `inheritanceCtx`,
       lui, l'a toujours porté. Même organe, deux contextes, un seul complet :
       le geste marchait au cran 3 de Fate's Hand et pas au cran 3 du SRD.
       ⛔ Ce n'est pas une couche de plus : c'est l'entrée que l'organe lit,
       donnée au contexte qui l'appelle. */
    document: state.document,
    /* ⚖️ LOT 186 — LES DRAPEAUX DE LA PILE MONTÉE, DONNÉS À L'ÉCRAN.
       `species-step` nomme l'étape où un effet se règle (*« → chosen at step
       3, Inheritance »*) ; ce numéro et ce mot sont ceux de la ceinture
       VISIBLE, donc ils dépendent des drapeaux. ⛔ L'écran ne va pas les
       chercher : il lirait le bloc `layers`, et il deviendrait intestable —
       la même loi que `query`, juste au-dessus. */
    drapeaux: drapeauxMontes(),
    /* Le drapeau des écrans À FICHE, déclaré par `class-step`/`species-step`.
       Il commande deux choses : le `Validate` générique qui s'efface (Ch6) et
       l'enveloppe de rangée des dalles (`renderCatalogueCards`, 16/08). */
    fiche: Boolean(cfg.fiche),
    /* PAR OÙ CE CATALOGUE SORT quand il n'a plus de palier : « step » (l'étape
       suivante) par défaut, « close » pour celui qui n'est qu'un ITEM d'une
       autre étape — le don d'origine. Déclaré, jamais deviné. */
    fin: cfg.fin || "step",
    palier: state.palier, cursor: state.cursor,
    /* Seul Destiny en fournit — les autres lisent leur plan (voir
       `catalogueOptions`, la porte étroite). */
    options: cfg.kind === "arcana" ? arcanaCatalog().map((v) => v.id) : undefined,
    /* la vignette des crans du rail, quand le catalogue en fournit une —
       Destiny est le seul aujourd'hui (Eric, 2026-08-30 : « oui des cartes »). */
    railImage: cfg.railImage || null,
    /* l'étiquette courte du cran (le chiffre romain) et le titre porté par la
       fiche elle-même — deux portes étroites, déclarées, jamais devinées. */
    railEtiquette: cfg.railEtiquette || null,
    railEtroit: Boolean(cfg.railEtroit),
    titreDansLaFiche: Boolean(cfg.titreDansLaFiche),
    corpsEstUneDalle: Boolean(cfg.corpsEstUneDalle)
  };
}

/* 🧊 `isMobile()` A ÉTÉ RETIRÉ — 2026-08-30, et deux raisons valaient chacune
   pour elle-même : il n'était appelé par PERSONNE (mesuré avant retrait), et
   le drapeau qu'il lisait (`--bp-hint`, posé par le `@media` de shell.css)
   n'existe plus. La grandeur se calcule maintenant dans `echelle.mjs`, sur la
   fenêtre DIVISÉE PAR L'ÉCHELLE, et se pose en `data-grandeur` — parce qu'une
   requête média ne se réévalue pas sous `zoom` (mesuré au banc). */

function el(tag, className, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children || []) node.append(child);
  return node;
}

function button(label, onClick, disabled) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.disabled = Boolean(disabled);
  b.addEventListener("click", onClick);
  return b;
}

/* ── LE CONTENU DE LA FICHE ───────────────────────────────────────────
   ⚠️ CE N'EST PLUS LA SCÈNE ENTIÈRE. Avant le lot 58, cette fonction
   rendait la ceinture, la barre du plan, la carte ET les boutons Back /
   Continue — tout, à chaque clic. Elle ne rend plus que le CONTENU de
   l'écran courant ; le cadre (molette, ligne de commande, chevrons) vit
   dans `mountFrame()` et ne se redessine jamais. */
/* ══ 🃏 LOT 398 — SHEET, AU BOUT DU MENU : LA FICHE DU SITE ═══════════════════
   ⚖️ Eric, 27/12 : *« Au bout de menu défilant il y a sheet. C'est notre nouvelle fiche de perso »*. Le hub du lot 395
   reste (la fiche réduite de 10 %, quatre portes) ; la maquette qu'il montrait est partie (`sheet-hub.mjs`).
   ⭐ CE QUE SHEET MONTRAIT RESTE TEL QUEL, ⛔ ET RIEN N'EST RÉÉCRIT : la carte de l'étape `review` (fiche temporaire,
   revue, portes, `Save character`, écran mort compris) est construite comme avant, et devient le contenu de `List`. */
function renderStepContent() {
  /* le lore d'une classe, ouvert depuis le catalogue d'un niveau, est l'écran de toujours */
  const etape = STEPS[state.step].id;
  const fiches = state.lore ? null : renderCatalogueDesNiveaux(state.niveaux, etape, catalogueDesClasses, applyDecisionAction);
  const duNiveau = fiches || (state.lore ? null : identiteRecopiee(etape) || renderNiveaux(state.niveaux, etape, applyDecisionAction));
  if (duNiveau) {
    const section = el("section", "catalogue-step", [duNiveau]);
    section.dataset.palier = "1";
    const carte = el("section", "decision-card", [section]);
    carte.dataset.bleed = String(Boolean(fiches));
    return carte;
  }
  if (ficheRecopiee()) return enHubRecopie();
  const carte = renderEtapeBrute();
  return STEPS[state.step].id === "review" ? enHubSheet(carte) : carte;
}

/** ⬆️ LOT 399 — Identity d'un personnage recopié : l'écran de toujours, prêté à une fiche que le builder ne tient pas. Ce qu'on y
 *  écrit part au site (`niveaux.mjs`, `identite`). */
function identiteRecopiee(etape) {
  if (ecranDesNiveaux(state.niveaux, etape) !== "identite") return null;
  const ecrit = (champs) => applyDecisionAction({ kind: "niveau", quoi: "identite", champs });
  return renderConceptStep({ document: state.niveaux.vue.identite, writers: state.docWriters, fieldErrors: {}, query: state.engine && state.engine.layers.verbs.query },
    (a) => (a.kind === "rename" ? ecrit({ name: a.name }) : a.kind === "describe" ? ecrit({ [a.field]: a.value }) : applyDecisionAction(a)));
}

/** ⚖️ Eric, 28/12, devant la fiche encadrée dans Sheet et ses quatre portes (`List`, `Manage`, `Live`, `Export`) : *« Sheet ne sert
 *  plus à rien, on devrait directement aller à la vraie fiche, ou alors c'est un preview. Mais autant aller à la vraie fiche »*.
 *  ➡️ Sheet N'ENCADRE PLUS la fiche du site : il y MÈNE. Le personnage est rangé, puis la page du site prend la fenêtre.
 *  ⛔ Un personnage dont il manque un choix n'a pas de fiche où aller : l'écran qui dit ce qui manque reste là.
 *  🗄️ Lot 395 : le hub (la fiche à 0,9 dans un cadre, quatre portes dessous). `sheet-hub.mjs` en garde l'adresse et les mots. */
function enHubSheet(carte) {
  return ficheInachevee() ? carte : versLaVraieFiche(clefDeLaFiche(), [...carte.childNodes]);
}
/** L'attente, le temps de ranger le personnage ; et, si le site ne répond pas, ce que le builder sait montrer seul. */
function versLaVraieFiche(clef, secours) {
  const place = el("div", "sheet-hub-fiche", [el("p", "sheet-hub-mot", [document.createTextNode(MOTS_DE_SHEET.arrive)])]);
  place.dataset.clef = clef;
  const liste = el("div", "sheet-hub-liste-carte", secours);
  liste.hidden = true;
  return el("section", "decision-card sheet-depart", [place, liste]);
}
const ficheInachevee = () => !state.engine || !state.document || manqueDuCran(STEPS[REVIEW_INDEX], faitsDuPersonnage());

/* ── LA FICHE DU SITE DANS SHEET ──
   ⭐ `clef` : quel personnage, dans quel état. Un repeint (une synchro qui répond, un mot du Menu) ⛔ ne recharge pas une
   fiche déjà là : un cadre qu'on déplace dans la page repart de zéro, avec ce que le joueur y avait ouvert. */
const clefDeLaFiche = () => (state.document ? `${state.document.id} ${repereDuPersonnage(state.document)}` : "");
function laFicheResteEnPlace() {
  if (STEPS[state.step].id !== "review") return false;
  const recopiee = ficheRecopiee();
  if (!recopiee && (ficheInachevee() || ecranDesNiveaux(state.niveaux, "review"))) return false;
  const place = frame.stage.querySelector(".sheet-hub-fiche");
  return Boolean(place) && place.dataset.clef === (recopiee ? clefDuRecopie() : clefDeLaFiche());
}
/* ⬆️ LOT 399 — LE HUB D'UN PERSONNAGE RECOPIÉ : la même fiche, les mêmes portes ; `List` montre ce que sa création lui a donné.
   ⛔ `Export` écrit le document du builder, et celui-là n'en a pas : la porte le dit. */
const ficheRecopiee = () => ecranDesNiveaux(state.niveaux, STEPS[state.step].id) === "fiche";
const clefDuRecopie = () => `${state.niveaux.id} niveau ${state.niveaux.vue.lvl} ${state.niveaux.vue.cls}`;
function enHubRecopie() {
  return versLaVraieFiche(clefDuRecopie(), [renderCreationRecopiee(state.niveaux)]);
}
/** Le personnage entre dans My characters, puis dans son compte : c'est là que la fiche le lit. Rend un mot si c'est non. */
async function rangerPourLaFiche() {
  if (!state.stockage || !state.document) return MOTS_DE_SHEET.sansMagasin;
  const id = state.document.id, issue = await envoyerALApp();
  if (!issue.ok) return issue.conflit ? MOT_CHANGE_AILLEURS : issue.raison;
  /* ⛔ un refus du compte n'empêche pas la fiche : elle s'ouvre avec la copie d'ici, et le Menu dit le refus */
  if (campagneOuverte()) await courrierDeLaCampagne.poster(id);
  return null;
}
async function servirLaFiche() {
  const place = frame.stage.querySelector(".sheet-hub-fiche");
  if (!place || place.dataset.servie) return;
  place.dataset.servie = "true";
  const recopiee = ficheRecopiee();
  const id = recopiee ? state.niveaux.id : state.document.id;
  const [mot, la] = await Promise.all([recopiee ? null : rangerPourLaFiche(), httpDuNavigateur(PAGE_DES_FICHES, { method: "HEAD" }).then((r) => r.ok, () => false)]);
  if (!place.isConnected) return;
  if (mot || !la) {
    direSansFiche(place, mot || MOTS_DE_SHEET.absente);
    const liste = place.nextElementSibling;
    if (liste) liste.hidden = false;
    return;
  }
  /* ⛔ `replace`, pas `assign` : revenir en arrière depuis la fiche ne doit pas retomber sur cette porte, qui y renverrait aussitôt */
  window.location.replace(new URL(adresseDeLaFiche(id), window.location.href).href);
}
/* ce que la fiche demande au builder autour d'elle : « My characters », et « Open in the builder » */
/* ══ ⬆️ LOT 399 — LES NIVEAUX ════════════════════════════════════════════════════════════════════════ */
/** Les lignes `levels…` du document : elles arrivent d'un bloc et remplacent les précédentes. ⭐ La création n'est pas touchée. */
function ecrireLesNiveaux(choix) {
  const d = state.document, garde = d.build.choices.filter((c) => !RACINE_DES_NIVEAUX.test(c.path)), neufs = choix.filter((c) => c && RACINE_DES_NIVEAUX.test(c.path));
  state.document = { ...d, build: { ...d.build, choices: [...garde, ...neufs] } };
  rebuild();
}
/** La création de cette étape est-elle faite ? Une étape sans parcours n'a rien d'inachevé à montrer. */
function creationAchevee(etape) {
  const chapitre = parcoursDuChapitre(etape);
  return !chapitre || etapeAchevee({ decisions: state.decisions, document: state.document, racine: chapitre.path, violations: state.violations });
}
const niveaux = creerLesNiveaux({ state, fenetre: typeof window === "undefined" ? null : window, texteDe: canonicalText, ecrire: ecrireLesNiveaux,
  repeindre: refresh, complet: () => !ficheInachevee(), cree: creationAchevee, ordre: etapesDeLaCeinture, dire: (popup) => { state.popup = popup; refresh(); },
  aller: (etape) => { const rang = STEPS.findIndex((s) => s.id === etape); if (rang === state.step) openSurface(); else goToStep(rang); } });
/** 🖼️ LOT 400 — les portraits de l'étape d'après se chargent pendant celle-ci (`images.mjs`). ⛔ Rien au Menu : qui ne crée
 *  personne ne télécharge personne. */
const PORTRAITS_D_APRES = Object.freeze({ concept: "species", species: "class", background: "class", destiny: "class" });
function prechaufferLaSuite() {
  const kind = PORTRAITS_D_APRES[STEPS[state.step].id];
  if (kind && state.engine) prechauffer((state.engine.layers.verbs.query({ kind }) || []).map((v) => imageDeFiche(v.id)));
}
/** Le catalogue des classes, pour un niveau de plus : le même que celui de la création, mais ⛔ sans son choix du document. */
function catalogueDesClasses() {
  if (!state.engine) return null;
  const query = state.engine.layers.verbs.query;
  const noms = new Map((query({ kind: "class" }) || []).map((v) => [v.id, motDuChoix(query, "class", v.id)]));
  const ids = [...noms.keys()].sort((a, b) => noms.get(a).localeCompare(noms.get(b)));
  return { ctx: { ...catalogueCtx(CATALOGUES.class), decisions: [], options: ids }, corps: CATALOGUES.class.cardBody, nomDe: (id) => noms.get(id) };
}
/** ⬆️ LOT 406 — `Level up`, dans le Manage de la fiche, ou l'adresse `#level=…` : le niveau commence, et son BILAN s'ouvre, première
 *  étape d'une ceinture réduite à ce niveau. 🗄️ Lot 399 : c'était `Expert`, qui ouvrait Class sur toute la ceinture. */
function monterDUnNiveau(id, classe) {
  const tenu = Boolean(state.document) && state.document.id === id, cran = STEPS.findIndex((s) => s.id === BILAN);
  void niveaux.ouvrir({ id, tenu, monte: true, classe });
  if (state.step === cran) openSurface(); else goToStep(cran);
}
/** ⬆️ LOT 406 — `Modify my character`, dans le Manage de la fiche, ou l'adresse `#modify=…`. ⚖️ Eric, 28/12 : *« Je peux refaire mon
 *  perso de A à Z »* : toute la ceinture, à partir d'Identity. ⭐ Un personnage recopié n'est pas un document d'ici : ce sont ses
 *  niveaux (la page du site, en coulisse) qui tendent ses écrans. */
function modifierLePersonnage(id, vers = null) {
  const tenu = Boolean(state.document) && state.document.id === id;
  if (!tenu || !state.niveaux || state.niveaux.id !== id) void niveaux.ouvrir({ id, tenu });
  /* ⬆️ LOT 410 — `Change a spell`, dans le `Manage spells` de la fiche : Modify s'ouvre sur Class, où un sort se change */
  if (vers === "sorts") { const classe = STEPS.findIndex((s) => s.id === "class"); if (state.step === classe) openSurface(); else goToStep(classe); return; }
  if (state.step === CONCEPT_INDEX) openSurface(); else goToStep(CONCEPT_INDEX);
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("message", (e) => {
    const cadre = frame.stage.querySelector(".sheet-hub-fiche > iframe");
    if (!cadre || e.source !== cadre.contentWindow || e.origin !== window.location.origin || !e.data) return;
    if (e.data.fh === "mes-persos") { goToStep(0); applyDecisionAction({ kind: "ouvrirLeMagasin" }); }
    if (e.data.fh === "au-builder") goToStep(state.cranDAvant > 0 ? state.cranDAvant : CONCEPT_INDEX);
    /* ⬆️ LOT 399 — la fiche a deux chemins pour un niveau : `Expert` (les étapes d'ici) ; `Easy level up` (sa petite interface),
       dont les choix s'écrivent dans NOTRE document quand c'est nous qui tenons le personnage. */
    if (e.data.fh === "monter") monterDUnNiveau(e.data.id, e.data.classe || null);
    if (e.data.fh === "modifier") modifierLePersonnage(e.data.id);   /* lot 406 */
    if (e.data.fh === "niveaux-choix" && state.document && state.document.id === e.data.id && Array.isArray(e.data.choix)) {
      const place = frame.stage.querySelector(".sheet-hub-fiche");
      ecrireLesNiveaux(e.data.choix);
      memoriser();
      if (e.data.suite) refresh();
      else if (place) place.dataset.clef = clefDeLaFiche();
    }
  });
}

function renderEtapeBrute() {
  const step = STEPS[state.step];
  /* LOT 59 — `dalle-majeure` est POSÉE DANS LE DOM, pas seulement supposée
     par la feuille de style : le vocabulaire des trois dalles (III.2) doit
     se lire sur l'élément, sinon personne ne sait quel régime porte un
     écran. Majeure parce qu'un écran dense porte des libellés en
     `--text-muted` — voir la matrice en tête de `shell.css`. */
  /* 🔴 LE FOND NE PORTE AUCUN VOILE — Eric, 2026-08-26 : *« le fond n'a pas de
     voile · la dalle voile 35 % »*. `.decision-card` EST le fond de chaque
     écran : elle ne peint plus rien, elle ne garde que sa FORME (liseré,
     rayon, rembourrage). Ce sont les dalles posées dessus qui peignent, à 35 %,
     et une seule fois — c'est §4 appliqué à la lettre : *« jamais deux voiles
     empilés → pas de conteneur d'écran, des dalles autonomes »*.
     ⛔ ELLE NE PORTE PLUS `dalle-majeure`, et c'est le point : tant qu'elle la
     portait, tout voile posé dessus s'ajoutait à un fond opaque — le fond
     d'image n'atteignait jamais l'œil. */
  const card = el("section", "decision-card");
  /* ⭐ TROUVÉ EN REGARDANT LA PAGE, PAS EN LISANT UN TEST : la feuille de
     style du lot attendait `[data-bleed]` pour donner sa hauteur à la
     chaîne des fiches de classe, et personne ne l'écrivait — les 935 tests
     restaient verts pendant que les douze fiches faisaient 299 px au lieu
     de 680. « Une fiche par écran » (B2.1f) tombait, sans un mot.
     PLEIN CADRE veut dire : la carte cesse d'être une carte (ni marge, ni
     bordure, ni mesure de prose) et prête sa hauteur à ce qu'elle
     contient. Aujourd'hui, seul le palier 1 de Class en a besoin. */
  /* ⚠️ `catalogueCourant()`, PAS `CATALOGUES[step.id]` : Destiny est dans la
     table mais n'EST un catalogue qu'en mode « Choose yourself ». Mesuré au
     navigateur — la branche attrapait l'écran théâtral et n'affichait plus
     rien du tout. */
  /* ⭐ COMPÉTENCES EST EN PLEIN CADRE AUSSI, ET C'EST UNE MESURE : l'écran
     est composé de SES PROPRES dalles (une par catégorie, B7.3a), donc la
     carte-enveloppe n'ajoute qu'une marge et un remplissage. Mesuré au
     navigateur : la ligne ne faisait plus que 286 px de large sur 360, et il
     ne restait que 65 px au nom là où B7.5 en comptait 124. Trois
     remplissages emboîtés — marge de carte, remplissage de carte,
     remplissage de dalle — mangeaient 74 px. */
  /* ⛔ ET PAS PENDANT LE LORE (lot 82) : `data-bleed` efface la carte pour
     laisser flotter douze fiches. Une page de prose n'est pas douze dalles —
     elle a besoin de SA dalle, opaque, sinon deux cents mots se lisent
     directement sur le fond de nuit. */
  /* 🔴 ET PAS QUAND LE PARCOURS OCCUPE L'ÉCRAN (2026-08-19, mesuré). `bleed`
     efface les gouttières de la carte pour que les DOUZE FICHES prennent
     toute la scène. Mais dès le `Choose`, ce ne sont plus des fiches : c'est
     un guide, un item ou un bilan — de la PROSE, qui doit garder ses marges.
     Mesuré à 375 : la même dalle de guide faisait **375 px sur Species**, où
     elle touchait les deux bords, et **325 sur Inheritance**. Un composant à
     deux largeurs selon l'étape, c'est la maladie que les six dalles
     venaient d'être soignées — revenue par la porte du conteneur. */
  const parcoursOccupe = Boolean(catalogueCourant()) && catalogueCourant().parcours &&
    etatDeLEtape({ decisions: state.decisions, document: state.document, racine: catalogueCourant().path }) !== ETAT.catalogue;
  card.dataset.bleed = String((Boolean(catalogueCourant()) && state.palier === 1 && !state.lore && !parcoursOccupe) || step.id === "skills");
  /* ══ L'ÉCRAN QUI NE PEUT PAS SE DESSINER — et qui le DIT ═══════════════
     🌱 LOT 198 — LE CRAN DÉCLARE CE QU'IL LIT, LA COQUILLE TEND LES FAITS.
     ⚖️ Eric, 10/09 : *« Ce que tu crées dans Sheet est un précurseur de la
     fiche, non ? Pourquoi ne pas dériver tous ces éléments dans le bilan de
     Sheet ? »* — les chapitres travaillent sur les choix ; UN SEUL chapitre
     déduit : Sheet. Un seul cran déclare donc une lecture (`lit`, etapes.mjs) :
     `review`. Tout le reste vit du document et du carnet — Abilities en tête,
     l'écran qui POSE les scores : le tuer parce que les scores manquaient
     était le cercle qui rendait tout personnage neuf infinissable (mesuré sur
     v621). Skills et Equipment vivent sans fiche et sans classe, et NOMMENT là
     où un chiffre déduit devrait s'afficher (voir leurs têtes).
     📏 L'ANCIENNE LISTE PAR NOM (background, abilities, destiny, skills,
     equipment, review) était fausse deux fois — Destiny ne lit pas `resolved`,
     Abilities le lit sans en dépendre — et la coquille ne pouvait pas le voir.
     ⭐ LES CATALOGUES N'ONT PLUS BESOIN D'UNE CLAUSE : aucun cran-catalogue ne
     déclare de lecture, donc Class — l'endroit où l'on répare l'état où l'on
     est — reste ouvert par construction, sans `!catalogueCourant()`.
     📌 ET LE MOT NOMME LE MANQUE ET LA SORTIE, depuis la donnée
     (`motDeLEcranMort` : la classe, les scores, le niveau, chacun avec son
     cran) — la règle du refus qui nomme, §5 du canon. */
  /* 📏 LOT 183 — ET LE MOT NOMME LA CAUSE, PAS SEULEMENT LE MANQUE. Mesuré en
     ligne le 2026-09-09 : v606 fait passer la pile de 7 à 9 couches, un
     personnage gardé la veille ne correspond plus à aucun des deux jeux de
     règles, et ces six écrans rendaient *« it cannot be derived yet »* — ni
     cause, ni sortie — pendant que le Menu, au même instant, disait quoi
     faire. ⭐ Le choix de la phrase vit dans `ecran-mort.mjs`, où un test peut
     le LIRE ; ici il ne reste que la pose. */
  /* ══ ⚖️ LOT 186 — LE CRAN QUE LA PILE NE MONTE PLUS ════════════════════
     🔴 IL PASSE AVANT LA DÉRIVATION, ET L'ORDRE SE LIT : un cran absent de la
     ceinture n'a pas de fiche à lire ni de classe à choisir — il n'a pas de
     RÈGLES. Lui proposer d'aller chercher une classe l'enverrait faire un
     geste qui ne débloquerait rien, la faute exacte que `motDeLEcranMort`
     évite déjà entre ses deux causes.
     📏 LE CHEMIN QUI Y MÈNE, MESURÉ : en vue double, le panneau passif peut
     être Destiny pendant que l'actif est le Menu — c'est-à-dire pendant qu'on
     éteint Fate's Hand. Le détail est sur `MOT_CRAN_NON_MONTE`.
     ⛔ ET ON NE RASSEOIT PERSONNE D'OFFICE : `cranVoisin` sert le joueur qui
     AVANCE, jamais un déplacement qu'il n'a pas demandé. */
  if (!cransAlignes(drapeauxMontes())[state.step]) {
    card.append(el("p", "placeholder", [document.createTextNode(step.exige === DRAPEAU_DU_COURS ? MOT_SANS_NIVEAU_EN_COURS : MOT_CRAN_NON_MONTE)]));
    return card;
  }

  /* ⚠️ PAS AVANT LE PERSONNAGE : tant que le boot n'a pas posé de document, il
     n'y a aucun fait à tendre — les branches « Loading the engine… » plus bas
     disent alors la vérité, et un refus qui accuserait un document absent
     dirait autre chose. */
  if (state.document && manqueDuCran(step, faitsDuPersonnage())) {
    const mot = motDeLEcranMort(state.document, state.violations, drapeauxMontes());
    /* ⚖️ LOT 350 — L'ÉCRAN MORT DE SHEET GARDE `Save character`. Eric, 29/09, à « un perso
       inachevé : Sheet affiche l'écran "perso incomplet", où `Save character` n'est pas — où
       sauver ? » : *« Save aussi sur cet écran »*. `renderSheetIncomplet` (review-step.mjs)
       le pose dans la dalle de la fiche, avec la MÊME porte.
       ⛔ CE N'EST PAS UN SECOND JUGE DE QUI MEURT (`socle-un-seul-chapitre-deduit` interdit
       ce `if` là) : `manqueDuCran` en décide seul, juste au-dessus. Le test sur l'id ne
       choisit que l'ORGANE qui montre l'écran mort de Sheet, comme `renderCard` choisit
       déjà l'écran de chaque cran — et la réponse d'Eric ne vaut que pour Sheet. */
    card.append(step.id === "review"
      ? renderSheetIncomplet(mot, applyDecisionAction)
      : el("p", "placeholder", [document.createTextNode(mot)]));
    return card;
  }

  /* ⛔ PLUS DE TITRE D'ÉCRAN. B7.3b, généralisé : « ne pas re-préciser le
     titre — le spy et le snap le rendent évident ». La molette du haut
     porte déjà le nom de l'étape, surligné (B0.5) ; le répéter en T6 sous
     une barre qui l'affiche déjà coûtait une ligne de hauteur sur dix
     écrans, à 360 px. */

  /* LOT 54 — Concept et Universe suivent le MÊME trio de branches que les
     autres étapes (moteur prêt / en échec / en charge), même si elles ne
     lisent pas `decisions[]` : elles ont besoin de `state.docWriters`
     (construit au même moment que `state.engine`, voir le bas de ce
     fichier), donc du même garde. */
  if (step.id === "concept" && state.engine) {
    /* ══ IDENTITY — LE PREMIER ÉCRAN AU PARCOURS COMPLET (Eric, 2026-08-19) ══
       Tutoriel général (bleu) → tutoriel spécifique (vert) → line bleed → la
       fiche → `Done` → bilan.

       ⛔ ET LE BILAN REMPLACE TOUT — Eric, mot pour mot : *« la dalle bilan
       remplace tout l'existant »*. Ni tutoriel ni formulaire ne survivent
       derrière lui : l'étape est close, et un écran qui garderait ses champs
       ouverts dirait le contraire. */
    if (estConfirme(state.document, "concept")) {
      card.append(renderParcoursBilan(IDENTITY_PARCOURS, { query: null }));
    } else {
      /* 🔴 IDENTITY N'OUVRE PLUS SUR UN PANNEAU — Eric, 2026-08-26 : *« dégage
         le welcome aiguilleur de Identity, on y reviendra à la trilogie des
         guides mais après »*.

         ⚠️ J'AI RETIRÉ LES DEUX MONTAGES, PAS SEULEMENT LE « WELCOME », et il
         faut le dire parce que ce n'est pas mot pour mot ce qu'il a demandé.
         Le code lisait `if (général) … else if (spécifique) …` : retirer le
         seul général aurait fait monter le tutoriel D'IDENTITY à la même
         place, à la ligne suivante. L'écran se serait encore ouvert sur un
         panneau — c'est-à-dire exactement ce qu'Eric fait cesser. La consigne
         porte sur ce qui s'ouvre, pas sur un nom de variable.
         ⭐ Et *« on y reviendra à la trilogie des guides »* dit que le système
         entier est reporté, pas la moitié.

         ⛔ RIEN N'EST SUPPRIMÉ : `TUTO_GENERAL`, `TUTO_IDENTITY`,
         `renderTutorielGeneral` et `renderTutorielSpecifique` restent entiers,
         avec leurs tests. Ce qui est retiré, c'est **le montage sur cet
         écran** — trois lignes à remettre le jour où la trilogie revient.
         📌 ET IDENTITY ÉTAIT LE SEUL ÉCRAN À EN MONTER UN — vérifié après coup :
         `renderTutorielGeneral` et `renderTutorielSpecifique` n'avaient aucun
         autre appelant dans tout `ui/builder/`. *« Le reste aussi »* (Eric) est
         donc déjà satisfait par ces trois lignes : **aucune étape ne s'ouvre
         plus sur un panneau**. Ce qui reste debout est le `?`, qu'Eric a
         explicitement sorti du standby le 26/08.
         ⚠️ `tutorielActif()` reste lu plus bas (l'interrupteur du Menu) ;
         `generalVu()` n'est plus lu nulle part — c'est le drapeau « le Welcome
         a déjà été vu », et il n'a plus de Welcome à garder. ⛔ Ne pas le
         supprimer : il tient un état persistant que la trilogie relira. */
      card.append(renderConceptStep({
        document: state.document,
        writers: state.docWriters,
        fieldErrors: state.fieldErrors,
        /* Le livre de l'alignement lit sa section DANS la couche SRD — Eric,
           2026-08-26 : *« connecte le livre à la section alignement dans le
           SRD »*. La coquille est le seul endroit qui tient la pile montée.
           🔴 ⛔ LE CHEMIN EST `state.engine.layers.verbs.query`, PAS
           `state.query` — j'ai écrit le second d'abord, et il n'existe pas.
           ⚠️ ET CETTE FAUTE N'AURAIT RIEN CASSÉ DE VISIBLE : `undefined` serait
           passé au lecteur, qui rend `null`, et le livre aurait affiché « this
           rule text could not be loaded » — **le repli élégant se serait fait
           passer pour le comportement normal**. Un garde-fou qui absorbe une
           erreur de câblage est pire qu'une exception : il la rend crédible.
           📌 Le témoin qui l'a attrapée : `grep state.query` — zéro occurrence
           avant celle-ci. Vérifier qu'un champ EXISTE coûte une commande.
           ⚠️ `state.engine` est nul tant que le moteur n'est pas monté : la
           chaîne optionnelle rend `undefined`, et le livre le dira honnêtement. */
        query: state.engine && state.engine.layers.verbs.query
      }, applyDecisionAction));
    }
  } else if (step.id === "concept" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "concept") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "universe" && state.engine) {
    card.append(renderUniverseStep({
      /* L'écran REÇOIT l'état du tutoriel, il ne va pas le chercher : un écran
         qui lirait `localStorage` lui-même deviendrait impossible à tester. */
      tutoriel: tutorielActif(),
      /* ⭐ DEUX FAITS, PAS UN — et l'écran ne peut pas les déduire l'un de
         l'autre : `vueDouble` est ce que le JOUEUR a demandé, `vueDoublePossible`
         ce que la FENÊTRE porte. Un interrupteur qui n'aurait que le premier
         s'afficherait allumé sur un téléphone où rien n'a changé ; un qui
         n'aurait que le second oublierait le choix en le grisant. */
      vueDouble: vueDoubleVoulue(),
      vueDoublePossible: laPlaceExiste(),
      /* ⭐ DEUX FAITS, PAS UN, ET POUR LA MÊME RAISON QU'AU-DESSUS : `fonds`
         est ce que le registre PORTE, `fond` la collection réellement SERVIE.
         ⛔ Ce n'est pas `fondVoulu()` : un id gardé peut désigner une
         collection retirée depuis, et la ligne allumée doit être celle qu'on
         voit à l'écran — jamais celle qu'on a demandée un jour. */
      fonds: collections(state.registreFonds),
      fond: (collectionServie(state.registreFonds, fondVoulu()) || {}).id,
      /* ⭐ LE RANG, DIT PAR LA COQUILLE — elle sait à quel palier on est,
         l'écran sait ce qu'on y montre. ⛔ Elle ne lui passe pas `state.palier`
         nu : un écran qui lirait un COMPTEUR devrait deviner ce que « 2 »
         veut dire, et un troisième rang le ferait mentir en silence. */
      ecran: state.palier >= 2 ? state.menuBranche : null,
      /* ⭐ TOUT L'ÉTAT DE L'ÉCHELLE, LU ICI. Voir la note de l'import. */
      echelle: etatDeLEchelle(),
      document: state.document,
      query: state.engine.layers.verbs.query,
      fieldErrors: state.fieldErrors,
      /* 📚 LOT 188 — LE MANIFESTE DE LA PILE MONTÉE, pour l'écran `Layers` : quels
         livres sont LÀ (montés), et combien de records chaque interrupteur
         porte. ⛔ L'écran ne monte rien lui-même ; il lit un manifeste. */
      pile: state.engine.layers.verbs.stack(),
      livresRefuses: state.livresRefuses,
      /* 📚 LOT 388 — les livres rangés dans le lieu du joueur (leur poubelle s'allume), ou son refus. */
      lieuDesLivres: state.lieuDesLivres,
      /* 📚 LOT 390 — les catalogs de créateur montés depuis le lieu : leur nom et leur AUTEUR (« by … »). */
      cataloguesDuLieu: state.cataloguesDuLieu,
      /* Même loi que le tutoriel juste au-dessus : l'écran REÇOIT l'état de la
         mémoire, il ne va pas le chercher — un écran qui lirait `localStorage`
         lui-même deviendrait impossible à tester. */
      memoire: state.memoire,
      memoireIgnoree: state.memoireIgnoree,
      /* ⚖️ LOT 367 — la ligne des règles mises à jour, tant que la marque vit. */
      reglesMisesAJour: Boolean(state.recalage),
      ouvertureRefusee: state.ouvertureRefusee,
      /* 🗄️ LOT 374 — CE QUE `lister()` A RENDU pour la copie de l'app. Même loi que partout
         ailleurs : l'écran REÇOIT des faits — ⛔ il ne reçoit PAS l'organe, donc il ne peut pas
         savoir quel lieu il a. */
      personnages: state.personnagesListe,
      /* ⚖️ Q2 → a — le mot du lieu choisi et ce que le navigateur peut choisir : des FAITS, jamais
         l'organe (`Save location` sur My characters, jusqu'au lot Vault). */
      lieu: state.stockage ? { id: state.stockage.lieu, mot: state.stockage.choisi.capacites.lieu, choisissable: state.stockage.choisissable } : null,
      /* ⚖️ LOT 376 — la table des lieux de Vault, dans l'ordre dicté : un fait tendu, jamais importé par
         l'écran (magasin.mjs lit déjà universe-step : pas de cycle). */
      lieux: LIEUX,
      /* ⚖️ LOT 374 — ce que la copie de l'app du perso courant a répondu (§ 10 : un envoi raté
         repart à la réouverture, ET LE DIT) : le Menu le lit, il ne va pas le chercher. */
      envoi: state.envoi,
      /* 📱 LOT 403 — d'où l'on vient (le site, ou la liste de l'app), et où se lit la licence du SRD. */
      retour: typeof window === "undefined" ? null : { ...pointDeRetour(window), suivre: () => lApp(window)?.montrer("fiche") },
      licence: LICENCE_DU_SRD,
      /* 🏰 LOT 396 — la campagne où l'on est : des FAITS (son code, son titre, son rôle), ⛔ jamais la clé du MJ. */
      enCours: Boolean(state.docWriters) && personnageEnCours(state.document, state.docWriters.composer),
      campagne: state.campagne ? { etat: state.campagne.etat, code: state.campagne.code, titre: state.campagne.titre,
        compte: Boolean(state.campagne.compte), place: placeDuPersonnage(state.campagne, state.document && state.document.id),
        role: state.campagne.role, raison: state.campagne.raison || null, name: nomPropre(state.campagne.name), fiche: state.campagne.fiche || null, livres: state.campagne.livres || [] } : null
    }, applyDecisionAction));
  } else if (step.id === "universe" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "universe") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  /* LOT 42 — Class et Species suivent EXACTEMENT le patron Compétences
     (lot 39) : même trio de branches (moteur prêt / en échec / en charge),
     même `ctx` (`resolved` en moins — ni l'un ni l'autre écran n'en a
     besoin, ils ne lisent que `decisions[]`), même verbe `applyDecisionAction`
     pour les trois. */
  } else if (catalogueCourant()) {
    /* ⭐ UNE SEULE BRANCHE POUR CLASS ET SPECIES (lot 60) : « B3 = B2 ». Les
       deux champs de plus que les autres écrans sont les deux états du
       §RENDU — le PALIER de `Validate` (I.4) et le CRAN d'aimantation que le
       scrollspy écrit (II.3). Ni l'un ni l'autre n'existe dans le document :
       ils vivent dans `state`, hors du DOM, donc ils survivent au
       remplacement du contenu. */
    const cfg = catalogueCourant();
    const ctx = catalogueCtx(cfg);
    const section = el("section", "catalogue-step");
    /* ⚠️ LE 3ᵉ PALIER SE PEINT COMME LE 2ᵉ : la feuille ne connaît que deux
       régimes — la chaîne de fiches, et l'écran plein. BS est un écran plein,
       comme B0. Écrire un `data-palier="3"` que personne ne lit serait un
       attribut fantôme. */
    section.dataset.palier = String(state.palier >= 2 ? 2 : 1);
    /* ⭐ LE LORE PREND TOUTE LA SCÈNE (lot 82, croquis A). Il passe AVANT le
       palier : lire la prose d'une espèce est une parenthèse, elle ne doit
       rien changer à l'endroit où on en était du choix. On revient au même
       palier, sur le même curseur — le panneau n'écrit que `state.lore`. */
    /* ══ LE PARCOURS D'ÉTAPE (Eric, 2026-08-19) ═══════════════════════════
       Les catalogues qui le portent (`cfg.parcours`) ne se lisent PLUS au
       palier : leur écran se déduit du DOCUMENT.

       🔴 ET C'EST UNE CORRECTION, PAS UN GOÛT. `state.palier` retombe à 1 à
       chaque changement d'étape (voir son commentaire) — router dessus aurait
       ramené le joueur au catalogue dès qu'il revient par la ceinture, alors
       qu'Eric demande l'inverse : *« désormais qu'on aille en avant ou en
       arrière dans le belt, quand on revient à species on retombe dans le
       guide spécifique »*. L'état lu au document survit à la navigation ET au
       rechargement de la page.

       ⛔ LE LORE RESTE PRIORITAIRE : il est une parenthèse dans la lecture,
       et il vaut aussi bien depuis le catalogue que depuis le guide. */
    const parcours = cfg.parcours
      ? etatDeLEtape({ decisions: state.decisions, document: state.document, racine: cfg.path })
      : null;

    if (state.lore) {
      section.append(renderLorePanel({
        query: ctx.query, kind: state.lore.kind, id: state.lore.id, onAction: applyDecisionAction
      }));
    } else if (parcours && state.parcoursItem && estRacineDeDon(state.parcoursItem.racine)) {
      /* 🎩 LOT 194 — LE B EMBOÎTÉ DU DON VAUT AUSSI HORS DE L'INHERITANCE.
         Eric, 2026-09-10, sur l'Acolyte du fil SRD : *« Magic Initiate nécessite
         un bouton, ça doit être configuré — exactement le même chemin que dans
         FH, tu as juste à recopier. »*
         ⭐ ET C'EST LITTÉRALEMENT LE MÊME cfg (`parcoursDuDon`) : mêmes chemins,
         mêmes corps, même moule. La branche de l'Inheritance (plus bas) le
         montait déjà ; elle était la SEULE, donc un arrière-plan SRD dont le
         don porte des branches n'avait aucun écran où les poser. ⛔ Rien n'est
         recopié ici — deux appels au même cfg, pas un second cfg. */
      /* 🧬 LOT 364 — le même cfg pour chaque racine de don (`parcoursDuDon`). */
      section.append(renderParcoursItem(parcoursDuDon(state.parcoursItem.racine), ctx));
    } else if (parcours && state.parcoursItem && estRacineDeDon(state.parcoursItem.path)
        && donABranches(state.decisions, state.parcoursItem.path)) {
      section.append(renderParcoursGuide(parcoursDuDon(state.parcoursItem.path), ctx));
    } else if (parcours && state.parcoursItem) {
      section.append(renderParcoursItem(cfg, ctx));
    } else if (parcours === ETAT.guide || parcours === ETAT.bilan) {
      /* ⭐ B0 EST SON PROPRE BILAN (Eric, 2026-08-19 : *« la fenêtre
         photographiée n'a plus de raison d'être »*). Le guide et le bilan ne
         sont plus deux écrans : c'est le MÊME, qui gagne sa conclusion et son
         `Next` une fois signé. Chaque ligne porte déjà son résumé — un second
         écran qui les redirait ferait lire deux fois la même chose pour
         avancer d'un cran. */
      section.append(renderParcoursGuide(cfg, ctx));
    } else if (state.palier === 2 || state.palier === 3) {
      /* ⭐ LES DEUX PALIERS PROFONDS PASSENT PAR LA MÊME PORTE, et c'est `cfg`
         qui sait quoi y mettre : la coquille ne connaît ni B0 ni BS. */
      section.append(cfg.choices(ctx, applyDecisionAction));
    } else {
      /* Le 3ᵉ argument est le destinataire du `CHOOSE` de chaque fiche (Ch6).
         Les catalogues sans pied (Destiny, don d'origine) ne s'en servent
         pas : `renderCatalogueCards` ne trouve aucun bouton à câbler. */
      /* ⭐ LE GUIDE GÉNÉRAL EN TÊTE (Eric, 2026-08-19) : *« tout en haut du
         menu latéral de species il doit y avoir une carte guide […] on
         atterrit dans le guide général parce qu'il est en haut de la
         hiérarchie […] mais il ne bloque pas le scroll, c'est un F2 »*.

         ⛔ IL NE PORTE PAS `data-snap`, ET C'EST DÉLIBÉRÉ. L'index d'un cran
         de rail et celui d'une fiche sont LE MÊME ENTIER (`catalogueOptions`
         alimente les deux, et `snapTo` compte les `[data-snap]` de la scène) :
         une carte de plus dans ce compte décalerait tout d'un cran et ferait
         choisir la mauvaise espèce. Elle se lit, elle se dépasse, elle ne
         s'aimante pas.
         ⏳ Son cran de rail est donc REMIS À PLUS TARD, pas oublié : l'ajouter
         demande de désolidariser les deux index, ce qui est un lot en soi. */
      const cards = renderCatalogueCards(ctx, cfg.cardBody, applyDecisionAction);
      /* ⭐ LE GUIDE ENTRE DANS LA COLONNE, il n'est plus posé À CÔTÉ d'elle.
         C'est un F1 (Eric, 2026-08-19) : il défile avec les douze fiches et
         porte leur hauteur. Or `--fiche-h` est déclarée sur
         `.catalogue-cards[data-kind=…]` — en frère de cette liste, le guide ne
         la voyait pas et retombait sur la hauteur de son texte : mesuré 275 px
         contre 440 pour une fiche.
         ⛔ ET IL RESTE HORS DU COMPTE DES AIMANTS : aucun `data-snap`. L'index
         d'un cran de rail et celui d'une fiche sont LE MÊME ENTIER — une carte
         de plus dans ce compte ferait choisir la mauvaise espèce. Il se lit,
         il se dépasse. C'est la seule chose qui le distingue d'une fiche. */
      if (cards && cfg.parcours && cfg.guideGeneral) {
        cards.prepend(renderGuideGeneral(cfg.guideGeneral));
      }
      if (cards) section.append(cards);
    }
    card.append(section);
  } else if ((step.id === "class" || step.id === "species") && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "class" || step.id === "species") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "background" && state.engine && parcoursInheritance()) {
    /* ⚖️ LOT 187 — CETTE BRANCHE NE SERT QUE SOUS `fh.inheritance`. Drapeau
       éteint, `catalogueCourant()` rend `CATALOGUES.background` et la branche
       des catalogues, plus haut, montre les arrière-plans du SRD — le même
       signal que le mot du cran 3. */
    /* ⭐ L'INHERITANCE PREND LE MÊME PARCOURS QUE SPECIES — Eric, 2026-08-19 :
       *« Inheritance c'est pareil que species après choose »*. Et elle n'a
       PAS de catalogue, parce qu'elle ne se choisit pas : le moteur résout le
       record unique de son genre (contrat §1a, « livrée, non choisie »), donc
       son plan arrive rempli et le parcours la pose AU GUIDE du premier coup.
       Aucun cas particulier — c'est la conséquence du même test. */
    const cfg = INHERITANCE_PARCOURS;
    const ctx = inheritanceCtx();
    const section = el("section", "catalogue-step");
    const ou = etatDeLEtape({ decisions: state.decisions, document: state.document, racine: cfg.path });
    if (state.parcoursItem && estRacineDeDon(state.parcoursItem.racine)) {
      /* SB du don — la liste ou les sorts, par le cfg emboîté */
      section.append(renderParcoursItem(parcoursDuDon(state.parcoursItem.racine), ctx));
    } else if (state.parcoursItem && estRacineDeDon(state.parcoursItem.path)
        && donABranches(state.decisions, state.parcoursItem.path)) {
      /* 🚪 LE B DU DON (lot 77) — un don à branches posé remplace le glisser
         par son menu : le species complexe d'Eric, rendu par le MÊME moule
         que le guide d'étape. `Cancel` (ex-« I changed my mind », 05/09) y
         ramène au jeton. */
      section.append(renderParcoursGuide(parcoursDuDon(state.parcoursItem.path), ctx));
    } else if (state.parcoursItem) {
      section.append(renderParcoursItem(cfg, ctx));
    } else section.append(renderParcoursGuide(cfg, ctx));   /* guide ET bilan : voir plus haut */
    card.append(section);
  } else if (step.id === "background" && state.engine) {
    /* LOT 46 — même trio de branches que Class/Species/Compétences (moteur
       prêt / en échec / en charge). `document`+`resolved` en plus de
       `decisions`/`query` : Inheritance lit les points de boost déjà posés
       dans `document.build.choices` (aucun plan ne les republie, voir
       `inheritance-step.mjs`) et le score final dans `resolved.abilities`,
       même paire que l'étape Abilities. */
    card.append(renderInheritanceStep({
      decisions: state.decisions,
      document: state.document,
      resolved: state.resolved,
      query: state.engine.layers.verbs.query,
      open: state.inheritanceOpen
    }, applyDecisionAction));
  } else if (step.id === "background" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "background") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "abilities" && state.engine) {
    card.append(renderAbilitiesStep({
      document: state.document,
      resolved: state.resolved,
      rollBatch: state.abilityRoll,
      revele: state.abilityRevele,
      method: state.abilityMethod,
      /* ⭐ LE PALIER DÉCIDE DE LA PAGE (Eric, 2026-08-16) : 1 = la racine, le
         sélecteur seul ; 2 = la page de la méthode choisie. L'écran le LIT, il
         ne le possède pas — l'enchaînement appartient à la coquille (I.4). */
      palier: state.palier,
      /* 🏁 Le bilan est un ÉCRAN DE LA RACINE (R2) — l'écran le lit, la coquille le tient. */
      bilan: state.abilityBilan,
      /* 🌱 LOT 198 — le cran que `Next` atteindra, lu sur la ceinture (jamais écrit) */
      suivant: motDuCranVoisin(1)
    }, applyDecisionAction));
  } else if (step.id === "abilities" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "abilities") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "destiny" && state.engine) {
    /* LOT 61 — le mode « choice » est rendu par la branche CATALOGUE
       au-dessus (`catalogueCourant`) ; on n'arrive ici qu'en mode « draw »,
       l'écran théâtral. */
    /* ⭐ LA CÉRÉMONIE EST UN PLEIN ÉCRAN, DONC ELLE NE VIT PAS DANS LA CARTE
       D'ÉTAPE : `renderCeremonie` rend un nœud qui se pose par-dessus tout
       (CADRES §2 — FS : ni belt ni menu). Les trois séquences sortent ici, le
       R et l'écran final passent par l'aiguilleur ordinaire. */
    if (state.destinyPhase === "seq1" || state.destinyPhase === "seq2" || state.destinyPhase === "seq3") {
      card.append(renderCeremonie({
        phase: state.destinyPhase,
        etape: state.destinySeq2,
        drawnId: state.destinyDraw,
        face: state.destinyFace,
        dezoom: state.destinyDezoom
      }, applyDecisionAction));
    } else {
      card.append(renderDestinyStep({
        phase: state.destinyPhase,
        document: state.document,
        resolved: state.resolved,
        query: state.engine.layers.verbs.query,
        drawnId: state.destinyDraw,
        /* 🟢 LA SIGNATURE VIENT DE LA COQUILLE, JAMAIS DE L'ÉCRAN — c'est elle qui
           tient le carnet. `destiny-step` ne sait pas lire un document, et il ne
           doit pas l'apprendre pour un bouton. */
        signe: estConfirme(state.document, "destiny")
      }, applyDecisionAction));
    }
  } else if (step.id === "destiny" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "destiny") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "skills" && state.engine) {
    /* 🟢 LE MÊME `ctx` QUE LA PORTE (lot 171) : `skillsCtx()` porte la signature
       (`signe`), que l'écran lit pour dire sa conclusion verte et déclarer `Next`.
       Deux fabricants du ctx auraient divergé — et l'ont fait : le belt était vert
       pendant que l'écran disait encore `Done` (mesuré au banc le 07/09). */
    card.append(renderSkillsStep(skillsCtx(), applyDecisionAction));
  } else if (step.id === "skills" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "skills") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "equipment" && state.engine) {
    /* LOT 49 — même trio de branches que les étapes précédentes (moteur
       prêt / en échec / en charge). `document`+`resolved`+`query` : la
       phrase de classe et les lignes `gear[N]` viennent du document brut
       (aucun plan `decisions[]` ne les republie, voir `equipment-step.mjs`
       en tête), l'AC et la bourse dérivées viennent de `resolved`. */
    card.append(renderEquipmentStep(equipmentCtx(), applyDecisionAction));
  } else if (step.id === "equipment" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "equipment") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  } else if (step.id === "review" && state.document && state.report) {
    /* ⚠️ LOT 65 — `renderFiche` A QUITTÉ CET ÉCRAN, avec son `innerHTML`.
       Il déversait `resolved` en entier : 11 894 px mesurés, 27 370 après
       quelques choix de plus, et il GRANDISSAIT AVEC LE PERSONNAGE. B9
       demande l'inverse — « un masque propre, TRÈS CLAIR, QUE DU TEXTE, sur
       une DALLE MAJEURE UNIQUE ».
       ⭐ Et la coquille n'a plus AUCUN `innerHTML` : c'était le dernier. */
    card.append(renderReviewStep({
      document: state.document, resolved: state.resolved,
      decisions: state.decisions, report: state.report, violations: state.violations,
      /* 🔴 LOT 360 — LA PILE, POUR QUE LA FICHE NOMME CE QUI EST CHOISI. Sans elle,
         `lignageChoisi` rendait `null` et la Sheet n'a jamais écrit « Elf (High Elf) » —
         mesuré au lot 360 ; les choix de capacité en ont besoin de même. */
      query: state.engine ? state.engine.layers.verbs.query : null,
      flags: drapeauxMontes() // LOT 294 — les paliers de la fiche temporaire suivent la pile
    }, applyDecisionAction));
  } else if (step.id === "review" && state.engineError) {
    card.append(el("p", "placeholder", [document.createTextNode(
      "Engine failed to load: " + state.engineError)]));
  } else if (step.id === "review") {
    card.append(el("p", "placeholder", [document.createTextNode("Loading the engine…")]));
  }
  /* LOT 54 — AUCUN `else` FINAL : les neuf étapes (`STEPS`, plus « review »,
     sa destination) sont toutes nommées ci-dessus. Un dixième `else`
     générique aurait été un PLACEHOLDER qu'aucune étape ne peut plus
     jamais atteindre — mort, mais toujours lisible comme si une étape
     restait à câbler. Ce lot clôt le builder (commande, §0) : le garder
     aurait menti sur ce qui reste à faire. */

  /* ⭐ LE « ? » — Eric, 2026-08-19 : *« petit rond discret en haut à droite »*.
     Il rouvre le tutoriel.

     🔴 IL EST LE FILET DE SÉCURITÉ DE `Turn tutorials off` : sans lui, ce
     bouton serait IRRÉVERSIBLE. C'est pour ça qu'il est posé par la COQUILLE,
     une fois, sur toutes les étapes — et pas par chaque écran, qui pourrait
     l'oublier.

     ⛔ MAIS PAS QUAND LE TUTORIEL EST DÉJÀ LÀ (Eric, le même jour) : *« le ?
     est inutile sur les dalles tutoriel »*. Un bouton qui propose d'ouvrir ce
     qu'on est en train de lire est du bruit.
     ⚠️ ON NE LE RENDS PAS, on ne le CACHE pas : `display: none` est interdit
     dans `shell.css` (garde 4), et pour une bonne raison — un nœud caché reste
     dans l'arbre, tabulable et annoncé. */
  /* 🔴 SUR LA DALLE, PAS SUR LA CARTE — Eric, 2026-08-19, en le voyant flotter
     dans le vide : *« dégage tous les ? qui ne sont pas à leur place »*.

     LA CAUSE, MESURÉE : il était posé au coin de `.decision-card`, qui sur un
     large écran fait 76ch CENTRÉS. Son coin haut-droit tombait donc au milieu
     du fond, à côté de la dalle et pas dessus. Un bouton posé sur rien.

     ⛔ IL SE POSE MAINTENANT DANS LA PREMIÈRE DALLE, celle qu'il concerne —
     c'est ce qu'Eric demandait depuis le début (*« le ? est SUR la dalle tout
     à droite au même niveau que le titre »*). Et toujours pas quand un
     tutoriel est déjà là : proposer d'ouvrir ce qu'on lit est du bruit. */
  /* 🔴 UN CATALOGUE MONTRE UNE FICHE À LA FOIS — Eric, 2026-08-20 : *« toujours
     rajouter le petit point d'interrogation en bas à droite »*.

     📏 LA CAUSE, MESURÉE DANS LA PAGE (les cinq dons d'origine) : le `?` était
     posé sur la PREMIÈRE dalle trouvée, c'est-à-dire la fiche n°1 — mesurée à
     `top: -1412` dès qu'on avait fait défiler le rail jusqu'à Magic Initiate.
     Il existait, il était introuvable. Sur les autres écrans, où les dalles
     s'empilent et défilent ensemble, le premier reste le bon.
     ⭐ LA RÈGLE EST DONC CELLE DE L'OBJET, PAS CELLE DU COMPTE : là où les
     pages ALTERNENT (un rail, une fiche visible à la fois), chacune porte la
     sienne — exactement comme chacune porte déjà son `LORE` et son `CHOOSE`.
     Ailleurs, rien ne change : une seule, sur la première dalle.
     ⛔ ET TOUJOURS PAS SUR UN TUTORIEL : proposer d'ouvrir ce qu'on lit est du
     bruit. */
  /* 🔴 BORNÉ AUX ÉCRANS QUI ONT UN GUIDE — §7 : *« un `?` qui n'ouvre rien
     apprend à ne plus le regarder »*. La table `GUIDES` décide, et elle décide
     aussi pour `tutoRouvrir` : un seul lecteur, donc pas de divergence
     possible entre le bouton posé et l'action qui répond. */
  const guide = guideDeLEtape();
  if (guide && !card.querySelector(".tuto-general, .tuto-specifique")) {
    /* ⚠️ ÉLARGI LE 2026-09-03, ET LA RÈGLE ÉTAIT DÉJÀ ÉCRITE À CÔTÉ : *« là où
       les pages ALTERNENT — un rail, une fiche visible à la fois — chacune
       porte la sienne »*. Le catalogue de Destiny est exactement ce cas, mais
       il n'emploie pas `.fiche-dalle` : ses fiches sont des dalles aimantées.
       Résultat mesuré : UNE pastille pour vingt-deux fiches, et Eric l'a vue
       avant moi — *« il y a toujours ? et livre »*.
       ⭐ Le second motif nomme le FAIT (une dalle dans un cran d'aimantation),
       pas un genre : le prochain catalogue à rail en héritera sans qu'on y
       revienne. */
    const fiches = card.querySelectorAll(".fiche-dalle, [data-snap] > [data-objet='dalle']");
    const hotes = fiches.length > 0
      ? Array.from(fiches)
      /* ⭐ `dalle-simple` EST ENTRÉE DANS CETTE LISTE le 2026-08-26, et il le
         fallait : les dalles d'écran sont passées de `majeure` à `simple`
         quand le fond a cessé de peindre. Sans elle, ce chercheur serait
         devenu muet — il aurait rendu `null` et le `?` aurait disparu des
         écrans sans qu'aucun test ne le dise. Une absence n'est jamais une
         réponse. Les deux anciens habits restent listés : le bouton garde
         `majeure` (§4), et l'état actif garde `intermediaire`. */
      /* ⛔ `:not(button)` — UN `?` NE SE POSE PAS DANS UN BOUTON, et ce n'est
         pas une précaution de principe : mesuré à 360 sur DESTINY, la première
         dalle de l'écran est `button.card-face` (la carte qu'on retourne). Le
         `?` y était donc un `<button>` DANS un `<button>` — du HTML invalide,
         et surtout un clic qui remonte : demander l'aide RETOURNAIT LA CARTE.
         Avec l'exclusion, l'hôte devient `section.card-reveal`, juste dessous. */
      : [card.querySelector(":is([data-objet='dalle'], .dalle-simple, .dalle-majeure, .dalle-intermediaire):not(button)")
         /* 🔴 L'ÉCRAN LUI-MÊME, QUAND IL NE DESSINE AUCUNE DALLE — et ce n'est
            pas une hypothèse : l'ÉQUIPEMENT est dans ce cas depuis le virage
            B3 du 23/08 (*« dégage tout ce que je vois à l'écran »*). Mesuré à
            360 : `section.equipment-step` et rien d'autre, zéro dalle, donc
            zéro `?` — c'est-à-dire que le SEUL guide déjà écrit dans ce dépôt
            était injoignable, et l'a été trois jours sans qu'un test le dise.
            ⛔ Et la retombée s'arrête à une `section` : un `<p class=
            "placeholder">` (« Loading the engine… ») n'est pas un hôte, et un
            `?` posé sur un écran en charge serait à nouveau un bouton posé sur
            rien. Une absence n'est jamais une réponse — ici on la NOMME. */
         || card.querySelector("section")];
    /* L'aspect est décidé UNE FOIS pour l'étape et passé à chaque `?` : sur un
       catalogue, les fiches en portent une chacune (leçon des cinq dons du
       20/08), et deux `?` de la même étape ne peuvent pas se contredire. */
    const vu = guideVu(guide.etape);
    for (const hote of hotes) {
      if (!hote) continue;
      const point = renderPointInterrogation(applyDecisionAction, { vu });
      /* 📌 LE LIEU NE CHANGE PAS depuis le 19/08 — en bas à droite, voisin des
         gestes. Ce qui a changé deux fois, c'est le MOYEN d'y être : posé en
         `absolute` sur la dalle (où il se laissait recouvrir de 40 blg sous des
         libellés longs), puis descendu dans une rangée par ce bloc-ci le 03/09,
         et depuis le 04/09 par un passage unique — voir `poserLesBornes`. */
      /* 🔴 IL POSE, IL NE PLACE PAS — Eric, 2026-09-04 : *« livre et `?`
         toujours dans la dernière rangée. C'est un absolu. »*
         ⛔ CE BLOC CHERCHAIT LUI-MÊME SA RANGÉE, et il ne pouvait pas bien le
         faire : **la rangée n'existe pas encore ici** (c'est `poserLaSortie` qui
         la greffe, plus tard), et il prenait la PREMIÈRE trouvée quand elle
         existait. Deux raisons de se tromper pour un geste qui n'était pas le
         sien.
         ⭐ La pastille est simplement DÉPOSÉE sur son hôte ; `poserLesBornes`,
         qui tourne quand tout est monté, la descend dans la dernière rangée de
         son périmètre. **Un seul écrivain pour un absolu.** */
      hote.append(point);
    }
  }
  /* ⛔ PLUS DE CADRAGE AU RENDU DE LA CARTE — retiré le 2026-09-05. Il courait
     AVANT que `poserLaSortie` greffe sa rangée, donc il cadrait un état
     incomplet et laissait la moitié des organes dehors. Le point d'entrée
     (`cadrerLesRangees(frame.stage)`) le fait une fois le DOM assemblé.
     ⭐ *Un seul point de passage, et il est le DERNIER.* */
  effacerLesTitresEnDouble(card);
  return card;
}

/** ⛔ ON NE NOMME PAS DEUX FOIS — Eric, 2026-08-26 : *« si doublon de titre,
 *  effacer celui de la DALLE »*.
 *
 *  📏 LE DÉFAUT, MESURÉ PAR LE LOT A le même jour, sur l'écran des sorts
 *  préparés de Class : « Prepared spells » s'écrit **deux fois** — une fois en
 *  `h2.guide-titre` (le titre de l'écran) et une fois en `h3` dans la dalle du
 *  vivier. Le second coûtait une ligne de hauteur sur une page qui débordait
 *  déjà de 237 px.
 *
 *  ⭐ POURQUOI ICI ET PAS DANS `glisser.mjs` : l'organe du vivier ne PEUT PAS
 *  savoir qu'il double un titre — il reçoit un mot, il ne voit pas l'écran
 *  autour. Et le faire dire par les CINQ appelants, ce serait cinq endroits où
 *  l'oublier au premier écran neuf. ⭐ Ici, les deux titres se rencontrent pour
 *  la première fois : c'est le seul endroit où la question a une réponse.
 *
 *  ⛔ ET ON COMPARE LE TEXTE RENDU, PAS UNE INTENTION. Un vivier dont le titre
 *  DIFFÈRE de celui de l'écran garde le sien — « Skill budget » sous « Elf »
 *  nomme deux choses, ce n'est pas un doublon. Seul le mot identique s'efface.
 *
 *  📌 C'est §1 quinquies appliqué à la lettre : *« la règle se lit à l'envers,
 *  et c'est ce qui la rend juste : on ne nomme pas deux fois. Un titre posé
 *  au-dessus d'un objet qui dit déjà de quoi il s'agit coûte 40 px pour ne rien
 *  apprendre. »* */
function effacerLesTitresEnDouble(card) {
  const ecran = card.querySelector("h1, h2");
  if (!ecran) return;
  const mot = (ecran.textContent || "").trim().toLowerCase();
  if (!mot) return;
  for (const titre of card.querySelectorAll("h2, h3")) {
    if (titre === ecran) continue;
    if ((titre.textContent || "").trim().toLowerCase() === mot) titre.remove();
  }
}

/* ══════════════════════════════════════════════════════════════════════
   LE CADRE PERSISTANT (§N d'ERGONOMIE-BUILDER.md, B0.21)
   ══════════════════════════════════════════════════════════════════════
   ┌─────────────────────────────┐
   │  ‹   ② Class   ③ Species  › │   LA MOLETTE — fixe, horizontale
   ├──────┬──────────────────────┤   ← la ligne de séparation, COUPÉE par l'icône
   │ Show │   Validate           │   LA LIGNE DE COMMANDE — fixe
   │ plan │                      │
   └──────┴──────────────────────┘
                                     LA FICHE — le SEUL élément qui défile
           ∧ / ∨ flottants           les chevrons flottent PAR-DESSUS elle

   🔴 CES NŒUDS SONT CRÉÉS UNE FOIS ET NE SONT JAMAIS REMPLACÉS. C'est tout
   le socle. Les fonctions `paint*` plus bas n'écrivent que des ATTRIBUTS
   dessus (`data-status`, `aria-current`, `data-lit`, `textContent`) —
   jamais un nœud neuf. Voir SOCLE.md, « ce qui ne se redessine jamais ».

   ⛔ `Back` N'EXISTE PLUS (I.5, B0.18) : le chevron gauche de la molette le
   remplace. Et il n'y a QU'UN SEUL `Validate` dans toute l'interface (I.3,
   répété deux fois par Eric) — celui-ci. Aucun écran n'a le droit d'en
   poser un second ; c'est pourquoi il est construit ICI et pas là-bas. */
/* ══ LOT 120 — LA COQUILLE SE DÉDOUBLE, LE BELT NON ═══════════════════════
   📐 Eric, 2026-09-02, croquis `2026-09-02-double-view-belt-deroule.jpg` :
   *« belt totalement déroulé »*, `Menu` à gauche, `Sheet` à droite, et DEUX
   panneaux dessous.

   🔴 UN SEUL BELT POUR LES DEUX PANNEAUX — c'est le croquis qui le dit, et
   c'est aussi ce que la coquille disait déjà : *« BELT IS ALWAYS VISIBLE »*
   (CADRES §0), *« elle n'est pas un cadre, c'est la coquille »*. Il monte donc
   d'un cran : frère des panneaux, plus leur parent.

   ⭐ `frame` RESTE LE NOM DU PANNEAU ACTIF, et c'est ce qui garde le lot
   petit : les quarante lectures de `frame.stage`, `frame.aside`, `frame.spy`
   ne bougent pas d'une ligne. Ce qui s'ajoute, c'est le RENDU du second.
   ⛔ `let` et non `const`, avec UN SEUL point de réassignation —
   `activerPanneau`. Un second endroit qui l'écrirait rendrait impossible de
   savoir quel panneau commande. */
const belt = monterBelt();
/* L'hôte des panneaux — posé APRÈS le belt, donc sous lui, et une seule fois.
   ⭐ C'est lui qui porte la gouttière entre les deux (`--sp-8`, la gouttière
   du dépôt) : ni l'un ni l'autre panneau n'a de marge à connaître. */
const panneauxHote = el("div", "panneaux");
app.append(panneauxHote);
const panneaux = [monterPanneau(0), monterPanneau(1)];
let frame = panneaux[0];

function monterBelt() {
  /* ── LA MOLETTE (B0.1-B0.5) ─────────────────────────────────────── */
  const belt = el("nav", "belt");
  belt.setAttribute("aria-label", "Character creation steps");
  /* ⛔ LES DEUX CHEVRONS DE LA CEINTURE SONT PARTIS — Eric, 2026-08-15, après
     les avoir vus sur le simulateur : « les flèches gauche et droite font
     moche, on les dégage ».
     Ils avaient d'abord été posés PAR-DESSUS la piste pour que les dalles
     glissent dessous plutôt que d'être tranchées en plein vide ; à l'écran,
     ils se posaient sur le NUMÉRO du cran voisin. Le remède était pire.
     ⭐ L'affordance ne disparaît pas : la ceinture défile et se tape, Eric
     l'a confirmé (« il fonctionne bien, il est en scroll/tap »), et le cran
     courant se recentre à la sélection. Une flèche qui double un geste déjà
     acquis ne sert qu'à occuper de la place. */
  const track = el("div", "belt-track");
  track.dataset.scroller = "belt";
  /* ⭐ LES DEUX BOUTS NE SONT PAS DES ÉTAPES — Eric, 2026-08-19.
     Le premier cran (les réglages) et le dernier (le personnage) sortent de
     la piste et deviennent deux **demi-pastilles happées par le bord**,
     collées en haut de l'écran. Ce n'est pas de l'ornement : une dalle de
     verre au milieu de huit autres dit « je suis une étape », et ces deux-là
     n'en sont pas. Le demi-disque le dit sans un mot — un rond entier posé au
     bord est un bouton, un rond coupé par le bord est un onglet tiré des
     coulisses.

     ⛔ ILS RESTENT DANS `items`, ET C'EST INDISPENSABLE. `paintBelt` écrit
     `data-status` par index sur les DIX ; les sortir du tableau les priverait
     de l'état courant. Seul leur PARENT change.

     ⚖️ LOT 186 — LA MÊME LOI COUVRE DÉSORMAIS LES CRANS NON MONTÉS. `items`
     porte TOUJOURS les dix, alignés sur `STEPS`, et un cran que la pile ne
     justifie pas est CACHÉ, jamais retiré. Le raisonnement complet — et
     pourquoi l'index de peinture n'est PAS celui de la ceinture visible — vit
     sur `cransAlignes` (`etapes.mjs`), en un seul endroit. */
  /* ⛔ LEUR MOT N'EST PAS CELUI DE L'ÉTAPE. « Universe & Layers » déborde sur
     deux lignes dans un disque de 58 px (mesuré à l'écran) — et surtout, une
     pastille verticale ne porte pas un titre, elle porte une étiquette. Ces
     deux mots-là sont d'Eric, relevés sur sa maquette du 2026-08-19. */
  const AUX = { 0: "Menu", [STEPS.length - 1]: "Sheet" };
  const items = STEPS.map((step, index) => {
    const item = button("", () => goToStep(index));
    if (AUX[index]) {
      item.className = "belt-onglet";
      item.dataset.bout = index === 0 ? "menu" : "fiche";
      /* Le mot court est ce qu'on VOIT ; le libellé complet reste ce que les
         lecteurs d'écran ANNONCENT — « Menu » seul ne dirait pas où l'on va. */
      item.setAttribute("aria-label", step.label);
      /* Le mot est vertical : il suit le bord au lieu de suivre la lecture.
         C'est ce geste — celui d'un onglet de classeur — qui distingue la
         pastille d'un bouton rond ordinaire. */
      item.append(el("span", "belt-onglet-mot", [document.createTextNode(AUX[index])]));
      belt.append(item);
      return item;
    }
    item.className = "belt-item";
    /* Deux nœuds, posés une fois — jamais `innerHTML`, qui les recréerait
       à chaque peinture et rendrait le cadre aussi jetable qu'avant.
       ⛔ LOT 186 — ILS SONT VIDES AU MONTAGE, et c'est la conséquence directe
       de la versatilité : ce module s'exécute AVANT que la moindre couche soit
       montée, donc ni le numéro ni le mot ne sont connus ici. Les écrire
       maintenant aurait posé la valeur de la pile complète, que `paintBelt`
       aurait ensuite corrigée — une première peinture fausse, visible le temps
       d'un chargement, et surtout une SECONDE VOIX pour le même mot. */
    const num = el("span", "belt-index");
    const label = el("span", "belt-label");
    /* ⚖️ LOT 207 — LE NOM PASSE AU-DESSUS DE LA PASTILLE. Eric, 2026-09-15,
       en dictant les deux présentations : *« Equipment (en t2) / pastille plus
       petite »*, puis confirmé : *« oui le placement des noms sur la tuile me
       convient »*. C'est l'INVERSE de l'ordre du 19/08 — le mot d'abord, le
       numéro ensuite. ⭐ Et c'est ce qui laisse la troisième ligne se poser
       sous la pastille sans que la tuile se relise de bas en haut. */
    const fenetre = el("span", "belt-fenetre");
    /* ⛔ VIDE ET CACHÉE AU MONTAGE, comme ses deux sœurs : ce module s'exécute
       avant toute couche montée, et surtout la fenêtre ouverte n'est pas une
       propriété de l'étape — elle change sans que le belt se remonte. C'est
       `paintBelt` qui l'écrit, et lui seul (un seul écrivain). */
    fenetre.hidden = true;
    item.append(label, num, fenetre);
    track.append(item);
    return item;
  });
  belt.append(track);

  /* ══ LES DEUX CHEVRONS DU BELT — lot 122 ═══════════════════════════════
     Eric, 2026-09-02 : *« sur la version courte je rajoute ces chevrons
     cliquables, qui s'intercalent parfaitement entre les tuiles »*.

     🔴 HORS DE LA PISTE, ET C'EST LA MOITIÉ DU MÉCANISME : posés DANS la
     piste, ils défileraient avec elle et sortiraient de l'écran au premier
     geste. Ils vivent donc sur `.belt` — comme les deux onglets de bout,
     pour la même raison — et la piste leur RÉSERVE leur place dans son
     rembourrage (`--belt-chevron-zone`).
     ⛔ Deux nœuds, posés une fois, jamais remplacés : `peindreLesChevrons`
     n'écrit qu'un attribut dessus (SOCLE.md, « le cadre »). */
  const chevrons = [-1, 1].map((sens) => {
    const bouton = button("", () => decalerLeBelt(sens));
    bouton.className = "belt-chevron";
    bouton.dataset.sens = sens < 0 ? "avant" : "apres";
    /* Un organe sans texte doit se NOMMER (§7 bis) — sinon il disparaît de la
       page pour qui ne voit pas le dessin. */
    bouton.setAttribute("aria-label", sens < 0 ? "Earlier steps" : "Later steps");
    bouton.append(el("span", "belt-chevron-fleche"));
    belt.append(bouton);
    return bouton;
  });
  /* 🧭 LOT 330 — L'ASTROLABE DU BELT : la molette sur l'un ou l'autre chevron fait ce que fait le
     clic du chevron de son sens (`decalerLeBelt`) ; au bout de la course `decalerLeBelt` rend `false`,
     le pas est refusé — l'aiguille ne tourne pas. */
  for (const bouton of chevrons) {
    /* ⚙️ LOT 343 — L'ENGRENAGE DU BELT remplace l'astrolabe (notice `Gpt in FH/Astrolabe-30px`, 28/09) :
       molette vers le haut = tuiles vers la DROITE (`decalerLeBelt(-1)`), vers le bas = vers la GAUCHE. */
    armerEngrenage(bouton, { groupe: "belt", avancer: (sens) => decalerLeBelt(sens, { siLibre: true }) });
  }

  /* ⭐ LE DÉFILEMENT NE REDESSINE RIEN — SOCLE.md, la troisième ligne : il
     écrit un attribut et s'arrête là. C'est le même contrat que le spy. */
  track.addEventListener("scroll", () => peindreLesChevrons(), { passive: true });

  /* 🌕 LOT 307 — LA BARRE DU RAIL PORTE LE SATELLITE, figure ④ du 14/09 (artefact « Le belt et
     la double vue ») et croquis du 27/09 : au-dessus du volet gauche, la lune qui NOMME le satellite
     ouvert (*« La lune du double écran sera de taille dominante »*, 15/09), et
     « Back to one screen ». ⭐ Deux nœuds posés UNE fois — au PREMIER satellite, pas au montage :
     un téléphone ne les verra jamais, et sa page reste celle d'avant, octet pour octet — puis
     cachés hors du double (SOCLE : des attributs sur des nœuds qui ne meurent pas). */
  app.append(belt);
  return { racine: belt, track, items, avant: chevrons[0], apres: chevrons[1], satellite: null, unEcran: null };
}

/** Avancer la piste d'UNE tuile — le geste du croquis : la rangée passe de
 *  `1 2 3` à `2 3 4`.
 *
 *  ⭐ LE PAS SE MESURE, IL NE S'ÉCRIT PAS (§1 ter) : c'est l'écart entre deux
 *  crans voisins, donc la tuile PLUS sa gouttière, quelles que soient leurs
 *  cotes du jour. Un `79 + 8` en dur mentirait au premier réglage.
 *  ⚠️ `offsetLeft` et `scrollBy` vivent tous deux dans la MISE EN PAGE (des
 *  blg), jamais dans les pixels peints — il n'y a donc rien à convertir par
 *  `facteurZoom` ici, contrairement à tout `getBoundingClientRect`. */
function decalerLeBelt(sens, { siLibre = false } = {}) {
  const crans = belt.track.querySelectorAll(".belt-item");
  if (crans.length < 2) return false;
  const pas = crans[1].offsetLeft - crans[0].offsetLeft;
  /* ⭐ AUCUN `behavior` DEMANDÉ, ET C'EST LA LOI DU SOCLE : un chevron est un
     GESTE du joueur, donc il a le droit de s'animer, et `scroll-behavior` en
     CSS tranche pour lui — y compris sous `prefers-reduced-motion`, qui le
     repasse à `auto`. Écrire `"smooth"` en dur passerait par-dessus ce réglage
     système (socle.mjs, `mountChevrons.step`, même phrase).
     ⚠️ ET LE BANC NE PEUT PAS EN JUGER : mesuré dans le navigateur du banc,
     AUCUN défilement lissé de script ne bouge — ni ici, ni sur la scène, dont
     les chevrons sont pourtant en production depuis le lot 70. C'est
     l'instrument qui est muet, pas le dépôt ; la vérification du geste s'est
     donc faite en neutralisant la seule animation, jamais en changeant le
     code pour plaire au banc. (Même leçon que le `WKWebView` du 31/08 :
     l'appareil d'Eric bat le banc.) */
  /* 🔴 LE GESTE PEINT SES PROPRES CHEVRONS, SUR LA POSITION VISÉE — et il ne
     l'a pas toujours fait. Deux raisons, la seconde mesurée :
       · un défilement LISSÉ n'arrive qu'après coup — attendre son événement
         laisserait le chevron mentir pendant toute l'animation, c'est-à-dire
         exactement pendant qu'on le regarde ;
       · et l'événement peut ne jamais venir : mesuré au banc, ce navigateur
         ne délivre AUCUN `scroll` sur cette piste, même à un écouteur posé à
         la main juste avant.
     ⭐ On calcule donc où l'on VA, on le peint, et l'écouteur ci-dessus reste
     pour ce que le geste ne connaît pas : le défilement au doigt. */
  const mou = belt.track.scrollWidth - belt.track.clientWidth;
  const cible = Math.max(0, Math.min(mou, belt.track.scrollLeft + sens * pas));
  /* 🧭 LOT 330 — LA MOLETTE ATTEND QUE LE PAS PRÉCÉDENT SOIT ARRIVÉ (`siLibre`). 🔴 Mesuré avec
     l'astrolabe : deux pas rapprochés, et le second partait d'une position INTERMÉDIAIRE — l'aimantation
     le ramenait sur la même tuile, un pas sur deux perdu, l'aiguille tournait seule. ⭐ Tant que le
     défilement lissé roule (au plus 450 ms), le cran de molette est REFUSÉ : l'aiguille ne tourne pas
     non plus — aiguille et tuiles viennent toujours du même pas. ⛔ Le clic garde son geste d'avant. */
  const maintenant = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (siLibre && decalage && maintenant - decalage.quand < 450 && Math.abs(belt.track.scrollLeft - decalage.cible) > 2) return false;
  if (Math.abs(cible - belt.track.scrollLeft) < 1) return false;   /* au bout : rien ne bouge */
  belt.track.scrollBy({ left: sens * pas });
  decalage = { cible, quand: maintenant };
  peindreLesChevrons(cible);
  return true;
}
/* le dernier pas du belt — où il va, et quand il est parti (lot 330) */
let decalage = null;

/** 🔴 EN BOUT DE COURSE, LE CHEVRON DISPARAÎT — Eric, 2026-09-02, mot pour
 *  mot : *« remarque que quand je suis en bout de course le chevron
 *  disparaît »*. Le croquis le montre : sa première rangée, posée au début du
 *  parcours, n'a pas de chevron gauche du tout.
 *
 *  ⭐ ET SA PLACE, ELLE, RESTE — c'est ce qui empêche les trois tuiles de
 *  sauter d'un cran chaque fois qu'on atteint un bout. Le chevron est posé en
 *  ABSOLU sur la zone que la piste réserve dans son rembourrage : le retirer
 *  ne déplace rien. C'est la loi du §6, *« il s'efface, mais la zone reste »*,
 *  appliquée à la lettre.
 *  ⛔ `hidden` et pas un `display: none` en feuille — le défaut n°3 (garde 4).
 *
 *  ⭐ ET LA VUE DOUBLE TOMBE SOUS LA MÊME CONDITION, SANS BRANCHE : le belt y
 *  est déroulé, donc `scrollWidth === clientWidth`, donc le mou vaut zéro et
 *  les deux chevrons s'effacent. Une seule question posée une seule fois. */
function peindreLesChevrons(position) {
  const piste = belt.track;
  const mou = piste.scrollWidth - piste.clientWidth;
  /* `position` : là où le geste VA. Sans elle, on lit là où l'on est — ce que
     fait l'écouteur de défilement, seul cas où la position est déjà vraie. */
  const ou = Number.isFinite(position) ? position : piste.scrollLeft;
  /* Un blg de tolérance : un défilement lissé s'arrête sur une fraction. */
  const auDebut = ou <= 1;
  const aLaFin = ou >= mou - 1;
  belt.avant.hidden = mou <= 0 || auDebut;
  belt.apres.hidden = mou <= 0 || aLaFin;
}

/* ⛔ LA LIGNE DE COMMANDE N'EXISTE PLUS (refonte 2 §1, Eric 2026-08-15).
   Elle coûtait 45 px sur les dix écrans, tout le temps, pour deux boutons.
   `Show plan` disparaît — Review EST le plan, lu au carnet — et la sortie
   d'étape descend dans le contenu de chaque écran (`renderSortieEtape`), là
   où le geste se termine. Mesuré : la hauteur figée passe de 106 px à 61.
   ⚠️ Le bouton qui descendait alors s'appelait `Validate` ; il a disparu
   à son tour le 16/08 (lot 80, §5.1), remplacé par la paire `BACK`/`DONE`.
   Ce que ce paragraphe mesure — 45 px repris sur dix écrans — n'a pas
   bougé : c'est la LIGNE FIXE qui est partie, pas ce qu'elle portait. */

/** UN PANNEAU — la coquille d'UN écran : sa barre du haut, son rail, sa
 *  scène, ses chevrons, son popup. Appelée DEUX fois (lot 120).
 *
 *  🔴 CE QUI ÉTAIT DÉJÀ VRAI POUR UN L'EST POUR DEUX : ces nœuds sont créés
 *  une fois et ne sont jamais remplacés. Les `paint*` n'écrivent que des
 *  attributs dessus (SOCLE.md). Passer de un à deux panneaux ne change donc
 *  RIEN à la loi du cadre — ça la duplique.
 *
 *  ⚠️ ET CHAQUE PANNEAU A SES PROPRES ÉCOUTEURS. Un `mountChevrons` ou un
 *  `watchSnap` partagé lirait la géométrie de l'autre panneau : deux scènes
 *  qui défilent, deux minuteurs, deux spys. C'est la raison même pour
 *  laquelle cette fabrique existe plutôt qu'un second `append`. */
function monterPanneau(rang) {
  /* ── LA ZONE DE FICHE : le seul défilement de l'écran (B0.21a) ───── */
  const area = el("div", "stage-area");
  const stage = el("main", "stage");
  stage.dataset.scroller = "stage";
  /* Le rail de navigation interne (B0.19), FIXE lui aussi : un slot vide
     que l'écran courant garnit, ou laisse vide. Il est HORS de la fiche,
     donc il ne défile pas avec elle — et hors du contenu remplacé, donc
     `swapContent` ne le touche pas. */
  const aside = el("div", "stage-aside");
  aside.hidden = true;
  /* ⭐ LOT 62 — LA NAVIGATION INTERNE HORIZONTALE (B0.19), le second slot
     fixe que SOCLE.md annonçait sans le construire : « la forme horizontale
     n'est pas construite — elle demandera son propre slot, et ce lot ne
     l'invente pas d'avance ». Compétences en a besoin AUJOURD'HUI (sa
     molette de catégories et sa barre de pool doivent FLOTTER, B7.1), donc
     il entre maintenant, et pas avant.
     ⚠️ Il est HORS de la scène : il ne défile donc pas avec elle, et
     `swapContent` ne le touche jamais. */
  const topbar = el("div", "stage-topbar");
  topbar.hidden = true;
  const chevrons = el("div", "stage-chevrons");
  const up = button("\u2227", () => scroller.step(-1));
  up.className = "stage-chevron";
  up.setAttribute("aria-label", "Scroll up");
  const down = button("\u2228", () => scroller.step(1));
  down.className = "stage-chevron";
  down.setAttribute("aria-label", "Scroll down");
  chevrons.append(up, down);
  /* La surface de popup (III.4) — persistante, au-dessus de tout, hors du
     contenu remplacé. */
  const popup = el("div", "popup");
  popup.setAttribute("role", "status");
  popup.hidden = true;
  area.append(aside, stage, chevrons, popup);

  const racine = el("section", "panneau");
  /* ⛔ UN PANNEAU PASSIF EST INERTE, ET C'EST SON CONTENU QUI L'EST — jamais
     lui : le capteur d'éveil vit DANS le panneau, et une inertie posée sur le
     panneau l'emporterait avec elle. Deux nœuds, deux rôles.
     🔴 LA RAISON N'EST PAS ESTHÉTIQUE : les boutons d'un écran (`Done`,
     `Next`, un jeton) sont câblés sur `state`, c'est-à-dire sur le cran
     ACTIF. Laisser le panneau de gauche cliquable ferait agir ses boutons sur
     l'étape de droite — un geste qui ment. */
  const contenu = el("div", "panneau-contenu");
  contenu.append(topbar, area);
  /* Le capteur d'éveil (Eric : on change de panneau actif en cliquant
     dessus). Un ORGANE, pas un écouteur : le contenu passif est `inert`, donc
     inatteignable au clavier — sans ce bouton, un joueur au clavier n'aurait
     aucun chemin vers le second panneau. */
  const eveil = button("", () => activerPanneau(rang));
  eveil.className = "panneau-eveil";
  eveil.setAttribute("aria-label", "Work in this panel");
  eveil.hidden = true;
  racine.append(contenu, eveil);
  panneauxHote.append(racine);

  /* LES DEUX ÉCOUTEURS QUI DOIVENT SURVIVRE — posés ICI, une fois, sur des
     nœuds qui ne meurent pas. C'est la différence entre ce lot et tout ce
     qui précède : avant, il n'y avait aucun endroit où les poser. */
  const scroller = mountChevrons(chevrons, stage);
  const popupLayer = mountPopup(popup, () => { state.popup = null; refresh(); });
  const spy = watchSnap(stage, onSnapSettle);

  return { rang, racine, contenu, eveil, area, stage, aside, topbar, popup, popupLayer, chevrons, scroller, spy };
}

/* ══ LE SCROLLSPY EST LE SÉLECTEUR (II.3) ═══════════════════════════════
   🔴 CETTE FONCTION NE REDESSINE RIEN, ET C'EST LA RÈGLE LA PLUS
   IMPORTANTE DU SOCLE (SOCLE.md, « les trois verbes »). Un spy qui
   appellerait `refresh()` se mordrait la queue : le redessin déplace le
   défilement, qui rappelle le spy. Il écrit `state`, touche un attribut,
   et s'arrête là. */
function onSnapSettle(index) {
  /* ⭐ DEUX PROPRIÉTAIRES DU CRAN, ET UN SEUL SPY. Les catalogues surlignent
     leur rail VERTICAL ; Compétences surligne sa molette HORIZONTALE. Le
     socle ne connaît ni l'un ni l'autre : il dit « on s'est posé sur le
     n-ième `[data-snap]` », et c'est tout.
     🔴 Et comme toujours : on écrit `state`, on touche un attribut, on
     s'arrête là. Aucun redessin (SOCLE.md, la troisième ligne). */
  if (surCompetences()) {
    state.cursor = index;
    const crans = frame.topbar.querySelectorAll(".skills-cat");
    crans.forEach((item, i) => item.setAttribute("aria-current", i === index ? "true" : "false"));
    if (crans[index]) keepInView(frame.topbar.querySelectorAll(".skills-catbar")[0], crans[index], "x");
    return;
  }
  if (!catalogueCourant()) return;
  state.cursor = index;
  const rail = frame.aside.querySelectorAll(".catalogue-rail-item");
  rail.forEach((item, i) => item.setAttribute("aria-current", i === index ? "true" : "false"));
  /* Le cran courant revient dans le champ DU RAIL, et de lui seul —
     `keepInView`, jamais `scrollIntoView` (qui déplacerait la fiche avec,
     le défaut §0 seconde moitié). */
  if (rail[index]) keepInView(frame.aside, rail[index], "y");
  lireLesLignesUtiles();
}

/* ══ LES PALIERS DE `Validate` (I.4) ════════════════════════════════════
   Un écran qui ne déclare rien a UN palier : avancer. C'est exactement ce
   que faisait le bouton `Continue` d'avant — donc aucun des neuf autres
   écrans ne ment sur des paliers qu'il n'a pas encore. Class en déclare
   deux (B2.4), et c'est le seul aujourd'hui. */
/* ══ LES TROIS ADAPTATEURS DU PARCOURS ══════════════════════════════════════
   Ils relient un catalogue (`cfg`) aux écrans de `parcours-ecrans.mjs`.

   ⛔ AUCUN NOM D'ÉTAPE ICI. Tout ce qui est propre à une étape passe par des
   crochets FACULTATIFS sur son `cfg` — `guideTexte`, `itemLabel`, `itemCorps`,
   `bilanLignes`. Species les fournira ; l'Inheritance fournira les siens ; ce
   fichier n'apprend jamais leurs noms.

   ⏳ LES REPLIS SONT DES REPLIS, PAS DES CHOIX. Sans crochet, on rend le
   mot du chemin et le panneau de choix existant : ça fonctionne, ce n'est pas
   ce qu'Eric a dessiné, et c'est écrit ici pour que personne ne le prenne pour
   la version finale. */

/** Le mot d'un item quand son écran n'en propose pas : la queue du chemin,
 *  rendue lisible. `species.skillBudget` → « Skill budget ». */
function motDuChemin(chemin) {
  const queue = String(chemin).split(".").pop().replace(/\[\d+\]$/, "");
  const espace = queue.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  return espace.charAt(0).toUpperCase() + espace.slice(1);
}

function itemsDuParcours(cfg) {
  const items = itemsDeLEtape({ decisions: state.decisions, document: state.document, racine: cfg.path });
  /* ⭐ LES LIGNES QUI NE SE CHOISISSENT PAS mais qui DÉPENDENT d'un item —
     Eric, 2026-08-19 : *« granted automatically est une autre ligne, grisée
     tant qu'on n'a pas choisi le lignage ; ensuite le voyant devient vert »*.
     Elles n'ouvrent aucun écran : elles rendent compte. Leur voyant lit la
     signature de CE DONT elles dépendent, jamais la leur — elles n'en ont pas. */
  for (const ligne of cfg.lignesEnPlus || []) {
    items.push({
      path: ligne.path,
      sansChoix: true,
      repondu: true,
      confirme: ligne.depend ? estConfirme(state.document, ligne.depend) : true,
      verrou: null
    });
  }
  return items;
}

/* 🚨 LE GENDARME PAR DÉFAUT — Eric, 2026-08-29, devant l'écran Skill points
   de la classe qui affichait « 3 of 2 points spent » en rouge avec un `Done`
   toujours armé : *« le blocage bouton et le gendarme ne font pas leur boulot,
   à faire idem Species. L'action de blocage est une RÈGLE GÉNÉRALE. »*

   ⚠️ RIEN NE MANQUAIT AU MÉCANISME — `renderGuideSpecifique` désarme déjà le
   `Done` et le `Next`, rougit la porte et fait parler le rouge. Ce qui
   manquait, c'est que l'étape le DÉCLARE : `species-step` était la SEULE des
   huit à porter un `gendarme:`. Un verrou du noyau existait pour la classe
   (le même `skill-budget.overspent`, posé par `build/decisions.mjs` sur tout
   budget captif) et personne ne le lisait.

   ⭐ D'OÙ LE DÉFAUT PARTAGÉ, plutôt que sept recopies : la coquille cherche
   elle-même un plan verrouillé parmi les items de l'étape. Une étape qui veut
   un mot particulier garde son `gendarme:` — le défaut ne ferme aucune porte
   (NORMES : une norme est un défaut, pas un mur).
   ⛔ ET LE MOT VIENT D'UNE SEULE VOIX (`motDuVerrou`, déjà importée ici) :
   Species écrivait sa
   propre formulation du même refus. Deux voix pour un même verrou, c'est une
   divergence qui attend son tour. */
function gendarmeParDefaut(cfg, ctx) {
  for (const item of itemsDuParcours(cfg)) {
    if (item.sansChoix) continue;
    const plan = planAt(ctx.decisions || state.decisions || [], item.path);
    if (!plan || !plan.lock) continue;
    return { mot: motDuVerrou(plan.lock), chemin: item.path };
  }
  return null;
}

function renderParcoursGuide(cfg, ctx) {
  const items = itemsDuParcours(cfg);
  /* 🔴 LOT 191 — LES CHOIX QUE LA PILE NE RÉSOUT PAS, LUS DANS `validate()` :
     ils retiennent le `Done` (donc « settled » ne sort pas) et la bande dit
     pourquoi, avec la sortie. Un Araag en pile SRD lisait « This step is
     settled » — vu en ligne le 09/09, v614. */
  const nonResolus = refsMortsDeLEtape({ violations: state.violations, racine: cfg.path });
  /* Le refus du `Done` a deux moitiés : les items non signés (par leur porte,
     `state.parcoursRefus`) et les choix non résolus (par leur mot, jamais leur
     id). `state.parcoursRefus` est un tableau — même vide — dès que `Done` a
     refusé : c'est ce qui fait sortir la ligne « Not yet ». */
  const motsDuRefus = Array.isArray(state.parcoursRefus)
    ? [
      ...state.parcoursRefus.map((c) => motDe(cfg.itemLabel ? cfg.itemLabel(c, ctx) : motDuChemin(c))),
      ...nonResolus.map((r) => motDUnRecordAbsent(r.id))
    ]
    : [];
  const refus = motsDuRefus.length > 0 ? `Not yet: ${motsDuRefus.join(", ")}.` : null;
  return renderGuideSpecifique({
    racine: cfg.path,
    titre: titreDuParcours(cfg, ctx),
    texte: cfg.guideTexte ? cfg.guideTexte(ctx) : DEFAUT_GUIDE,
    items,
    labelOf: (item) => (cfg.itemLabel ? cfg.itemLabel(item.path, ctx) : motDuChemin(item.path)),
    bilanLabel: cfg.bilanLabel ? (item) => cfg.bilanLabel(item.path, ctx) : null,
    /* Le livre du pied ouvre le LORE de ce que l'écran montre — Eric, 27/08.
       ⭐ La coquille ne le CONNAÎT pas : elle demande à la configuration de
       l'étape, qui seule sait où vit son lore. */
    gendarme: cfg.gendarme ? cfg.gendarme(ctx) : gendarmeParDefaut(cfg, ctx),
    livreDe: cfg.livreDe ? cfg.livreDe(ctx) : null,
    /* La pose de la dalle : une déclaration de l'étape, pas une déduction. */
    poseEnHaut: cfg.poseEnHaut === true,
    /* Le bilan de chaque ligne, et l'état de l'étape : ce sont eux qui font de
       B0 son propre bilan (Eric, 2026-08-19). */
    resumeDe: cfg.resumeItem ? (item) => cfg.resumeItem(item, ctx, applyDecisionAction) : null,
    /* ⚠️ DEUX ÉTATS, PAS UN. `acheve` = plus rien à faire ; `conclu` = le
       joueur est déjà reparti par `Next`. Le pied lit les deux : `Done`,
       puis `Next`, puis plus rien. Les fondre en un seul booléen redonnerait
       le `Next` à quelqu'un qui revient simplement relire. */
    acheve: etapeAchevee({ decisions: state.decisions, document: state.document, racine: cfg.path, violations: state.violations }),
    conclu: estConfirme(state.document, cfg.path),
    manque: motDesChoixNonResolus(nonResolus),
    refus,
    onAction: applyDecisionAction
  });
}

function renderParcoursItem(cfg, ctx) {
  const ouvert = state.parcoursItem;
  const items = itemsDuParcours(cfg);
  const item = items.find((entry) => entry.path === ouvert.path) || { path: ouvert.path };
  return renderItemDalle({
    racine: cfg.path,
    item,
    /* `motDe` : un itemLabel peut rendre un objet {mot, sous} (porte
       résolue) — le titre du sous-écran rouvert affichait « [object
       Object] » (mesuré au banc le 27/08, même racine que la tête du B). */
    titre: motDe(cfg.itemLabel ? cfg.itemLabel(item.path, ctx) : motDuChemin(item.path)),
    corps: cfg.itemCorps ? cfg.itemCorps(item, ctx, applyDecisionAction)
      : cfg.choices(ctx, applyDecisionAction),
    livreDe: cfg.livreDe ? cfg.livreDe(ctx) : null,
    aiguilleur: cfg.itemAiguilleur ? cfg.itemAiguilleur(item.path, ctx) : null,
    onAction: applyDecisionAction
  });
}

function renderParcoursBilan(cfg, ctx) {
  const lignes = cfg.bilanLignes
    ? cfg.bilanLignes(ctx)
    : itemsDuParcours(cfg).map((item) => [
      cfg.itemLabel ? cfg.itemLabel(item.path, ctx) : motDuChemin(item.path),
      item.confirme ? "done" : "not recorded"
    ]);
  return renderBilan({
    racine: cfg.path,
    titre: titreDuParcours(cfg, ctx),
    lignes,
    onAction: applyDecisionAction
  });
}

/** Le titre d'un écran de parcours : le nom du record RETENU, ou le libellé de
 *  l'étape.
 *  ⚠️ TOUTES LES ÉTAPES N'ONT PAS DE RECORD. Identity se REMPLIT, elle ne se
 *  choisit pas : ni `kind`, ni `query`. Un premier jet appelait `recordName`
 *  sans condition et jetait « query is not a function » — l'écran restait
 *  figé sur son contenu précédent pendant que le voyant du belt, lui, passait
 *  au vert. Mesuré dans la page. */
function titreDuParcours(cfg, ctx) {
  if (!cfg.kind || !ctx || typeof ctx.query !== "function") return cfg.label;
  /* ⛔ LOT 191 — `motDuChoix`, jamais l'id : un Araag en pile SRD titrait
     `fh:species:en:araag` (vu en ligne, v614). Il titre « Araag — not in
     this ruleset ». Sans record retenu, le mot est vide et le libellé prend. */
  return motDuChoix(ctx.query, cfg.kind, resolvedRefId(cfg)) || cfg.label;
}

/** L'id du record RETENU pour ce catalogue — lu au carnet, jamais deviné. */
function resolvedRefId(cfg) {
  const plan = (state.decisions || []).find((entry) => entry && entry.path === cfg.path);
  return plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
}

/* 🔴 IL PROMETTAIT UNE ÉTAPE QUI N'EXISTE PLUS. Il finissait par *« — then
   confirm the step »* : c'était la description exacte de la double validation
   qu'Eric a fait sauter le 19/08. Un mode d'emploi qui annonce un geste qu'on
   ne peut plus faire est pire qu'un mode d'emploi absent — le joueur cherche
   le bouton. */
const DEFAUT_GUIDE = "Everything this choice asks of you is listed below. " +
  "Open each one and mark it Done — the step is settled once the last one is.";

/** Le contexte de l'Inheritance — la même paire que sa branche d'origine.
 *  ⚠️ `document` ET `resolved` en plus : Inheritance lit les boosts déjà posés
 *  dans `document.build.choices` (aucun plan ne les republie) et le score final
 *  dans `resolved.abilities`. */
function inheritanceCtx() {
  return {
    decisions: state.decisions, document: state.document, resolved: state.resolved,
    query: state.engine.layers.verbs.query, open: state.inheritanceOpen,
    path: "background", kind: "background", label: "Inheritance"
  };
}

/** L'ÉTAPE 3 EST-ELLE L'INHERITANCE ? Oui quand la pile MONTÉE lève
 *  `fh.inheritance` — c'est-à-dire quand `fh-inheritance-en` a éteint les
 *  quatre arrière-plans du SRD et posé le sien. Non sinon : le cran 3 est
 *  alors `Background`, et son écran est le catalogue (`CATALOGUES.background`).
 *
 *  🔴 LOT 187 — CETTE FONCTION RENDAIT `true` SANS CONDITION
 *  (`INHERITANCE_PARCOURS.parcours`), et c'était le trou : la ceinture lisait
 *  les drapeaux depuis le lot 186 et disait `Background`, la coquille ne les
 *  lisait pas et servait le guide d'Inheritance — vide. Deux voix pour un
 *  même cran. Elle lit maintenant LE MÊME drapeau que `etapes.mjs`, par le
 *  même chemin que la ceinture (`drapeauxMontes`) : `inheritanceMontee` lit la
 *  déclaration `motSi` du cran 3 dans `STEPS` — le drapeau n'est écrit qu'une
 *  fois, dans `etapes.mjs`, et le cran change d'écran quand il change de mot.
 *  ⛔ Pas le nom de la pile : « SRD + Destiny » n'a pas de nom, et un
 *  aiguillage à deux noms l'enverrait dans l'écran mort (leçon du lot 186). */
function parcoursInheritance() { return inheritanceMontee(drapeauxMontes()); }

/** LA RACINE DU PARCOURS DE L'ÉTAPE COURANTE, ou `null` si elle n'en a pas.
 *  ⚠️ DEUX SOURCES, ET C'EST VOULU : les catalogues déclarent la leur
 *  (`cfg.parcours`), l'Inheritance vit à part (elle ne se choisit pas, donc
 *  elle n'a pas de catalogue). Une seule fonction pour les deux évite qu'un
 *  organe en connaisse une et pas l'autre — c'est déjà l'argument du belt. */
/** 🚪 L'ACTION SIGNE-T-ELLE UN ITEM **EMBOÎTÉ** SOUS LE PARCOURS DE L'ÉTAPE ?
 *
 *  ⛔ CE PRÉDICAT EXISTE PARCE QUE DEUX ENDROITS POSAIENT LA MÊME QUESTION DE
 *  TRAVERS, et que la réponse fausse coûtait un bouton mort. Ils écrivaient
 *  `action.racine !== parcoursRacineCourante()`, c'est-à-dire *« la racine
 *  n'est pas celle du parcours de l'étape »* — une phrase qui est VRAIE dès
 *  qu'une étape n'a PAS de parcours, puisque la fonction rend alors `null`.
 *
 *  📏 CE QUE ÇA CASSAIT, MESURÉ À L'ÉCRAN (375 × 812, Identity) : `Done`
 *  marchait — la rangée passait bien à `I changed my mind` / `Next` (le rouge
 *  portait alors ce mot ; `Cancel` depuis le 05/09) — et
 *  **`Next` ne faisait rien, deux clics de suite**. La cause :
 *  `parcoursRacineCourante()` rend `null` sur `concept` *(aucun
 *  `CATALOGUES.concept`, et l'id n'est pas `background`)*, donc
 *  `"concept" !== null` était vrai, donc la branche « B emboîté » prenait la
 *  main, remettait `state.parcoursItem` à `null`, rouvrait la surface et
 *  RENDAIT — le `goToStep(cranVoisin(1))` deux lignes plus bas n'était
 *  jamais atteint.
 *
 *  ⭐ « EMBOÎTÉ » VEUT DIRE **SOUS**, ET LE DÉPÔT LE DIT DÉJÀ : c'est
 *  exactement le test de `oublierSousLaRacine` et de la famille
 *  `parcoursOublier` — `chemin.startsWith(racine + ".")` ou `+ "["`. Le don
 *  d'origine (`background.originFeat[0]`) est sous `background` ; `concept`
 *  n'est sous rien.
 *  ⚠️ ET IL FAUT LES DEUX MOITIÉS : une étape SANS parcours ne peut rien
 *  emboîter, donc `null` répond « non » avant même de comparer les chemins.
 *  ⛔ Une racine étrangère — ni la racine de l'étape, ni sous elle — répond
 *  « non » elle aussi, et le `Next` avance. C'est le défaut le plus sûr : un
 *  bouton qui avance trop se voit, un bouton mort ne se voit pas. */
function racineEmboitee(racine) {
  const etape = parcoursRacineCourante();
  if (etape === null || typeof racine !== "string") return false;
  return racine.startsWith(`${etape}.`) || racine.startsWith(`${etape}[`);
}

function parcoursRacineCourante() {
  const cfg = catalogueCourant();
  if (cfg && cfg.parcours) return cfg.path;
  if (STEPS[state.step].id === "background" && parcoursInheritance()) return INHERITANCE_PARCOURS.path;
  return null;
}

/** LE PARENT D'UN ITEM DE PARCOURS — `null` pour un item de l'étape, et
 *  l'item porteur pour un sous-item d'un B EMBOÎTÉ (lot 77 : le don). Fermer
 *  un sous-écran de Magic Initiate rend son menu, jamais le guide de
 *  l'Inheritance deux crans plus haut. */
function parentDeLItem(ouvert) {
  const racineEtape = parcoursRacineCourante();
  return ouvert && racineEtape && ouvert.racine !== racineEtape
    ? { racine: racineEtape, path: ouvert.racine }
    : null;
}

/** LE PARCOURS D'UN CHAPITRE, s'il en a un — sinon `null`.
 *  ⚠️ `CATALOGUES` NE SUFFIT PAS : l'Inheritance n'y est pas (elle ne se
 *  choisit pas, donc elle n'a pas de catalogue) et son parcours vit à part.
 *  Le belt a besoin des deux, et une seule source pour les deux évite qu'un
 *  chapitre s'allume ici et pas là. */
function parcoursDuChapitre(id) {
  /* LOT 187 — l'arrière-plan du SRD suit le chemin des catalogues juste
     dessous : `CATALOGUES.background` porte `parcours: true`. */
  if (id === "background" && parcoursInheritance()) return INHERITANCE_PARCOURS;
  const cfg = CATALOGUES[id];
  return cfg && cfg.parcours ? cfg : null;
}

const INHERITANCE_PARCOURS = {
  path: "background", kind: "background", label: "Inheritance", parcours: true,
  /* 🔴 COLLÉE EN HAUT — Eric, 2026-09-03, en voyant l'écran centré : *« inheritance
     doit rester collé en haut »*. C'est la SEULE étape du parcours dont le guide
     ne remplit pas la scène : Species et Class valent 492 de contenu et n'ont
     nulle part où se centrer, Inheritance vaut 287 et flottait au milieu.
     ⚖️ Le centrage reste le DÉFAUT ; c'est cette étape qui déclare l'exception. */
  poseEnHaut: true,
  choices: (ctx, act) => renderInheritanceStep(ctx, act),
  /* 🔴 UN ITEM EST UNE CHOSE — Eric, 2026-08-20, après Species et Class.
     📏 CE QUE LE REPLI DONNAIT, MESURÉ DANS LA PAGE : les DEUX items ouvraient
     le MÊME écran, le menu des deux tuiles. Ni les bonus ni le catalogue des
     dons n'étaient atteignables depuis le parcours — le tuilage attendait un
     `inheritanceOpen` que l'item ne pose jamais. C'était le dernier « repli
     assumé » des trois chapitres. */
  itemCorps: (item, ctx, act) => (item.path === "background.boost"
    ? renderBoostGlisse(ctx, act)
    /* ⭐ LES DEUX LANGUES — 2026-08-20. Même organe que les sorts et les
       maîtrises d'arme : des jetons, des récepteurs, un compte. Le genre change
       (`training`), rien d'autre. ⛔ Elles viennent de l'HÉRITAGE, pas de
       l'espèce — déménagement du 18/08, et la formulation « dans l'espèce » a
       resurgi deux fois depuis sans jamais redevenir vraie. */
    : item.path === "background.languages"
      ? renderLanguesGlisse(ctx, act)
    /* 🎫 LE DON D'ORIGINE EST UN CHOIX DE TOKEN — Eric, 2026-08-28 : *« le
       choix des feats ça devient un choix de token »*. La dalle FF de l'item
       porte le glisser ; le F1 d'avant (rail + cartes) est mort au lot 77. */
    : item.path === FEAT_RACINE
      ? renderFeatGlisse(ctx, act)
    : null),
  itemLabel: (chemin, ctx) => (chemin === "background.boost" ? "Ability boosts"
    : chemin === "background.languages" ? "Languages"
    /* 🚪 la porte RÉSOLUE NOMME le don — « Auspicious (fh) » T3, *origin
       feat* en T1 italique dessous : la loi de la porte, comme le lignage. */
    : chemin === FEAT_RACINE ? featPorteLabel(ctx) : chemin),
  itemAiguilleur: (chemin) => (chemin === FEAT_RACINE
    ? "Tap a feat to read what it grants — drag it into the slot to choose. Leaving this open marks nothing — only Done records the choice."
    : null),
  /* le livre ne s'allume que sur l'écran du don — les autres items n'ont pas
     encore de lore à ouvrir, et un livre muet reste éteint */
  livreDe: (ctx) => (state.parcoursItem && state.parcoursItem.path === FEAT_RACINE
    ? livreDuDon(ctx)
    : null)
};

/* ══ LE B EMBOÎTÉ DU DON — lot 77 ═══════════════════════════════════════════
   Eric, 2026-08-28 : *« remoule magic initiate au format standard choix de
   spells comme ailleurs — tu peux le construire comme un species complexe »* ·
   *« le mouler sur un B standard »*.

   ⭐ C'EST LE MOULE DU PARCOURS, APPLIQUÉ À UNE RACINE D'ITEM. Rien de neuf
   n'est dessiné : `renderGuideSpecifique` rend le menu (portes, voyants, loi
   de la porte, aiguilleur, pied), `itemsDeLEtape` liste les sous-décisions que
   le moteur publie sous `background.originFeat[0]` (.list, puis .cantrips et
   .prepared quand la liste est choisie), et les sous-écrans passent par
   `renderParcoursItem` avec CE cfg. Un don sans branches ne publie rien : il
   ne voit jamais ce menu.

   ⚠️ LES PORTES DE SORTS N'APPARAISSENT QU'APRÈS LE CHOIX DE LA LISTE — c'est
   le moteur qui le dit (featSpellPlans : « on ne demande pas de choisir un
   sort avant de savoir dans quel livre le prendre »), et le menu grandit avec
   le carnet, comme partout. */
const FEAT_RACINE = RACINE_DON_ARRIERE_PLAN;

/** La porte du guide de l'Inheritance : le nom du don posé, ou la question. */
function featPorteLabel(ctx) {
  const plan = (state.decisions || []).find((entry) => entry && entry.path === FEAT_RACINE);
  const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
  const nom = id && ctx && typeof ctx.query === "function" ? motDuChoix(ctx.query, "feat", id) : null;
  return nom ? { mot: nom, sous: "origin feat" } : "Origin feat";
}

/** Le lore que le LIVRE ouvre sur les écrans du don : le texte du don POSÉ
 *  (blurb du record, via featInfo) — « le livre ouvre le lore de ce que
 *  l'écran montre ». Rien de posé → null, et le livre reste éteint (un organe
 *  muet doit avoir l'air muet). Eric, 2026-08-28 : « Livre pas câblé. » */
function livreDuDon(ctx, racine = FEAT_RACINE) {
  const plan = (state.decisions || []).find((entry) => entry && entry.path === racine);
  const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
  if (!id || !ctx || typeof ctx.query !== "function") return null;
  const info = featInfo(ctx.query, id);
  return info ? { titre: info.titre, texte: info.texte } : null;
}

/* 🧬 LOT 364 — LE B EMBOÎTÉ, FABRIQUÉ PAR RACINE. Le don d'origine a deux détenteurs
   (l'arrière-plan, et l'espèce qui déclare Versatile) : c'est LE MÊME cfg, dont la
   racine est un paramètre — un organe, deux lieux (ARCHI 35). Un cfg par racine, créé
   une fois : le parcours compare les cfg par identité. */
/* 🎒 LOT 401 — le geste, et ce que le vivier ne montre plus parce qu'on l'a déjà. */
function aiguilleurDesMaitrises(ctx, chemin) {
  const deja = motDesAcquis(ctx, chemin, planSlots((ctx && ctx.decisions) || [], chemin));
  return deja ? `Tap a skill or tool to read it, drag one into each slot. ${deja} Only Done records the choice.`
    : "Tap a skill or tool to read it — drag one into each slot. Leaving this open marks nothing — only Done records the choice.";
}
const PARCOURS_DES_DONS = new Map();
function parcoursDuDon(racine) {
  if (!PARCOURS_DES_DONS.has(racine)) PARCOURS_DES_DONS.set(racine, fabriquerLeParcoursDuDon(racine));
  return PARCOURS_DES_DONS.get(racine);
}
const fabriquerLeParcoursDuDon = (racine) => ({
  path: racine, kind: "feat", label: "Origin feat", parcours: true,
  /* Le don d'origine est un sous-écran d'Inheritance : il prend la pose de son
     étape, sinon la dalle sauterait du haut au milieu en changeant d'écran. */
  poseEnHaut: true,
  livreDe: (ctx) => livreDuDon(ctx, racine),
  /* 🔵 L'AIGUILLEUR DIT LE GESTE DE CHAQUE SOUS-ÉCRAN — Eric, 2026-08-28 :
     « Texte aiguilleur plus précis. » Le socle de prévention reste ; la
     première phrase nomme ce qu'on fait ICI. */
  itemAiguilleur: (chemin, ctx) => (chemin === `${racine}.list`
    ? "Drop the class whose spell list this feat draws from. Leaving this open marks nothing — only Done records the choice."
    : chemin === `${racine}.cantrips`
      ? "Tap a spell to read it — drag a cantrip into each slot. Leaving this open marks nothing — only Done records the choice."
    : chemin === `${racine}.prepared`
      ? "Tap a spell to read it — drag your level 1 spell into the slot. Leaving this open marks nothing — only Done records the choice."
    /* 🎯 LOT 364 — les maîtrises de Skilled (compétences ou outils) */
    : chemin === `${racine}.proficiencies`
      ? aiguilleurDesMaitrises(ctx, chemin)
    /* 🧬 LOT 373 — la caractéristique d'incantation (Magic Initiate) */
    : chemin === `${racine}.ability`
      ? "Drag the ability this feat's spells use into the slot. Leaving this open marks nothing — only Done records the choice."
    : null),
  itemCorps: (item, ctx, act) => (item.path === `${racine}.list`
    ? renderFeatListeGlisse(ctx, act, item.path)
    : item.path === `${racine}.proficiencies`
      ? renderFeatMaitrisesGlisse(ctx, act, item.path)
      : item.path === `${racine}.ability`
        ? renderCaracteristiqueGlisse(ctx, act, item.path, { titre: null })
        : renderFeatSortsGlisse(ctx, act, item.path)),
  itemLabel: (chemin, ctx) => {
    if (chemin === `${racine}.list`) {
      const plan = (state.decisions || []).find((entry) => entry && entry.path === chemin);
      const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
      const nom = id && ctx && typeof ctx.query === "function" ? motDuChoix(ctx.query, "class", id) : null;
      return nom ? { mot: nom, sous: "spell list" } : "Spell list";
    }
    /* 🧬 LOT 373 — la loi de la porte : la question, puis la réponse (« Wisdom »). */
    if (chemin === `${racine}.ability`) {
      const nom = caracPosee(state.decisions || [], chemin);
      return nom ? { mot: nom, sous: "spellcasting ability" } : featSousLabel(chemin) || chemin;
    }
    return featSousLabel(chemin) || chemin;
  }
});

/** Les deux langues offertes par l'Héritage, au glisser.
 *  ⛔ AUCUN NOM FABRIQUÉ : le libellé d'un jeton est le `name` du record de
 *  training, et une langue porte le nom de son PEUPLE — `Elf`, jamais
 *  « elvish ». C'est la couche qui le dit, pas cet écran. */
function renderLanguesGlisse(ctx, act) {
  const plan = planAt(ctx.decisions || [], "background.languages");
  if (!plan) return null;
  const nom = (id) => motDuChoix(ctx.query, "training", id);
  return renderChoixGlisses({
    plan, slots: planSlots(ctx.decisions || [], "background.languages"),
    titre: "Languages", mot: "Language",
    refKind: "training", labelOf: nom, onAction: act,
    consigne: `${plan.answered} of ${plan.expected} chosen — your Inheritance grants two, at no cost.`
  });
}

/* ⏳ LES TEXTES DU TUTORIEL SONT DES BROUILLONS — les miens, pas ceux d'Eric,
   et écrits en anglais comme tout le builder alors que sa spec est en
   français. Ils vivent ICI, à un seul endroit, et se corrigent ici. */
const TUTO_GENERAL = {
  titre: "Welcome",
  chapo: "This is where your character gets made — one decision at a time, in the order the decisions matter.",
  points: [
    "Eight steps. Each one settles a single part of the sheet, and nothing else.",
    "A step's number turns green once it is settled. That is your cue to move on.",
    "Sheet, at the far right, shows everything you have so far — at any moment."
  ],
  chute: "You can reopen this whenever you like: the small ? in the corner of a panel brings it back."
};

/* ══ LES GUIDES — l'aide OPTIONNELLE du `?` (NORMES §7, popup parchemin) ════
   🔴 UN GUIDE PAR ÉTAPE, DANS UNE SEULE TABLE. C'est ce que §7 sort
   expressément du standby — Eric, 26/08 : *« le point d'entrée au guide `?`
   doit être fait par contre »*, et le §7 précise : *« le popup-parchemin porté
   aux étapes qui ne l'ont pas encore »*.

   📏 CE QUI EXISTAIT AVANT CETTE TABLE, MESURÉ AU NAVIGATEUR À 360 : le `?`
   ouvrait un vrai guide sur **ZÉRO écran sur dix**. Le code n'en câblait qu'un
   (l'Équipement), et l'Équipement — seul écran sans dalle depuis le virage B3
   du 23/08 — ne portait **aucun `?`**. La seule aide existante était donc
   injoignable, et les neuf autres `?` ne faisaient rien du tout : ils
   rallumaient deux préférences de tutoriel qu'aucun de ces écrans ne rend.
   ⭐ ⛔ « Un `?` qui n'ouvre rien apprend à ne plus le regarder » (§7) — c'est
   exactement l'état qu'on avait, sur neuf écrans.

   ⛔ LA TABLE EST LA CLEF DU BORNAGE : une étape absente d'ici n'a pas de
   guide, donc elle n'a PAS de `?` (voir `renderCard`). C'est la seule façon
   d'empêcher un `?` orphelin de renaître — le bornage ne se surveille pas, il
   se rend impossible.

   ⏳ LES TEXTES SONT DES BROUILLONS — les miens, pas ceux d'Eric, comme
   `TUTO_GENERAL` juste au-dessus. Ils vivent ICI, à un seul endroit, et se
   corrigent ici. Ils sont écrits sur ce que les écrans FONT, relevé au
   navigateur, pas sur ce que je croyais qu'ils faisaient.

   ⚠️ UN GUIDE EST OPTIONNEL, DONC IL NE RÉCLAME RIEN (§7) : pas d'impératif
   qui commande, pas de mise en garde. Ce qui EXIGE une réponse est un
   aiguilleur, ce qui DIT L'ERREUR est un gendarme — deux autres organes, tous
   deux en standby. ⛔ Ne pas glisser l'une de ces deux voix dans cette table. */
const GUIDES = {
  /* 🔄 LOT 350 — DEUX PHRASES ÉTAIENT DEVENUES FAUSSES, relevé sur l'écran refait le
     29/09 : `Rules` ne choisit plus rien (R le LIT, `Layers` le règle), et l'export de
     Sheet s'appelle `Save character`. ⭐ Ce guide ne se lit plus que depuis les rangs
     B du Menu : R n'a pas de `?` (`guideDeLEtape`). Brouillon, comme les autres. */
  universe: {
    titre: "Menu",
    texte:
      "The menu holds what frames the whole character, not the character itself.\n" +
      "Layers picks the layer stack: SRD alone, or SRD plus Fate's Hand; the menu shows it under Rules.\n" +
      "Tutorials can be switched off in Display, and switched back on in the same place.\n" +
      "The character is kept in this browser; Save character, on the sheet, keeps a copy."
  },
  concept: {
    titre: "Identity",
    texte:
      "Identity settles who the character is. None of it touches the rules.\n" +
      "Only the name is really asked of you — gender and alignment can wait.\n" +
      "Nothing here is final: you can come back to this step at any time."
  },
  /* ⚠️ CES DEUX TUTORIELS ONT ÉTÉ PÉRIMÉS PAR UN RENOMMAGE (2026-09-05) : ils
     disaient encore « I changed my mind » quand le bouton s'appelait déjà
     `Cancel` depuis le lot du même jour. Le lot qui a renommé n'a touché que
     `parcours-ecrans.mjs` — le texte qui NOMME le bouton vivait ici.
     ➡️ La règle : `ui/builder/NORMES.md` § 6 pré bis, « l'aiguilleur et le
     tutoriel disent la même étape ». ⛔ Elle n'est pas recopiée ici. */
  species: {
    titre: "Species",
    texte:
      "The rail on the left lists the species; the panel shows one at a time.\n" +
      "What the species grants on its own is displayed as it is — nothing to settle there.\n" +
      "What it asks of you is listed as openable lines: open each one and mark it Done.\n" +
      "Cancel releases the species and gives the rail back."
  },
  /* ⚖️ LOT 187 — ce texte vaut sous `fh.inheritance` ; sans lui, c'est
     `GUIDE_BACKGROUND_SRD` que `guideDeLEtape` sert. */
  background: {
    titre: "Inheritance",
    texte:
      "Inheritance is what the character carries from where they come from.\n" +
      "Three lines ask something of you: ability boosts, languages, and an origin feat.\n" +
      "The origin feat opens its own catalogue, one feat card at a time.\n" +
      "Done tells you what is still missing rather than going grey on you."
  },
  destiny: {
    titre: "Destiny",
    texte:
      "A card is drawn for you. It carries an impact, a meaning, a power and a vibration.\n" +
      "Draw again is unlimited — nothing is spent by looking further.\n" +
      "Choose yourself picks a card instead of drawing one."
  },
  class: {
    titre: "Class",
    texte:
      "The rail on the left lists the classes; the panel shows one at a time.\n" +
      "What the class grants at level 1 is displayed as it is — nothing to settle there.\n" +
      "What it asks of you is listed as openable lines: open each one and mark it Done.\n" +
      "Cancel releases the class and gives the rail back."
  },
  complete: {
    titre: "Level up",
    texte:
      "This is the summary of the level you are taking, and its first step.\n" +
      "What changes opens what the level brings on its own: read it, and Done says you have seen it.\n" +
      "Each line under it is a choice. It opens the step where it is made, and Done brings you back here.\n" +
      "Under Optional is what this level allows and never asks for.\n" +
      "Confirm sends the level to the sheet. Cancel, Sheet or Menu give the level back, after asking."
  },
  /* 🔴 RÉÉCRIT LE 2026-09-05, POUR DEUX RAISONS QUI N'EN FONT QU'UNE.
     ⑴ Il citait `INFO`, un panneau qui n'existe plus : le livre mène désormais
     au chapitre `ability-scores` de FH WEB. Une consigne qui nomme un organe
     retiré n'est pas seulement inutile — elle envoie le joueur chercher.
     ⑵ Eric, le même jour : *« le `?` est un tutoriel plus verbeux, plus
     agréable à lire, que l'aiguilleur »*. L'aiguilleur de cet écran tient en
     une phrase qui POINTE (« Pick one of the methods below to begin ») ; le
     tutoriel a le droit de RESPIRER, et c'est ce qui les distingue.
     ⑶ 06/09 — IL RECUEILLE LES DEUX RÈGLES DE `FREE`. Sa page a perdu son
     aiguilleur (le budget du 4 × 4 ne l'admet pas, NORMES §7.12), et cet
     aiguilleur était le SEUL endroit du produit qui écrive *« take any value, as
     often as you like; the pool never runs out »* et *« drop another on top to
     replace it »*. ⛔ Le sélecteur ne rend que les libellés — vérifié, pas supposé —
     et le chapitre FH Web ne décrit que le 3d6 × 10. Sans cette ligne-ci, la règle
     n'était écrite NULLE PART.
     ⑷ 06/09 au soir, lot 168 — ET IL RECUEILLE LE GESTE QUI MANQUAIT ENCORE. Le
     `blurb` de `FREE` a été ramené à sa première phrase (l'architecte, en son nom :
     *« on ne réduit jamais une police, on raccourcit le texte »*), ce qui a retiré
     de la SOURCE le seul *« drag a die off to discard it »* du produit. ⚠️ Et il
     n'était déjà lisible NULLE PART : cette ligne-ci ne portait que le
     recouvrement. Une phrase qu'on raccourcit ailleurs se rattrape ICI, sinon
     raccourcir devient supprimer sans le dire. */
  abilities: {
    titre: "Abilities",
    texte:
      "Six numbers decide what your character is naturally good at — and here, you roll for them.\n" +
      "Start by choosing how they are found. That one choice shapes the rest of the step, so it comes first.\n" +
      "Fate's Hand rolls 3d6 ten times and keeps your best six, with a floor at each end: your highest is never under 14, your lowest is always 8. Array hands you the same six numbers every time. Four dice is the most generous, and the least fair. Free lets you place any value you like, as often as you like — its pool never runs out; drag a die off to discard it, and drop another on top to replace it.\n" +
      "The book, bottom left, opens the full rules on FH Web — including what separates the methods, measured rather than argued.\n" +
      "Once a method is picked you assign the values yourself, one at a time, and nothing is locked: the six only become the character's when the step is settled."
  },
  skills: {
    titre: "Skills",
    texte:
      "Skills are bought from a pool, and the counter above the list says what is left.\n" +
      "Three tiers, in this order: Novice, then Adept, then Expert.\n" +
      "A skill already granted by species or class is shown as placed — it costs nothing.\n" +
      "Nothing is locked: a point taken back returns to the pool."
  },
  equipment: {
    titre: "Gear",
    texte:
      "Gear shows what your character wears: drag a worn item onto the send collector, then Send it where the list says.\n" +
      "Backpack opens the bag. Wares opens the catalogue: turn the two wheels, tap an item for its card, " +
      "drag it onto a target to act at once.\n" +
      "The tally gathers purchases; BUY pays once for everything."
  },
  review: {
    titre: "Sheet",
    texte:
      /* 🃏 LOT 395 — le guide suit le hub : il est lu depuis `List` (le `?` vit dans la carte d'avant). */
      "Sheet shows the character sheet as it will look in play — a mock-up for now — with four doors below.\n" +
      "List shows every number the engine has derived, then Build steps: a line that still misses something says so, and leads back to its step.\n" +
      "This is your character sheet, ready to play. Manage opens its anvil, where Level up is; Live opens the sheet full size; Export takes it out as HTML."
  }
};

/** Le guide du cran 3 quand la pile ne lève pas `fh.inheritance` — lot 187.
 *  ⏳ Brouillon, le mien : il dit ce que l'écran FAIT, relevé au navigateur. */
const GUIDE_BACKGROUND_SRD = {
  titre: "Background",
  texte:
    "The rail on the left lists the backgrounds the mounted rules carry; the panel shows one at a time.\n" +
    "Each card says what it grants: two skills, a tool, an origin feat, and the three abilities you may raise.\n" +
    "Choose opens the lines that background still asks of you — the ability boosts, and a tool when it lets you pick one.\n" +
    "Its starting kit or gold is settled later, at the Equipment step."
};

/** Le guide de l'étape COURANTE, ou `null` si elle n'en a pas.
 *  🔴 C'EST LE SEUL LECTEUR DE `GUIDES`, et les deux organes du `?` — celui
 *  qui l'OUVRE (`tutoRouvrir`) et celui qui le POSE (`renderCard`) — passent
 *  tous les deux par lui. Deux lectures séparées auraient pu diverger : un
 *  écran aurait porté un `?` que l'action refusait d'ouvrir, ou l'inverse, et
 *  rien n'aurait crié. */
function guideDeLEtape() {
  const etape = STEPS[state.step] ? STEPS[state.step].id : null;
  /* ⚖️ LOT 350 — PAS DE `?` SUR R. Eric, 29/09, à la question « le pied actuel de R
     (le livre FH Web, le `?`) : gardés, seulement le `?`, ou aucun ? » : *« pas de
     livre ni de ? dans l'étape Menu »*. ⛔ La réponse ne vaut QUE pour sa question —
     le pied de R : les rangs B du Menu (Display, Layers, My characters) gardent le
     leur, leurs lots décideront. ⭐ C'est ICI, au seul lecteur de `GUIDES`, que ça se
     dit : l'organe qui POSE le `?` et celui qui l'OUVRE ne peuvent pas diverger. */
  if (etape === "universe" && state.palier < 2) return null;
  /* LOT 187 — le `?` du cran 3 suit le même signal que son écran : sans
     `fh.inheritance`, il parle des arrière-plans du SRD, pas de l'Inheritance
     (NORMES § 6 pré bis : l'aiguilleur et le tutoriel disent la même étape). */
  const guide = etape === "background" && state.engine && !parcoursInheritance()
    ? GUIDE_BACKGROUND_SRD
    : (etape ? GUIDES[etape] : null);
  return guide ? { etape, titre: guide.titre, texte: guide.texte } : null;
}

const TUTO_IDENTITY = {
  titre: "Identity",
  chapo: "Start with who they are. None of this touches the rules — it is the person the rest of the sheet will belong to.",
  points: [
    "A name, a gender, an alignment. Only the name is really asked of you; the other two can wait.",
    "A Rules or Lore button opens the matching chapter, and drops you back exactly where you left off.",
    "Narrative creation is optional: it brings in an assistant that builds the character alongside you."
  ]
};

/** Les étapes dont le `Done` VAUT signature — voir `pressDone`. */
/* 🔒 LOT 171 — Skills se signe sur `Done` (Eric, 07/09 : *« Done on valide, la phrase
   verte, le belt vert. Next on part »*) : même geste que Identity. */
const SIGNE_SUR_DONE = new Set(["concept", "skills"]);

const IDENTITY_PARCOURS = {
  path: "concept", kind: null, label: "Identity",
  bilanLignes: () => {
    const doc = state.document || {};
    return [
      ["Name", doc.name || "—"],
      ["Gender", doc.gender || "—"],
      ["Alignment", doc.alignment || "—"]
    ];
  }
};

function currentGate(palier = state.palier) {
  /* ⭐ UNE DALLE D'ITEM PASSE AVANT TOUT LE RESTE (2026-08-19), et sa porte est
     TOUJOURS prête : *« il faut faire done pour valider un item »* — un `DONE`
     grisé n'aurait rien à valider et ne dirait pas pourquoi. Le refus, lui,
     vit au guide, où il peut NOMMER ce qui manque.
     ⛔ `next: "item"` n'est ni un palier ni une étape : c'est le quatrième
     mouvement, celui qui referme le cran le plus intérieur. */
  if (state.parcoursItem) return { exists: true, ready: true, action: null, next: "item" };
  const cfg = catalogueCourant();
  if (cfg) {
    const trois = typeof cfg.palier3 === "function" ? cfg.palier3(state.decisions) : null;
    return catalogueValidate({ ...catalogueCtx(cfg), palier }, cfg.palier2(state.decisions), trois);
  }
  /* B8 — rien n'est obligatoire sur Equipment : la porte est toujours prête. */
  if (STEPS[state.step].id === "equipment" && state.engine) return equipmentValidate();
  /* B9 — Review est la destination : pas de pas suivant, donc pas de palier. */
  if (STEPS[state.step].id === "review") return reviewValidate();
  /* B4 — sur Inheritance, `Validate` FERME le panneau ouvert, ou avance
     quand les deux cercles sont cochés. */
  if (STEPS[state.step].id === "background" && state.engine) {
    return inheritanceValidate({ decisions: state.decisions, open: state.inheritanceOpen });
  }
  /* B5 — sur Abilities, `Validate` JETTE au premier palier, puis avance. */
  if (STEPS[state.step].id === "abilities" && state.engine) {
    return abilitiesValidate({
      document: state.document, method: state.abilityMethod, rollBatch: state.abilityRoll,
      bilan: state.abilityBilan
    });
  }
  /* B7.3d — sur Compétences, `Validate` s'illumine quand le compte est bon. */
  /* 🚪 LE SOUS-ÉCRAN DU MENU (lot 136) — `Done` REMONTE d'un rang, il ne
     pousse pas à l'étape suivante. ⛔ Sans cette clause, la porte retombait
     sur le défaut « avancer d'une étape » et le `Done` de Display aurait
     projeté le joueur sur Identity depuis un écran de réglage. */
  if (STEPS[state.step].id === "universe" && state.palier >= 2) {
    return { exists: true, ready: true, action: null, next: "remonter" };
  }
  if (surCompetences()) return skillsValidate(skillsCtx());
  /* B6.1e — sur Destiny en mode « draw », `Validate` s'allume quand la carte
     est retournée, et c'est LUI qui l'acte (B6.2). */
  if (STEPS[state.step].id === "destiny" && state.engine) {
    return destinyValidate({ drawnId: state.destinyDraw, face: state.destinyFace });
  }
  return { exists: true, ready: state.step < REVIEW_INDEX, action: null, next: "step" };
}

/* ⭐ `pressValidate` S'APPELLE `pressDone` DEPUIS LE LOT 80, et ce n'est pas
   cosmétique : le bouton qu'il servait n'existe plus. Un nom qui promet un
   `Validate` à l'écran ferait chercher longtemps.
   📌 Ce qui GARDE son nom, ce sont les PORTES (`currentGate`,
   `abilitiesValidate`, `skillsValidate`…). Elles n'ont jamais nommé le
   bouton : elles nomment le fait de VALIDER un palier, qui est toujours ce
   qu'elles font. Les renommer aurait été une churn de sept fichiers pour
   renommer un concept qui n'a pas changé. */
/** FERMER LE PANNEAU D'UN CATALOGUE QUI EST UN ITEM — et le SIGNER.
 *
 *  ⭐ `Choose` sur une fiche de don vaut le `Done` de l'item, et c'est la
 *  « même logique que species » qu'Eric demande : là-bas aussi, choisir la
 *  fiche EST le geste qui acte. Sans cette signature, le voyant du guide reste
 *  éteint sur un don pourtant posé.
 *  🔴 ET C'EST CETTE SIGNATURE QUI ALLUME LE RESTE — Eric, 2026-08-20 : *« quand
 *  la pastille bonus et la pastille feat est verte, [je veux] un petit prompt
 *  vert et un Next à la place du Done »*. Le pied à trois états existe déjà et
 *  il est générique ; il ne lui manquait QUE ce `confirm`. Un seul défaut, deux
 *  symptômes — la pastille éteinte et le `Done` qui s'éternise.
 *  ⚠️ La signature passe par le MÊME écrivain que partout (`confirm`), et elle
 *  est idempotente : rouvrir le catalogue pour changer d'avis ne la double pas.
 *  📌 Extraite en fonction le 2026-08-20 : deux chemins y mènent désormais — le
 *  palier terminal et l'absence de palier. Recopier le corps aurait fait deux
 *  fermetures dont une seule signerait. */
function fermerLePanneau() {
  state.inheritanceOpen = null;
  state.palier = 1;
  openSurface();
}

function pressDone() {
  /* 🔴 LE `CHOOSE` DE DESTINY NE SORT PAS DE L'ÉTAPE — croquis « B2 » d'Eric
     (2026-08-30) : il mène à l'écran final, celui-là même où aboutit le
     tirage. Ailleurs `CHOOSE` valide et avance ; ici l'étape a un temps de
     plus, et sauter par-dessus priverait le joueur de sa carte en grand.
     ⭐ ET C'EST ICI QU'ON L'ÉCRIT, PAS DANS `ficheChoose` : le garde 18 le
     dit — la fiche pose le curseur puis PASSE LA MAIN au propriétaire des
     paliers. Deux propriétaires d'une même porte, c'est deux vérités.
     ⚠️ ET AVANT `gate.ready`, PAS APRÈS : mesuré au banc le 30/08 — la porte
     du catalogue est ÉTEINTE sur Destiny (aucun plan ne publie les arcanes,
     donc rien à compter), et le `return` d'en dessous avalait le clic. Le
     `CHOOSE` était allumé, câblé, et ne faisait rien. Ce geste-ci n'a pas
     besoin de la porte : il ne valide pas l'étape, il ouvre son dernier
     temps. */
  if (STEPS[state.step].id === "destiny" && state.destinyMode === "choice" && state.engine) {
    const vue = arcanaCatalog()[state.cursor];
    if (vue) {
      state.destinyDraw = vue.id;
      state.destinyFace = "up";
      state.destinyPhase = "final";
      state.destinyMode = "draw";  // referme le rail : on n'est plus au catalogue
      /* 🔴 LE RANG, ET C'EST LUI QUI DIT OÙ REVIENT `Cancel` — Eric,
         2026-09-03 : *« en SB2 : I changed my mind dans le FF revient à B2 »*.
         ✍️ 30/09, lot 369 : citation gardée ; le titre nommait ce bouton par
         son mot d'avant le 05/09 (NORMES « DEUX MOTS, PAS TROIS »).
         ⭐ CE N'EST PAS UN HISTORIQUE : on n'empile pas d'où on vient, on NOMME
         le rang où l'écran est rendu. `SB2` est le FF ouvert depuis le
         catalogue ; le tirage, lui, ne passe jamais par là et garde son
         effacement. Un rang se lit, il ne se remonte pas. */
      state.destinyRang = "SB2";
      state.palier = 1;
      refresh();
      return;
    }
  }
  /* 🔴 CES DEUX LIGNES VIVENT AU NIVEAU DE LA FONCTION, PAS DANS LE BLOC
     DESTINY — et ça a coûté deux jours de builder mort (lot 115, 2026-09-02).
     Le commit du 30/08 (`d0d3af6`) qui a posé le bloc ci-dessus a descendu
     son accolade fermante SOUS `const gate`, donc `gate` n'existait que pour
     Destiny : sur toute autre étape, `if (gate.action)` jetait
     `ReferenceError: gate is not defined`. Chaque `Done` et chaque `Choose`
     du builder ne faisait plus rien, en production de v417 à v424.
     ⛔ 1536 tests verts n'ont rien vu : ce fichier n'est jamais EXÉCUTÉ par
     la suite, seulement lu ; et le garde des orphelins (viseur-tambour §B)
     annonce lui-même ce silence — « une liaison de bloc lue hors de son
     bloc : le fichier entier fait portée ici ». Le garde qui ferme ce trou
     est `tests/portee-de-bloc.test.mjs`. */
  const gate = currentGate();
  if (!gate.ready) return;
  /* L'ACTION D'ABORD, LE PALIER ENSUITE : `applyDecisionAction` appelle
     `rebuild()` puis `refresh()`, donc le carnet est à jour AVANT que le
     palier suivant ne le lise. */
  if (gate.action) applyDecisionAction(gate.action);
  /* B4.4, étape 2 — « toutes les fenêtres intermédiaires disparaissent ».
     Fermer n'est ni un palier ni une étape : c'est le troisième mouvement de
     `Validate`, et il n'existe que sur cet écran. */
  /* L'ITEM SE SIGNE ICI, ET SEULEMENT ICI. `pressBack` le referme sans rien
     écrire ; `DONE` écrit la signature PUIS referme. Les deux gestes mènent au
     même écran et ne laissent pas le même document — c'est toute la règle. */
  if (gate.next === "item") {
    const ouvert = state.parcoursItem;
    /* ⛔ UN B EMBOÎTÉ NE SE SIGNE PAS À MOITIÉ — le même refus-qui-nomme que
       le Done du guide (lot 77 : le don à branches).
       🔴 BORNÉ À LA RACINE EMBOÎTÉE, ET C'EST UNE RÉGRESSION PAYÉE (lot 78,
       vue par Eric en prod : « le Done de Ability boosts ne fonctionne
       pas ») : écrit sur « l'item a des sous-plans », le refus attrapait
       AUSSI les sous-plans de CONTENU — `background.boost.str`,
       `species.skillBudget.survival` — qui ne portent jamais de signature
       propre : le Done refusait pour toujours. Seuls les enfants d'un B
       EMBOÎTÉ se signent un à un, et l'emboîtement est DÉCLARÉ
       (`parcoursDuDon`, lot 364 : toute racine de don) — le refus ne lit que lui. */
    const refusItem = ouvert && estRacineDeDon(ouvert.path) ? refusDuDone({
      decisions: state.decisions, document: state.document, racine: ouvert.path, violations: state.violations
    }) : null;
    if (refusItem) { state.parcoursRefus = refusItem.manquants; refresh(); return; }
    /* 🚪 UN SOUS-ITEM REMONTE À SON B EMBOÎTÉ, pas au guide de l'étape — c'est
       le `parent` qui fait tenir le species complexe dans la même machinerie. */
    state.parcoursItem = parentDeLItem(ouvert);
    if (ouvert && state.docWriters && state.document) {
      try {
        state.document = state.docWriters.confirm({ document: state.document, path: ouvert.path });
      } catch (error) {
        /* ⛔ UN REFUS D'ÉCRITURE NE SE MANGE PAS. Il remonte dans le carnet des
           champs, comme ceux de `rename`, au lieu de laisser le joueur croire
           qu'il a validé. */
        state.fieldErrors = { ...state.fieldErrors, parcours: motDuRefus(error, null, "parcours") };
      }
    }
    openSurface();
    return;
  }
  /* ⭐ CERTAINES ÉTAPES SE SIGNENT EN AVANÇANT (Eric, 2026-08-19) : *« Done →
     clic Identity dans le belt, le rond 1 se remplit de vert »*. Elles n'ont ni
     catalogue ni items — elles se REMPLISSENT — donc leur `Done` est à la fois
     la signature et le pas suivant.
     ⏳ La liste est explicite, et c'est voulu : une étape y entre quand son
     écran a été dessiné, jamais par défaut. Un voyant vert sur un écran qui
     n'a pas encore de bilan mentirait. */
  if (SIGNE_SUR_DONE.has(STEPS[state.step].id) && state.docWriters && state.document) {
    const racine = STEPS[state.step].id;
    if (!estConfirme(state.document, racine)) {
      state.document = state.docWriters.confirm({ document: state.document, path: racine });
      /* ON NE PASSE PAS À L'ÉTAPE SUIVANTE DU MÊME GESTE : le bilan doit
         s'afficher, sinon le joueur ne voit jamais ce qu'il vient de valider. */
      openSurface();
      return;
    }
  }
  /* 🏁 `Done` SUR LA PAGE D'UNE MÉTHODE MÈNE AU BILAN, PAS À SKILLS — Eric, 06/09 :
     *« quand j'appuie sur Done, je suis directement envoyé dans Skills ; j'aimerais
     qu'on remonte en R avec les résultats »*. La racine devient R2, le bilan ; c'est
     son `Next` (la même porte, `next: "step"`) qui avance. */
  if (gate.next === "bilan") {
    state.abilityBilan = true;
    state.palier = 1;
    /* 🌱 LATE BLOOMER — LE DÉCLENCHEUR PART AU PERSONNAGE ICI, ET NULLE PART
       AILLEURS (lot 169). C'est le même instant que la signature juste dessous,
       et pour la même raison : le bilan EST le moment où les six scores sont
       arrêtés, donc le moment où « le plancher haut a dû intervenir » cesse
       d'être un état d'écran pour devenir un fait du personnage.
       ⛔ ET IL SE LÈVE AVEC LA SIGNATURE : `leverLaSignatureDAbilities` l'efface,
       de sorte qu'un lot jeté ou une méthode changée ne laissent jamais derrière
       eux un trait que plus aucun dé ne justifie. Un seul écrivain, deux gestes
       symétriques. */
    poserLeTraitTardif();
    /* 🟢 ET L'ÉTAPE SE SIGNE ICI — Eric, 06/09 : *« la pastille verte du belt n'est
       pas allumée, pourquoi, pourtant on a complété le chapitre »*. La ceinture lit
       `estConfirme(document, "abilities")` ; rien ne signait Abilities. Le bilan
       EST le moment où les six scores sont arrêtés : on signe. `Cancel` sur le
       bilan, jeter le lot ou changer de méthode lèvent la signature (`revoke`) —
       une étape dont les scores peuvent encore bouger n'est pas complète. */
    if (state.docWriters && state.document && !estConfirme(state.document, "abilities")) {
      state.document = state.docWriters.confirm({ document: state.document, path: "abilities" });
    }
    openSurface();
    return;
  }
  if (gate.next === "close") { fermerLePanneau(); return; }
  /* ⭐ REMONTER D'UN CRAN — Eric, 2026-08-20. Le `Done` du fond ne sort pas du
     panneau : il rend au cran du dessus, dont le bilan vient de se remplir.
     ⛔ Et il ne signe RIEN au passage : la signature de l'item appartient à
     `fermerLePanneau`, c'est-à-dire au dernier cran. Signer ici ferait deux
     écrivains pour une même question (la loi du moteur). */
  if (gate.next === "remonter") {
    state.palier = Math.max(1, state.palier - 1);
    openSurface();
    return;
  }
  if (gate.next === "palier") {
    /* ⭐ LA PORTE EST RÉ-INTERROGÉE APRÈS LE `choose`, et il le faut : le
       plan du 2ᵉ palier décrit le record CHOISI, pas celui qui était sous le
       curseur. Une espèce qui n'accorde rien (Loroka) n'a donc qu'UN palier,
       et on ne peut le savoir qu'ici — pousser vers un menu vide serait un
       geste pour rien (I.4 : « un écran peut compter un, deux ou trois »). */
    /* ⚠️ ET QUAND IL N'Y A PLUS DE PALIER, ON SORT PAR OÙ LE CATALOGUE L'A
       DÉCLARÉ — pas toujours vers l'étape suivante. Un don sans branche (Alert)
       n'ouvre aucun 2ᵉ palier ; le finir doit rendre au guide de l'Inheritance
       comme le fait un don qui en ouvre trois, sinon le même geste aurait deux
       fins selon le don choisi. Mesuré : `Choose` sur Alert sautait à Destiny. */
    if (currentGate(state.palier + 1).exists === false) {
      const cfg = catalogueCourant();
      if (cfg && cfg.fin === "close") { fermerLePanneau(); return; }
      /* 🔴 UNE ÉTAPE À PARCOURS NE SAUTE PLUS — 27/08. Le `goToStep` d'en
         dessous date d'AVANT le parcours d'étape : « pousser vers un menu
         vide serait un geste pour rien » supposait qu'une espèce sans choix
         n'avait rien à montrer. Depuis le 19/08 le B montre TOUJOURS le
         granted et son bilan. La prémisse est morte, le saut est devenu un
         piège : CHOOSE sur Orc projetait le joueur sur les Ability boosts
         d'Inheritance, et Eric lui-même a lu ça comme « des species qui
         donnent des bonus de caractéristiques ». L'écran qui suit un choix
         d'espèce est LE B DE L'ESPÈCE — on en repart par Next. */
      if (cfg && cfg.parcours) {
        if (state.docWriters && state.document && !estConfirme(state.document, cfg.path)) {
          try {
            state.document = state.docWriters.confirm({ document: state.document, path: cfg.path });
          } catch (error) {
            state.fieldErrors = { ...state.fieldErrors, parcours: motDuRefus(error, null, "parcours") };
          }
        }
        openSurface();
        return;
      }
      goToStep(cranVoisin(1));
      return;
    }
    state.palier += 1;
    openSurface();
    return;
  }
  goToStep(cranVoisin(1));
}

/** LE PAS EN ARRIÈRE — d'abord un PALIER, une ÉTAPE sinon.
 *
 *  🔴 L'ORDRE N'EST PAS ARBITRAIRE, IL EST CE QUI RÉCONCILIE I.5 ET LE LOT 79.
 *  Reculer d'une étape depuis le 2ᵉ palier d'un catalogue sauterait le
 *  sous-écran qu'on vient de traverser — et c'est exactement le retour que le
 *  lot 79 réclamait (*« les sous-écrans d'un palier n'ont aucune ceinture,
 *  donc aucun retour »*). Reculer d'un palier quand il n'y en a pas serait,
 *  lui, un bouton mort. Un seul bouton, deux portées, jamais deux chemins
 *  concurrents pour le même pas.
 *
 *  ⛔ AUCUNE ACTION N'EST DÉFAITE EN RECULANT, et c'est délibéré : ce qui est
 *  posé au document reste posé. Revenir n'est pas annuler — le joueur
 *  retrouve ses choix et les change s'il veut. Un `BACK` qui effacerait
 *  serait un piège, et rien dans le croquis ne le demande. */
function pressBack() {
  /* ⭐ LE LORE SE REFERME EN PREMIER (lot 82). Il est une parenthèse dans la
     lecture d'un catalogue : en sortir doit rendre le catalogue, jamais faire
     reculer d'un palier ou d'une étape. C'est le même geste que le bouton de
     retour du panneau, offert au `BACK` de la coquille — deux chemins vers la
     même porte, et aucun des deux ne saute par-dessus l'autre. */
  /* ⭐ L'ITEM SE REFERME AVANT TOUT (2026-08-19). Il est le cran le plus
     intérieur du parcours, et le refermer ne valide RIEN — c'est la règle
     d'Eric : *« si je fais back sur un item, ça ne valide pas l'item »*. */
  if (state.parcoursItem) { state.parcoursItem = parentDeLItem(state.parcoursItem); openSurface(); return; }
  if (state.lore) { state.lore = null; openSurface(); return; }
  /* ⬅️ LE CATALOGUE DE DESTINY EST UN CRAN DE RECUL — Eric, 2026-09-03 :
     *« en B2 le back ramène à R »*.
     ⭐ IL S'INTERCALE ENTRE LE LORE ET LE PALIER, et cet ordre n'est pas un
     goût : B2 vit SOUS le R de l'étape, comme le lore vit sous le palier.
     Reculer d'ici doit rendre le R, jamais l'étape d'avant — sinon le bouton
     saute par-dessus l'écran qu'on vient de traverser, le défaut exact que le
     lot 79 avait relevé sur les paliers.
     ⚖️ ET IL N'EFFACE RIEN : au catalogue rien n'est posé au document. C'est
     `Done` qui acte, et lui seul (B6.2).
     🔴 ET LE FAIT EST DÉCLARÉ, PAS DEVINÉ D'UN ID D'ÉTAPE — un garde me l'a
     imposé et il a raison : *« BACK naît d'un FAIT, jamais d'un id d'étape »*.
     Mon premier jet testait `STEPS[state.step].id === "destiny"`. Le fait, c'est
     qu'un catalogue a été OUVERT DEPUIS un écran de la même étape : la table des
     catalogues le dit (`retourInterne`), et `catalogueCourant()` ne rend cette
     config que quand ce catalogue est réellement ouvert. Species, dont le
     catalogue EST l'entrée de son étape, ne le déclare pas — c'est la ceinture
     qui l'y ramène, invariant I.5. */
  const catalogueInterne = catalogueCourant();
  if (catalogueInterne && catalogueInterne.retourInterne) {
    state.destinyMode = "draw";
    state.destinyPhase = "porte";
    state.destinyRang = null;
    state.palier = 1;
    openSurface();
    return;
  }
  /* 🔴 UN RETOUR QUI EFFACE, PARCE QU'IL PORTE LE MOT QUI EFFACE — Eric,
     2026-08-20 : *« si je dis à BS "I changed my mind" je reviens à B pour
     rechoisir un feat »*. Repartir choisir un autre don rend caducs SES choix à
     lui : sa liste de sorts et les sorts pris dedans. Les garder ferait
     resurgir des sorts de Magicien sous un don qui n'en donne plus.
     ✍️ 30/09, lot 369 : citation gardée ; « le mot qui efface » est `Cancel`
     depuis le 05/09 (NORMES « DEUX MOTS, PAS TROIS »), et ce retour le porte.
     ⭐ MÊME PAIRE D'ORGANES QUE LE `Cancel` DU GUIDE (canon §5) : les
     signatures par `revoke`, les choix par `verbs.clear`. Aucun des deux ne
     connaît les règles de l'autre.
     ⛔ ET LA RACINE ELLE-MÊME SURVIT : on efface ce qui vit SOUS le don, pas le
     don. Il reste posé, donc le catalogue s'ouvre sur lui et « rechoisir » veut
     dire remplacer, jamais repartir d'un écran vide. */
  const cfgRetour = catalogueCourant();
  if (cfgRetour && cfgRetour.retourEfface && state.palier === 2) {
    oublierSousLaRacine(cfgRetour.path);
    state.palier = 1;
    openSurface();
    return;
  }
  if (state.palier > 1) { state.palier -= 1; openSurface(); return; }
  goToStep(cranVoisin(-1));
}

/** Efface tout ce qui vit SOUS une racine — signatures et choix — sans toucher
 *  la racine. ⚠️ La liste des chemins est FIGÉE avant la boucle : on efface
 *  pendant qu'on la lit. */
function oublierSousLaRacine(racine) {
  const sous = (chemin) => chemin.startsWith(`${racine}.`) || chemin.startsWith(`${racine}[`);
  if (state.docWriters && state.document) {
    for (const chemin of ((state.document.build && state.document.build.confirmed) || []).slice()) {
      if (sous(chemin)) state.document = state.docWriters.revoke({ document: state.document, path: chemin });
    }
  }
  const verbs = state.engine && state.engine.build && state.engine.build.verbs;
  if (!verbs || !state.document) return;
  let document = state.document;
  const poses = ((document.build && document.build.choices) || [])
    .map((c) => c && c.path).filter((c) => typeof c === "string" && sous(c));
  for (const chemin of poses) document = verbs.clear({ document, path: chemin, kind: "choice" }).document;
  state.document = document;
  rebuild();
}

/* ⛔ TOUJOURS PAR `REVIEW_INDEX` (trouvé par id), jamais par
   `STEPS.length - 1` : c'est la loi du lot 40, et le lot 55 a payé pour
   l'avoir laissée non appliquée (le bouton final se pointait sur lui-même).
   Elle compte double depuis que l'ordre des étapes a bougé (voir `STEPS`). */
function goToStep(index) {
  const target = Math.max(0, Math.min(REVIEW_INDEX, index));
  /* ⬆️ LOT 406 — ⚖️ Eric, 28/12 : *« si je fais ça sans avoir validé le level up je perds mes choix donc faire un prompt pour
     prévenir »*. La fiche et le Menu attendent sa réponse. */
  if (target !== state.step && niveaux.retenir(STEPS[target].id)) return;
  /* ⬆️ LOT 399 — changer d'étape, ou toucher la tuile où l'on est : on revient au premier écran des niveaux. */
  if (niveaux.revenir(STEPS[state.step].id) && target === state.step) { openSurface(); return; }
  if (target === state.step) return;
  /* ⭐ EN VUE DOUBLE, LE BELT COMMANDE L'ACTIF — Eric, 2026-09-02 : *« si je
     clique sur le belt, c'est l'élément actif qui bouge »*.
     ⚠️ ET S'IL VISE LE CRAN DE L'AUTRE, LES DEUX ÉCHANGENT. Le panneau passif
     ne peut pas simplement céder sa place : les deux montreraient le même
     écran, et le joueur aurait perdu celui qu'il regardait sans l'avoir
     demandé. L'échange, lui, ne perd rien et se défait du même clic.
     ⏳ « À TRANCHER » dans la spec — c'est le défaut le plus sobre, pas une
     décision d'Eric. */
  if (vueDoubleRendue() && target === state.stepSecond) state.stepSecond = state.step;
  if (state.step > 0 && !["review", BILAN].includes(STEPS[state.step].id)) state.cranDAvant = state.step;   /* lot 397 — ce que `Continue` rouvre */
  state.step = target;
  /* LOT 212 — un cran neuf oublie la fenêtre de l'ancien : la 3ᵉ ligne du belt
     redit le mot que le cran déclare (`fenetreOuverte`), jamais celui d'avant. */
  state.fenetre = null;
  /* Un écran neuf repart à son PREMIER palier, jamais à celui d'avant. */
  state.palier = 1;
  /* ⭐ ET SANS PANNEAU DE LORE OUVERT (lot 82). Il appartient à l'écran où on
     l'a ouvert ; le laisser pendre ferait arriver sur Class avec la prose
     d'une espèce à l'écran — un état qu'aucun geste n'aurait demandé. Même
     famille que le palier juste au-dessus : ce qui est propre à un écran
     meurt quand on le quitte. */
  state.lore = null;
  /* ⭐ ET SANS ITEM DE PARCOURS OUVERT (lot 78) — le trou de la même famille,
     attrapé à la sonde : changer d'étape par la ceinture pendant qu'un
     sous-écran du don était ouvert rendait, sur la NOUVELLE étape, l'item de
     l'ancienne — titre en chemin brut (« background.originFeat[0].list »).
     Un item appartient à son étape ; il meurt avec elle. */
  state.parcoursItem = null;
  state.parcoursRefus = null;
  /* ⭐ ET IL REPART SUR LE CHOIX DÉJÀ POSÉ, PAS EN HAUT DE LA LISTE — trouvé
     en regardant la page : le personnage d'exemple est un Magicien, et
     arriver sur Class le posait devant Barbarian. Comme le défilement EST le
     choix (II.1), un `Validate` poussé sans regarder aurait écrasé sa classe
     en silence. Un écran qui reprend doit montrer où on en est. */
  if (STEPS[target].id === "destiny" && state.engine) {
    /* La scène se rejoue à chaque arrivée — SAUF si la carte est déjà actée :
       rejouer le théâtre devant un choix déjà pris serait le proposer à
       nouveau sans le dire. */
    const dejaActee = currentArcanaId(state.document);
    annulerDestiny();
    state.destinyMode = "draw";
    /* Une carte déjà actée ramène à l'écran final — rejouer le théâtre devant
       un choix déjà pris serait le proposer à nouveau sans le dire. Sinon, le
       R : ses deux portes, et rien n'est encore tiré. */
    state.destinyPhase = dejaActee ? "final" : "porte";
    state.destinyDraw = dejaActee || null;
    state.destinyFace = dejaActee ? "up" : "down";
    state.destinySeq2 = "melange";
    state.destinyDezoom = false;
    state.destinyTaps = [];
    openSurface();
    return;
  }
  if (STEPS[target].id === "skills") { state.cursor = 0; openSurface(); return; }
  /* Arriver sur Inheritance montre TOUJOURS les deux dalles (B4.1) — jamais
     un panneau resté ouvert d'une visite précédente. */
  /* LOT 187 — l'arrière-plan du SRD n'a pas de panneau à refermer : il prend
     le curseur du catalogue, deux lignes plus bas, comme Species. */
  if (STEPS[target].id === "background" && parcoursInheritance()) { state.inheritanceOpen = null; openSurface(); return; }
  const cfg = state.engine ? CATALOGUES[STEPS[target].id] : null;
  if (!cfg) { openSurface(); return; }
  state.cursor = catalogueCursor(state.decisions, cfg.path);
  openSurface(state.cursor);
}

/* ══ LES PEINTRES — ILS N'ÉCRIVENT QUE DES ATTRIBUTS ════════════════════ */

/** Le mot de la fenêtre ouverte DANS le chapitre courant — « Backpack »,
 *  « Tally », « Wares » — ou `""` quand on est sur le chapitre lui-même.
 *
 *  🔴 LE CHAPITRE DÉCLARE, LE BELT LIT. La coquille ne peut pas deviner
 *  qu'Équipement a ouvert son sac : ces écrans-là vivent dans le chapitre, et
 *  leur nom n'existe nulle part au socle. ⛔ Un `if` sur `state.step` ici
 *  serait la seconde voix que ce dépôt a déjà payée trois fois — le belt
 *  saurait des noms qui ne sont pas à lui, et ils divergeraient au premier
 *  renommage (celui de la semaine : `Cart` est devenu `Tally`).
 *
 *  ⭐ D'OÙ LA COUTURE : un seul champ, écrit par le chapitre qui ouvre, lu par
 *  le belt. Tant qu'aucun chapitre ne l'écrit, il vaut `""` et la troisième
 *  ligne reste cachée — le belt se comporte exactement comme avant.
 *
 *  ⏳ Personne ne l'écrit encore : le câblage des quatre fenêtres d'Équipement
 *  (sac · Tally · Wares · companions) est le lot du chapitre, pas celui-ci. */
function fenetreOuverte() {
  const mot = state.fenetre || motDeLaTuile(state.niveaux, STEPS[state.step].id) || state.fenetre;
  if (typeof mot === "string") return mot;
  /* LOT 212 — rien n'a été écrit depuis l'arrivée sur le cran : la racine du
     chapitre DÉCLARE son mot dans `etapes.mjs` (`fenetre`), et c'est lui qu'on
     lit. Eric, 15/09 : « quand on est sur R, elle dit Gear » — la ligne n'est
     jamais vide sur un chapitre qui a nommé sa racine. */
  const cran = STEPS[state.step];
  return cran && typeof cran.fenetre === "string" ? cran.fenetre : "";
}

function paintBelt() {
  /* ⭐ LES DEUX HALOS DU BELT — Eric, 2026-09-02 : *« un halo fin autour du
     cran de l'écran inactif, un halo épais autour du cran de l'écran actif »*,
     et *« bon on lâche les traits »* (les deux traits du croquis).
     🔴 SANS COULEUR : la feuille le rend avec `--spy-halo`, le jeton neutre du
     scrollspy — le vert et le bleu du belt disent l'AVANCEMENT (§6), pas où
     l'on regarde. Ici on ne fait que NOMMER lequel est lequel. */
  const enDouble = vueDoubleRendue();
  /* ⚖️ LOT 186 — L'APPARIEMENT CRAN ↔ ITEM EST UNE FONCTION PURE, ET C'EST CE
     QUI REND LE DÉFAUT VISIBLE. `cransAlignes` rend TOUJOURS `STEPS.length`
     entrées : le cran monté à cette place, ou `null`. L'index de la boucle
     reste donc l'index de `STEPS` — la décision est écrite en toutes lettres
     sur `cransAlignes` (`etapes.mjs`), et un test peut l'accuser sans avoir à
     rendre le belt. ⛔ Lire ici `ceinture(...)[index]` remettrait le décalage
     silencieux que `monterBelt` interdit depuis le 2026-08-19. */
  /* 🧭 LOT 397 — SUR LE MENU, LE BELT NE GARDE QUE SES DEUX BOUTS. ⚖️ Eric, 27/12, devant R : *« Je ne vois pas l'intérêt
     d'être déjà dans le fil de création dans la rubrique menu »*. ⭐ La piste s'efface, sa place reste : ni `Menu`, ni
     `Sheet`, ni la page dessous ne bougent. ⛔ En vue double à deux écrans, l'autre panneau EST une étape : elle reste. */
  if (STEPS[state.step].id === "universe" && !(enDouble && !enDeuxPages())) belt.racine.dataset.seuil = "true";
  else delete belt.racine.dataset.seuil;
  /* ⚖️ LOT 406 — Eric, 28/12, devant le Menu : *« pas besoin du soleil et de la lune là »*. Sur le Menu la ceinture entière
     quitte la page ; `Continue` et `New character` mènent aux étapes. 🗄️ Lot 397 : seuls la piste et ses chevrons s'effaçaient. */
  belt.racine.hidden = belt.racine.dataset.seuil === "true";
  const crans = cransAlignes(drapeauxMontes());
  belt.items.forEach((item, index) => {
    /* ⛔ CACHÉ, JAMAIS RETIRÉ (voir `monterBelt`). `hidden` plutôt qu'un
       `display:none` en feuille : c'est l'attribut natif, et `shell.css` le
       laisse agir par un `:not([hidden])` — la leçon que le dépôt a déjà payée
       trois fois (le panneau, le chevron, la carte R). */
    const cran = crans[index];
    item.hidden = !cran;
    /* 📌 UN CRAN CACHÉ GARDE SA DERNIÈRE PEINTURE, et c'est sans conséquence :
       `hidden` le sort du rendu ET de l'arbre d'accessibilité — vérifié au
       navigateur le 09/09, `Destiny` disparaît des boutons annoncés. Le
       repeindre pour rien coûterait une écriture par rendu ; le rallumer le
       repeint de toute façon. */
    if (!cran) return;
    /* ⚠️ DEUX FAITS DIFFÉRENTS, DEUX ATTRIBUTS — et ils étaient confondus.
       `data-status` dit OÙ ON EST dans la traversée (passé, courant, à venir) :
       c'est de la navigation. `data-fait` dit si le chapitre est FINI : c'est
       de l'avancement. Le vert vivait sur `status="done"`, c'est-à-dire sur
       « tu es passé devant » — un chapitre traversé sans rien y poser
       s'allumait quand même. Eric, 2026-08-19 : *« lorsqu'un chapitre de
       création est complet une lumière verte s'allume dans le numéro »*.

       ⭐ ET LE JUGE N'EST PAS ÉCRIT ICI : c'est `etapeFaite`, celui de Review,
       qui assemble le carnet et le document. Deux lumières jugées séparément
       finiraient par se contredire à l'écran, et c'est Review qu'on croirait. */
    item.dataset.status = index < state.step ? "done" : index === state.step ? "current" : "upcoming";
    /* 🔴 2026-08-19, SECONDE CORRECTION DU MÊME VOYANT — et elle vient d'Eric :
       *« c'est le done dans la carte spécifique qui allume le bouton species »*.
       Ce matin la lumière lisait « tous les plans sont répondus » ; elle lit
       maintenant LA SIGNATURE DU JOUEUR. Un chapitre entièrement rempli mais
       jamais confirmé reste ÉTEINT, et c'est voulu : le `Done` du guide est
       le geste qui l'allume.

       ⚠️ LES DEUX RÉPONSES COEXISTENT, ET C'EST LE POINT. `etapeFaite` (Review)
       dit ce que le carnet SAIT ; `estConfirme` dit ce que le joueur a VOULU.
       Un récapitulatif qui montre « done » sur une étape dont la lumière est
       éteinte n'est pas une contradiction : c'est exactement l'écart que le
       guide demande au joueur de refermer.

       ⏳ Les étapes qui n'ont pas encore leur parcours (Identity, Destiny,
       Abilities, Skills, Equipment) ne portent aucune signature : leur voyant
       reste éteint tant que leur guide n'existe pas. Signalé plutôt que
       masqué par un repli sur `etapeFaite`, qui rallumerait tout et ferait
       croire que le parcours est posé partout. */
    const racine = STEPS[index] && STEPS[index].id;
    /* 🔴 2026-08-19, TROISIÈME CORRECTION DU MÊME VOYANT — conséquence de la
       double validation supprimée. La lumière lisait la SIGNATURE DE LA
       RACINE, posée par le `Done` du guide ; ce `Done` ne signe plus, c'est
       `Next` qui le fait. Laissée telle quelle, elle serait restée éteinte sur
       un chapitre entièrement fini tant que le joueur n'en serait pas parti.
       ⭐ ELLE LIT DONC CE QU'ERIC A DEMANDÉ, MOT POUR MOT : *« lorsqu'un
       chapitre de création est COMPLET une lumière verte s'allume »*. Complet,
       c'est tous les items signés — pas « et en plus il est reparti ».
       ⚠️ LA SIGNATURE RESTE DANS LE OU, et il le faut : les étapes sans
       parcours (Identity) n'ont aucun item à compter, leur `Done` est tout ce
       qu'elles ont. Les deux réponses ne se contredisent pas — elles couvrent
       deux familles de chapitres. */
    const chapitre = parcoursDuChapitre(racine);
    /* ⛔ LOT 191 — ET LA LUMIÈRE NE S'ALLUME PAS SUR UN CHOIX QUE LA PILE NE
       RÉSOUT PAS : un Araag signé la veille, Fate's Hand éteint ensuite,
       restait vert par sa seule signature. Le chapitre lit les mêmes refus
       que le pied de son guide — une seule réponse à « est-ce réglé ? ». */
    const nonResolu = Boolean(chapitre) && refsMortsDeLEtape({ violations: state.violations, racine: chapitre.path }).length > 0;
    item.dataset.fait = String(!nonResolu && (estConfirme(state.document, racine) || (
      Boolean(chapitre) && etapeAchevee({
        decisions: state.decisions, document: state.document, racine: chapitre.path, violations: state.violations
      })
    )));
    /* ⬆️ LOT 399 — Eric, 27/12 : « Quand on monte de niveau tu as un highlight sur les étapes du builder ou il y a quelque
       chose à modifier ». Deux faits, deux attributs : `data-appel` dit qu'il RESTE un choix du niveau ici ; le vert, lui,
       garde son sens — et sur une étape du niveau, c'est le niveau qui le prononce. */
    const regle = etapeRegleeParLesNiveaux(state.niveaux, racine);
    if (regle !== null) item.dataset.fait = String(regle);
    if (etapesAllumees(state.niveaux).includes(racine)) item.dataset.appel = "true";
    else delete item.dataset.appel;
    /* ⬆️ LOT 406 — ⚖️ Eric, 28/12 : *« il faut qu'on comprenne que c'est optionnel »*. L'étape où ce niveau ne fait que permettre le
       dit sur sa tuile, sans vert ni anneau : rien n'y attend, rien n'y est « fini ». */
    if (niveauEnCours(state.niveaux) && etapesFacultatives(state.niveaux).includes(racine)) { item.dataset.facultatif = "true"; item.dataset.fait = "false"; }
    else delete item.dataset.facultatif;
    item.setAttribute("aria-current", index === state.step ? "step" : "false");
    /* 🔴 LES DEUX HALOS, ET SEULEMENT EN VUE DOUBLE : à un panneau il n'y a
       pas de « second écran » à désigner, et un halo qui ne distingue rien
       serait un signal de plus pour rien. */
    if (!enDouble) delete item.dataset.vueCran;
    else if (index === state.step) item.dataset.vueCran = "actif";
    /* 🪟 LOT 307 — en deux pages, le second panneau n'est pas `stepSecond` : aucun cran passif */
    else if (index === state.stepSecond && !enDeuxPages()) item.dataset.vueCran = "passif";
    else delete item.dataset.vueCran;
    /* ⚖️ LE NOM EST REVENU EN VUE DOUBLE — lot 122, et c'est un renversement
       du lot 120 dont la cause a disparu. Le 120 effaçait le libellé parce
       que les huit crans, pastille et mot CÔTE À CÔTE, demandaient 995 blg
       pour 684. La tuile à deux rangs (croquis du 02/09) supprime cette
       largeur : à T1, `Inheritance` tient dans les 63 blg de la tuile.
       ⛔ Plus rien n'efface un `textContent` ici — il n'y avait qu'un seul
       endroit, et il n'a plus de raison d'être.
       ⭐ L'`aria-label` reste, lui : un cran qui porte deux nœuds annonce
       « 3 Inheritance » sans lui, et « Inheritance » avec.

       ⚖️ LOT 186 — LE NUMÉRO ET LE MOT SE PEIGNENT ICI, ET ILS VIENNENT DU
       CRAN. `cran.numero` est la place dans la ceinture VISIBLE (ceinture
       courte, `Class` porte 4 et non 5) ; `cran.mot` est le libellé déjà
       résolu par les drapeaux (`Background` ou `Inheritance`). ⛔ Aucun
       libellé d'étape ne s'écrit dans cette fonction : il n'y a qu'une seule
       voix pour le mot d'un cran, et elle est dans `etapes.mjs`. */
    const num = item.querySelector(".belt-index");
    if (num) num.textContent = String(cran.numero);
    const label = item.querySelector(".belt-label");
    if (label) {
      label.textContent = cran.mot;
      item.setAttribute("aria-label", item.dataset.appel ? `${cran.mot}, something to do` : item.dataset.facultatif ? `${cran.mot}, optional` : cran.mot);
    }
    /* ⚖️ LOT 207 — LA TROISIÈME LIGNE, Eric le 2026-09-15 : la tuile dominante
       porte *« Equipment (en t2) · pastille plus petite · fenêtre actuelle (en
       t2) »*.
       ⭐ ET C'EST CETTE LIGNE QUI A RÉPONDU À LA QUESTION DU RAIL. On cherchait
       où poser une sous-fenêtre (le sac, la Tally, Wares) qui n'a pas de cran à
       elle : elle ne se pose nulle part. Le belt garde ses dix crans, les
       numéros ne bougent jamais, et c'est la tuile dominante qui DIT où l'on
       est descendu. Rien ne disparaît de la rangée.
       ⛔ UN SEUL ÉCRIVAIN : le mot vient de `fenetreOuverte()`, pas d'un `if`
       sur le chapitre. Un écran qui écrirait son propre nom ici serait la
       seconde voix que `cran.mot` a déjà coûtée une fois.
       ⏳ HYPOTHÈSE DU LOT, réversible en une ligne : sur le chapitre lui-même
       la ligne reste CACHÉE — la tuile n'a alors que deux rangs, comme les
       autres, en plus grand. Eric ne l'a pas tranché. */
    const fenetre = item.querySelector(".belt-fenetre");
    if (fenetre) {
      const mot = index === state.step ? fenetreOuverte() : "";
      fenetre.textContent = mot;
      fenetre.hidden = !mot;
    }
  });
  /* B0.3 — aucun chevron à gauche à la première étape, aucun à droite à la
     dernière, les deux au milieu. `hidden` plutôt qu'un `display:none` en
     feuille de style : le garde 4 des jetons l'interdit dans `shell.css`,
     et un bouton retiré du flux ne doit pas laisser sa place vide. */
  /* ⛔ ET LE RECENTRAGE NE VISE QUE CE QUI EST DANS LA PISTE. Les deux bouts
     en sont sortis (voir `monterBelt`) : demander à la piste de faire défiler
     jusqu'à un nœud qu'elle ne contient pas la ferait sauter au hasard.
     ⚠️ ET IL NE VISE RIEN EN VUE DOUBLE : le belt y est DÉROULÉ, il ne défile
     plus (Eric : *« belt totalement déroulé »*). Recentrer une piste sans mou
     ne fait rien — on ne le demande donc pas. */
  const current = belt.items[state.step];
  /* ⚖️ 15/09 — ET QUAND L'ACTIF EST UN ASTRE, LE RAIL VISE QUAND MÊME.
     Menu et Sheet sont des crans (`STEPS[0]` et le dernier) mais ils ne sont
     pas DANS la piste : sans cette ligne, la piste gardait la position qu'elle
     avait — et au chargement, cette position est zéro, c'est-à-dire l'ESPACEUR
     de tête. On voyait un vide là où il y a huit tuiles.
     ⭐ Elle vise alors la tuile la plus proche de l'astre allumé : la première
     côté Menu, la dernière côté Sheet. Aucune n'est dominante (aucune n'est
     `current`) — le rail montre juste par quel bout on est entré. */
  const dansLaPiste = current && belt.track.contains(current);
  const tuiles = belt.items.filter((item) => !item.hidden && belt.track.contains(item));
  const vise = dansLaPiste ? current : (state.step === 0 ? tuiles[0] : tuiles[tuiles.length - 1]);
  if (!enDouble && vise) keepInView(belt.track, vise, "x");
  /* ⚠️ APRÈS le recentrage, jamais avant : les chevrons disent où l'on est
     dans la course, et `keepInView` vient de la déplacer. Lus avant, ils
     annonceraient la position d'avant le geste.
     📌 Le défilement lissé les remettra à jour tout seul en arrivant —
     l'écouteur de `scroll` est posé une fois, dans `monterBelt`. */
  peindreLesChevrons();
}

/* ══ LA SORTIE D'ÉTAPE — 🔴 `Validate` A DISPARU PARTOUT (lot 80, §5.1) ═══
   Eric, 2026-08-16, mot pour mot : *« 1 validate dégage PARTOUT »*. Ce n'est
   pas un réglage d'écran : le croquis des caractéristiques dessine `BACK` et
   `DONE` au pied du collecteur, et le mandat dit ce qu'ils sont — **le
   PATRON de la sortie d'étape**, pas la sortie d'UN écran.

   ⭐ C'EST DONC ICI QUE LA BASCULE SE JOUE, ET NULLE PART AILLEURS. Cette
   fonction était le seul producteur du bouton `Validate` ; elle est le seul
   producteur de la paire. Les dix écrans en héritent dans le même geste — il
   n'y a aucune migration écran par écran à faire, et c'est précisément
   pourquoi le bouton avait été construit ici plutôt que là-bas.
   ⏳ Ce que ce lot NE fait pas : donner à chaque écran SON mot (le croquis C
   dit `Choose your cantrips`, le croquis A `Finish`). `DONE` est le mot
   commun ; le renommer par écran est un lot à part.

   ══ ⚠️ CE QUE `BACK` RÉVEILLE, ET IL FALLAIT LE RELIRE AVANT D'ÉCRIRE ═════
   L'invariant I.5 disait *« `Back` n'existe plus — la molette le remplace »*,
   et le lot 79 l'avait PRÉCISÉ (§4.1 bis) : interdit comme navigation
   d'ÉTAPE, autorisé entre PALIERS, parce que la ceinture porte le retour
   entre les dix étapes mais qu'un sous-écran de palier n'a aucune ceinture.

   🔴 CE `BACK`-CI FAIT LES DEUX, ET C'EST CE QUI RÉCONCILIE LES DEUX LOIS :
   il recule d'un PALIER quand il y en a un, d'une ÉTAPE sinon. Le joueur n'a
   donc jamais deux chemins de retour concurrents pour le même pas — c'était
   tout l'argument de I.5 —, et le sous-écran de palier gagne le sien.
   ⛔ Ce qui reste interdit, et que le garde 17 tient maintenant en toutes
   lettres : qu'un ÉCRAN pose son propre `BACK`. Un seul producteur, ici.

   📌 LA PAIRE SE RECONSTRUIT AVEC LE CONTENU, donc aucune fonction de
   peinture : elle naît et meurt dans le `swapContent` de `refresh()`, comme
   le reste de la scène. C'est ce qui la dispense d'être un nœud persistant. */
/** Lève la signature d'Abilities (la pastille verte du belt) — appelée par tout
 *  geste qui peut encore changer les six scores : `Cancel` sur le bilan, jeter
 *  le lot, changer de méthode. Un `revoke` sur une étape non signée est sans
 *  effet : on ne le garde pas derrière un test qui répéterait ce que l'écrivain
 *  sait déjà. */
function leverLaSignatureDAbilities() {
  /* 🌱 LE TRAIT PART AVEC LA SIGNATURE (lot 169), et il part D'ABORD — l'effacer
     est légitime même sur une étape que rien n'a signée (un lot jeté avant
     `Done`), alors que le `revoke` ci-dessous, lui, n'a rien à faire dans ce
     cas-là. Les mettre dans l'autre ordre laisserait un trait derrière un
     `return`, sans un mot. */
  effacerLeTraitTardif();
  if (!state.docWriters || !state.document || !estConfirme(state.document, "abilities")) return;
  state.document = state.docWriters.revoke({ document: state.document, path: "abilities" });
}

/* ══ 🌱 LATE BLOOMER — LES DEUX MOITIÉS DU MÊME ÉCRIVAIN (lot 169) ═══════
   🔴 CE QUE CE COUPLE RÉPARE, ET C'EST LE BLOCAGE QUI COMMANDAIT LE LOT :
   `ajuste: "haut"` — le drapeau que le moteur des dés lève quand le plancher
   haut a dû rattraper un tirage — vit dans `state.abilityRoll`, un état
   d'ÉCRAN. Le personnage sauvegardé ne garde que ses six scores. Un fichier
   rouvert n'avait donc AUCUNE mémoire du déclencheur, et le moteur ne pouvait
   pas appliquer l'effet du trait.

   ⭐ CE QUI EST ÉCRIT EST UN FAIT, PAS UN EFFET : « ce personnage porte
   `late-bloomer` ». Les deux points libres et le droit d'acheter l'expertise au
   niveau 1 sont chiffrés dans la couche et appliqués par le module du pool —
   la coquille ne calcule rien, n'offre rien, et ne connaît pas le prix.

   ⛔ UN SEUL ÉCRIVAIN POUR LES DEUX GESTES. Poser ailleurs (au tirage, par
   exemple) ferait vivre un trait sur un personnage dont les scores peuvent
   encore bouger ; effacer ailleurs laisserait un trait qu'aucun dé ne justifie
   plus. Les deux moitiés sont ici, à côté l'une de l'autre, pour qu'on ne
   puisse pas en déplacer une sans voir l'autre. */
function poserLeTraitTardif() {
  if (!state.document || !state.engine) return;
  /* La condition est LUE au lot de dés, jamais recalculée : `lotRattrape` est
     la seule lecture du drapeau, et elle vit avec l'écran qui le produit. */
  if (!lotRattrape(state.abilityRoll)) return;
  state.document = state.engine.build.verbs
    .set({ document: state.document, path: CHEMIN_TRAIT_TARDIF, value: true }).document;
  rebuild();
}

function effacerLeTraitTardif() {
  if (!state.document || !state.engine) return;
  state.document = state.engine.build.verbs
    .clear({ document: state.document, path: CHEMIN_TRAIT_TARDIF, kind: "choice" }).document;
  rebuild();
}

/** La page courante ne fait-elle que distribuer des branches ? Abilities à son
 *  palier 1 : quatre méthodes et un panneau INFO, aucun geste à valider. */
function surUneRacineQuiBranche() {
  /* `< 2`, pas `!== 2` — même correction que le pied et le rail le 2026-08-20.
     Abilities n'a que deux paliers aujourd'hui, donc les deux écritures disent
     la même chose ; l'une reste vraie si un cran s'ajoute, l'autre non. */
  return STEPS[state.step].id === "abilities" && state.palier < 2 && !state.abilityBilan;
}

/** Traduit un refus du noyau en une phrase de JOUEUR — ou en une phrase honnête
 *  quand on ne sait pas laquelle.
 *
 *  🔴 CE QUI ARRIVAIT AVANT, ET QU'ERIC A VU LE 2026-08-26 : le message du
 *  noyau partait TEL QUEL à l'écran. En effaçant son nom pour le retaper, le
 *  joueur lisait, en rouge, sur cinq lignes :
 *
 *    « fhpc/doc: rename : le document ne valide pas contre `fh-char/1` —
 *      1 refus : — « document.name » : 0 caractère(s), au moins 1 attendu(s). »
 *
 *  ⛔ C'est du français de DÉVELOPPEUR dans un écran que le joueur regarde —
 *  exactement ce qu'Eric avait déjà fait retirer le 23/08 de l'écran R
 *  d'Équipement. Et ça coûtait cinq lignes, qui faisaient sauter le budget de
 *  hauteur au moment précis où le joueur tape.
 *
 *  ⭐ ET ON LIT LA CAUSE, PAS LE TEXTE DU MESSAGE. Renifler les mots du noyau
 *  (« au moins 1 attendu ») marcherait aujourd'hui et casserait à la première
 *  reformulation, sans que rien ne le dise. La VALEUR, elle, dit tout : vide,
 *  ou trop longue. C'est la même donnée que le noyau a jugée.
 *
 *  ⚠️ ⛔ ET LE REPLI NE RECOPIE JAMAIS LE MESSAGE BRUT — c'est précisément par
 *  un repli « au pire on affiche l'erreur » que la fuite s'était installée. Un
 *  refus qu'on n'a pas prévu se dit en une phrase honnête, et le détail part
 *  dans la console, pour qui débogue. */
function motDuRefus(error, valeur, champ) {
  const texte = typeof valeur === "string" ? valeur : "";
  if (champ === "name") {
    if (texte.trim().length === 0) return "A character needs a name — even a placeholder.";
    if (texte.length > 200) return "That name is too long.";
  }
  /* ⚠️ ON NE SAIT PAS : ON LE DIT. Le détail part dans la console, pour qui
     débogue — c'est sa place, et c'est la seule. */
  if (typeof console !== "undefined" && console.warn) {
    console.warn(`refus sur « ${champ} » :`, error && error.message);
  }
  return "That change could not be recorded.";
}

/** Le mot du retour qui recule sans rien défaire, écrit ici et nulle part ailleurs (garde 17). */
const MOT_DU_RECUL = "Back";
/** 🗣️ L'HÔTE PEUT DÉCLARER SA SORTIE — 2026-09-05, pour les deux scènes de
 *  B1 (Abilities). Trois faits lisibles sur `[data-sortie-ici]`, jamais un id :
 *  `data-sortie-mot` (le mot du retour), `data-sortie-sans-done` (rien à
 *  valider ici), `data-sortie-verbe="abilityClear"` (le retour EFFACE le lot au
 *  lieu de reculer d'un palier). ⛔ Un seul producteur, toujours : c'est cette
 *  fonction qui fabrique la paire — l'hôte ne fait que dire ce qu'il attend,
 *  exactement comme la table des catalogues le fait pour les fiches. */
function renderSortieEtape(hote) {
  const decl = hote && hote.dataset ? hote.dataset : {};
  /* ⬆️ LOT 399 — un écran de niveau dit sa paire (`niveaux-ecran.mjs`) ; elle se fabrique ici, comme toutes les autres. */
  const duNiveau = state.lore ? null : sortieDesNiveaux(state.niveaux, STEPS[state.step].id, etapesDeLaCeinture());
  if (duNiveau) return paireDuNiveau(duNiveau);
  /* 🔴 UNE ÉTAPE VALIDÉE NE PRODUIT PLUS DE `Done` — Eric, 2026-08-26, capture
     à l'appui : *« y'a un Done dans le vide après validation de Identity »*.

     📏 REPRODUIT ET MESURÉ (375 × 553) : la carte-bilan portait
     `I changed my mind` · `Next` · `?` (le rouge s'appelle `Cancel` depuis le
     05/09 — NORMES « DEUX MOTS, PAS TROIS »), et **88 px plus bas, sur le fond nu,
     un `Done`** que plus rien ne reliait à l'écran.

     ⛔ ET CE N'ÉTAIT PAS QU'UN DÉFAUT DE PLACEMENT — c'est ce qui rend ce
     correctif différent de celui de Destiny, où il suffisait de déclarer un
     hôte. Ici `Done` et `Next` étaient à l'écran EN MÊME TEMPS, ce que la
     norme écrite le matin même interdit : *« ils ne coexistent jamais — c'est
     le même moment vu avant et après »* (§6, les trois verbes d'Eric).
     ⭐ L'étape est validée : **il n'y a plus rien à valider**. Le déplacer dans
     la carte aurait donc rangé un bouton qui n'a plus d'office ; on le retire.

     ⚠️ ET LE BILAN N'EST PAS DÉMUNI POUR AUTANT : ses deux portes sont
     produites par `parcours-ecrans.mjs`, dans sa propre rangée — `Cancel` pour
     défaire, `Next` pour avancer. C'est exactement la ligne « validée » de la
     table de la norme. ✍️ 30/09, lot 369 : le premier des deux était écrit
     `I changed my mind`, mot retiré le 05/09. */
  /* 🏁 SAUF QUAND L'HÔTE DÉCLARE SA PAIRE « VALIDÉE » (06/09) : le bilan d'Abilities
     signe l'étape en s'ouvrant, et ses deux portes — `Cancel` pour défaire, `Next`
     pour avancer — sont exactement la ligne « validée » de la table de la norme.
     Pour les étapes à catalogue c'est `parcours-ecrans` qui la fabrique ; ici
     l'hôte la déclare (`data-sortie-verbe`). Sans cette clause, signer le bilan
     lui retirait ses boutons à l'instant même où ils servent (mesuré). */
  /* ══ 🚪 …ET JAMAIS DANS UNE DALLE D'ITEM — LOT 194 ════════════════════════
     Eric, 2026-09-10, sur le fil SRD : *« B1 : […] pas de bouton Back /
     Done. »*

     📏 MESURÉ DANS LA PAGE LE 10/09 (375 × 812, pile SRD) sur le personnage
     d'exemple, dont l'étape Species est SIGNÉE : ouvrir la porte `Species
     skill` rendait une dalle d'item **sans aucune sortie** — l'hôte
     `[data-sortie-ici]` ne recevait que le livre, éteint. Ni `Cancel` ni
     `Done` : le cran le plus intérieur du parcours n'avait plus de porte, dans
     les deux sens. Sur un personnage NEUF la paire est là ; c'est la signature
     de la racine qui la faisait disparaître.
     ⚠️ ET CE N'EST PAS UN CAS TORDU : une étape signée rouvre ses portes dès
     qu'un item nouveau apparaît (une couche qu'on éteint, un plan qui grandit)
     ou qu'un verrou en rougit une — c'est exactement le fil qu'Eric refaisait.

     ⭐ LA CLAUSE D'AU-DESSUS VISE L'ÉCRAN D'ÉTAPE, PAS SON SOUS-ÉCRAN. Elle
     naît du *« Done dans le vide après validation de Identity »* (26/08) :
     l'étape est validée, il n'y a plus rien à y valider. Un ITEM, lui, a
     toujours quelque chose à valider — c'est sa seule raison d'être — et sa
     paire est le seul chemin de retour, la ceinture ne remontant qu'entre
     ÉTAPES. La même exception est déjà écrite deux clauses plus bas pour le
     drapeau `fiche`, avec le même argument et la même mesure (*« Sans cette
     exception, l'item s'ouvrait sans aucune porte »*, 19/08) : elle manquait
     ici, et c'est le même défaut qui est revenu par l'autre porte. */
  if (estConfirme(state.document, STEPS[state.step].id) && !decl.sortieVerbe && !state.parcoursItem) return null;
  /* B9 — Review est la DESTINATION : aucun pas suivant, donc pas de porte.
     Un bouton mort au bas de la dernière page ne dirait rien à personne. */
  if (STEPS[state.step].id === "review") return null;
  /* ⛔ L'ÉQUIPEMENT NON PLUS — Eric, 2026-08-23 : *« dégage le Done en bas de
     page »*, précisé aussitôt : *« qui est dans le background »*. C'était bien
     la paire de la coquille, posée sous la dalle, à même le fond.
     ⭐ ET C'EST EXACTEMENT L'EXCEPTION CH6 JUSTE EN DESSOUS, AVEC LE MÊME
     ARGUMENT : l'écran R porte son propre `NEXT`, dessiné sur le croquis, dans
     la rangée `GEAR CART CRAFT NEXT`. Garder les deux, c'est deux commandes
     pour un geste — celle de la coquille en plus, hors de la dalle, sur le
     fond, là où rien d'autre ne vit.
     📌 La constante du croquis n'est pas touchée : le BELT reste visible, et
     c'est lui qui fait reculer. */
  if (STEPS[state.step].id === "equipment") return null;
  /* 🧭 PAS DE PAIRE À LA RACINE DU MENU — Eric, 2026-09-08 : `R` est un tableau
     de commande, pas une étape à valider. Son geste majeur est `New character`
     (`ouvrirNouveauPersonnage`, lot 357 — `Create character` au 350, `Build a
     character` jusqu'au 349) ; un `Done` qui ferait la même chose serait un
     second organe pour un seul geste — et il tombait sur le fond nu, sous la
     dalle, comme le `Done` dans le vide d'Identity le 04/09. Le rang B du Menu
     (Appearance, palier 2) garde sa paire `Back · Done`. */
  if (STEPS[state.step].id === "universe" && state.palier < 2) return null;
  /* 🚪 DESTINY PORTE SON PROPRE PIED (lot 109) — le R a `Draw`/`Choose`,
     l'écran final a `Cancel` · `Done`/`Next` (écrit `I changed my mind`/`Next`
     avant le 05/09 et le retour du `Done` le 06/09), et la cérémonie n'a aucun
     bouton (trois taps la résolvent). La paire de la coquille en plus serait
     le doublon du 19/08 : deux commandes pour un geste.
     ⛔ SAUF AU CATALOGUE : la branche `Choose` est un écran à fiche, et son
     `CHOOSE` vit sur la fiche — c'est la clause `fiche` juste en dessous qui
     s'en occupe, pas celle-ci. */
  if (STEPS[state.step].id === "destiny" && state.destinyMode !== "choice") return null;
  /* ⭐ CH6 — LES DEUX ÉCRANS À FICHE VALIDENT CHEZ EUX. Le pied de la fiche
     porte `CHOOSE`, qui ouvre EXACTEMENT la porte de ce bouton-ci ; les
     garder tous les deux serait deux commandes pour un geste, à dix pixels
     l'une de l'autre. Les croquis A et C ne dessinent que `LORE` / `CHOOSE`.
     ⛔ SEULEMENT AU PALIER 1 : le 2ᵉ palier n'a plus de fiche (c'est le menu
     des choix, B2.3), donc plus de `CHOOSE` — il garde ce pied, et il en a
     besoin. */
  const fiche = catalogueCourant();
  /* ⭐ SAUF DANS UNE DALLE D'ITEM (2026-08-19). Les écrans à fiche n'ont pas de
     pied au palier 1 — leur `CHOOSE` est sur la fiche — mais une dalle d'item
     n'est pas une fiche : c'est le cran le plus intérieur du parcours, et c'est
     la paire de la coquille qui l'en sort. Sans cette exception, l'item
     s'ouvrait sans aucune porte (mesuré dans la page). */
  /* ⚠️ `!== 2` EST DEVENU `< 2` LE 2026-08-20, DEUXIÈME ENDROIT DU MÊME
     DÉFAUT (l'autre est le rail, `paintAside`). La condition voulait dire
     « tant qu'on est sur la chaîne de fiches » et NOMMAIT un palier : le 3ᵉ
     repassait donc à travers, et BS s'ouvrait sans aucune porte — mesuré dans
     la page, exactement comme l'item s'était ouvert sans porte le 19/08.
     📌 Une borne écrite en `!==` sur un compteur qui peut grandir est une
     borne qui rouille : elle est juste tant que personne n'ajoute un cran. */
  if (fiche && fiche.fiche && state.palier < 2 && !state.parcoursItem) return null;
  /* 🚪 LE B EMBOÎTÉ DU DON PORTE SON PROPRE PIED (lot 77) — il est rendu par
     `renderGuideSpecifique`, qui pose « Cancel · Done/Next » (« I changed my
     mind » jusqu'au 05/09) comme
     tout guide. La paire de la coquille en plus serait le doublon du 19/08,
     à dix pixels de la sienne. */
  if (state.parcoursItem && estRacineDeDon(state.parcoursItem.path)
      && donABranches(state.decisions, state.parcoursItem.path) && !state.lore) return null;
  /* 🔴 UN GUIDE DE PARCOURS PORTE SON PROPRE PIED — et il a fallu qu'Eric
     demande le `Next` pour que le doublon se voie. Mesuré à l'écran : la dalle
     de l'Inheritance affichait « I changed my mind · Next » (le `Cancel` · `Next`
     d'aujourd'hui, renommé le 05/09) DANS la dalle, et
     un `Done` FLOTTAIT dessous, sur le fond de la scène. Deux validations pour
     un geste — exactement ce qu'Eric a fait sauter le 19/08.
     ⭐ ÉCRIT SUR LE FAIT, comme le reste : « l'écran courant est-il un guide de
     parcours ? ». Une dalle d'ITEM garde la sienne — c'est le cran le plus
     intérieur, et c'est la paire de la coquille qui l'en sort. */
  /* 🔴 ET LE MÊME DOUBLON VIVAIT ENCORE CHEZ SPECIES ET CLASS — mesuré dans la
     page le 2026-08-20, Fighter, juste après `Choose` : la dalle portait
     « I changed my mind · Next » (mot d'alors ; `Cancel` depuis le 05/09), et
     « Back · Done » FLOTTAIT dessous.
     ⚠️ CE N'EST PAS COSMÉTIQUE, ET C'EST CE QU'ERIC A VU (*« il devrait y avoir
     une phase bilan dans les classes aussi, avec un next »*) : le `Done`
     flottant est celui du PALIER, il avance d'une étape SANS signer la racine.
     Le joueur qui suit le pied du bas quitte donc Class par la mauvaise porte,
     et le bilan — la conclusion verte et son `Next` — ne lui est jamais montré.
     Mesuré : après ce `Done`, retour à Class par la ceinture, le guide propose
     TOUJOURS `Next` — preuve que rien n'avait été signé.
     ⛔ LA PROTECTION D'AU-DESSUS NE POUVAIT PAS COUVRIR ÇA : elle est bornée à
     `state.palier < 2`, c'est-à-dire à la chaîne de fiches, et le guide s'ouvre
     précisément AU PALIER 2. Le commentaire d'hier affirmait que le drapeau
     `fiche` couvrait Species et Class ; il ne les couvrait qu'au palier 1,
     c'est-à-dire là où le guide n'est pas encore à l'écran.

     ⚠️ ET SEULEMENT QUAND LE PANNEAU OUVERT EST CELUI DE CETTE RACINE — la
     borne d'hier disait `!fiche`, ce qui était trop large dans un sens et trop
     étroit dans l'autre. Un panneau de catalogue ouvert PAR-DESSUS un guide (le
     don d'origine, BS, BSS) laisse bien l'étape en état « guide », et ces
     écrans-là doivent garder leur paire : le guide dessous n'est pas celui
     qu'on regarde. Ce qui les distingue n'est pas « y a-t-il un panneau ? »
     mais « ce panneau appartient-il à la racine du parcours ? » — le catalogue
     du don porte `background.originFeat[0]`, la racine est `background` ; celui
     de Class porte `class`, et c'est la racine elle-même. */
  if (!state.parcoursItem && !state.lore) {
    const racine = parcoursRacineCourante();
    const panneauEtranger = Boolean(fiche) && fiche.path !== racine;
    if (racine && !panneauEtranger) {
      const ou = etatDeLEtape({ decisions: state.decisions, document: state.document, racine });
      if (ou === ETAT.guide || ou === ETAT.bilan) return null;
    }
  }
  /* ⭐ UNE PAGE QUI NE FAIT QUE BRANCHER N'A PAS DE SORTIE — Eric, 2026-08-16 :
     *« la page racine n'a pas besoin de BACK ou DONE, car elle est à la racine
     et donne des branches »*.
     🔴 ET C'EST LA MÊME LOI QUE CH6 JUSTE AU-DESSUS, pas une seconde : un
     écran dont la page courante n'offre qu'un AIGUILLAGE n'a rien à valider —
     ses tuiles SONT le geste, comme `CHOOSE` est le geste d'une fiche. Poser
     un `DONE` éteint à côté de quatre boutons qui, eux, mènent quelque part,
     c'est offrir une porte morte à côté de quatre portes vivantes.
     ⛔ Et `BACK` n'y manque pas non plus : entre ÉTAPES, la ceinture porte le
     retour — c'est l'argument d'origine de I.5, et il n'a jamais cessé d'être
     vrai. `BACK` ne gagne sa place que là où il n'y a PAS de ceinture, c'est-
     à-dire dans les pages de palier (lot 79, §4.1 bis). La racine en a une.
     ⏳ Écrit sur un id parce que c'est le seul écran qui branche aujourd'hui,
     et que la coquille nomme déjà ses étapes ainsi (`currentGate`). Le jour où
     un deuxième branche, ce test devient un drapeau déclaré par l'écran —
     comme `fiche: true` l'a été pour les catalogues. */
  if (surUneRacineQuiBranche()) return null;
  const gate = currentGate();

  /* ══ `BACK` N'EXISTE QUE LÀ OÙ IL Y A UN PALIER À QUITTER ════════════════
     Eric, 2026-08-17, deux écrans de suite : *« Universe & Layers — back
     dégage »*, puis *« Concept — back dégage »*.

     ⭐ CE N'EST PAS UN RÉGLAGE PAR ÉCRAN, C'EST L'INVARIANT I.5 RENDU ENTIER.
     Il disait *« `Back` n'existe plus — la molette le remplace »*, et le
     lot 79 l'avait précisé : interdit comme navigation d'ÉTAPE, autorisé
     entre PALIERS, parce que la ceinture porte le retour entre les dix étapes
     mais qu'un sous-écran de palier n'a aucune ceinture. Le lot 80 avait
     élargi ce `BACK`-ci aux DEUX rôles ; les deux demandes d'Eric le ramènent
     à son rôle unique.
     ⛔ ÉCRIT SUR LE FAIT, JAMAIS SUR UN ID : « y a-t-il un palier derrière ? ».
     Species, Class et les pages de méthode d'Abilities gardent donc leur
     retour sans qu'on les nomme, et un futur écran à paliers l'aura d'office.
     ⚠️ CE QU'ON PERD, ET IL FAUT LE DIRE : à l'étape 3 palier 1, revenir à
     l'étape 2 passe désormais UNIQUEMENT par la ceinture. C'était déjà le
     chemin prévu par I.5 ; il n'a simplement plus de doublon. */
  /* ⭐ ET DANS UNE DALLE D'ITEM AUSSI (2026-08-19) : elle est un cran de plus à
     l'intérieur, donc « y a-t-il quelque chose derrière ? » y répond oui. La
     condition reste écrite sur le FAIT, jamais sur un id d'étape. */
  /* 🔴 « CANCEL » DANS UNE DALLE D'ITEM — Eric, 2026-08-19 : *« remplacer back
     par cancel »*. Et le mot est plus juste que le mien : quitter un item
     n'est pas RECULER d'un cran, c'est ABANDONNER ce qu'on y faisait — rien
     n'y sera signé. Ailleurs, `BACK` reste `BACK` : il recule vraiment.
     ⛔ UN SEUL PRODUCTEUR malgré les deux mots : c'est toujours la coquille
     qui pose ce bouton, et `pressBack` qui l'exécute (garde 17). */
  /* 🗄️ ✍️ 2026-09-30, lot 369 — BLOC ARCHIVÉ, REMPLACÉ PAR « DEUX MOTS DEPUIS
     LE 2026-09-05 » (trois commentaires plus bas ; NORMES « DEUX MOTS, PAS
     TROIS »). Les trois mots sont devenus deux : `I changed my mind` est fondu
     dans `Cancel`. Ce qui tient encore ici : un libellé nomme ce que son bouton
     FAIT, et `Back` n'efface rien. Le reste est gardé comme trace de la loi
     du lot 79.
     🔴 LE MOT DIT LE GESTE, ET LES TROIS GESTES SONT DIFFÉRENTS — Eric,
     2026-08-20, en corrigeant ma fusion de la veille au soir :
     *« back n'efface pas ; pour effacer, c'est cancel ou i changed my mind »*.

     ⛔ J'AVAIS UNIFIÉ LES TROIS MOTS EN UN. C'était une faute, et elle est
     exactement celle que le canon reproche au texte de conclusion : **un
     libellé nomme ce que son bouton FAIT**. Donner « I changed my mind » à un
     bouton qui ne fait que reculer d'un palier, c'était promettre un effacement
     qui n'arrive pas — la même faute que le « Reopen it » qui nommait une porte
     inexistante, dans l'autre sens.

     LES TROIS, ET CE QU'ILS FONT :
     · `Back`  — RECULE d'un palier. N'efface RIEN : revenir de BS vers B0 garde
                 la liste posée, et c'est ce qu'on veut.
     · `Cancel` — ABANDONNE une dalle d'item : rien n'y sera signé (Eric,
                 2026-08-19 : *« quitter un item n'est pas reculer d'un cran »*).
     · `I changed my mind` — au pied du GUIDE, et lui seul : il RÉVOQUE et
                 EFFACE, par deux organes (`revoke` + `verbs.clear`, canon §5).

     ⭐ CE QUE JE GARDE DE LA PASSE D'HIER : la casse. `Done` et non `DONE` —
     c'est le mot d'Eric, et il s'accorde avec le pied du guide.
     ⛔ UN SEUL PRODUCTEUR, INCHANGÉ : la coquille pose ce bouton, `pressBack`
     l'exécute (garde 17). Ce sont les mots qui varient, jamais le propriétaire. */
  /* LE MOT SUIT LE GESTE (la règle d'Eric du jour) : `Cancel` abandonne un
     item, `I changed my mind` efface une branche, `Back` ne fait que reculer.
     🗄️ Archivé (lot 369, 30/09) : depuis le 05/09, `Cancel` porte les deux
     premiers gestes — voir « DEUX MOTS » ci-dessous. */
  const cfgRetour = catalogueCourant();
  const effaceAuRetour = Boolean(cfgRetour && cfgRetour.retourEfface && state.palier === 2);
  /* 🔴 LE MOT SUIT LE GESTE, ET UN ÉCRAN PEUT LE DÉCLARER — Eric, 2026-09-03 :
     *« cancel / choose »* en B2, *« i changed my mind / next »* en SB2.
     ⭐ `Cancel` N'EST PAS UN SYNONYME DE `Back` DANS CE DÉPÔT : il ABANDONNE ce
     qu'on faisait sans rien effacer (Eric, 2026-08-19 : *« quitter un item n'est
     pas reculer d'un cran »*). Quitter le catalogue, c'est exactement ça — on
     abandonne la lecture des vingt-deux, rien n'a été posé au document.
     ⛔ ET CE N'EST PAS UN QUATRIÈME MOT : les trois du lot 79 ne bougent pas, et
     leur loi non plus. C'est la TABLE des catalogues qui dit lequel des trois
     s'applique chez elle — un fait déclaré, pas un id d'étape lu à la volée.
     🗄️ Les « trois » sont deux depuis le 05/09 (bloc suivant) ; la citation
     *« i changed my mind / next »* nomme le `Cancel` · `Next` d'aujourd'hui. */
  /* ⚠️ DEUX MOTS DEPUIS LE 2026-09-05, ET PAS TROIS. Eric : *« cancel est clair
     et court »*, puis *« remplace par cancel partout »*. `Cancel` et
     `I changed my mind` étaient DÉJÀ la même famille au corpus (DÉFAIRE, rouge)
     et ne se distinguaient que par leur DESTINATION — jamais par leur verbe.
     ⭐ Cette distinction-là ne disparaît pas : elle cesse simplement d'être
     portée par le MOT. C'est la coquille qui lit le rang et décide où le geste
     rend, exactement comme avant. Un bouton n'émet qu'un verbe. */
  const motDuRetour = (state.parcoursItem || effaceAuRetour) ? "Cancel"
    : decl.sortieMot || (cfgRetour && cfgRetour.motDuRetour) || MOT_DU_RECUL;
  /* 🔴 `abilityClear` EST UN VERBE DÉCLARÉ, PAS UN PALIER : en scène 2 de B1, le
     retour efface le lot et ramène en scène 1 — reculer jusqu'au R se fait au
     pas suivant. Le bouton n'émet qu'un verbe ; c'est la coquille qui l'exécute. */
  /* 🔒 LOT 171 — un hôte déclare N'IMPORTE QUEL verbe de retour (`Reset` de Skills
     émet `resetSkills`) : le bouton n'émet qu'un verbe, la coquille l'exécute. */
  const auRetour = decl.sortieVerbe
    ? () => applyDecisionAction({ kind: decl.sortieVerbe })
    : () => pressBack();
  /* 🔴 LE BOUTON EXISTE QUAND `pressBack()` A QUELQUE CHOSE À QUITTER — et ces
     deux-là DOIVENT dire la même chose. Mesuré cassé le 2026-09-03 : le
     catalogue de Destiny était devenu un cran de recul dans `pressBack()`, et
     cette condition ne connaissait toujours que le palier et l'item. Résultat,
     le geste existait et le bouton pas : `Back` était injoignable en B2, alors
     qu'Eric venait de le demander.
     ⭐ D'OÙ UN SEUL PRÉDICAT, LU AUX DEUX ENDROITS. Le jour où un cran s'ajoute,
     il s'ajoute UNE fois — c'est le même remède que `data-snap` au lot 57 : une
     brique, un écrivain, un garde. */
  /* 🏁 …ou quand l'hôte DÉCLARE un verbe de retour : le bilan d'Abilities est au
     palier 1 (la racine) et son `Cancel` rend le choix — le prédicat du palier ne
     le voit pas, la déclaration le dit. */
  const back = (state.palier > 1 || state.parcoursItem || (cfgRetour && cfgRetour.retourInterne) || decl.sortieVerbe) ? button(motDuRetour, auRetour) : null;
  /* 🔴 LA COULEUR SUIT L'ACTE, ET NORMES LE DIT DEPUIS TOUJOURS : *« les
     classes nomment des ACTES, pas des teintes »*. Eric, 2026-09-03 : *« cancel
     annule donc rouge »* · *« c'est pas un back ».*
     ⚖️ `Back` recule sans rien défaire → le bleu du recul (`--info`).
     `Cancel` ABANDONNE ce qu'on faisait → le rouge de ce qui coûte
     (`--critical`), la même teinte qu'`I changed my mind`.
     ⛔ Ce n'est pas une exception de plus : c'est la règle appliquée à un mot
     qu'on n'avait encore jamais colorié. Les trois mots existaient, deux
     seulement avaient leur teinte.
     ✍️ 2026-09-30, lot 369 : écrit le 03/09, quand trois mots existaient.
     `I changed my mind` a été fondu dans `Cancel` le 05/09 (NORMES « DEUX MOTS,
     PAS TROIS ») — et c'est cette fusion qui l'a enfin peint en rouge : il
     recevait `sortie-back`, le bleu du recul, tant qu'il ne s'appelait pas
     `Cancel`. */
  const defait = motDuRetour === "Cancel" || motDuRetour === "Reset"; // lot 171 : `Reset` défait, donc rouge
  if (back) back.className = habitDuRetour(defait);
  /* 🔴 `Cancel` EST ROUGE QUAND IL A QUELQUE CHOSE À ABANDONNER — Eric, 06/09 :
     *« le cancel est rouge dès le début des tirages »*. Sur Abilities, il y a
     quelque chose à abandonner dès le PREMIER jet (`abilityRevele`) ou dès qu'un
     lot existe ; ailleurs, `Cancel` n'est produit que s'il y a un choix à
     relâcher, donc il est armé. La feuille ne peint que `[data-arme="true"]`. */
  if (back && defait) {
    const surAbilities = STEPS[state.step] && STEPS[state.step].id === "abilities";
    back.dataset.arme = String(surAbilities ? (state.abilityRevele > 0 || Boolean(state.abilityRoll)) : true);
  }

  /* ⛔ PAS DE `Done` AU CATALOGUE DE DESTINY — Eric, 2026-09-03. Sa liste du
     pied de B2 est *« le bouton choose, le livre et le ? »* plus *« le bouton
     back à côté de choose »*. Pas de `Done`, et c'est juste : au catalogue,
     c'est `Choose` qui ouvre, et c'est le `Done` de SB2 qui ACTE (B6.2 — rien
     n'est écrit au document avant lui). Un `Done` ici serait un second organe
     d'action sur un écran qui n'agit pas.
     ⚖️ LE PIED RESTE UNE PAIRE AU PLUS, jamais moins strict : la ligne
     `[back, done].filter(Boolean)` n'a pas bougé, et le garde 16 ter continue
     d'interdire un TROISIÈME. Ici la paire n'a qu'un membre — c'est déjà le cas
     partout où `Back` n'existe pas, dans l'autre sens. */
  /* 🏁 LE MOT DU `Done` SE DÉCLARE AUSSI (`data-sortie-done-mot`) : sur le bilan
     d'Abilities il dit `Next` — la même porte, le même geste, le mot du croquis. */
  /* 🔒 LOT 173 — un hôte peut déclarer le VERBE du bouton de droite (`data-sortie-done-verbe`) :
     le sélecteur de Skills y met « Add tool » (verbe `skillsAjoutFermer`), qui n'est pas
     le `Done` de l'étape — il ne signe rien. Sans déclaration, c'est `pressDone()`. */
  const done = ((cfgRetour && cfgRetour.sansDone) || decl.sortieSansDone === "true") ? null
    : button(decl.sortieDoneMot || "Done", () => (decl.sortieDoneVerbe ? applyDecisionAction({ kind: decl.sortieDoneVerbe }) : pressDone()));
  if (done) done.className = habitDuDone();
  /* B0.11 lu à travers I.4 — il s'allume aux conditions DU PALIER COURANT.
     Éteint, il reste LISIBLE : un bouton qu'on ne peut pas presser doit dire
     pourquoi par son apparence, jamais disparaître. */
  /* 🔒 LOT 173 — UN VERBE DÉCLARÉ PORTE SA PROPRE PORTE. Eric, 07/09 06:4x : *« le
     bouton add tool n'importe pas le ou les tools choisis »* — mesuré au banc : à 13
     points dépensés sur 14, `gate.ready` était faux et « Add tool » héritait de la porte
     du `Done` de l'étape, éteint et inerte. Le bouton d'un verbe déclaré ne signe rien :
     sa porte est celle que l'hôte déclare (`data-sortie-done-pret`, « true » par défaut —
     Skills l'éteint tant qu'aucun collecteur n'est pris), jamais celle du palier. */
  const pret = decl.sortieDoneVerbe ? decl.sortieDonePret !== "false" : gate.ready;
  if (done) { done.dataset.lit = String(pret); done.disabled = !pret; }
  /* 🟢 L'AVANCEMENT DE L'ITEM, LU AU CARNET — 27/08, revue d'Archi 28 :
     « Done reste GRIS à 3 of 3 chosen ». `gate.ready` dit si le bouton
     RÉPOND (toujours, sur un item) ; `data-avance` dit où en est le CONTENU —
     c'est lui que l'échelle peint (§6). Même expression que `itemsDeLEtape`
     (répondu = answered ≥ expected), même refus du verrou que le gendarme. */
  if (state.parcoursItem) {
    const plan = (state.decisions || []).find((p) => p && p.path === state.parcoursItem.path);
    /* 🎯 LOT 372 — et ce que le carnet publie SOUS ses réponses (le cantrip en plus) : `itemRepondu`. */
    const repondu = itemRepondu(state.decisions, state.parcoursItem.path);
    if (done) done.dataset.avance = repondu ? "fait" : "en-cours";
    /* 🚨 ON NE SIGNE PAS UN SOUS-ÉCRAN QUE LE NOYAU REFUSE — Eric, 2026-08-29,
       capture du SB3 « 3 of 2 points spent » en rouge avec un `Done` armé :
       *« le blocage bouton et le gendarme ne font pas leur boulot, à faire idem
       Species. L'action de blocage est une RÈGLE GÉNÉRALE. »*

       ⚠️ LE VERROU ÉTAIT DÉJÀ LU ICI — deux lignes plus haut, dans `repondu`.
       Mais il ne servait qu'à PEINDRE le bouton (`data-avance`), jamais à le
       désarmer : `done.disabled` ne regardait que `gate.ready`, qui compte les
       réponses et ignore les violations. Le bouton disait « en cours » et
       restait pressable — la couleur avertissait, la porte s'ouvrait quand même.
       ⭐ MÊME LOI QU'AU PIED DU GUIDE (`parcours-ecrans.mjs`, où `gendarme`
       désarme `Done` et `Next`) : c'est la MÊME phrase, appliquée au cran du
       dessous. Le retour (`Cancel`) reste armé — Eric : *« ainsi que la
       possibilité de revenir en arrière »*. */
    if (plan && plan.lock) {
      if (done) { done.disabled = true; done.dataset.lit = "false"; done.dataset.verrou = "oui"; }
    }
    /* ══ 🔴 LOT 194 — ET ON NE SIGNE PAS NON PLUS UN ITEM QUI N'A PAS RÉPONDU ═
       📏 MESURÉ DANS LA PAGE LE 10/09, en vérifiant le lot : ouvrir `Species
       skill` sans rien poser et presser `Done` SIGNAIT l'item (`build.confirmed`
       le porte), le voyant verdissait, et l'étape annonçait *« This step is
       settled »* — sur une compétence jamais choisie. Le défaut est ANCIEN et
       général : `done.disabled` ne lisait que `gate.ready`, qui compte le
       PALIER, pas le contenu de l'item.

       ⚠️ ET IL FALLAIT LE VOIR MAINTENANT : `background.boost` en était protégé
       PAR ACCIDENT — son verrou de total partait dès zéro (c'est le rouge
       qu'Eric fait tomber ce lot), et c'est lui qui désarmait le `Done`. Retirer
       le verrou sans poser le compte aurait échangé un faux rouge contre un faux
       « settled » : un arrière-plan signé à 0 point sur 3.
       ⭐ LE COMPTE FAIT LE TRAVAIL QUE LE VERROU FAISAIT PAR HASARD, et c'est la
       phrase exacte du lot : « un compte qui n'a pas commencé n'est pas un
       compte faux » — il retient la porte, il n'accuse pas.
       ⛔ SEULEMENT QUAND L'ITEM A UN PLAN : un sous-écran que le carnet ne
       publie pas (un guide emboîté) garde son `Done`, sinon on poserait un
       bouton mort sur un écran qui n'a rien à compter.
       📌 `Cancel` reste armé — Eric, 29/08 : *« ainsi que la possibilité de
       revenir en arrière »*. */
    if (plan && !repondu && done && !done.dataset.verrou) {
      done.disabled = true;
      done.dataset.lit = "false";
    }
  }

  return el("div", "sortie", [back, done].filter(Boolean));
}

/* ══ OÙ LA SORTIE SE POSE — déclaré par l'écran, produit par la coquille ══
   Eric, 2026-08-17 : *« Back et Done vont en dessous du texte “Drag a die onto
   an ability” »* — c'est-à-dire DANS la dalle du collecteur, sous sa consigne,
   et non sur une bande à part posée sur le fond de la scène.

   🔴 CE N'EST PAS UN ASSOUPLISSEMENT DU GARDE 17, C'EST SA MOITIÉ RESTANTE.
   Le garde interdit à un écran de PRODUIRE un retour ; il n'a jamais rien dit
   de l'endroit où le pied de la coquille se pose. Ici l'écran n'écrit ni
   `BACK` ni `DONE` ni le moindre `pressBack` : il pose un attribut vide et la
   coquille décide, comme toujours, s'il y a une sortie et ce qu'elle contient.
   ⭐ Même partage que `data-scroller="grille"` (lot 79) : **le marqueur est une
   déclaration, pas une inférence**. Un écran qui n'en pose pas garde le pied
   au bas de la scène, à l'octet — c'est le cas des neuf autres. */
/* ⛔ LE CHAPEAU DE CHAPITRE EST MORT — Eric, 2026-08-19, en le voyant :
   *« bande noire sert à rien, elle dégage »*.

   ⭐ ET IL AVAIT RAISON DEUX FOIS. Ce chapeau est né LE MATIN, avant que le
   tutoriel spécifique n'existe. Les deux disaient la même chose au même
   endroit — « voici ce qui est attendu de vous » — l'un en une phrase grise
   et pleine largeur, l'autre avec un titre, un chapô et des points. Deux voix
   pour un message, et la moins bonne passait devant.

   La règle d'Eric du matin (« il y a toujours un F2 avec line bleed pour
   introduire ce qui est attendu du joueur ») N'EST PAS abandonnée : c'est le
   TUTORIEL SPÉCIFIQUE qui la porte, et il la porte mieux. */

function poserLaSortie(contenu, sortie) {
  const noeuds = [contenu, sortie].filter(Boolean);
  /* 🏁 UNE PAGE SANS SORTIE PEUT ENCORE PORTER UN HÔTE QUI DÉCLARE LA SIENNE (06/09) :
     sur une étape signée la coquille ne fabrique pas de paire de page, mais le
     bilan d'Abilities déclare `Cancel · Next` — on regarde donc les hôtes même
     quand `sortie` est nulle ; un hôte muet, lui, ne reçoit rien (comme avant). */
  if (!contenu || typeof contenu.querySelectorAll !== "function") return noeuds;
  /* 🔴 LOT 201 — UN ÉCRAN VIDE SE NOMME, ICI ET NULLE PART AILLEURS. C'est le
     point que TOUT contenu traverse avant d'entrer dans la scène (l'actif par
     `refresh`, le passif par `rendreLEcranDe`) : un écran ajouté demain est
     couvert sans qu'on y pense. ⛔ Pas un `if` par écran dans `renderStepContent`
     — un organe que N écrans fabriquent est un organe qu'on oublie.
     Les bornes (`?`, livre) sont déjà posées à ce moment-là et ne comptent pas
     comme contenu : c'est exactement ce que la capture du 13/09 montrait. */
  nommerLeVide(contenu, faitsDeLEcran(), { bornes: contenu.querySelectorAll(BORNES) });
  /* 🔴 UNE SORTIE PAR HÔTE — Eric, 2026-09-03, en regardant le catalogue sur son
     iPad : *« les autres dalles n'ont que choose »*.
     ⛔ LE DÉFAUT ÉTAIT STRUCTUREL, PAS COSMÉTIQUE : la coquille fabrique UNE
     sortie et cette fonction la déposait dans le PREMIER hôte trouvé. Vingt-deux
     fiches déclaraient `data-sortie-ici`, une seule recevait sa paire — et c'est
     invisible tant qu'on ne fait pas défiler.
     ⭐ LA COQUILLE RESTE LE SEUL PRODUCTEUR (garde 17) : elle en fabrique
     autant qu'il y a d'hôtes, au lieu d'en cloner une — un clone perdrait ses
     écouteurs, et un bouton muet est pire qu'un bouton absent. */
  const hotes = [...contenu.querySelectorAll("[data-sortie-ici]")];
  if (hotes.length === 0) return noeuds;
  if (hotes.length > 1) {
    /* ⛔ AUCUNE RETOMBÉE SUR LA CARTE ICI, ET C'EST LA CONDITION DE TOUT LE
       CORRECTIF D'EN DESSOUS : quand les pages ALTERNENT, chaque fiche porte SA
       pastille (leçon des cinq dons du 20/08). Une recherche à l'échelle de la
       carte les ramasserait toutes dans la première rangée — vingt-deux `?`
       empilés, et le défaut ne se verrait qu'en faisant défiler. */
    hotes.forEach((h, i) => { const paire = i === 0 && sortie ? sortie : renderSortieEtape(h); if (paire) garnirLaSortie(h, paire); });
    return [contenu];
  }
  const hote = hotes[0];
  /* 🗣️ UN HÔTE QUI DÉCLARE reçoit une paire fabriquée pour lui (mot du retour,
     `Done` ou pas, verbe du retour) : la paire faite d'avance ne le connaissait
     pas encore. Un hôte muet garde la paire d'avance — rien ne change pour lui. */
  const declare = hote.dataset && (hote.dataset.sortieMot || hote.dataset.sortieSansDone || hote.dataset.sortieVerbe || hote.dataset.sortieDoneMot);
  const paire = declare ? renderSortieEtape(hote) : sortie;
  if (!paire) return noeuds;
  /* 🧊 LE PLACEMENT DU LIVRE A QUITTÉ CETTE FONCTION LE 2026-09-04 — il y était
     écrit DEUX FOIS, ici et dans `garnirLaSortie` trois lignes plus bas, chacune
     avec son commentaire et sa raison. C'est la forme exacte du défaut que §6 pré
     nomme : *« un besoin satisfait quatre fois n'est pas quatre fois plus sûr :
     c'est trois occasions de diverger. »*
     ⭐ CE QUE LA RÈGLE DÉFENDAIT RESTE ENTIER : l'écran POSE un nœud
     (`.livre-de-sortie`) et la coquille le place — le garde 17 tient toujours,
     aucun écran ne fabrique sa rangée. Ce qui change est QUI place, et il n'y en
     a plus qu'un : `poserLesBornes`, au point que tout chemin traverse. */
  /* 🔴 ET LE `?` ENTRE PAR LA DROITE — Eric, 2026-08-26 : *« on veut avoir une
     chance de tenir dans une hauteur de SE »*, et sa norme de la PAIRE :
     *« le livre et le `?` cadrés à gauche et à droite de la rangée »*.

     ⛔ ET ÇA NE RÉCUPÈRE AUCUNE HAUTEUR — je l'avais écrit ici, c'était FAUX,
     et la correction vaut d'être gardée. J'avais lu le `?` à « 44 px » dans un
     rectangle et j'en avais déduit qu'il occupait une ligne. Il porte
     `position: absolute; right: 8; bottom: 8` : **il ne coûtait rien au flux**.
     ⭐ CE QUI M'A DÉTROMPÉ EST UNE ADDITION, pas une intuition : 58 + 16 + 137
     + 16 + 249 + 64 + 16 de rembourrage = **556**, et la carte mesure 555. Le
     compte fermait DÉJÀ sans les 44 px — donc ils n'y avaient jamais été.
     📌 **Un rectangle de 44 px de haut ne dit pas qu'un élément occupe 44 px de
     flux.** `getBoundingClientRect` mesure ce qui est PEINT, pas ce qui POUSSE.
     Pour savoir ce qu'un bloc coûte, on additionne, ou on lit sa position.

     ⭐ CE QUE CE DÉPLACEMENT APPORTE QUAND MÊME, ET C'EST SUFFISANT : le `?`
     cesse d'être une pastille flottante posée sur un coin de dalle pour entrer
     dans la rangée que la norme lui assigne — la PAIRE, livre à gauche, `?` à
     droite, mesurée ici à 24 · 150 · 307 px.

     ⚠️ POURQUOI ICI ET PAS LÀ OÙ LE `?` EST FABRIQUÉ : il est posé pendant
     `renderStepContent`, c'est-à-dire **avant que la rangée n'existe** — c'est
     `poserLaSortie` qui la reçoit. Un `append` au moment de sa fabrication ne
     pouvait donc viser qu'un nœud absent. On le DÉPLACE une fois la rangée
     posée, exactement comme le livre trois lignes plus haut.
     ⭐ `append` pour le `?`, `prepend` pour le livre : c'est toute la paire, et
     elle tient en deux lignes symétriques. Un écran sans rangée hébergée ne
     change pas d'un pixel — le `?` y reste où il était. */
  garnirLaSortie(hote, paire);
  return [contenu];
}

/** LA SORTIE ENTRE DANS SON HÔTE, ET RIEN D'AUTRE NE SE DÉCIDE ICI.
 *
 *  🧊 CETTE FONCTION PLAÇAIT LES DEUX BORNES JUSQU'AU 2026-09-04 — le livre en
 *  tête, le `?` en queue, avec quatre lectures en cascade pour retrouver une
 *  pastille qui pouvait vivre sur l'hôte, sur sa dalle, sur la fiche qui
 *  l'enveloppe ou sur une dalle SŒUR. Chacune avait été ajoutée le jour où la
 *  précédente avait manqué, et la dernière (04/09) ne trouvait toujours pas
 *  la DERNIÈRE rangée : elle trouvait UNE rangée.
 *
 *  ⭐ ERIC A TRANCHÉ LE MÊME JOUR, ET SA PHRASE SUPPRIME LA CASCADE ENTIÈRE :
 *  *« livre et `?` toujours dans la dernière rangée. C'est un absolu. »* Une
 *  règle qui ne dépend plus d'où l'organe se trouvait n'a plus besoin de savoir
 *  où il se trouvait. `poserLesBornes` la tient en quatre lignes, une fois, pour
 *  tout le site — voir plus bas.
 *  ⛔ Ne pas remettre une lecture ici « au cas où » : deux écrivains sur une
 *  même place, c'est le défaut que ce lot vient de retirer. */
/** Les étapes visibles, de gauche à droite, sans le Menu. */
function etapesDeLaCeinture() {
  const crans = cransAlignes(drapeauxMontes());
  return STEPS.map((s) => s.id).filter((id, i) => crans[i] && id !== "universe");
}
/** L'habit des boutons de sortie, écrit une fois pour toutes les paires : l'acte dit la teinte. */
const habitDuRetour = (defait) => "sortie-bouton " + (defait ? "sortie-annule" : "sortie-back");
const habitDuDone = () => "sortie-bouton sortie-done";
/** La paire d'un écran de niveau, dite par `sortieDesNiveaux`. ⛔ `renderSortieEtape` seul l'appelle. */
function paireDuNiveau({ retour, done }) {
  const bouts = [];
  if (retour) {
    const b = button(retour.mot || MOT_DU_RECUL, () => applyDecisionAction(retour.act));
    b.className = habitDuRetour(retour.defait);
    if (retour.defait) b.dataset.arme = "true";
    bouts.push(b);
  }
  if (done) {
    const b = button(done.mot, () => applyDecisionAction(done.act));
    b.className = habitDuDone();
    b.dataset.lit = String(done.pret);
    b.disabled = !done.pret;
    if (done.fait) b.dataset.avance = "fait";
    bouts.push(b);
  }
  return bouts.length ? el("div", "sortie", bouts) : null;
}
function garnirLaSortie(hote, sortie) {
  /* ⛔ PLUS RIEN ICI, ET C'EST LA CONVERGENCE DE DEUX TRAVAUX D'UN JOUR D'ÉCART.
     ⑴ Les deux LECTURES qui posaient le livre et le `?` sont mortes le 04/09 :
     `poserLesBornes` les tient une fois pour tout le site, depuis la DERNIÈRE
     rangée. Ne pas en remettre une « au cas où » — deux écrivains sur une même
     place, c'est très exactement le défaut que ce lot a retiré.
     ⑵ Et le CADRAGE a été retiré le 05/09, sur une mesure de B2 : il cadrait la
     sortie À LA CONSTRUCTION, donc avant de savoir si elle allait être greffée
     DANS une autre rangée — et il y fabriquait un second groupe imbriqué.
     ⭐ `cadrerLesRangees(frame.stage)` fait le travail une fois le DOM assemblé,
     le seul moment où l'imbrication est connaissable. *Un traitement posé à la
     construction juge sur un état qui n'est pas encore le bon.*
     🔴 Les deux moitiés viennent de deux sièges qui ne se voyaient pas, et elles
     disent la même chose : `garnirLaSortie` GREFFE, elle ne place rien. */
  hote.append(sortie);
}

/** LE SLOT HORIZONTAL (B0.19) — garni par l'écran qui en a un, vidé pour
 *  les autres. Aujourd'hui : Compétences seul. Le slot PERSISTE, ce qu'un
 *  écran y met peut changer — même loi que le rail. */
/** LES BORNES AUX EXTRÉMITÉS, LES BOUTONS MAJEURS DANS UNE SEULE CELLULE.
 *
 *  🔴 ERIC, 2026-09-04, APRÈS DEUX RATÉS DE SUITE : *« la règle est toujours la
 *  même et la même erreur est faite. Boutons majeurs centrés, `?` et livre sur
 *  les côtés. Va falloir que t'y arrives systématiquement. »*
 *
 *  ⛔ MES DEUX MÉTHODES PRÉCÉDENTES ONT ÉCHOUÉ POUR LA MÊME RAISON : elles
 *  désignaient une COLONNE PAR ORGANE. D'abord par rang (`:nth-of-type`, qui
 *  compte par balise et confondait le livre avec une action), puis par NOM de
 *  classe — et le R de Destiny porte DEUX boutons de la même classe,
 *  `.parcours-next` : `Draw` et `Choose` recevaient la même colonne et
 *  s'empilaient à 104. Mesuré, vu par Eric avant moi.
 *
 *  ⭐ CE QUI TIENT, ET POURQUOI : on ne nomme plus personne. Ce qui n'est pas
 *  une borne est un MAJEUR, et tous les majeurs entrent dans UNE cellule. Deux
 *  organes dans une même cellule s'empilent — trois dans un même GROUPE se
 *  poussent. La grille n'a donc plus que trois colonnes, `--touch | 1fr |
 *  --touch`, et le nombre de majeurs cesse d'être une question : un, deux ou
 *  cinq, ils se rangent et se centrent tout seuls.
 *
 *  📌 Et c'est un FAIT du DOM qui décide (« est-ce une borne ? »), jamais un
 *  écran, jamais un genre : une rangée future est servie sans qu'on revienne.
 */
const BORNES = ".fiche-livre, .tuto-point";
/** Une rangée. ⚠️ Séparée de `cadrerLesRangees` parce qu'une rangée peut naître
 *  APRÈS la carte : `poserLaSortie` greffe `.sortie` sur un contenu déjà rendu,
 *  donc un cadrage qui ne balaie que la carte ne la voit jamais.
 *  📏 CE QUE ÇA A DONNÉ EN LIGNE, mesuré à l'audit du 04/09 : le `Done`
 *  d'Identity s'étirait à **263 blg** (il occupait seul la colonne `1fr`) et
 *  celui de Skills était écrasé à **44×44**, libellé invisible — il tombait dans
 *  la colonne d'une borne faute de groupe pour le porter. */
function cadrerUneRangee(rangee) {
  /* 🔴 IDEMPOTENT **ET COMPLÉTANT** — ce n'est pas la même chose, et la
     différence a coûté un tour. Un simple `return` quand un groupe existe déjà
     laissait la rangée À MOITIÉ cadrée : sur B2, la carte est cadrée d'abord
     (le groupe reçoit `Choose`), PUIS `poserLaSortie` greffe la sortie dans
     cette même rangée. Au passage suivant, le groupe existait — donc on rendait
     la main, et `Cancel`, le livre et le `?` restaient dehors.
     ⭐ On REPREND le groupe en place et on y verse ce qui manque. Repeindre
     deux fois ne doit ni emboîter ni figer un état partiel. */
  const dejaLa = rangee.querySelector(":scope > .rangee-majeurs");
  /* 🔴 UNE BOÎTE `display: contents` EST TRANSPARENTE À L'ŒIL, PAS AU DOM.
     ⛔ Mesuré sur B2 le 2026-09-05 : la rangée porte un `.sortie` dissous par
     `display: contents` — ses enfants (le retour, le `?`) s'affichent comme
     enfants de la rangée, mais `rangee.children` rend la BOÎTE. Elle n'est pas
     une borne, elle entrait donc dans le groupe AVEC le `?` dedans, et le
     groupe se centrait 43 blg à gauche.
     ⭐ On l'aplatit ici, à la lecture : ce que l'écran voit comme un enfant de
     la rangée, le cadrage doit le voir pareil. */
  const enfants = [...rangee.children].flatMap((n) => (n.matches(".sortie") ? [...n.children] : [n]));
  const majeurs = enfants.filter((n) => !n.matches(BORNES) && !n.matches(".rangee-majeurs"));
  if (majeurs.length === 0) return;
  /* 🔴 LES BORNES REMONTENT DANS LA RANGÉE, elles aussi — et ce n'est pas du
     zèle. Mesuré sur B2 le 2026-09-05 : une `.sortie` en `display: contents`
     disparaît de la MISE EN PAGE mais reste le parent DOM de ses enfants. Le
     sélecteur `rangée > borne` ne les atteignait donc pas, le `?` se plaçait
     tout seul et le groupe se centrait **43 blg trop à gauche**.
     ⭐ On aligne le DOM sur ce que l'œil voit, une fois pour toutes : après ce
     geste, `display: contents` n'a plus rien à dissoudre et aucune règle n'a
     besoin de connaître son existence. *Une boîte transparente à l'œil et
     opaque au sélecteur est un piège qui se retend à chaque écran.* */
  enfants.filter((n) => n.matches(BORNES)).forEach((n) => rangee.append(n));
  const groupe = dejaLa || el("div", "rangee-majeurs");
  /* ⚠️ INSÉRÉ À LA PLACE DU PREMIER MAJEUR, pas ajouté à la fin : sinon le
     groupe passerait APRÈS le `?` dans le flux, et l'ordre du clavier
     suivrait le DOM, pas l'écran. */
  /* ⛔ `insertBefore` VEUT UN ENFANT DIRECT — et `majeurs[0]` n'en est pas
     toujours un : quand il vient d'une `.sortie` aplatie, il est petit-fils.
     L'appel LÈVE alors, et le cadrage s'arrête net pour tout l'écran, sans un
     mot. Mesuré sur le SB « Ability boosts » en v529 : `Cancel` et `Done`
     superposés, livre et `?` justes — la moitié du travail faite, l'autre
     avortée par une exception que personne n'attrape.
     ⭐ On remonte donc jusqu'à l'enfant direct qui le PORTE. Et s'il n'y en a
     pas, on ajoute en fin plutôt que de jeter : *un placement approximatif est
     réparable, une exception silencieuse ne l'est pas.* */
  if (!groupe.isConnected) {
    let ancre = majeurs[0];
    while (ancre && ancre.parentElement !== rangee) ancre = ancre.parentElement;
    if (ancre) rangee.insertBefore(groupe, ancre); else rangee.append(groupe);
  }
  majeurs.forEach((n) => groupe.append(n));
}
/** 🔴 LES CINQ RANGÉES, ÉNUMÉRÉES UNE SEULE FOIS DANS TOUT LE FICHIER.
 *  Deux lectures existaient, et elles ne portaient pas la même liste : celle du
 *  `?` ignorait `.card-pied`. Une liste recopiée est une liste qui divergera. */
const RANGEES = ".parcours-pied, .sortie, .fiche-actions, .card-pied, [data-rangee]";

/** 🔴 LES RANGÉES **EXTÉRIEURES** — une rangée imbriquée dans une rangée n'en est
 *  pas une. Mesuré sur B2 le 2026-09-05 : sa `.parcours-pied` CONTIENT une
 *  `.sortie` (dissoute par `display: contents`), les deux répondent au même
 *  sélecteur, et le cadrage fabriquait DEUX `.rangee-majeurs` emboîtés —
 *  `Choose | livre | Cancel | ?`, groupe décentré de **43 blg**.
 *  ⭐ Seule l'EXTÉRIEURE compte : c'est elle qui porte la grille, donc elle
 *  seule décide des places. L'intérieure est un contenant de transport, et son
 *  contenu est déjà aplati par `cadrerUneRangee`.
 *
 *  🔴 ET C'EST ÉCRIT ICI, UNE FOIS, PARCE QUE DEUX LECTEURS EN DÉPENDENT —
 *  le cadrage ET `derniereRangee`. La garde est née le 05/09 dans la boucle du
 *  cadrage seule ; `poserLesBornes`, arrivé du 04/09 par un autre siège, prend
 *  la DERNIÈRE rangée d'un périmètre — et sur B2 la dernière au sens du document
 *  est l'INTÉRIEURE. Les deux bornes seraient descendues dans le contenant de
 *  transport. ⭐ *Une règle vraie à deux endroits qui n'est écrite qu'à un seul
 *  est fausse au second dès que le cas qui les sépare arrive.* */
function rangeesDe(racine) {
  if (!racine || typeof racine.querySelectorAll !== "function") return [];
  return [...racine.querySelectorAll(RANGEES)]
    .filter((r) => !(r.parentElement && r.parentElement.closest(RANGEES)));
}


/** 🔴 LA **DERNIÈRE** RANGÉE D'UN PÉRIMÈTRE — jamais la première.
 *
 *  ⛔ `querySelector` REND LA PREMIÈRE, ET C'EST TOUT LE PIÈGE. Les deux
 *  lectures d'avant l'employaient : tant qu'un écran ne portait qu'une rangée,
 *  « la première » et « la dernière » étaient le même nœud, et la loi d'Eric
 *  tenait PAR COÏNCIDENCE. R Abilities en porte deux depuis ce matin — c'est le
 *  premier écran du dépôt où les deux mots cessent de désigner la même chose.
 *  ⭐ Écrit dans ce sens, un écran à trois rangées est servi sans qu'on y
 *  revienne ; écrit à l'envers, il l'aurait été de travers en silence. */
function derniereRangee(perimetre) {
  const toutes = rangeesDe(perimetre);
  return toutes.length > 0 ? toutes[toutes.length - 1] : null;
}

/** 🔴 LE PÉRIMÈTRE D'UNE BORNE — jusqu'où elle a le droit de descendre.
 *
 *  ⛔ JAMAIS LA CARTE ENTIÈRE SUR UN CATALOGUE : là où les pages ALTERNENT (un
 *  rail, une fiche visible à la fois), chaque fiche porte SA pastille et SA
 *  rangée — leçon des cinq dons du 20/08. Sans cette borne-ci, les vingt-deux
 *  `?` de Destiny descendraient tous dans la rangée de la dernière fiche, et
 *  personne ne le verrait sans faire défiler.
 *  ⭐ La fiche d'abord, la carte ensuite : `closest` s'arrête au premier
 *  ancêtre qui correspond, donc l'ordre de la liste EST la règle. */
function perimetreDeLaBorne(borne) {
  return borne.closest(".fiche-dalle, .catalogue-card, [data-snap]")
    || borne.closest(".decision-card")
    || null;
}

/** 🔴 L'ABSOLU D'ERIC, 2026-09-04 : *« livre et `?` toujours dans la DERNIÈRE
 *  rangée. Dernière rangée de boutons = `?` et livre dedans. C'est un absolu. »*
 *
 *  ⛔ CE QUE ÇA REMPLACE : **TROIS écrivains** posaient ces deux bornes —
 *  `renderStepContent` pour le `?`, `poserLaSortie` pour le livre, et
 *  `garnirLaSortie` pour les deux. Aucun ne cherchait la DERNIÈRE rangée, et
 *  les trois se rattrapaient l'un l'autre : le résultat était juste, la règle
 *  ne l'était pas. **Un absolu tenu à trois endroits n'en est pas un** — c'est
 *  trois occasions de diverger (§6 pré, mot pour mot).
 *  ⭐ D'où UN SEUL passage, et il est déjà le point que TOUT chemin traverse
 *  (garde 18 : `cadrerLesRangees` suit immédiatement le `swapContent` de la
 *  scène). Les rangées greffées après la carte y sont, celles qui sortent par le
 *  retour anticipé de `poserLaSortie` aussi.
 *
 *  ⚠️ L'ORDRE DES DEUX TEMPS COMPTE, et il n'est pas interchangeable : on place
 *  les bornes AVANT de grouper, pour que le `prepend` du livre le mette devant
 *  le futur groupe. Le clavier suit le DOM, pas l'écran. */
function poserLesBornes(racine) {
  for (const borne of racine.querySelectorAll(BORNES)) {
    const rangee = derniereRangee(perimetreDeLaBorne(borne));
    /* ⛔ AUCUNE RANGÉE, AUCUN DÉPLACEMENT — et ce n'est pas un renoncement :
       §6 pré autorise l'`absolute` d'une borne « sur une dalle SANS rangée ».
       C'est le cas d'Équipement depuis le virage B3 du 23/08. */
    if (!rangee || borne.parentElement === rangee) continue;
    /* 🔴 « UNE CELLULE CONTENANT AU MOINS UN BOUTON » — Eric, 2026-09-04.
       ⭐ LE DUO ENCADRE DES GESTES, IL N'EN EST PAS UN. Une rangée qui ne
       porterait que le livre et le `?` serait deux bornes autour de rien : la
       colonne du milieu resterait vide et les deux ronds se liraient comme les
       boutons de l'écran, ce qu'ils ne sont pas. §7 le dit de la pastille —
       *« un `?` qui n'ouvre rien apprend à ne plus le regarder »* — et c'est la
       même famille : un organe qui prend la place d'un geste sans en être un.
       ⛔ On cherche donc un MAJEUR, pas un bouton : le livre et le `?` en sont
       eux-mêmes, et se compter soi-même n'a jamais rien prouvé. */
    if (!rangee.querySelector("button:not(.fiche-livre):not(.tuto-point)")) continue;
    if (borne.matches(".fiche-livre")) rangee.prepend(borne); else rangee.append(borne);
  }
}

function cadrerLesRangees(racine) {
  poserLesBornes(racine);
  for (const rangee of rangeesDe(racine)) {
    cadrerUneRangee(rangee);
  }
}
/* ⭐ LOT 315 — UNE ÉTAPE QUI SE REPEINT SEULE DEMANDE LE RECADRAGE (`EVENEMENT_RECADRER`,
   `socle.mjs`) : la coquille reste le SEUL placeur des bornes, et elle ne recadre que ce que
   l'étape a repeint. */
if (typeof document !== "undefined" && document && typeof document.addEventListener === "function") {
  document.addEventListener(EVENEMENT_RECADRER, (e) => { if (e && e.target) cadrerLesRangees(e.target); });
}

function paintTopbar() {
  /* ⛔ L'ÉQUIPEMENT N'A PLUS DE BARRE DU HAUT — Eric, 2026-08-23, en montrant
     l'écran : *« dégage tout ce que je vois à l'écran, tu recâbleras après »*.
     La bourse, le `?` et la loupe s'en vont avec la molette de catégories : le
     croquis de R ne les dessine pas, et l'écran ne porte plus que sa carte.
     ⏳ « Tu recâbleras après » — la bourse revient par `B1`/`B2`, la recherche
     par son propre écran. Ce qui part ici est le CÂBLAGE, pas le besoin.
     ⭐ Le slot, lui, PERSISTE (B0.19) : c'est sa loi, un écran le garnit ou le
     laisse vide. Compétences le garnit encore. */
  /* ⛔ COMPÉTENCES NE GARNIT PLUS LE SLOT DU HAUT — Eric, 2026-08-26 : *« la
     barre blanche doit TOTALEMENT disparaître »*. Sa molette de catégories et
     sa ligne de pool vivent désormais sur la DALLE FIXE de l'écran
     (`skills-step.mjs`, bande 1), où elles ont quelque chose sous elles.
     ⭐ Le slot, lui, PERSISTE et reste vide — c'est sa loi (B0.19), la même qui
     a servi à l'Équipement le 23/08. ⛔ Ne pas le supprimer : un écran futur
     peut le garnir, et le retirer demanderait de le réinventer. */
  const barre = null;
  frame.topbar.hidden = !barre;
  swapContent(frame.topbar, barre ? [barre] : []);
}

/** Le popup (III.4) — montré ou caché selon `state.popup`, jamais selon un
 *  nœud qui traînerait dans le contenu. */
function paintPopup() {
  /* ⚖️ LOT 351 — LA QUESTION DU MAÎTRE SE POSE EN FENÊTRE (ARCHI 35, 29/09, tranché en
     architecte) : posée dans `Layers`, sous l'interrupteur, elle faisait défiler la page de
     127 px à 1280 × 800 (mesuré au banc) — et Eric : *« on respecte les hauteurs de dalle,
     pas de scroll »*. ⭐ UN SEUL ÉCRIVAIN : `pendingStack`. La fenêtre en est la VUE,
     jamais un second état — `confirmLayerStack`, `saveAndConfirmLayerStack` et
     `cancelLayerStack` la ferment en le remettant à `null`. Même organe
     (`renderConfirmationPile`), trois voies intactes, et une réponse EXIGÉE (lot 201) :
     ni clic dehors, ni Échap. ⚠️ `state.popup` passe D'ABORD : un `Save` refusé dit son
     refus (`porteEnPanne`) sans lever la question, et la question revient quand on le
     ferme. */
  if (!state.popup && state.pendingStack && state.engine) {
    frame.popup.dataset.role = "guide";
    frame.popup.dataset.actions = "false";
    frame.popupLayer.show([renderConfirmationPile(state.document, state.engine.layers.verbs.query, applyDecisionAction)], { exigeUneReponse: true });
    return;
  }
  if (!state.popup) { frame.popupLayer.hide(); return; }
  /* la pastille §7 : le rôle se peint sur l'HÔTE, la CSS fait le reste. */
  frame.popup.dataset.role = state.popup.role || "guide";
  const contenu = [];
  if (state.popup.titre) contenu.push(el("h3", "popup-titre", [document.createTextNode(state.popup.titre)]));
  /* Le texte peut porter des sauts de ligne (la prose d'un record, le
     « what you already have ») : chacun devient un paragraphe, jamais un
     `innerHTML` — la coquille n'en a plus aucun depuis le lot 65. */
  for (const paragraphe of String(state.popup.texte).split("\n").filter((l) => l.trim() !== "")) {
    contenu.push(el("p", "popup-texte", [document.createTextNode(paragraphe)]));
  }
  /* 🔒 LOT 173 — UN POPUP PEUT PORTER DES ACTIONS (Eric, 07/09 04:0x : *« permettra
     aussi d'avoir l'option d'enlever un tool ou training du tableau »*). Chaque action
     est `{ mot, faire }` : le bouton n'émet qu'un geste, l'écran qui a ouvert le popup
     sait ce qu'il fait ; le popup se ferme d'abord, le geste redessine ensuite. Le mot
     dit le geste, et « Remove » DÉFAIT — donc le rouge de la famille (§6). */
  const actions = Array.isArray(state.popup.actions) ? state.popup.actions.filter((a) => a && typeof a.faire === "function") : [];
  /* 🏰 LOT 396 — UN POPUP PEUT DEMANDER UN MOT (« Join a campaign » : le code, le nom). `champs` : `{id, mot, valeur,
     secret}` ; la frappe s'écrit dans l'état du popup, donc un repeint ne la perd pas ; Entrée vaut l'action
     `principale`, et chaque action reçoit les valeurs. ⛔ Le champ est celui d'Identity (`.doc-field`), jamais un sosie. */
  const popup = state.popup;
  const champs = Array.isArray(popup.champs) ? popup.champs : [];
  const agir = (action) => { state.popup = null; action.faire(Object.fromEntries(champs.map((c) => [c.id, c.valeur]))); };
  const principale = actions.find((a) => a.principale === true);
  frame.popup.dataset.champs = String(champs.length > 0);
  for (const champ of champs) {
    const etiquette = el("label", "doc-field-label", [document.createTextNode(champ.mot)]);
    const saisie = document.createElement("input");
    saisie.type = champ.secret === true ? "password" : "text";
    saisie.id = `popup-champ-${champ.id}`;
    saisie.className = "doc-field-input";
    saisie.value = champ.valeur || "";
    saisie.autocomplete = "off";
    saisie.spellcheck = false;
    etiquette.setAttribute("for", saisie.id);
    saisie.addEventListener("input", () => { champ.valeur = saisie.value; });
    saisie.addEventListener("keydown", (e) => { if (e.key === "Enter" && principale) { champ.valeur = saisie.value; agir(principale); } });
    contenu.push(el("div", "doc-field", [etiquette, saisie]));
  }
  /* 🔴 LOT 201 — LE PIED QUI AGIT PREND LE POINTEUR, PAR LA DONNÉE : `.popup`
     est `pointer-events: none` (le lâcher du glisser, 20/08) et ses boutons
     l'héritaient — 📏 mesuré le 13/09, `elementFromPoint` au centre de « Fate's
     Hand » rendait la rangée `Done` du dessous. L'attribut dit à la feuille
     qu'il y a une rangée à atteindre ; la feuille ne rend le pointeur qu'à elle. */
  frame.popup.dataset.actions = String(actions.length > 0);
  if (actions.length > 0) {
    const rangee = el("div", "popup-actions");
    for (const action of actions) {
      const b = button(action.mot, () => agir(action));
      /* ⛔ Pas la classe de la SORTIE (`sortie-back` n'a qu'un producteur, garde 17) :
         c'est un bouton de fiche (`fiche-action`, l'octogone à libellé), et l'état
         `data-defait` peint le rouge de ce qui coûte. */
      b.className = "fiche-action popup-action";
      b.dataset.defait = action.defait ? "true" : "false";
      /* ⚖️ LOT 337 — UN BOUTON INERTE SE MONTRE ET NE SE TAPE PAS (Craft d'un objet qui ne se crafte
         pas) : le voile de la famille, `.fiche-action[disabled]` (fiche.css). */
      if (action.inerte === true) b.disabled = true;
      rangee.append(b);
    }
    contenu.push(rangee);
  }
  /* 🔴 LOT 201 — LA QUESTION EXIGE UNE RÉPONSE, ET C'EST LE POPUP QUI LE DIT
     (`exigeUneReponse`, posé par `popupDuJeu` jusqu'au lot 349 ; aujourd'hui par
     le verbe `popup` du dépôt voisin, lot 307) : `mountPopup` ne ferme plus au
     clic dehors et voile ce qu'il couvre. ⛔ Jamais `if (titre === …)` ici. */
  frame.popupLayer.show(contenu, { exigeUneReponse: state.popup.exigeUneReponse === true });
}

/* Le rail (B0.19) : garni par l'écran qui en a un, vidé pour les autres.
   Le SLOT ne bouge jamais — seul son contenu change, par `swapContent`
   comme la fiche. */
function paintAside() {
  const cfg = catalogueCourant();
  /* CH4 — le rail reçoit le destinataire de ses `snapTo`. ⚠️ Il est RECONSTRUIT
     à chaque `refresh()` (`swapContent` juste en dessous), donc ses écouteurs
     meurent et renaissent avec lui : aucun ne fuit, aucun ne double. C'est le
     slot qui persiste, pas son contenu (SOCLE.md). */
  /* ⬆️ LOT 399 — les classes et les sous-classes d'un niveau défilent dans ce même rail (Eric, 27/12). */
  const etape = STEPS[state.step].id, ecranDeNiveau = state.lore ? null : ecranDesNiveaux(state.niveaux, etape);
  const railDeNiveau = ecranDeNiveau ? renderRailDesNiveaux(state.niveaux, etape, catalogueDesClasses, applyDecisionAction) : null;
  const rail = railDeNiveau || (cfg && ecranDeNiveau === null ? renderCatalogueRail(catalogueCtx(cfg), applyDecisionAction) : null);
  /* ⭐ Et le PANNEAU DE LORE non plus (lot 82) : on lit une page, on ne
     parcourt plus un catalogue. Même raison exactement que le 2ᵉ palier. */
  /* ⭐ ET LE PARCOURS FERME LE RAIL DÈS LE `Choose` (Eric, 2026-08-19) :
     *« quand on a choisi Choose pour une species ON PASSE EN MODE FF »*, et on
     y reste. Le rail ne revient qu'au catalogue — c'est-à-dire quand plus
     aucune espèce n'est retenue, après un `Cancel` (écrit `I changed my mind`
     jusqu'au 05/09). Mesuré le 30/09, lot 369 : Dwarf conclu, `Cancel`, le
     rail des espèces revient. */
  const enParcours = cfg && cfg.parcours &&
    etatDeLEtape({ decisions: state.decisions, document: state.document, racine: cfg.path }) !== ETAT.catalogue;
  /* ⚠️ `!== 2` EST DEVENU `< 2` LE 2026-08-20, et c'est le 3ᵉ palier qui l'a
     exigé : BS gardait son rail alors que B0, juste avant lui, l'avait perdu.
     La condition ne parlait pas de « au-delà du catalogue », elle nommait UN
     palier — donc le suivant repassait à travers. Mesuré dans la page. */
  const show = Boolean(railDeNiveau) || (Boolean(rail) && state.palier < 2 && !state.lore && !enParcours); // le menu des choix (B2.3) n'a pas de rail : il n'y a plus douze fiches à suivre
  frame.aside.hidden = !show;
  /* 🔴 LE RAIL A DEUX LARGEURS, ET C'EST L'ÉCRAN QUI LE DIT — Eric,
     2026-09-03 : le rail des 22 arcanes ne porte plus des vignettes mais un
     chiffre et un symbole, et il tombe de 90 blg à 40.
     📏 40 N'EST PAS CHOISI, IL EST CE QUI RESTE : `8 | rail | 8 | fiche | 8`
     (Eric) et la fiche à `375 × 0,85 = 319` (son dézoom) laissent 32 de cran.
     Avec les 8 de rembourrage à gauche : 40. À 4 blg près, `XVIII` (28,5) n'y
     tenait plus.
     ⚖️ « étroit » NOMME UNE GÉOMÉTRIE, PAS UN CATALOGUE : le jour où un autre
     écran veut un rail de chiffres, il déclare `railColonnes`/`railEtroit` et
     la feuille suit — un sélecteur par genre aurait été à recopier. */
  frame.area.dataset.aside = show ? (cfg && cfg.railEtroit ? "etroit" : "on") : "off";
  /* ⭐ L'ÉCRAN DIT SA LETTRE, ET LUI SEUL (Eric, 2026-08-19) — c'est la moitié
     du modèle qui a tout réparé : une DALLE ne peut pas savoir s'il y a un
     rail, seul l'écran le sait. Le chapeau de chapitre s'est déclaré « FF3 »
     sur huit chapitres alors qu'il était un F sur quatre d'entre eux, parce
     que le modèle lui demandait une chose qu'il ignorait.
     F = le menu latéral est là · FF = il ne l'est pas. */
  frame.area.dataset.ecran = show ? "F" : "FF";
  swapContent(frame.aside, show ? [rail] : []);
}

/* ══ LES DEUX SEULS VERBES DE REDESSIN (SOCLE.md) ═══════════════════════ */

/** UNE MISE À JOUR — le défilement SURVIT. C'est ce qu'appelle chaque
 *  clic de choix. */
/* ══ LA MÉMOIRE SUIT LE DOCUMENT — quel que soit le geste qui l'a changé ═══
   🔴 POURQUOI ICI, ET PAS DANS `rebuild()`. `rebuild` est le passage obligé
   des CHOIX, pas des changements de document : `rename`, `describe`, `confirm`
   et `revoke` écrivent le document puis appellent `refresh()` sans repasser par
   lui. Une sauvegarde posée dans `rebuild` aurait donc perdu le NOM du
   personnage — le premier champ que le joueur remplit.
   ⭐ `refresh()` est le seul point que TOUS les gestes traversent. On n'y écrit
   pas « à chaque repeinte » pour autant : on compare le texte canonique à
   celui qu'on a déjà gardé. Tourner le téléphone repeint et n'écrit rien.
   ⛔ ET C'EST LE MÊME TEXTE QUE L'EXPORT, par la même fonction : deux
   sérialisations donneraient deux personnages identiques que rien ne
   reconnaîtrait comme tels. */
let dernierTexteGarde = null;
/* 🗄️ LOT 366 — `texteDeLExemple` (lot 350, la référence de « pas de perso en cours ») est
   parti avec l'exemple : la page n'en charge plus. « Pas de perso en cours » se lit dans la
   donnée du document (`personnageEnCours`, universe-step.mjs). */
function memoriser() {
  if (!state.document) return;
  const texte = canonicalText(state.document);
  if (texte === dernierTexteGarde) return;
  dernierTexteGarde = texte;
  const issue = ecrirePersonnage(texte);
  state.memoire = issue.ok ? { ok: true } : { ok: false, raison: issue.raison };
  /* ⚖️ LOT 374 — § 10 : la copie de l'app suit chaque modification, en différé, pour un perso qui
     est dans My characters (`planifierLEnvoi` le sait ; les autres n'ont que la copie de travail). */
  planifierLEnvoi();
  /* ⚖️ LOT 367 — LA MARQUE DU RECALAGE TOMBE AU PREMIER GESTE : le personnage a divergé de son
     repère (`marqueVivante`). Un rechargement ne la fait pas tomber — il ne change que ce que
     la dérivation estampille. */
  if (state.recalage && !marqueVivante(state.recalage, state.document)) {
    state.recalage = null;
    oublierRecalage();
  }
}

/* ══ LA VUE DOUBLE — lot 120 ═══════════════════════════════════════════════
   ⭐ DEUX QUESTIONS, DEUX RÉPONSES, ET LES CONFONDRE SERAIT LE DÉFAUT :
   `vueDoubleVoulue()` dit ce que le JOUEUR a demandé (une clef de
   navigateur) ; `laPlaceDuDouble()` dit ce que la FENÊTRE porte. La vue
   rendue est le ET des deux — et la préférence, elle, ne se perd jamais :
   rétrécir sa fenêtre replie l'affichage, la rouvrir le rend. */
function laPlaceExiste() {
  return laPlaceDuDouble(window.innerWidth, window.innerHeight, document.documentElement);
}
/* 🪟 LOT 307 — LE RÉGIME EST DEMANDÉ À L'ORGANE UNIQUE (`regimeDeLaVue`, double-ecran.mjs).
   ⭐ La place (lot 120) et la COMMANDE du joueur restent les deux mêmes questions ; ce qui
   s'ajoute est l'étape : Equipment s'ouvre en DEUX PAGES quand le double est commandé — par la
   lune de l'Équipement, ou l'interrupteur `Double view` du Menu (une seule préférence).
   ⛔ Plus d'ouverture d'office (Eric, 27/09 : « Une commande pour ouvrir le double écran »).
   ⛔ Sous la place, rien ne change — ni ici, ni ailleurs.
   ⚠️ `etape` n'est donnée qu'une fois le moteur monté : l'Équipement en charge n'est qu'un
   « Loading… », et deux « Loading… » côte à côte ne diraient rien. */
function regimeCourant() {
  const cran = STEPS[state.step];
  return regimeDeLaVue({ place: laPlaceExiste(), voulue: vueDoubleVoulue(),
    satellite: pageVoisineDeLEquipement() !== null,
    etape: state.engine && cran ? cran.id : null });
}
function vueDoubleRendue() { return regimeCourant().double; }
/** Les deux panneaux sont-ils deux PAGES de l'Équipement (et non deux étapes) ? */
function enDeuxPages() { return regimeCourant().pages; }
/** 🪟 La moitié d'écran que le rendu EN COURS occupe — lue par `equipmentCtx`, posée par
 *  `peindreLaVue` pour la page active, prêtée par `rendreLaPageVoisine` pour l'autre. */
let demiEcranEnCours = null;

/** Le cran que porte le panneau PASSIF quand on allume la vue double.
 *
 *  🔴 « Par défaut Menu, mais configurable » (Eric, 2026-09-02) — le défaut
 *  est donc le Menu. ⚠️ SAUF SI L'ACTIF EST DÉJÀ LE MENU : deux Menu côte à
 *  côte ne diraient rien, et le joueur aurait allumé un réglage pour voir
 *  deux fois le même écran. Il reçoit alors l'étape suivante. */
function cranSecondParDefaut() {
  return state.step === 0 ? 1 : 0;
}

/** 🔴 LE PANNEAU ACTIF CHANGE — et c'est le SEUL endroit qui réassigne
 *  `frame`. Eric : on change de panneau actif en cliquant dessus.
 *
 *  ⭐ LES DEUX PANNEAUX ÉCHANGENT LEURS CRANS, ILS N'ÉCHANGENT PAS LEUR
 *  CONTENU : le panneau qu'on active garde l'écran qu'il montrait déjà, donc
 *  son défilement, son rail et son popup survivent au changement. C'est la
 *  même loi que le reste du cadre — on écrit des attributs, on ne déplace pas
 *  de nœuds. */
function activerPanneau(rang) {
  if (!vueDoubleRendue()) return;
  /* 🪟 LOT 307 — deux pages de l'Équipement sont VIVANTES toutes les deux : il n'y a pas de
     panneau à réveiller, et échanger les crans enverrait le second vers une autre étape. */
  if (enDeuxPages()) return;
  if (panneaux[rang] === frame) return;
  const ancien = state.step;
  state.step = state.stepSecond;
  state.stepSecond = ancien;
  frame = panneaux[rang];
  refresh();
}

/** Ce que la vue pose sur le DOM — des ATTRIBUTS, jamais un nœud (SOCLE.md).
 *
 *  ⚠️ ELLE COURT AVANT `appliquerEchelle`, et l'ordre compte : l'échelle lit
 *  `--colonnes`, que `data-vue` gouverne. Peindre après ferait calculer le
 *  facteur sur la largeur d'avant — le même piège que la grandeur du 30/08. */
function peindreLaVue() {
  const { double, pages } = regimeCourant();
  document.documentElement.dataset.vue = double ? "double" : "simple";
  /* 🪟 LOT 307 — EN DEUX PAGES, LES CÔTÉS VIENNENT DE L'ORGANE (`pagesDuDoubleEcran`) : la page
     que la lune a choisie à GAUCHE (la flèche ← du croquis), l'active à droite. ⛔ En vue simple
     ou en double d'étapes, rien. */
  const cotes = pages ? pagesDuDoubleEcran({ active: pageActiveDeLEquipement(), voisine: pageVoisineDeLEquipement() }) : null;
  demiEcranEnCours = cotes ? { cote: cotes.active, page: null } : null;
  /* 🌕 LE RAIL SEUL, AU-DESSUS DE LA PRINCIPALE (figure ④) : l'attribut dit à la feuille que le belt
     reprend son format étroit sur le volet droit, et que la barre du volet gauche porte la lune du
     satellite et « Back to one screen ». ⛔ Hors satellite, il n'existe pas. */
  if (cotes) document.documentElement.dataset.pages = "satellite";
  else delete document.documentElement.dataset.pages;
  if (cotes && !belt.satellite) monterLaBarreDuSatellite();
  if (belt.satellite) {
    belt.satellite.hidden = !cotes;
    belt.unEcran.hidden = !cotes;
    swapContent(belt.satellite, cotes ? [construireLaLune({ principale: cotes.droite, satellite: cotes.gauche, rail: true,
      surChoix: (v) => { choisirLeSatellite(v); refresh(); } })] : []);
  }
  if (!double) {
    /* ⭐ EN VUE SIMPLE, L'ACTIF REDEVIENT LE PANNEAU 0 — sinon un joueur qui
       rétrécit sa fenêtre pendant qu'il travaille dans le panneau de droite
       verrait disparaître celui qu'il commandait. */
    frame = panneaux[0];
  } else if (state.stepSecond === state.step) {
    /* ⛔ DEUX PANNEAUX SUR LE MÊME CRAN NE PEUVENT PAS ARRIVER : le second
       céderait au premier et l'écran montrerait deux fois la même chose. On
       le rattrape ici, à l'endroit unique où la vue se décide. */
    state.stepSecond = cranSecondParDefaut();
  }
  for (const panneau of panneaux) {
    const actif = panneau === frame;
    if (cotes) {
      /* 🪟 LOT 307 — DEUX VRAIS ÉCRANS : les deux panneaux sont montrés, aucun n'est inerte
         (chacun garde ses gestes — Eric : le dépôt se fait de l'un dans l'autre), et le
         capteur d'éveil se tait. L'actif garde son halo : c'est la page que le belt nomme. */
      panneau.racine.hidden = false;
      panneau.racine.dataset.actif = String(actif);
      panneau.racine.dataset.cote = actif ? cotes.active : (cotes.active === "gauche" ? "droite" : "gauche");
      panneau.contenu.inert = false;
      panneau.eveil.hidden = true;
      continue;
    }
    /* ⛔ `hidden`, et la feuille ne pose son `display` que sur
       `:not([hidden])` — un `display: none` écrit dans `shell.css` est le
       défaut n°3 (garde 4), et une règle d'auteur inconditionnelle battrait
       de toute façon le `[hidden]` de l'agent utilisateur. */
    panneau.racine.hidden = !double && !actif;
    panneau.racine.dataset.actif = String(actif);
    /* 🔴 L'ORDRE GAUCHE/DROITE SUIT LE BELT — Eric : *« couleur la plus à
       gauche dans le menu = écran le plus à gauche »*. ⚠️ Conséquence non
       tranchée, écrite en « À TRANCHER » dans la spec : quand l'actif passe
       DEVANT le passif dans l'ordre des crans, les deux panneaux échangent de
       côté. C'est le croquis pris à la lettre. */
    const monCran = actif ? state.step : state.stepSecond;
    const autreCran = actif ? state.stepSecond : state.step;
    panneau.racine.dataset.cote = monCran <= autreCran ? "gauche" : "droite";
    /* 🔴 LE PASSIF EST INERTE, ET SON CAPTEUR EST LA SEULE PORTE. Les deux
       moitiés comptent : `inert` retire le contenu du clic, du focus clavier
       et du lecteur d'écran ; le capteur rend au joueur un chemin — au doigt
       comme au clavier — vers le panneau qu'il veut commander. */
    panneau.contenu.inert = !actif;
    panneau.eveil.hidden = actif;
  }
}

/** 🔴 LA VUE SE POSE, PUIS L'ÉCHELLE SE REPOSE — et seulement si la vue a
 *  CHANGÉ.
 *
 *  ⚠️ L'ORDRE EST LA MOITIÉ DU MÉCANISME, et c'est le défaut du 30/08 sous une
 *  autre forme : `appliquerEchelle` lit `--colonnes`, que `data-vue`
 *  gouverne. Poser la vue APRÈS le calcul ferait tenir le facteur d'une app de
 *  375 à une app de 758 — le panneau déborderait de la fenêtre d'un facteur
 *  deux, à tous les crans.
 *  ⭐ ET LE TEST DE CHANGEMENT ÉVITE LE RECALCUL INUTILE : la vue est peinte à
 *  chaque `refresh()` (c'est ce qui la garde vraie), l'échelle ne se rejoue
 *  qu'aux deux instants où elle peut avoir bougé. */
function reglerLaVue() {
  const avant = document.documentElement.dataset.vue;
  peindreLaVue();
  if (document.documentElement.dataset.vue !== avant) appliquerEchelle();
}

/** Rendre l'écran d'un AUTRE cran que l'actif — pour le panneau passif.
 *
 *  🔴 ON PRÊTE LE CRAN, ON NE DUPLIQUE PAS LE MOTEUR. `renderStepContent`
 *  fait 518 lignes de branches sur `state` ; en écrire une seconde version
 *  pour le panneau de gauche donnerait deux moteurs d'écrans qui divergeraient
 *  au premier réglage — la maladie que ce dépôt a déjà payée plusieurs fois
 *  (les deux pieds, les deux échelles typographiques).
 *
 *  📏 ET LE PRÊT EST SÛR PARCE QUE C'EST UNE LECTURE, mesuré avant de
 *  l'écrire : `renderStepContent` n'écrit AUCUN `state` et n'arme AUCUN
 *  minuteur — zéro occurrence de `state.x =`, `setTimeout` et
 *  `programmerDestiny` dans ses 518 lignes.
 *  ⛔ LE `finally` N'EST PAS UNE PRÉCAUTION DE STYLE : un écran qui jetterait
 *  pendant son rendu laisserait le builder entier sur le cran du panneau
 *  passif — c'est-à-dire que le `Done` du joueur signerait la mauvaise étape. */
function rendreLEcranDe(index) {
  const avant = { step: state.step, palier: state.palier, lore: state.lore, cursor: state.cursor };
  Object.assign(state, { step: index, palier: 1, lore: null, cursor: 0 });
  try {
    return poserLaSortie(renderStepContent(), renderSortieEtape());
  } finally {
    Object.assign(state, avant);
  }
}

/** 🌕 LOT 307 — la lune du satellite et « Back to one screen », sur la barre du rail : montés UNE
 *  fois, au premier satellite (voir `monterBelt`). */
function monterLaBarreDuSatellite() {
  const satellite = el("span", "belt-satellite");
  const unEcran = button(MOT_UN_SEUL_ECRAN, () => { choisirLeSatellite(null); refresh(); });
  unEcran.className = "belt-un-ecran";
  belt.racine.append(satellite, unEcran);
  belt.satellite = satellite;
  belt.unEcran = unEcran;
}

/** 🪟 LOT 307 — RENDRE LA PAGE VOISINE DE L'ÉQUIPEMENT. ⭐ Même prêt que `rendreLEcranDe` :
 *  on ne duplique pas le moteur d'écrans, on lui prête une moitié d'écran le temps d'un rendu
 *  (`demiEcranEnCours`), et le `finally` la rend — un rendu qui jetterait laisserait sinon la
 *  page active se croire voisine. */
function rendreLaPageVoisine() {
  const cotes = pagesDuDoubleEcran({ active: pageActiveDeLEquipement(), voisine: pageVoisineDeLEquipement() });
  const voisine = { cote: "gauche", page: cotes.gauche };
  const avant = demiEcranEnCours;
  demiEcranEnCours = voisine;
  try {
    return poserLaSortie(renderStepContent(), renderSortieEtape());
  } finally {
    demiEcranEnCours = avant;
  }
}

function refresh() {
  /* ⚠️ AVANT DE PEINDRE, pas après : le Menu affiche `state.memoire`, et
     l'écrire après le rendu montrerait l'état du tour précédent. */
  memoriser();
  /* 🖐️ LOT 361 — un repeint ne casse ni le clic en cours (il attend sa fin), ni le texte tapé (il s'enregistre
     d'abord, ou il revient) : `repeint.mjs`. ⭐ Après `memoriser()` : l'état se garde tout de suite, seul le
     repeint attend. */
  const apres = avantLeRepeint(refresh);
  if (!apres) return;
  reglerLaVue();
  /* 📚 LOT 393 — avant de peindre : le mot d'un choix mort qui vise un catalog nomme sa ligne. */
  connaitreLesCatalogues(cataloguesConnus());
  paintBelt();
  paintAside();
  paintTopbar();
  paintPopup();
  if (!laFicheResteEnPlace()) swapContent(frame.stage, poserLaSortie(renderStepContent(), renderSortieEtape()));
  /* 🔴 LE CADRAGE SE FAIT ICI, ET SEULEMENT ICI — au moment où le contenu ENTRE
     DANS LE DOCUMENT. Eric, 2026-09-04, après trois réparations partielles :
     *« c'est toujours pas bon »*.
     ⛔ CE QUE LES DEUX POINTS PRÉCÉDENTS RATAIENT : `renderCard` ne voit pas une
     rangée greffée après lui, et `garnirLaSortie` n'est PAS TRAVERSÉ quand
     `poserLaSortie` sort par son retour anticipé (`hotes.length === 0`) — c'est
     le cas de Skills, dont la rangée part en frère de la carte et arrive à la
     scène sans être passée par aucun des deux. Mesuré : `Done` à **44×44**,
     `scrollWidth` 55 pour `clientWidth` 44, libellé rogné.
     ⭐ ET C'EST MA PROPRE LOI D'UN CRAN PLUS HAUT : *un besoin satisfait
     plusieurs fois n'est pas plus sûr, c'est autant d'occasions de diverger.*
     Un seul point de passage obligé, et tout chemin futur y passera aussi sans
     qu'on ait à y penser. */
  cadrerLesRangees(frame.stage);
  /* ⭐ ET LE RUBAN DE DALLES SE POSE ICI, POUR LA MÊME RAISON, À LA MÊME LIGNE : c'est
     l'instant où le contenu entre dans le document, et une position de défilement ne
     s'écrit pas sur un nœud détaché. 🔴 L'étape, elle, ne peut PAS le faire — mesuré :
     son `peindre()` tourne sur un arbre détaché (`isConnected: false`, `clientWidth: 0`),
     et l'écriture y tombait dans le vide sans rien dire.
     📏 Ce qu'on répare, relevé dans l'application toutes les 40 ms : 910 → **0** → 585.
     La roue attendait une image pour se replacer, donc entre le repeint et l'image
     suivante elle montrait son début — et sur un onglet en arrière-plan, jamais.
     📌 Muet quand aucune roue n'a été construite dans ce rendu. */
  poserLesDalles();
  poserLesRoues();
  lireLesLignesUtiles();
  if (STEPS[state.step].id === "review") void servirLaFiche();   /* lot 398 — la place de la fiche est dans le document */
  frame.spy.settle();
  /* LOT 70 — la géométrie des chevrons et de l'amorce se relit ici, comme
     le spy : un remplacement de contenu n'émet aucun `scroll`, et `resize`
     passe par ce verbe. SANS annonce — un choix cliqué n'est pas une
     surface neuve. */
  frame.scroller.settle();
  niveaux.suivre(STEPS[state.step].id);   /* lot 399 — le document a pu changer sous les niveaux, ou n'être plus le même */
  prechaufferLaSuite();
  peindreLePassif();
  apres();   // 🖐️ LOT 361 — le texte qu'un champ n'avait nulle part où écrire revient dans son champ repeint
}

/** Le second panneau — rendu APRÈS l'actif, et seulement s'il est à l'écran.
 *
 *  ⭐ SON RAIL ET SA BARRE DU HAUT RESTENT VIDES, et c'est délibéré : ce sont
 *  des slots que l'écran ACTIF garnit (`paintAside`, `paintTopbar` visent
 *  `frame`). Le panneau passif est une VUE ; lui donner un rail de catalogue
 *  qu'on ne peut pas cliquer serait promettre un geste qui n'existe pas. */
function peindreLePassif() {
  const passif = panneaux.find((p) => p !== frame);
  if (!passif || passif.racine.hidden) {
    /* 🪟 LOT 307 — « Back to one screen » cache le panneau voisin : on n'y laisse pas une page
       de l'Équipement qui se croirait encore une moitié d'écran. */
    if (passif && passif.stage.querySelector("[data-demi-ecran]")) swapContent(passif.stage, []);
    return;
  }
  if (enDeuxPages()) {
    /* 🪟 LOT 307 — la page VOISINE de l'Équipement, pas le cran du panneau passif */
    swapContent(passif.stage, rendreLaPageVoisine());
    cadrerLesRangees(passif.stage);
    poserLesDalles();
    poserLesRoues();
    passif.spy.settle();
    passif.scroller.settle();
    return;
  }
  /* `poserLaSortie` rend une LISTE de nœuds (le contenu, et la rangée de
     sortie quand l'écran ne l'a pas absorbée) — la même que `refresh` passe à
     `swapContent`. ⛔ L'envelopper dans un tableau de plus poserait un
     tableau dans le DOM. */
  swapContent(passif.stage, rendreLEcranDe(state.stepSecond));
  poserLesDalles();            /* ⭐ même loi pour le second panneau — voir `refresh` */
  poserLesRoues();
  passif.spy.settle();
  passif.scroller.settle();
}

/** UNE NOUVELLE SURFACE — changement d'étape, ou changement de palier. Le
 *  défilement repart EN HAUT, et c'est le SEUL endroit du dépôt qui le
 *  décide (`swapContent` ne le fait jamais tout seul).
 *
 *  `at` : l'index du point d'aimantation sur lequel se poser, quand « en
 *  haut » serait un mensonge — un écran qui reprend un choix déjà fait doit
 *  s'ouvrir DEVANT ce choix. C'est le seul écart, il est nommé, et il passe
 *  par `keepInView` (socle.mjs) plutôt que par un second calcul maison. */
function openSurface(at) {
  refresh();
  const snaps = frame.stage.querySelectorAll("[data-snap]");
  const target = Number.isInteger(at) ? snaps[at] : null;
  if (target) keepInView(frame.stage, target, "y-start");
  else frame.stage.scrollTo({ top: 0, behavior: "instant" }); // `instant` : arriver n'est pas voyager (voir swapContent)
  frame.spy.settle();
  /* LOT 70 — AVEC annonce : une surface neuve qui défile se montre une
     seconde (B0.22b, et la réserve de découvrabilité de l'architecte —
     l'indicateur iOS qui flashe à l'ouverture d'une vue, la comparaison
     d'Eric elle-même). Un écran qui tient en entier n'annonce RIEN :
     mesuré à 1440, Universe flashait deux chevrons sur un champ 800/800. */
  frame.scroller.settle(true);
}

/* ⚠️ `resize` appelle `refresh`, PAS `openSurface` : tourner le téléphone ne
   doit pas renvoyer le joueur en haut d'un écran de 16 513 px. C'était le
   cas avant ce lot (l'ancien `render` était branché tel quel sur `resize`),
   et personne ne l'avait mesuré. */
/* 🔴 L'ÉCHELLE SE REPOSE À CHAQUE REDIMENSIONNEMENT, ET AVANT LE REDESSIN.
   En mode automatique le cran DÉPEND de la fenêtre : tourner la tablette ou
   étirer la colonne du VTT peut changer de cran, et la grandeur avec. L'ordre
   compte — `appliquerEchelle` d'abord, `refresh` ensuite, sinon l'écran se
   redessine sur la grandeur d'avant.
   ⛔ Elle n'écrit que deux attributs sur `<html>` : aucun nœud n'est touché,
   donc le défilement survit (SOCLE.md, « le cadre »). */
/* 🔴 ET LA VUE SE RÈGLE AVANT L'ÉCHELLE (lot 120) : redimensionner peut faire
   franchir la PORTE du double affichage — la place apparaît, ou disparaît — et
   l'échelle se calcule sur une app d'une ou de deux colonnes. Poser la vue
   après ferait tenir le facteur de l'app d'avant. */
function surRedimensionnement() { reglerLaVue(); appliquerEchelle(); refresh(); }
window.addEventListener("resize", surRedimensionnement);
/* Au démarrage, le même ordre qu'au redimensionnement : la vue dit combien de
   colonnes, l'échelle mesure ce que la fenêtre en porte, le rendu suit. */
poserSondeTexte(document);
reglerLaVue();
appliquerEchelle();
refresh();

/* ══ LE DÉCOR — LOT 134 ════════════════════════════════════════════════════
   Le registre des fonds charge SÉPARÉMENT du moteur, et c'est délibéré : un
   moteur en panne laisse quand même au joueur le décor qu'il a choisi, et un
   registre illisible ne retarde pas d'une milliseconde le montage des couches.
   Les deux n'ont rien à se dire.

   ⚠️ CE QUE CE FIL NE PEUT PAS FAIRE, ÉCRIT ICI PARCE QUE ÇA NE SE VOIT PAS :
   `tokens.css` a déjà peint la collection PAR DÉFAUT avant qu'un module ait
   tourné. Un joueur qui a choisi une autre collection voit donc le défaut le
   temps d'un aller-retour réseau. ⛔ Le remède serait de recopier la paire
   choisie quelque part que la page lit AVANT ses modules — c'est-à-dire une
   seconde source de vérité, libre de mentir le jour où une collection change
   de fichiers. On paie l'aller-retour plutôt que le mensonge. */
(async () => {
  const registre = await chargerRegistre();
  if (!registre) return;                       // ⛔ pas de registre = pas de réglage, jamais une liste vide
  state.registreFonds = registre;
  appliquerCollection(collectionServie(registre, fondVoulu()), document.documentElement);
  refresh();                                   // le Menu peut maintenant montrer le sélecteur
})();

/* ══ 🗄️ LE STOCKAGE MONTE À CÔTÉ DU MOTEUR, ET SANS LUI ════════════════════
   ⭐ IL N'A BESOIN NI DE LA PILE NI DU SCHÉMA pour lister : ranger et lister des octets ne demande
   pas de savoir dériver un personnage. Seule la RÉOUVERTURE attend le moteur (`moteurPret`).
   ⛔ ET SA PANNE NE TUE PAS LE BUILDER : elle se dit dans My characters et au Menu. */
(async () => {
  try { await monterLeStockage(); } catch (cause) {
    signalerStockagePret(null);                  // 📚 LOT 388 — le moteur ne l'attend pas pour rien
    state.personnagesListe = { etat: "refus", raison: cause && cause.message ? cause.message : String(cause) };
    refresh();
  }
})();

/* Le moteur charge en tâche de fond ; l'écran s'affiche immédiatement
   (placeholder « Loading… » sur l'étape Compétences) et se corrige une
   fois la pile montée et le premier `rebuild` fait. */
(async () => {
  try {
    /* 📍 la fiche de secours se charge à côté, et ne fait jamais échouer le
       démarrage : son propre chargeur avale l'échec et le NOMME
       (`etatDeLaFicheDeSecours`) — sans elle, une fiche SRD est sans prose,
       pas sans `Choose`. */
    /* 📚 LOT 388 — les livres du lieu du joueur (Vault) d'abord ; les fichiers servis ne comblent que le reste. */
    const [engine, schema] = await Promise.all([demarrerLeMoteur(), loadDocSchema(), chargerLaFicheDeSecours()]);
    poserLeMoteur(engine);
    /* LOT 54 — construit UNE FOIS ; `rename`/`describe` ci-dessous
       réutilisent la MÊME instance à chaque action, jamais reconstruite par
       clic (le schéma ne change pas en cours de session). ⚖️ LOT 366 — AVANT de
       lire la mémoire : la fiche vierge d'une première visite naît par lui. */
    state.docWriters = createDocWriters({ schema });
    /* ══ ON REPREND LE PERSONNAGE DU NAVIGATEUR, S'IL Y EN A UN ═════════════
       ⭐ ET IL N'A PAS BESOIN D'ÊTRE « MIGRÉ » QUAND LES RÈGLES BOUGENT. Le
       document ne garde pas une fiche calculée : il garde les CHOIX et les
       SIGNATURES, et `rebuild()` re-dérive tout depuis la pile montée. Un
       personnage gardé avant la bascule des compétences FH est donc REJOUÉ sur
       les couches du jour, et ce qui ne passe plus est verrouillé et NOMMÉ par
       l'organe qui existe déjà (« These skills are no longer valid for this
       class »). Rien de neuf à écrire pour ça.
       ⚠️ ET S'IL N'EST PLUS DÉRIVABLE DU TOUT, `rebuild()` le dit déjà
       (`derivationImpossible`) au lieu de faire tomber la page.
       ⛔ UN REFUS DE LECTURE NE SE TAIT PAS : on repart d'une fiche vierge ET
       on garde la raison, que le Menu affiche. Repartir en silence ferait
       croire au joueur que son personnage n'a jamais existé.
       ⚖️ LOT 366 — RIEN À REPRENDRE, C'EST UNE FICHE VIERGE, JAMAIS L'EXEMPLE.
       Eric, 30/09 : « Fiche vierge ». La page ne charge plus l'exemple commité :
       il reste au dépôt pour les bancs et les tests. ⛔ Seul un stockage VIDE (ou
       illisible) change de sens : un personnage gardé est repris tel quel. */
    const garde = lirePersonnage();
    if (garde.etat === "refus") state.memoireIgnoree = garde.raison;
    /* ⚖️ LOT 374 — le texte GARDÉ, avant que le démarrage ne le retouche : la réouverture le
       compare à la copie de l'app (`reouvrirLaCopieDeTravail`). */
    if (garde.etat === "lu") travailAuDemarrage = repereDuPersonnage(garde.document);
    state.document = garde.etat === "lu" ? garde.document : personnageNeuf(null);
    /* 🎒 LOT 356 — SAUF LE TROP-PLEIN DU SAC, QUI S'ÉCRIT (`leSacNormalise`) : Eric, 29/09, *« quand il y a un trop
       plein, il doit créer des nouveaux "containers" »*. ⭐ Rien ne change pour un document qui ne déborde pas —
       une fiche vierge n'a pas de sac, elle reste donc sa naissance (« pas de perso en cours », lot 366). */
    state.document = leSacNormalise(state.document);
    /* 🔴 LOT 188 — la pile montée se range sur le document AVANT de dériver :
       un personnage gardé avec une couche de moins ne tombe plus sur l'écran
       mort au rechargement (voir `alignerLaPileSurLeDocument`). */
    alignerLaPileSurLeDocument();
    /* ⚖️ LOT 367 — un perso sauvé avant une mise à jour des règles se recale sur la pile
       montée AVANT de dériver, et la marque se pose (ou se reprend) après. */
    const recalage = recalerSurLaPileMontee();
    rebuild();
    poserLaMarque(recalage, lireRecalage());
  } catch (error) {
    state.engineError = error.message;
  }
  refresh();
  /* ⚖️ LOT 374 — le rendez-vous : la réouverture de la copie de l'app peut lire le perso courant.
     ⭐ Même en panne : un moteur qui n'a pas démarré n'a pas de perso, et la réouverture le voit. */
  signalerMoteurPret();
})();
