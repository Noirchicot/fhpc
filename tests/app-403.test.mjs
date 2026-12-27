/* ══ SOWLREACH, L'APP — lot 403 ════════════════════════════════════════════
   Eric, 27/12 : *« pouvoir transformer en app pour pouvoir réduire la fiche latéralement. Que ça prenne peu d'espace en
   largeur par défaut »* · *« De base elle est à droite de l'écran, à l'ouverture du volet droit je l'imagine glisser vers la
   gauche en se déployant »* · *« Il serait bien d'avoir un point de retour vers le site FH »*.

   Ce que ces gardes tiennent : la géométrie de la fenêtre (`ui/app/fenetre.mjs`), où mène le point de retour, et l'aller et
   retour chez Dropbox (`ui/builder/app-lien.mjs`). ⚠️ Que la fenêtre SUIVE ne se voit que dans un vrai Chrome installé. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  LARGEUR_APP, LARGEUR_FENETRE, PLANCHER_DEUX, auBordDroit, caleeADroite, depliee, hauteurPour, motsDOuverture, repliee
} from "../ui/app/fenetre.mjs";
import { LICENCE_DU_SRD, fenetreQuiPart, lApp, pointDeRetour, retourVersLApp } from "../ui/builder/app-lien.mjs";
import { stripComments } from "./source-scan.mjs";

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "app");
const lit = (f) => fs.readFileSync(path.join(APP, f), "utf8");
/* Un 13 pouces, la barre des menus en haut ; le second écran, à droite du premier. */
const MAC = { x: 0, y: 25, l: 1440, h: 875 }, SECOND = { x: 1440, y: 0, l: 1920, h: 1080 }, CADRE = { l: 0, h: 28 };
const droit = (f) => f.x + f.l;

/* ══ LA FENÊTRE ══════════════════════════════════════════════════════════ */

test("F1 — 🪟 de base, elle est étroite, contre le bord droit, en haut", () => {
  for (const ecran of [MAC, SECOND]) for (const largeur of [LARGEUR_APP, LARGEUR_FENETRE]) {
    const f = caleeADroite({ ecran, cadre: CADRE, largeur });
    assert.equal(f.l, largeur); assert.equal(droit(f), droit(ecran)); assert.equal(f.y, ecran.y);
    assert.ok(f.y + f.h <= ecran.y + ecran.h, "elle tient en hauteur");
  }
  assert.ok(LARGEUR_FENETRE < LARGEUR_APP, "⭐ une fenêtre ouverte d'un clic n'a pas le plancher de 500 d'une app installée");
});

test("F2 — 🚪 dépliée : le bord DROIT ne bouge pas, elle s'étend vers la gauche, et la fiche garde sa taille", () => {
  for (const ecran of [MAC, SECOND]) for (const largeur of [380, LARGEUR_FENETRE, LARGEUR_APP, 560]) {
    const f = caleeADroite({ ecran, cadre: CADRE, largeur }), d = depliee({ ecran, cadre: CADRE, fenetre: f });
    assert.equal(droit(d), droit(f)); assert.equal(d.h, f.h); assert.equal(d.y, f.y); assert.ok(d.x < f.x);
    /* l'échelle de la fiche, avant et après (`layout`, dans sheet.js) */
    assert.ok(Math.abs((largeur - 8) / 560 - (d.l - 16) / 1132) < 0.002, `${largeur} : ${(largeur - 8) / 560} puis ${(d.l - 16) / 1132}`);
    assert.deepEqual(repliee({ ecran, cadre: CADRE, fenetre: d, largeur }), f, "⭐ repliée, elle est exactement où elle était");
  }
});

test("F3 — 🧱 pas de place à gauche : elle s'ouvre sur place ; un écran trop petit la borne", () => {
  const f = { x: 0, y: 25, l: 500, h: 870 }, d = depliee({ ecran: MAC, cadre: CADRE, fenetre: f });
  assert.equal(d.x, 0); assert.equal(d.l, 1011);
  const petit = { x: 0, y: 0, l: 900, h: 600 }, g = depliee({ ecran: petit, cadre: CADRE, fenetre: caleeADroite({ ecran: petit, cadre: CADRE, largeur: 500 }) });
  assert.equal(g.x, 0); assert.equal(g.l, 900);
  assert.ok(depliee({ ecran: MAC, cadre: CADRE, fenetre: { ...f, x: 1100, l: 300 } }).l >= PLANCHER_DEUX, "deux écrans restent lisibles");
});

test("F4 — 📐 la hauteur est celle que la fiche remplit, jamais plus que l'écran", () => {
  assert.equal(hauteurPour(500, 2000), 842); assert.equal(hauteurPour(500, 700), 700);
  assert.match(motsDOuverture({ ecran: SECOND, largeur: 420 }), /^popup,width=420,height=708,left=2940,top=0$/);
  assert.ok(auBordDroit({ ecran: MAC, fenetre: { x: 935, l: 500 } })); assert.ok(!auBordDroit({ ecran: MAC, fenetre: { x: 700, l: 500 } }));
});

/* ══ LE POINT DE RETOUR ══════════════════════════════════════════════════ */

const seule = (o = {}) => { const f = { name: "", sessionStorage: { getItem: () => null }, ...o }; f.parent = f; return f; };
const dansLApp = () => ({ name: "fhpc-builder", parent: { sowlreach: { montrer() {} } } });

test("L1 — ‹ le point de retour : le site depuis un onglet ou sa petite fenêtre, la liste des personnages depuis l'app", () => {
  assert.deepEqual(pointDeRetour(seule()), { mot: "Fate’s Hand", href: "https://noirchicot.github.io/fh-phb/", cible: null });
  assert.equal(pointDeRetour(seule({ name: "fhpc-builder" })).cible, "_blank", "la petite fenêtre reste le builder");
  assert.deepEqual(pointDeRetour(dansLApp()), { mot: "Sheets", href: "/fh-phb/characters/#characters", cible: "fh-sheet" });
});

test("L2 — un cadre d'ailleurs n'est pas l'app, et ne fait pas tomber le builder", () => {
  const hostile = { name: "fhpc-builder", parent: { get sowlreach() { throw new Error("SecurityError"); } } };
  assert.equal(lApp(hostile), null); assert.equal(lApp(null), null); assert.equal(lApp(seule({ name: "fhpc-builder" })), null);
});

test("L3 — 🔌 Dropbox : c'est l'app entière qui part, et la réponse lui revient ; ailleurs, rien ne change", () => {
  const cadre = dansLApp(), onglet = seule(), retour = { code: "C&1", etat: "s", erreur: null };
  assert.equal(fenetreQuiPart(cadre), cadre.parent); assert.equal(fenetreQuiPart(onglet), onglet);
  assert.equal(retourVersLApp(onglet, retour), null, "un onglet finit sa connexion lui-même");
  const revenu = seule({ sessionStorage: { getItem: (k) => (k === "sowlreach" ? "{}" : null) } });
  assert.equal(retourVersLApp(revenu, retour), "../app/?state=s&code=C%261");
  assert.equal(retourVersLApp(revenu, { code: null, etat: "s", erreur: "access_denied" }), "../app/?state=s&error=access_denied");
  assert.equal(retourVersLApp({ ...revenu, parent: {} }, retour), null, "⛔ jamais depuis un cadre");
});

/* ══ LA COQUILLE ═════════════════════════════════════════════════════════ */

test("C1 — 🖼️ ses deux cadres portent les noms que le site et le builder se donnent déjà", () => {
  const app = stripComments(lit("app.mjs"));
  assert.match(app, /"fh-sheet"/); assert.match(app, /"fhpc-builder"/);
  assert.doesNotMatch(app, /serviceWorker/, "⛔ aucun service worker : il servirait un vieux builder");
});

test("C2 — 🧭 l'app ne prend pas le site : sa portée est son dossier", () => {
  const m = JSON.parse(lit("manifest.webmanifest"));
  assert.equal(m.name, "Sowlreach"); assert.equal(m.display, "standalone"); assert.equal(m.scope, "./"); assert.equal(m.start_url, "./");
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(APP, i.src)), i.src);
});

test("C3 — 📜 « 5E compatible », jamais la marque ; et l'attribution du SRD, mot pour mot", () => {
  const page = lit("index.html").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  assert.match(page, /5E compatible character sheet/); assert.doesNotMatch(page, /D&D|D&amp;D|Dungeons/);
  assert.ok(page.includes("This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode."));
  assert.equal(LICENCE_DU_SRD, "../app/#licence"); assert.match(lit("index.html"), /id="licence"/);
});
