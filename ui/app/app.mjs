/* ══ SOWLREACH, L'APP — la coquille ═══════════════════════════════════════
   Lot 403, 27/12. Une seule page, deux visages :

   · dans un onglet, elle présente l'app : l'installer, ou l'ouvrir dans une fenêtre étroite ;
   · dans l'app (installée, ou dans cette fenêtre étroite), elle ne montre que la fiche et le builder, chacun
     dans son cadre, à la taille de la fenêtre.

   ⭐ LES DEUX CADRES PORTENT LES NOMS QUE LE SITE ET LE BUILDER SE DONNENT DÉJÀ : `fh-sheet` et `fhpc-builder`.
   Un `window.open(adresse, "fhpc-builder")` parti de la fiche trouve donc le cadre voisin au lieu d'ouvrir une
   fenêtre, et ni la fiche ni le builder n'ont à savoir qu'ils sont dans l'app pour se passer la main (mesuré,
   Chrome 159). Ici, on montre simplement celui des deux qui vient de s'ouvrir.

   ⛔ PAS DE SERVICE WORKER : Chrome installe sans (mesuré), et un cache de plus servirait un vieux builder.

   La fenêtre : `fenetre.mjs` compte, ce fichier demande. `window.sowlreach` est ce que la fiche appelle pour
   déplier ou replier (fh-phb, `docs/characters/volet.js`). */

import {
  LARGEUR_APP, LARGEUR_FENETRE, PLANCHER_DEUX, caleeADroite, depliee, repliee, auBordDroit, motsDOuverture
} from "./fenetre.mjs?v=953";

const NOM = "sowlreach";
const FICHE = "/fh-phb/characters/", BUILDER = "/fhpc/ui/builder/index.html";
const $ = (id) => document.getElementById(id);

/* Un navigateur qui refuse de retenir (fenêtre privée) : l'app marche, elle oublie seulement sa largeur. */
const lit = (magasin, clef) => { try { return JSON.parse(magasin().getItem(clef)) || {}; } catch { return {}; } };
const note = (magasin, clef, plus) => { try { magasin().setItem(clef, JSON.stringify({ ...lit(magasin, clef), ...plus })); } catch { /* rien */ } };
const local = () => window.localStorage, visite = () => window.sessionStorage;

const affichage = window.matchMedia("(display-mode: standalone)");
const installee = affichage.matches || navigator.standalone === true;
/* Parti chez Dropbox et revenu, un navigateur peut avoir oublié le nom de la fenêtre : la note de la visite, elle, reste. */
const reponse = new URLSearchParams(location.search).has("state") && lit(visite, NOM).place ? location.search : "";
if (reponse && !installee) window.name = NOM;
const enFenetre = window.name === NOM;
/* Au doigt, c'est le système qui tient la fenêtre (iPad, téléphone) : on ne la touche pas. */
const auDoigt = window.matchMedia("(pointer: coarse)").matches;
/* Installer depuis l'onglet fait passer CETTE page dans l'app sans la recharger. */
affichage.addEventListener("change", () => window.location.reload());

/* La licence du SRD se lit sur la page, où qu'on soit. */
if ((enFenetre || installee) && location.hash !== "#licence") lApp(); else laPage();

/* ══ L'APP ════════════════════════════════════════════════════════════════ */

function lApp() {
  document.documentElement.dataset.vue = "app";
  const deja = lit(visite, NOM), clef = enFenetre ? "sowlreach-fenetre" : "sowlreach-app";
  const parDefaut = enFenetre ? LARGEUR_FENETRE : LARGEUR_APP;

  /* ── la fenêtre ── */
  let docile = !auDoigt, depli = null, enRoute = false;
  const ecran = () => ({ x: screen.availLeft || 0, y: screen.availTop || 0, l: screen.availWidth, h: screen.availHeight });
  const autour = (dehors, dedans) => Math.max(0, Math.min(120, dehors - dedans));
  const cadre = () => ({ l: autour(outerWidth, innerWidth), h: autour(outerHeight, innerHeight) });
  const fenetre = () => ({ x: screenX, y: screenY, l: outerWidth, h: outerHeight });
  const tout = () => ({ ecran: ecran(), cadre: cadre(), fenetre: fenetre() });
  const poser = (p) => {
    const avant = tout();
    /* Contre le bord droit, agrandir suffit : Chrome garde la fenêtre à l'écran, elle recule donc d'elle-même, d'un
       seul mouvement. Ailleurs, il faut deux gestes ; en grandissant, la place d'abord. */
    if (p.l > avant.fenetre.l && !auBordDroit(avant)) { window.moveTo(p.x, p.y); window.resizeTo(p.l, p.h); }
    else { window.resizeTo(p.l, p.h); window.moveTo(p.x, p.y); }
  };
  /** La fenêtre a-t-elle suivi ? Un plein écran, un système qui refuse : la fiche s'arrange alors sur place. */
  const suivie = (l) => new Promise((rend) => { /* `outerWidth` change dès la demande, la page seulement quand elle est faite */
    const juste = () => Math.abs(innerWidth - l) <= 24;
    const fini = (oui) => { window.removeEventListener("resize", vu); clearTimeout(tard); rend(oui); };
    const vu = () => { if (juste()) fini(true); }, tard = setTimeout(() => fini(juste()), 500);
    window.addEventListener("resize", vu); if (juste()) fini(true);
  });
  /** La fenêtre va d'une place à l'autre en glissant, bord droit tenu. Chaque pas attend que la page ait suivi le
   *  précédent : une machine lente fait moins de pas, elle ne prend pas de retard. */
  const mener = (a, b) => new Promise((fini) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return fini();
    const debut = performance.now(), duree = b.l > a.l ? 560 : 440, c = cadre(); let dit = a.l, quand = 0;
    requestAnimationFrame(function pas() {
      const t = performance.now(), p = (t - debut) / duree; if (p >= 1) return fini();
      if (Math.abs(innerWidth + c.l - dit) <= 2 || t - quand > 90) {
        const e = (1 - Math.cos(Math.PI * p)) / 2, l = Math.round(a.l + (b.l - a.l) * e), droit = a.x + a.l + (b.x + b.l - a.x - a.l) * e;
        if (l !== dit) { dit = l; quand = t; poser({ ...b, l, x: Math.round(droit - l) }); }
      }
      requestAnimationFrame(pas);
    });
  });
  const etroite = () => (depli && depli.apres === screenX ? { ...fenetre(), x: depli.avant.x, l: depli.avant.l } : repliee({ ...tout(), largeur: lit(local, clef).l || parDefaut }));

  window.sowlreach = {
    get peut() { return docile; },
    get deplie() { return Boolean(lit(visite, NOM).deplie); },
    /** La largeur que la page aura une fois dépliée ou repliée ; rien quand la fenêtre n'a pas à bouger, ou ne le peut pas. */
    cible(ouvrir) { return docile && !(ouvrir && innerWidth >= PLANCHER_DEUX) ? (ouvrir ? depliee(tout()) : etroite()).l - cadre().l : null; },
    /** Déplier ou replier la fenêtre. Rend `false` quand elle n'a pas suivi. */
    async volet(ouvrir) {
      const avant = fenetre(), c = cadre(), p = ouvrir ? depliee(tout()) : etroite();
      note(visite, NOM, { deplie: ouvrir }); enRoute = true; await mener(avant, p); poser(p); const suit = await suivie(p.l - c.l); enRoute = false;
      if (!suit) { note(visite, NOM, { deplie: !ouvrir }); if (ouvrir) docile = false; return false; }
      depli = ouvrir ? { avant, apres: screenX } : null; if (ouvrir) note(local, clef, { x: avant.x });
      return true;
    },
    montrer
  };

  /* Neuve, elle va se ranger à droite, étroite. Rouverte, elle reprend la place que Chrome a gardée, repliée. */
  if (docile && !deja.place) {
    if (enFenetre || !lit(local, clef).l) poser(caleeADroite({ ...tout(), largeur: lit(local, clef).l || parDefaut }));
    else if (innerWidth >= PLANCHER_DEUX) { const p = repliee({ ...tout(), largeur: lit(local, clef).l }), x = lit(local, clef).x; poser(x >= ecran().x && x + p.l <= ecran().x + ecran().l ? { ...p, x } : p); }
    note(visite, NOM, { deplie: false });
  }
  note(visite, NOM, { place: true });
  /* Sa largeur étroite, choisie à la main, est celle qu'elle reprendra. */
  window.addEventListener("resize", () => { if (docile && !enRoute && innerWidth < PLANCHER_DEUX && innerWidth >= 280) note(local, clef, { l: innerWidth }); });
  if (docile && !lit(local, clef).l) note(local, clef, { l: parDefaut });

  /* ── les deux cadres ── */
  const cadres = {};
  let vue = null, guet = null;
  const titre = () => { let t = ""; try { t = cadres[vue].contentDocument.title; } catch { /* une page d'ailleurs */ } document.title = t || "Sowlreach"; };
  function montrer(quoi) {
    vue = quoi; note(visite, NOM, { vue });
    for (const [k, noeud] of Object.entries(cadres)) { noeud.dataset.montre = String(k === quoi); noeud.inert = k !== quoi; }
    /* le titre de la fenêtre est celui de la page qu'on lit, et la fiche change le sien en s'ouvrant */
    guet?.disconnect(); titre();
    try { guet = new MutationObserver(titre); guet.observe(cadres[quoi].contentDocument.head, { childList: true, subtree: true, characterData: true }); } catch { guet = null; }
  }
  for (const [k, nom, dit] of [["fiche", "fh-sheet", "Character sheet"], ["builder", "fhpc-builder", "Builder"]]) {
    const noeud = document.createElement("iframe"); noeud.name = nom; noeud.title = dit; noeud.dataset.montre = "false"; cadres[k] = noeud;
    noeud.addEventListener("load", () => {
      let ou = ""; try { ou = noeud.contentWindow.location.href; } catch { ou = "ailleurs"; }
      if (ou === "about:blank") return;
      montrer(k); try { noeud.contentWindow.addEventListener("focus", () => { if (vue !== k) montrer(k); }); } catch { /* une page d'ailleurs */ }
    });
    document.body.append(noeud);
  }
  /* Le retour de Dropbox (`app-lien.mjs`, dans le builder) : sa réponse va au builder, elle quitte cette adresse d'abord. */
  const ancre = location.hash;
  if (reponse || ancre) history.replaceState(null, "", location.pathname);
  if (reponse || ancre === "#builder" || (!ancre && deja.vue === "builder")) cadres.builder.src = BUILDER + reponse;
  else cadres.fiche.src = FICHE + (/^#open=/.test(ancre) ? ancre : "");
}

/* ══ LA PAGE, DANS UN ONGLET ═══════════════════════════════════════════════ */

function laPage() {
  document.documentElement.dataset.vue = "page";
  const agent = navigator.userAgent, ipad = /iPad|iPhone/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const safari = !ipad && /Macintosh/.test(agent) && /Version\/[\d.]+.*Safari/.test(agent) && !/Chrome|Chromium|Edg/.test(agent);
  const chez = ipad ? "ipad" : safari ? "safari" : /Chrome|Chromium|Edg/.test(agent) ? "chrome" : "autre";
  for (const e of document.querySelectorAll("[data-chez]")) e.hidden = e.dataset.chez !== chez;

  /* Chrome tend l'installation quand elle est possible, et ne la tend plus une fois l'app installée. */
  let invite = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; $("installer").hidden = false; $("deja").hidden = true; });
  window.addEventListener("appinstalled", () => { invite = null; $("installer").hidden = true; });
  $("installer").addEventListener("click", async () => { const i = invite; if (!i) return; invite = null; $("installer").hidden = true; await i.prompt(); });

  /* La fenêtre étroite : un vrai clic, sinon le navigateur la bloque sans rien dire. */
  $("etroite").hidden = auDoigt;
  $("etroite").addEventListener("click", () => {
    const l = lit(local, "sowlreach-fenetre").l || LARGEUR_FENETRE, ecran = { x: screen.availLeft || 0, y: screen.availTop || 0, l: screen.availWidth, h: screen.availHeight };
    /* déjà ouverte, elle revient devant telle qu'elle est : la recharger perdrait l'endroit où l'on était */
    const f = window.open("", NOM, motsDOuverture({ ecran, largeur: l }));
    if (!f) { $("bloquee").hidden = false; return; }
    if (!f.sowlreach) f.location.href = new URL("./", location.href).href;
    f.focus();
  });
}
