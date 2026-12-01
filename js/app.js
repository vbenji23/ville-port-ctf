/* Ville-Port — moteur du jeu : état, carte, navigateur simulé, carnet. */

/* ---------- État (localStorage avec repli en mémoire) ---------- */
const STORE = "villeport_state_v1";
let memStore = null;
const DEFAULT_STATE = {
  found: [], balance: 42.17, history: [], mairieLogged: false, bankLogged: false,
  bankUser: null, badge: false, xss: false, radioIssued: null, radioAccess: false, done: false
};
function loadState() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return memStore || {}; }
}
let S = Object.assign({}, DEFAULT_STATE, loadState());
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { memStore = S; }
}

/* ---------- Petits utilitaires ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg, type = "") {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast show " + type;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.className = "toast"), 3200);
}

function modal(html) {
  $("#modal-box").innerHTML = html + '<button class="btn" id="modal-ok">Fermer</button>';
  $("#modal").classList.remove("hidden");
  $("#modal-ok").onclick = () => $("#modal").classList.add("hidden");
}

/* Encadré qui affiche un flag dans une page */
function flagBox(i, label = "Flag trouvé") {
  return `<div class="flagbox"><span>${label}</span><code>${esc(F(i))}</code><small>À copier dans ton carnet d'enquête</small></div>`;
}

function isFound(i) { return S.found.includes(i); }
function isLocked(site) { return LOCKS[site] && !isFound(LOCKS[site]); }

/* ---------- Cookies (rôle mairie) ---------- */
function getCookie(name) {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function setCookie(name, val) {
  document.cookie = `${name}=${encodeURIComponent(val)}; path=/; SameSite=Lax`;
  try { localStorage.setItem(name, val); } catch (e) {}
}
/* Le cookie fait foi. Si le navigateur refuse les cookies (fichier ouvert en file://),
   on se rabat sur localStorage. */
function getRole() {
  const c = getCookie("vp_role");
  if (c !== null) return c;
  try { return localStorage.getItem("vp_role"); } catch (e) { return null; }
}

/* ---------- Carte ---------- */
function refreshMap() {
  document.querySelectorAll(".bat").forEach(g => {
    const site = g.dataset.site;
    g.classList.toggle("locked", !!isLocked(site));
    const siteFlags = FLAGS.filter(f => f.site === site);
    g.classList.toggle("cleared", siteFlags.every(f => isFound(f.id)));
  });
  $("#score").textContent = S.found.length;
  $("#bar").style.width = (S.found.length / 12 * 100) + "%";
  document.body.classList.toggle("victory", S.done);
}

document.querySelectorAll(".bat").forEach(g => {
  g.addEventListener("click", () => {
    const site = g.dataset.site;
    if (isLocked(site)) {
      toast(`${SITE_NAMES[site]} est fermé. Avance dans l'enquête pour l'ouvrir.`, "warn");
      return;
    }
    openBrowser(`http://${site}.ville-port.fr/`);
  });
});

/* ---------- Navigateur simulé ---------- */
const nav = { hist: [], idx: -1, current: null };

function openBrowser(url) {
  $("#browser").classList.remove("hidden");
  $("#browser").setAttribute("aria-hidden", "false");
  go(url);
}
function closeBrowser() {
  $("#browser").classList.add("hidden");
  $("#browser").setAttribute("aria-hidden", "true");
  leavePage();
}

function parseUrl(raw) {
  let u = raw.trim().replace(/^https?:\/\//i, "");
  if (!u) return null;
  const slash = u.indexOf("/");
  const host = (slash === -1 ? u : u.slice(0, slash)).toLowerCase();
  let rest = slash === -1 ? "/" : u.slice(slash);
  const q = rest.indexOf("?");
  const path = (q === -1 ? rest : rest.slice(0, q)).replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(q === -1 ? "" : rest.slice(q + 1));
  return { host, path, params, full: "http://" + host + rest };
}

let pageCleanup = [];
function leavePage() {
  pageCleanup.forEach(fn => { try { fn(); } catch (e) {} });
  pageCleanup = [];
}

function go(raw, push = true) {
  const p = parseUrl(raw);
  if (!p) return;
  leavePage();
  if (push) {
    nav.hist = nav.hist.slice(0, nav.idx + 1);
    nav.hist.push(p.full);
    nav.idx = nav.hist.length - 1;
  }
  nav.current = p;
  $("#addr").value = p.full;

  const page = $("#page");
  const m = p.host.match(/^([a-z0-9-]+)\.ville-port\.fr$/);
  let res;
  if (!m || !SITES[m[1]]) {
    res = { theme: "error", html: errorPage("DNS_PROBE_FINISHED_NXDOMAIN", `Impossible de trouver l'adresse <b>${esc(p.host)}</b>.`, "Les sites de la ville se terminent tous par <code>.ville-port.fr</code>.") };
  } else if (isLocked(m[1])) {
    res = { theme: "error", html: errorPage("FERMÉ", `${esc(SITE_NAMES[m[1]])} n'est pas encore accessible.`, "Avance dans l'enquête : un autre bâtiment détient la clé.") };
  } else {
    try {
      res = SITES[m[1]](p.path, p.params, p);
    } catch (e) {
      console.error(e);
      res = { theme: "error", html: errorPage("500", "Erreur interne du serveur.", esc(e.message)) };
    }
    if (!res) res = { theme: "error", html: errorPage("404", "Page introuvable.", `Le chemin <code>${esc(p.path)}</code> n'existe pas sur ce site.`) };
  }
  page.className = "page site-" + (res.theme || (m && m[1]) || "error");
  page.innerHTML = res.html;
  page.scrollTop = 0;
  if (res.after) res.after(page);
}

function errorPage(code, msg, sub = "") {
  return `<div class="errpage"><div class="errcode">${code}</div><p>${msg}</p><p class="muted">${sub}</p></div>`;
}

/* Liens internes : <a data-go="/chemin"> (relatif au site courant) ou URL complète */
$("#page").addEventListener("click", e => {
  const a = e.target.closest("[data-go]");
  if (!a) return;
  e.preventDefault();
  const target = a.dataset.go;
  go(target.startsWith("/") ? "http://" + nav.current.host + target : target);
});

$("#addr-form").addEventListener("submit", e => { e.preventDefault(); go($("#addr").value); });
$("#nav-back").onclick = () => { if (nav.idx > 0) { nav.idx--; go(nav.hist[nav.idx], false); } };
$("#nav-fwd").onclick = () => { if (nav.idx < nav.hist.length - 1) { nav.idx++; go(nav.hist[nav.idx], false); } };
$("#nav-reload").onclick = () => nav.current && go(nav.current.full, false);
$("#nav-close").onclick = closeBrowser;
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (!$("#modal").classList.contains("hidden")) $("#modal").classList.add("hidden");
    else if (!$("#carnet").classList.contains("hidden")) toggleCarnet(false);
    else closeBrowser();
  }
});

/* ---------- Carnet d'enquête ---------- */
function toggleCarnet(show) {
  const c = $("#carnet");
  const open = show ?? c.classList.contains("hidden");
  c.classList.toggle("hidden", !open);
  c.setAttribute("aria-hidden", String(!open));
  if (open) { renderCarnet(); setTimeout(() => $("#flag-input").focus(), 50); }
}
$("#btn-carnet").onclick = () => toggleCarnet();
$("#carnet-close").onclick = () => toggleCarnet(false);

function renderCarnet() {
  $("#flag-list").innerHTML = FLAGS.map(f => {
    const ok = isFound(f.id);
    return `<li class="${ok ? "ok" : ""}">
      <div class="fl-top"><span class="fl-num">${String(f.id).padStart(2, "0")}</span>
        <div><b>${esc(f.titre)}</b><small>${esc(SITE_NAMES[f.site])} · ${esc(f.cat)}</small></div>
        <span class="fl-state">${ok ? "✔" : "…"}</span></div>
      ${ok ? `<code>${esc(F(f.id))}</code>` : `<details><summary>Indice</summary><p>${esc(f.hint)}</p></details>`}
    </li>`;
  }).join("");
}

$("#flag-form").addEventListener("submit", e => {
  e.preventDefault();
  const val = $("#flag-input").value.trim();
  if (!val) return;
  const match = FLAGS.find(f => F(f.id) === val);
  if (!match) { toast("Ce flag n'est pas valide.", "err"); return; }
  if (isFound(match.id)) { toast("Flag déjà validé."); return; }
  S.found.push(match.id);
  save();
  $("#flag-input").value = "";
  renderCarnet();
  refreshMap();
  let msg = `Flag ${match.id} validé : ${match.titre}`;
  for (const [site, need] of Object.entries(LOCKS)) {
    if (need === match.id) msg += ` — ${SITE_NAMES[site]} est maintenant ouvert !`;
  }
  toast(msg, "ok");
  if (S.found.length === 12) setTimeout(() => modal(`<h2>Ville-Port est à toi</h2><p>Les 12 flags sont validés. Bravo, enquêteur !</p>`), 600);
});

$("#reset").onclick = () => {
  if (!confirm("Effacer toute ta progression ?")) return;
  S = Object.assign({}, DEFAULT_STATE, { found: [], history: [] });
  save();
  document.cookie = "vp_role=; path=/; max-age=0";
  try { localStorage.removeItem("vp_role"); localStorage.removeItem("vp_radio_token"); } catch (e) {}
  renderCarnet(); refreshMap(); closeBrowser();
  toast("Partie réinitialisée.");
};

$("#modal").addEventListener("click", e => { if (e.target.id === "modal") $("#modal").classList.add("hidden"); });

refreshMap();
console.log("%cVILLE-PORT", "font:bold 22px monospace;color:#c4553b", "\nBienvenue, enquêteur. Les outils de développement sont tes meilleurs amis ici.");
