/* Ville-Port — les sites de chaque bâtiment.
   Chaque site est une fonction (path, params) → { html, after?, theme? } ou null (404). */

const SITES = {};

/* =====================================================================
   OFFICE DE TOURISME — point de départ
   ===================================================================== */
SITES.tourisme = (path) => {
  if (path === "/") return {
    html: `
    <header class="s-head"><div class="s-logo">⚓</div><div><h1>Office de Tourisme de Ville-Port</h1><p>Port de pêche, phare centenaire et viennoiseries réputées</p></div></header>
    <!-- ================================================================
         NOTE DEV (à retirer avant la mise en ligne !!)
         clé de recette : ${F(1)}
         - la boulangerie n'a toujours pas protégé le suivi de commande
           (n'importe qui peut changer le numéro dans l'URL...)
         - la mairie a un robots.txt, penser à ne pas y lister l'admin
         ================================================================ -->
    <section class="s-hero tour-hero">
      <h2>Bienvenue à Ville-Port !</h2>
      <p>Une petite ville tranquille où tout est connecté : la mairie, la banque, la bibliothèque et même la radio locale ont leur site web.</p>
    </section>
    <section class="s-body">
      <h3>Les adresses utiles</h3>
      <table class="s-table">
        <tr><th>Lieu</th><th>Site web</th><th>Horaires</th></tr>
        <tr><td>Boulangerie Au Pain Doré</td><td><a data-go="http://boulangerie.ville-port.fr/">boulangerie.ville-port.fr</a></td><td>6h – 19h</td></tr>
        <tr><td>Mairie</td><td><a data-go="http://mairie.ville-port.fr/">mairie.ville-port.fr</a></td><td>9h – 17h</td></tr>
        <tr><td>Bibliothèque municipale</td><td><a data-go="http://bibliotheque.ville-port.fr/">bibliotheque.ville-port.fr</a></td><td>10h – 18h</td></tr>
        <tr><td>Banque du Port</td><td>banque.ville-port.fr</td><td><em>fermée pour travaux</em></td></tr>
        <tr><td>Commissariat</td><td>commissariat.ville-port.fr</td><td><em>accès sur badge</em></td></tr>
        <tr><td>Radio Ville-Port FM</td><td>radio.ville-port.fr</td><td><em>studio fermé au public</em></td></tr>
        <tr><td>Le Phare</td><td><a data-go="http://phare.ville-port.fr/">phare.ville-port.fr</a></td><td>la nuit</td></tr>
      </table>
      <div class="note">
        <b>Ta mission :</b> la radio locale diffuse en boucle les mêmes publicités depuis des années.
        Ton but : remonter la ville, bâtiment par bâtiment, jusqu'au studio de <b>Radio Ville-Port FM</b> et diffuser ton propre message.
        <br><br><b>Astuce du jour :</b> la barre d'adresse se modifie, et les développeurs oublient toujours quelque chose dans le code des pages.
      </div>
    </section>`
  };
  if (path === "/robots.txt") return { theme: "txt", html: `<pre class="raw">User-agent: *\nAllow: /</pre>` };
  return null;
};

/* =====================================================================
   BOULANGERIE — IDOR sur le suivi de commande
   ===================================================================== */
const CLIENTS = ["Mme Bertin", "M. Coste", "Famille Huet", "Mme Royer", "M. Lambert", "Hôtel des Embruns", "M. Pires", "Mme Navarro", "Capitainerie", "M. Diallo", "Mme Joly", "Camping Les Dunes", "M. Fabre", "Mme Leroux"];
const ITEMS = ["6 croissants", "2 baguettes tradition", "1 flan pâtissier", "12 chouquettes", "1 pain de campagne", "4 pains au chocolat", "1 tarte aux pommes", "3 éclairs café", "1 fougasse aux olives", "8 macarons"];

function order(id) {
  if (id === 1042) return { client: "Toi (visiteur)", items: ["2 croissants", "1 baguette tradition"], total: "3,90 €", note: "Commande à retirer en boutique." };
  if (id === 1001) return {
    client: "Mairie — Secrétariat (M. Lefèvre)",
    items: ["40 croissants", "40 pains au chocolat", "3 jus d'orange 1L"],
    total: "96,40 €",
    note: "Livraison salle du conseil, 8h30. Sonner à l'interphone de l'accueil.<br><i>Note pour moi : identifiant intranet <b>m.lefevre</b> / mot de passe <b>Chouquette2026</b> (à changer un jour…)</i>",
    flag: 2
  };
  if (id === 1017) return { client: "Commissariat (accueil)", items: ["24 beignets"], total: "28,80 €", note: "Livrer par l'entrée de service. Le planton demandera votre badge, prévenir que c'est le boulanger." };
  if (id === 1033) return { client: "Radio Ville-Port FM", items: ["10 croissants", "10 cafés"], total: "31,00 €", note: "Pour l'émission du matin. L'animateur dit que le studio « ne vérifie même pas les badges »." };
  if (id > 1001 && id < 1042) {
    const n = id - 1000;
    return {
      client: CLIENTS[n % CLIENTS.length],
      items: [ITEMS[n % ITEMS.length], ITEMS[(n * 3) % ITEMS.length]],
      total: (4 + (n * 7) % 30 + 0.5).toFixed(2).replace(".", ",") + " €",
      note: n % 5 === 0 ? "Sans sucre ajouté si possible." : "—"
    };
  }
  return null;
}

SITES.boulangerie = (path, params) => {
  const head = `<header class="s-head"><div class="s-logo">🥐</div><div><h1>Au Pain Doré</h1><p>Artisan boulanger depuis 1962 · Quai Lumière</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a><a data-go="/suivi?commande=1042">Suivre ma commande</a></nav>`;
  if (path === "/") return {
    html: head + `
    <section class="s-hero boul-hero"><h2>Le meilleur croissant du littoral</h2><p>Commandez en ligne, retirez en boutique ou faites-vous livrer.</p></section>
    <section class="s-body">
      <div class="cards">
        <div class="card"><b>Croissant</b><span>1,10 €</span></div>
        <div class="card"><b>Baguette tradition</b><span>1,30 €</span></div>
        <div class="card"><b>Chouquettes (×12)</b><span>2,80 €</span></div>
        <div class="card"><b>Flan pâtissier</b><span>3,20 €</span></div>
      </div>
      <div class="note">Vous avez passé une commande ? Suivez-la grâce à son numéro : <a data-go="/suivi?commande=1042">suivre la commande n°1042</a>.</div>
    </section>`
  };
  if (path === "/suivi") {
    const raw = params.get("commande");
    const id = parseInt(raw, 10);
    const o = Number.isNaN(id) ? null : order(id);
    if (!o) return { html: head + `<section class="s-body"><h2>Suivi de commande</h2><p class="err-inline">Commande n°${esc(raw ?? "?")} introuvable. Nos numéros de commande vont de 1001 à 1042.</p></section>` };
    return {
      html: head + `<section class="s-body">
        <h2>Suivi de la commande n°${id}</h2>
        <table class="s-table">
          <tr><th>Client</th><td>${o.client}</td></tr>
          <tr><th>Articles</th><td>${o.items.join("<br>")}</td></tr>
          <tr><th>Total</th><td>${o.total}</td></tr>
          <tr><th>Statut</th><td>${id === 1042 ? "En préparation" : "Livrée"}</td></tr>
          <tr><th>Note du client</th><td>${o.note}</td></tr>
        </table>
        ${o.flag ? flagBox(o.flag) : ""}
      </section>`
    };
  }
  if (path === "/robots.txt") return { theme: "txt", html: `<pre class="raw">User-agent: *\nDisallow:</pre>` };
  return null;
};

/* =====================================================================
   MAIRIE — identifiants exposés + rôle stocké dans un cookie
   ===================================================================== */
SITES.mairie = (path) => {
  const head = `<header class="s-head"><div class="s-logo">🏛️</div><div><h1>Mairie de Ville-Port</h1><p>Liberté · Égalité · Marée haute</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a><a data-go="/actualites">Actualités</a><a data-go="/connexion">Espace agents</a></nav>`;

  if (path === "/") return {
    html: head + `<section class="s-hero mairie-hero"><h2>Votre mairie en ligne</h2><p>Démarches, actualités et espace réservé aux agents municipaux.</p></section>
    <section class="s-body"><div class="cards">
      <div class="card"><b>État civil</b><span>Actes de naissance, mariage…</span></div>
      <div class="card"><b>Urbanisme</b><span>Permis de construire</span></div>
      <div class="card"><b>Port de plaisance</b><span>Places d'amarrage</span></div>
    </div><p class="muted">Agents municipaux : connectez-vous à l'<a data-go="/connexion">intranet</a>.</p></section>`
  };
  if (path === "/actualites") return {
    html: head + `<section class="s-body"><h2>Actualités</h2>
    <article class="news"><b>Fête de la Coquille</b><p>Rendez-vous samedi sur le quai pour la traditionnelle fête.</p></article>
    <article class="news"><b>Banque du Port : réouverture</b><p>Après travaux, la banque rouvrira ses portes très prochainement. La date sera communiquée dans l'intranet.</p></article>
    <article class="news"><b>Nouvel intranet</b><p>Le prestataire a livré le nouvel intranet. Les rôles des agents sont désormais « gérés directement dans le navigateur, pour plus de rapidité ».</p></article>
    </section>`
  };
  if (path === "/robots.txt") return { theme: "txt", html: `<pre class="raw">User-agent: *\nDisallow: /intranet/admin\nDisallow: /archives-2019</pre>` };
  if (path === "/archives-2019") return { html: head + `<section class="s-body"><h2>Archives 2019</h2><p>Compte rendu du conseil : « Il est décidé que le maire gardera son mot de passe <i>VillePort2019</i> encore une année. » <span class="muted">(Ce mot de passe ne fonctionne plus depuis longtemps.)</span></p></section>` };

  if (path === "/connexion") return {
    html: head + `<section class="s-body narrow"><h2>Intranet — connexion agent</h2>
      <form id="f-login" class="s-form">
        <label>Identifiant<input name="u" autocomplete="off"></label>
        <label>Mot de passe<input name="p" type="password"></label>
        <button class="s-btn">Se connecter</button>
        <p class="msg" id="msg"></p>
      </form></section>`,
    after: root => {
      $("#f-login", root).onsubmit = e => {
        e.preventDefault();
        const u = e.target.u.value.trim().toLowerCase(), p = e.target.p.value;
        if (u === "m.lefevre" && p === "Chouquette2026") {
          S.mairieLogged = true; save();
          if (getRole() === null) setCookie("vp_role", "agent");
          go("http://mairie.ville-port.fr/intranet");
        } else if (u === "maire" || u === "admin") {
          $("#msg", root).textContent = "Ce compte est désactivé. Le maire se connecte avec son compte agent.";
        } else {
          $("#msg", root).textContent = "Identifiant ou mot de passe incorrect.";
        }
      };
    }
  };

  if (path === "/intranet") {
    if (!S.mairieLogged) return { html: head + `<section class="s-body"><p class="err-inline">Vous devez être connecté. <a data-go="/connexion">Connexion</a></p></section>` };
    const role = getRole() || "agent";
    return {
      html: head + `<section class="s-body"><h2>Intranet — bonjour M. Lefèvre</h2>
      <p>Rôle actuel : <span class="pill">${esc(role)}</span></p>
      ${flagBox(3)}
      <h3>Documents</h3>
      <ul><li>Planning de la Fête de la Coquille.pdf</li><li>Menu de la cantine.pdf</li><li>Commande boulangerie — conseil municipal (n°1001)</li></ul>
      <p><a data-go="/intranet/admin">Administration</a> <span class="muted">(réservé au maire)</span></p></section>`
    };
  }

  if (path === "/intranet/admin") {
    if (!S.mairieLogged) return { html: head + `<section class="s-body"><p class="err-inline">Vous devez être connecté. <a data-go="/connexion">Connexion</a></p></section>` };
    const role = getRole();
    if (role !== "maire") return {
      html: head + `<section class="s-body"><div class="errpage small"><div class="errcode">403</div>
      <p>Accès refusé. Votre rôle : <span class="pill">${esc(role ?? "aucun")}</span></p>
      <p class="muted">Cette page est réservée au rôle <b>maire</b>.</p></div></section>`
    };
    return {
      html: head + `<section class="s-body"><h2>Administration — cabinet du maire</h2>
      ${flagBox(4)}
      <h3>Annuaire des partenaires</h3>
      <table class="s-table">
        <tr><th>Structure</th><th>Contact</th><th>Identifiant</th></tr>
        <tr><td>Banque du Port</td><td>Arnaud Garnier, directeur</td><td><code>a.garnier</code></td></tr>
        <tr><td>Commissariat</td><td>Inspecteur Morel</td><td><code>j.morel</code></td></tr>
        <tr><td>Radio Ville-Port FM</td><td>Studio</td><td>—</td></tr>
      </table>
      <h3>Mémo</h3>
      <div class="note">La Banque du Port rouvre aujourd'hui (<a data-go="http://banque.ville-port.fr/">banque.ville-port.fr</a>).<br>
      M. Garnier a fait don de ses archives personnelles à la bibliothèque. Elles sont classées dans le <b>fonds privé</b> et ne doivent pas apparaître dans les recherches publiques.</div>
      </section>`
    };
  }
  return null;
};

/* =====================================================================
   BIBLIOTHÈQUE — injection SQL simulée
   ===================================================================== */
const BOOKS = [
  { t: "Les Phares de l'Atlantique", a: "J. Kervella", f: "public" },
  { t: "Histoire de Ville-Port", a: "Collectif", f: "public" },
  { t: "Pêcher la sardine", a: "M. Le Gall", f: "public" },
  { t: "Le Code Morse pour les nuls", a: "S. Marconi", f: "public" },
  { t: "Introduction aux bases de données", a: "E. Codd-Martin", f: "public" },
  { t: "Recettes de la mer", a: "A. Pinson", f: "public" },
  { t: "Contes du port", a: "L. Morvan", f: "public" },
  { t: "Carnet personnel — A. Garnier", a: "A. Garnier", f: "privé", secret: true },
  { t: "Correspondance de la Banque du Port (1998-2004)", a: "A. Garnier", f: "privé" }
];

SITES.bibliotheque = (path, params) => {
  const head = `<header class="s-head"><div class="s-logo">📚</div><div><h1>Bibliothèque municipale</h1><p>Catalogue en ligne · Fonds public et fonds privés</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a><a data-go="/recherche?q=">Catalogue</a></nav>`;
  const form = (q = "") => `<form id="f-search" class="s-form inline"><input name="q" value="${esc(q)}" placeholder="Titre d'un livre…" autocomplete="off"><button class="s-btn">Rechercher</button></form>`;
  const bind = root => {
    $("#f-search", root).onsubmit = e => { e.preventDefault(); go("http://bibliotheque.ville-port.fr/recherche?q=" + encodeURIComponent(e.target.q.value)); };
  };

  if (path === "/") return {
    html: head + `<section class="s-hero biblio-hero"><h2>Rechercher dans le catalogue</h2>${form()}</section>
    <section class="s-body"><p class="muted">Les fonds privés (dons de particuliers) ne sont pas consultables en ligne.</p></section>`,
    after: bind
  };

  if (path === "/recherche") {
    const q = params.get("q") ?? "";
    const sql = `SELECT titre, auteur, fonds FROM livres WHERE titre LIKE '%${q}%' AND fonds = 'public';`;
    let rows, error = null, injected = false;
    const first = q.indexOf("'");
    if (first === -1) {
      rows = BOOKS.filter(b => b.f === "public" && b.t.toLowerCase().includes(q.toLowerCase()));
    } else {
      const rest = q.slice(first + 1);
      const quotes = (q.match(/'/g) || []).length;
      if (/(--|#)/.test(rest)) {
        // Tout ce qui suit le commentaire est ignoré : le filtre "fonds = 'public'" disparaît.
        injected = true;
        const before = q.slice(0, first).toLowerCase();
        const tautology = /\bor\b/i.test(rest);
        rows = tautology ? BOOKS.slice() : BOOKS.filter(b => b.t.toLowerCase().includes(before));
      } else if (quotes % 2 === 1) {
        error = `Erreur SQL (1064) : syntaxe incorrecte près de '${esc(q.slice(first))}%' AND fonds = 'public'' à la ligne 1`;
        rows = [];
      } else {
        rows = [];
      }
    }
    const leaked = injected && rows.some(r => r.secret);
    return {
      html: head + `<section class="s-body">${form(q)}
      <div class="sqlbox"><span>Requête exécutée (mode debug)</span><code>${esc(sql)}</code></div>
      ${error ? `<p class="err-inline mono">${error}</p>` : ""}
      ${!error ? `<p class="muted">${rows.length} résultat(s)</p>
      <table class="s-table"><tr><th>Titre</th><th>Auteur</th><th>Fonds</th></tr>
      ${rows.map(r => `<tr class="${r.f !== "public" ? "row-priv" : ""}"><td>${esc(r.t)}</td><td>${esc(r.a)}</td><td>${esc(r.f)}</td></tr>`).join("")}
      </table>` : ""}
      ${leaked ? `<div class="note priv"><b>Carnet personnel — A. Garnier</b> (extrait numérisé)<br>
        « Pense-bête : la banque m'a imposé une question secrète pour récupérer mon mot de passe.
        Question : <i>nom de mon premier animal de compagnie</i>. Réponse : <b>Biscotte</b>, mon vieux chien.
        Personne ne devinera jamais ! »</div>${flagBox(5)}` : ""}
      </section>`,
      after: bind
    };
  }
  return null;
};

/* =====================================================================
   BANQUE — question secrète + virement négatif
   ===================================================================== */
const euro = n => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

SITES.banque = (path) => {
  const head = `<header class="s-head"><div class="s-logo">🏦</div><div><h1>Banque du Port</h1><p>Votre argent, à l'abri des tempêtes</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a>${S.bankLogged ? `<a data-go="/compte">Mon compte</a><a data-go="/virement">Virement</a><a data-go="/coffre">Coffre numérique</a>` : `<a data-go="/connexion">Espace client</a>`}</nav>`;
  const needLogin = () => ({ html: head + `<section class="s-body"><p class="err-inline">Session expirée. <a data-go="/connexion">Connexion</a></p></section>` });

  if (path === "/") return {
    html: head + `<section class="s-hero banque-hero"><h2>Grande réouverture</h2><p>Découvrez notre nouveau coffre numérique, réservé à nos clients Premium.</p></section>
    <section class="s-body"><p>Déjà client ? <a data-go="/connexion">Accédez à votre espace</a>.</p></section>`
  };

  if (path === "/connexion") return {
    html: head + `<section class="s-body narrow"><h2>Espace client</h2>
    <form id="f-bank" class="s-form"><label>Identifiant<input name="u" autocomplete="off"></label><label>Mot de passe<input name="p" type="password"></label>
    <button class="s-btn">Connexion</button><p class="msg" id="msg"></p></form>
    <p><a data-go="/oubli">Mot de passe oublié ?</a></p></section>`,
    after: root => {
      $("#f-bank", root).onsubmit = e => { e.preventDefault(); $("#msg", root).textContent = "Identifiant ou mot de passe incorrect. (3 essais restants)"; };
    }
  };

  if (path === "/oubli") return {
    html: head + `<section class="s-body narrow"><h2>Récupération du compte</h2>
    <form id="f-step1" class="s-form"><label>Votre identifiant<input name="u" autocomplete="off"></label><button class="s-btn">Continuer</button><p class="msg" id="msg1"></p></form>
    <form id="f-step2" class="s-form hidden"><p id="qtext"></p><label>Réponse<input name="a" autocomplete="off"></label><button class="s-btn">Valider</button><p class="msg" id="msg2"></p></form>
    </section>`,
    after: root => {
      let user = null;
      $("#f-step1", root).onsubmit = e => {
        e.preventDefault();
        const u = e.target.u.value.trim().toLowerCase();
        if (u === "a.garnier") {
          user = u;
          e.target.classList.add("hidden");
          $("#qtext", root).innerHTML = `Question secrète de <b>a.garnier</b> : <i>Quel est le nom de votre premier animal de compagnie ?</i>`;
          $("#f-step2", root).classList.remove("hidden");
        } else $("#msg1", root).textContent = "Identifiant inconnu.";
      };
      $("#f-step2", root).onsubmit = e => {
        e.preventDefault();
        const a = e.target.a.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
        if (user && a === "biscotte") {
          S.bankLogged = true; S.bankUser = user; save();
          go("http://banque.ville-port.fr/compte");
        } else $("#msg2", root).textContent = "Réponse incorrecte.";
      };
    }
  };

  if (path === "/compte") {
    if (!S.bankLogged) return needLogin();
    return {
      html: head + `<section class="s-body"><h2>Bonjour M. Garnier</h2>${flagBox(6)}
      <div class="balance"><span>Solde du compte courant</span><b>${euro(S.balance)}</b></div>
      <h3>Dernières opérations</h3>
      <table class="s-table"><tr><th>Libellé</th><th>Montant</th></tr>
      ${S.history.slice(-6).reverse().map(h => `<tr><td>Virement vers ${esc(h.to)}</td><td>${euro(-h.amount)}</td></tr>`).join("") || `<tr><td>Boulangerie Au Pain Doré</td><td>-3,90 €</td></tr>`}
      </table></section>`
    };
  }

  if (path === "/virement") {
    if (!S.bankLogged) return needLogin();
    return {
      html: head + `<section class="s-body narrow"><h2>Nouveau virement</h2>
      <p>Solde disponible : <b>${euro(S.balance)}</b></p>
      <form id="f-vir" class="s-form"><label>IBAN du bénéficiaire<input name="to" placeholder="FR76 ..." autocomplete="off"></label>
      <label>Montant (€)<input name="amount" autocomplete="off"></label><button class="s-btn">Envoyer</button><p class="msg" id="msg"></p></form></section>`,
      after: root => {
        $("#f-vir", root).onsubmit = e => {
          e.preventDefault();
          const to = e.target.to.value.trim() || "bénéficiaire";
          const amount = parseFloat(e.target.amount.value.replace(/\s/g, "").replace(",", "."));
          const msg = $("#msg", root);
          if (Number.isNaN(amount) || amount === 0) { msg.textContent = "Montant invalide."; return; }
          // Vérification du serveur : on ne peut pas envoyer plus que ce qu'on a…
          if (amount > S.balance) { msg.textContent = "Solde insuffisant."; return; }
          S.balance = Math.round((S.balance - amount) * 100) / 100;
          S.history.push({ to, amount });
          save();
          msg.className = "msg ok";
          msg.textContent = `Virement de ${euro(amount)} envoyé à ${to}. Nouveau solde : ${euro(S.balance)}`;
        };
      }
    };
  }

  if (path === "/coffre") {
    if (!S.bankLogged) return needLogin();
    if (S.balance < 1000000) return {
      html: head + `<section class="s-body"><h2>Coffre numérique</h2><div class="errpage small"><div class="errcode">🔒</div>
      <p>Le coffre numérique est réservé aux clients <b>Premium</b> (solde ≥ 1 000 000 €).</p><p class="muted">Votre solde : ${euro(S.balance)}</p></div></section>`
    };
    return {
      html: head + `<section class="s-body"><h2>Coffre numérique — Premium</h2>${flagBox(7)}
      <div class="note">Contenu du coffre de M. Garnier :<ul>
      <li>Acte de propriété du bateau « Le Goéland »</li>
      <li>Badge d'accès au commissariat (copie de sauvegarde) : <code>Q09NLTc3NDItUE9SVA==</code></li>
      <li>Post-it : « Le commissariat a rouvert ses accès en ligne : <a data-go="http://commissariat.ville-port.fr/">commissariat.ville-port.fr</a> »</li></ul></div></section>`
    };
  }
  return null;
};

/* =====================================================================
   COMMISSARIAT — badge encodé + XSS dans le formulaire de plainte
   ===================================================================== */
SITES.commissariat = (path) => {
  const head = `<header class="s-head"><div class="s-logo">🚓</div><div><h1>Commissariat de Ville-Port</h1><p>Portail interne des agents</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a>${S.badge ? `<a data-go="/plainte">Déposer une plainte</a><a data-go="/archives">Archives</a>` : ""}</nav>`;

  if (path === "/") return {
    html: head + `<section class="s-body narrow"><h2>Contrôle d'accès</h2>
    ${S.badge ? `<p>Badge reconnu. Bienvenue.</p>${flagBox(8)}<p><a data-go="/plainte">Déposer une plainte</a> · <a data-go="/archives">Archives</a></p>` : `
    <form id="f-badge" class="s-form"><label>Numéro de badge (format COM-XXXX-XXXX)<input name="b" autocomplete="off"></label><button class="s-btn">Valider</button><p class="msg" id="msg"></p></form>`}
    </section>`,
    after: root => {
      const f = $("#f-badge", root);
      if (!f) return;
      f.onsubmit = e => {
        e.preventDefault();
        const b = e.target.b.value.trim();
        if (b.toUpperCase() === "COM-7742-PORT") { S.badge = true; save(); go("http://commissariat.ville-port.fr/"); }
        else if (b === "Q09NLTc3NDItUE9SVA==") $("#msg", root).textContent = "Format de badge invalide. Ce badge semble avoir été encodé…";
        else $("#msg", root).textContent = "Badge inconnu.";
      };
    }
  };

  if (path === "/plainte") {
    if (!S.badge) return { html: head + `<section class="s-body"><p class="err-inline">Badge requis.</p></section>` };
    return {
      html: head + `<section class="s-body"><h2>Déposer une plainte</h2>
      <p class="muted">Chaque plainte est relue par l'<b>inspecteur Morel</b> dans son navigateur, connecté avec sa session d'inspecteur.</p>
      <form id="f-plainte" class="s-form"><label>Objet<input name="o" value="Vol de vélo" autocomplete="off"></label>
      <label>Description (le HTML simple est autorisé pour la mise en forme)<textarea name="d" rows="5"><b>Mon vélo</b> a disparu devant la boulangerie.</textarea></label>
      <button class="s-btn">Aperçu de la plainte</button></form>
      <p class="muted small">Sécurité : les balises &lt;script&gt; sont automatiquement supprimées.</p>
      <div class="preview"><span>Aperçu (tel que l'inspecteur le verra)</span><div id="pv"></div></div></section>`,
      after: root => {
        const saved = { alert: window.alert, confirm: window.confirm, prompt: window.prompt };
        const trap = () => {
          if (!S.xss) { S.xss = true; save(); }
          modal(`<h2>Du code s'est exécuté chez l'inspecteur !</h2>
            <p>Ta charge a contourné le filtre. Dans la vraie vie, tu aurais pu voler sa session.</p>${flagBox(9)}
            <div class="note">Session de l'inspecteur Morel capturée → nouveau dossier visible dans les <b>Archives</b>.</div>`);
        };
        window.alert = trap; window.confirm = trap; window.prompt = trap;
        pageCleanup.push(() => Object.assign(window, saved));
        $("#f-plainte", root).onsubmit = e => {
          e.preventDefault();
          // Filtre naïf : ne supprime que les balises <script>.
          const clean = e.target.d.value.replace(/<script[\s\S]*?>[\s\S]*?<\/script\s*>/gi, "").replace(/<\/?script[^>]*>/gi, "");
          $("#pv", root).innerHTML = `<b>${esc(e.target.o.value)}</b><hr>` + clean;
        };
      }
    };
  }

  if (path === "/archives") {
    if (!S.badge) return { html: head + `<section class="s-body"><p class="err-inline">Badge requis.</p></section>` };
    return {
      html: head + `<section class="s-body"><h2>Archives</h2>
      <table class="s-table"><tr><th>Dossier</th><th>Objet</th><th>Statut</th></tr>
      <tr><td>2026-114</td><td>Mouette voleuse de croissants (récidive)</td><td>Classé</td></tr>
      <tr><td>2026-121</td><td>Tapage nocturne au phare</td><td>Le gardien « fait des signaux », sans suite</td></tr>
      <tr><td>2026-130</td><td>Ville-Port FM — publicités trop fortes</td><td>En cours</td></tr></table>
      ${S.xss ? `<div class="note priv"><b>Dossier confidentiel (accès inspecteur) — Ville-Port FM</b><br>
      Audit du studio : l'accès au micro se fait avec un <b>jeton JWT</b>. Ticket #88 jamais corrigé : le serveur fait confiance au champ
      <code>alg</code> de l'en-tête. Si l'algorithme indiqué est <code>none</code>, la signature n'est pas vérifiée.<br>
      Le site de la radio est accessible : <a data-go="http://radio.ville-port.fr/">radio.ville-port.fr</a> (une fois le flag 9 validé dans ton carnet).</div>`
      : `<p class="muted">🔒 Un dossier supplémentaire n'est visible qu'avec une session d'inspecteur.</p>`}
      </section>`
    };
  }
  return null;
};

/* =====================================================================
   RADIO — JWT avec alg "none"
   ===================================================================== */
const b64u = {
  enc: s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  dec: s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return decodeURIComponent(escape(atob(s))); }
};
function getRadioToken() { try { return localStorage.getItem("vp_radio_token"); } catch (e) { return S.radioIssued; } }
function setRadioToken(t) { try { localStorage.setItem("vp_radio_token", t); } catch (e) {} }

function checkToken(tok) {
  const parts = (tok || "").trim().split(".");
  if (parts.length < 2 || parts.length > 3) return { ok: false, msg: "Jeton mal formé : un JWT contient 3 parties séparées par des points." };
  let h, p;
  try { h = JSON.parse(b64u.dec(parts[0])); p = JSON.parse(b64u.dec(parts[1])); }
  catch (e) { return { ok: false, msg: "Jeton mal formé : impossible de décoder l'en-tête ou la charge utile (base64url + JSON)." }; }
  const alg = String(h.alg || "").toLowerCase();
  if (alg !== "none") {
    if (tok.trim() !== S.radioIssued) return { ok: false, msg: `Signature invalide (${esc(h.alg)}). Le jeton a été modifié.` };
  }
  if (p.role !== "animateur") return { ok: false, auditeur: true, msg: `Connecté en tant que « ${esc(p.user || "?")} » avec le rôle « ${esc(p.role)} ». Le micro est réservé au rôle « animateur ».` };
  return { ok: true, user: p.user };
}

SITES.radio = (path) => {
  const head = `<header class="s-head"><div class="s-logo onair">ON AIR</div><div><h1>Ville-Port FM 104.7</h1><p>La radio qui ne s'arrête jamais (de passer les mêmes pubs)</p></div></header>
  <nav class="s-nav"><a data-go="/">Accueil</a><a data-go="/studio">Studio</a></nav>`;

  if (path === "/") return {
    html: head + `<section class="s-hero radio-hero"><h2>En ce moment</h2><p>♪ « Au Pain Doré, le croissant qui vous veut du bien » ♪ (pour la 4 812e fois)</p></section>
    <section class="s-body"><p>Auditeurs, obtenez votre pass pour écouter les coulisses depuis le <a data-go="/studio">studio</a>.</p></section>`
  };

  if (path === "/studio") {
    const tok = getRadioToken() || "";
    const res = tok ? checkToken(tok) : null;
    if (res && res.ok && !S.radioAccess) { S.radioAccess = true; save(); }
    const access = res && res.ok;
    return {
      html: head + `<section class="s-body"><h2>Studio</h2>
      ${!access ? `
      <p>Accès par jeton. Les auditeurs peuvent obtenir un pass gratuit.</p>
      <button class="s-btn" id="b-pass">Obtenir un pass auditeur</button>
      <form id="f-tok" class="s-form"><label>Ton jeton (aussi stocké dans <code>localStorage › vp_radio_token</code>)<textarea name="t" rows="3" spellcheck="false">${esc(tok)}</textarea></label>
      <button class="s-btn">Se connecter avec ce jeton</button></form>
      ${res ? `<p class="${res.auditeur ? "msg" : "err-inline"}">${res.msg}</p>` : ""}
      ${tok ? `<div class="sqlbox"><span>Décodage du jeton</span><code id="decoded"></code></div>` : ""}
      ` : `
      ${flagBox(10)}
      <div class="mixer"><div class="vu"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <p>Micro ouvert, connecté en tant que <b>${esc(res.user || "animateur")}</b>.</p>
      <form id="f-air" class="s-form"><label>Ton message à toute la ville<textarea name="m" rows="3" maxlength="200" placeholder="Ici Ville-Port FM, et la ville vient de changer de propriétaire…"></textarea></label>
      <button class="s-btn red">🔴 Diffuser à l'antenne</button></form></div>
      ${S.done ? flagBox(11, "Flag final") : ""}`}
      </section>`,
      after: root => {
        const dec = $("#decoded", root);
        if (dec) {
          try {
            const [h, p] = tok.split(".");
            dec.textContent = "en-tête : " + b64u.dec(h) + "\ncharge  : " + b64u.dec(p);
          } catch (e) { dec.textContent = "(illisible)"; }
        }
        const bp = $("#b-pass", root);
        if (bp) bp.onclick = () => {
          const header = b64u.enc(JSON.stringify({ alg: "HS256", typ: "JWT" }));
          const payload = b64u.enc(JSON.stringify({ user: "auditeur-" + Math.floor(1000 + Math.random() * 9000), role: "auditeur", iat: Math.floor(Date.now() / 1000) }));
          const t = `${header}.${payload}.k3Yp0rT_s1gn4tur3_s3cr3t3_Xw9`;
          S.radioIssued = t; save(); setRadioToken(t);
          go("http://radio.ville-port.fr/studio", false);
        };
        const ft = $("#f-tok", root);
        if (ft) ft.onsubmit = e => { e.preventDefault(); setRadioToken(e.target.t.value.trim()); go("http://radio.ville-port.fr/studio", false); };
        const fa = $("#f-air", root);
        if (fa) fa.onsubmit = e => {
          e.preventDefault();
          const m = e.target.m.value.trim();
          if (!m) return;
          S.done = true; save(); refreshMap();
          modal(`<div class="onair-final"><div class="s-logo onair">ON AIR</div>
            <p class="ticker"><span>📻 ${esc(m)}</span></p>
            <h2>Toute la ville t'entend !</h2><p>Tu as pris le contrôle de Radio Ville-Port FM.</p>${flagBox(11, "Flag final")}</div>`);
          go("http://radio.ville-port.fr/studio", false);
        };
      }
    };
  }
  return null;
};

/* =====================================================================
   PHARE — bonus Morse
   ===================================================================== */
const MORSE = { V: "...-", I: "..", G: "--.", E: "." };
SITES.phare = (path) => {
  if (path !== "/") return null;
  return {
    html: `<header class="s-head"><div class="s-logo">🗼</div><div><h1>Le Phare de Ville-Port</h1><p>Gardien : M. Kerhervé, depuis 41 ans</p></div></header>
    <section class="s-body phare-body">
      <div class="phare-scene"><div class="beam" id="beam"></div><div class="tower"></div></div>
      <div><p>Chaque nuit, le gardien transmet un mot aux bateaux. Il répète son message, puis marque une longue pause.</p>
      <p class="muted">Flash court · Flash long — · Pause courte = lettre suivante</p>
      <form id="f-morse" class="s-form inline"><input name="w" placeholder="Le mot transmis" autocomplete="off"><button class="s-btn">Répondre au gardien</button></form>
      <p class="msg" id="msg"></p><div id="pflag"></div></div>
    </section>`,
    after: root => {
      const beam = $("#beam", root);
      const seq = [];
      "VIGIE".split("").forEach((ch, i) => {
        MORSE[ch].split("").forEach((s, j) => {
          seq.push([1, s === "." ? 300 : 900]);
          if (j < MORSE[ch].length - 1) seq.push([0, 300]);
        });
        seq.push([0, i < 4 ? 1000 : 3000]);
      });
      let k = 0, timer;
      const step = () => {
        const [on, d] = seq[k % seq.length];
        beam.classList.toggle("on", !!on);
        k++;
        timer = setTimeout(step, d);
      };
      timer = setTimeout(step, 800);
      pageCleanup.push(() => clearTimeout(timer));
      $("#f-morse", root).onsubmit = e => {
        e.preventDefault();
        if (e.target.w.value.trim().toUpperCase() === "VIGIE") {
          $("#msg", root).className = "msg ok";
          $("#msg", root).textContent = "Le gardien fait un clin d'œil : « Tu as l'œil, matelot. »";
          $("#pflag", root).innerHTML = flagBox(12);
        } else $("#msg", root).textContent = "Le gardien secoue la tête.";
      };
    }
  };
};
