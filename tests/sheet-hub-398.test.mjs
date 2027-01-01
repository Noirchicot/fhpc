/* ══ LE GARDE DE SHEET — la fiche du site au bout du menu — lot 398 ═══════════════════════════════
   ⚖️ Eric, 27/12 : *« Au bout de menu défilant il y a sheet. C'est notre nouvelle fiche de perso. Dans la fiche de perso
   y'a un bouton avec une enclume »* · *« Et connecte au builder »*. Le hub reste celui du 07/10 (lot 395) : *« la fiche est
   réduite de 10 %, ce qui nous laisse de l'espace pour 3 boutons : list · manage · live »* ; *« l'export peut être un
   bouton supplémentaire »*. 🗄️ La maquette du lot 395 et ses gardes sont partis avec elle.

   ── CE QUE CES GARDES TIENNENT ─────────────────────────────────────────────
   1. LA GÉOMÉTRIE : la fiche à 0,9, centrée ; la rangée dans la scène de 500, alignée sur ses bords.
   2. L'ADRESSE : même origine, l'id échappé, `&builder` et `&anvil` — ⛔ le contrat de la page du site.
   3. LE HUB : ses quatre portes, `List` dit son état, la place de la fiche dit QUEL personnage elle attend.
   4. LA PAGE : elle entre dans sa place, ou un mot dit pourquoi elle n'y est pas — ⛔ jamais une place vide.
   5. LA COQUILLE : le personnage est rangé AVANT que la page s'ouvre ; un repeint ne recharge pas la fiche ; elle n'écoute
      que la page qu'elle a posée. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();
const S = await import("../ui/builder/sheet-hub.mjs");
const shell = stripComments(fs.readFileSync(new URL("../ui/builder/shell.mjs", import.meta.url), "utf8"));

test("1 — 📐 la fiche à 0,9, centrée ; la rangée tient dans la scène, sur les bords de la fiche", () => {
  const A = S.APERCU;
  assert.equal(A.echelle, 0.9, "Eric : « la fiche est réduite de 10 % »");
  assert.ok(Math.abs(A.x * 2 + A.l - S.SCENE.l) < 1e-9, "centrée");
  const boites = Object.fromEntries([...S.feuilleDuHub().matchAll(/\[data-hub="(\w+)"\]\{left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/g)]
    .map(([, id, ...n]) => [id, n.map(Number)]));
  assert.deepEqual(Object.keys(boites), ["liste", "manage", "live", "export"]);
  for (const [id, [, y, , h]] of Object.entries(boites)) {
    assert.ok(y >= A.y + A.h - 0.01, `${id} mord sur la fiche`);
    assert.ok(y + h <= S.SCENE.h + 0.01, `${id} sort de la scène`);
  }
  assert.ok(Math.abs(boites.liste[0] - A.x) < 0.01 && Math.abs(boites.export[0] + boites.export[2] - (A.x + A.l)) < 0.01);
  assert.match(S.feuilleDuHub(), /> iframe\{width:375px;height:516px;scale:0\.9\}/, "la page se dessine à sa taille, puis se réduit");
  /* lot 405 — sur Safari, un cadre sous `zoom` reçoit la taille zoomée pour fenêtre : le cadre sort du zoom, `scale` le rattrape */
  assert.match(S.feuilleDuHub(), /@supports \(zoom:calc\(1 \/ 2\)\)\{\.sheet-hub-fiche > iframe\{zoom:calc\(1 \/ var\(--echelle, 1\)\);scale:calc\(0\.9 \* var\(--echelle, 1\)\)\}\}/,
    "le cadre annule le zoom de la maison et reprend le facteur par `scale`, les deux ensemble");
  assert.equal((S.feuilleDuHub().match(/zoom:/g) || []).length, 2, "aucun `zoom` hors de ce `@supports` (sa condition, puis sa règle)");
});

test("2 — 🔗 l'adresse de la fiche : même origine, l'id échappé, et ce qu'on y demande", () => {
  assert.equal(S.adresseDeLaFiche("a b&c"), "/fh-phb/characters/#open=a%20b%26c");
  assert.equal(S.adresseDeLaFiche("x", { dedans: true }), "/fh-phb/characters/#open=x&builder");
  assert.equal(S.adresseDeLaFiche("x", { dedans: true, enclume: true }), "/fh-phb/characters/#open=x&builder&anvil");
});

test("3 — 🚪 quatre portes, `List` dit son état, et la place dit quel personnage elle attend", () => {
  const appels = [];
  const fiche = S.construireLeHubSheet({ vue: "fiche", clef: "id-1", nom: "Sorrel", surBouton: (id) => appels.push(id) });
  const portes = fiche.querySelectorAll(".sheet-hub-porte");
  assert.deepEqual(portes.map((p) => p.textContent), ["List", "Expert mode", "Live", "Export"]);
  for (const p of portes) p.click();
  assert.deepEqual(appels, ["liste", "manage", "live", "export"]);
  assert.equal(fiche.querySelector('[data-hub="liste"]').dataset.lit, "false");
  const place = fiche.querySelector(".sheet-hub-fiche");
  assert.deepEqual([place.dataset.clef, place.textContent], ["id-1", S.MOTS_DE_SHEET.arrive]);

  const contenu = document.createElement("p");
  contenu.textContent = "le contenu d'avant";
  const liste = S.construireLeHubSheet({ vue: "liste", liste: contenu, surBouton: () => {} });
  assert.equal(liste.querySelectorAll(".sheet-hub-fiche").length, 0, "la liste REMPLACE la fiche");
  assert.match(liste.querySelector(".sheet-hub-liste").textContent, /le contenu d'avant/);
  assert.equal(liste.querySelector('[data-hub="liste"]').dataset.lit, "true");
});

test("4 — 📄 la page entre dans sa place, ou un mot dit pourquoi elle n'y est pas", () => {
  const place = S.construireLeHubSheet({ vue: "fiche", nom: "Sorrel", surBouton: () => {} }).querySelector(".sheet-hub-fiche");
  S.poserLaFiche(place, S.adresseDeLaFiche("x", { dedans: true }));
  const cadre = place.querySelector("iframe");
  assert.deepEqual([cadre.src, cadre.title, place.querySelectorAll(".sheet-hub-mot").length], ["/fh-phb/characters/#open=x&builder", "Sorrel, character sheet", 0]);
  S.direSansFiche(place, S.MOTS_DE_SHEET.absente);
  assert.deepEqual([place.querySelectorAll("iframe").length, place.textContent], [0, S.MOTS_DE_SHEET.absente]);
});

test("5 — 🐚 la coquille : rangé d'abord, pas rechargée par un repeint, à l'écoute de sa seule page", () => {
  const servir = shell.match(/async function servirLaFiche\(\) \{([\s\S]*?)\n\}/)[1];
  /* 🔄 LOT 406 — Eric, 28/12 : *« Sheet ne sert plus à rien, on devrait directement aller à la vraie fiche »*. Sheet n'encadre
     plus la page du site : il y mène, par `replace` (revenir en arrière ne retombe pas sur cette porte). */
  assert.ok(servir.indexOf("rangerPourLaFiche()") > 0 && servir.indexOf("rangerPourLaFiche()") < servir.indexOf("window.location.replace("),
    "⛔ une page ouverte avant l'écriture montrerait le personnage d'avant");
  assert.equal(/poserLaFiche\(|construireLeHubSheet\(/.test(shell), false, "🗄️ plus de fiche encadrée, plus de rangée de portes sous elle");
  assert.match(shell, /if \(!laFicheResteEnPlace\(\)\) swapContent\(frame\.stage,/, "⛔ un repeint rechargerait la fiche sous le doigt");
  const ecoute = shell.slice(shell.indexOf('addEventListener("message"'), shell.indexOf('"au-builder"'));
  assert.match(ecoute, /e\.origin !== window\.location\.origin|e\.origin === window\.location\.origin/, "la même origine, vérifiée");
  assert.match(ecoute, /contentWindow/, "et la page posée ici, pas une autre");
  /* 🔄 LOT 406 — le belt ne s'efface que sur le Menu (Eric, 28/12 : *« pas besoin du soleil et de la lune là »*) */
  assert.deepEqual(shell.match(/belt\.racine\.hidden = [^;]+;/g), ['belt.racine.hidden = belt.racine.dataset.seuil === "true";'], "🗄️ Live n'efface plus le belt : la fiche a sa page");
});
