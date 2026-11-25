// ---------- Données (chargées depuis la base MySQL via l'API PHP) ----------
let USER = null;      // utilisateur connecté { id, nom, prenom, role }
let CLIENTS = [];
let FACTURES = [];
let COMMANDES = [];
let VOYAGES = [];

const STATUT_FACTURE  = { payee: "Payée", en_attente: "En attente" };
const TYPE_FACTURE    = { acompte: "Acompte", solde: "Solde", frais_annulation: "Frais d'annulation" };
const STATUT_COMMANDE = { en_attente: "En attente", confirmee: "Confirmée", annulee: "Annulée", terminee: "Terminée" };
const ROLES = {
  commercial: "Commercial",
  responsable_commercial: "Responsable commercial",
  directeur: "Directeur",
};

// Seuls ces rôles voient les boutons Confirmer / Annuler (le serveur revérifie de toute façon)
const ROLES_VALIDATION = ["responsable_commercial", "directeur"];
const peutValider = () => USER && ROLES_VALIDATION.includes(USER.role);

// ---------- Appels à l'API ----------
// Affiche l'écran de connexion et vide les données en mémoire
function showLogin() {
  USER = null;
  CLIENTS = []; FACTURES = []; COMMANDES = []; VOYAGES = [];
  document.getElementById("app").hidden = true;
  document.getElementById("loginView").hidden = false;
  document.getElementById("password").value = "";
  document.getElementById("login").focus();
}

async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  const res = await fetch("../api/" + path + ".php", options);

  let data = null;
  try { data = await res.json(); } catch (e) { /* réponse vide ou pas du JSON */ }

  if (res.status === 401) { showLogin(); throw new Error("Session expirée"); }
  if (!res.ok) throw new Error((data && (data.error || data.detail)) || `${path}.php : erreur ${res.status}`);
  if (data === null) throw new Error(`${path}.php : réponse vide ou invalide`);
  return data;
}

const pad = (n, len) => String(n).padStart(len, "0");
const dateFR = d => (d ? d.split("-").reverse().join("/") : "—");

async function loadData() {
  const [clients, factures, commandes, voyages] = await Promise.all([
    api("clients"), api("factures"), api("commandes"), api("voyages"),
  ]);

  CLIENTS = clients.map(c => ({
    id: "CLI-" + pad(c.id, 3),
    nom: c.nom,
    entreprise: c.entreprise || "—",
    email: c.email,
    consentement: Number(c.consentement_rgpd) === 1 ? "Oui" : "Non",
    commandes: Number(c.nb_commandes),
  }));

  FACTURES = factures.map(f => ({
    num: f.numero_facture,
    date: dateFR(f.date_emission),
    client: f.client,
    voyage: f.voyage,
    type: TYPE_FACTURE[f.type_facture] || f.type_facture,
    montant: Number(f.montant),
    statut: STATUT_FACTURE[f.statut_paiement] || f.statut_paiement,
  }));

  COMMANDES = commandes.map(c => ({
    id: Number(c.id_commande),
    num: "CMD-" + pad(c.id_commande, 4),
    date: dateFR(c.date_commande),
    depart: dateFR(c.date_depart),
    client: c.client,
    voyage: c.voyage,
    montant: Number(c.montant_total),
    statutCode: c.statut,
    statut: STATUT_COMMANDE[c.statut] || c.statut,
    creePar: c.cree_par || "—",
    validePar: c.valide_par || "—",
  }));

  VOYAGES = voyages.map(v => ({
    nom: v.destination,
    destination: v.pays,
    duree: v.duree_jours + " jours",
    prix: Number(v.prix_par_personne),
    annulation: v.categorie_annulation,
  }));
}

// ---------- Outils ----------
const eur = n => n.toLocaleString("fr-FR") + " €";

// Protège l'affichage : les données de la base ne sont jamais interprétées comme du HTML
const esc = v => String(v ?? "").replace(/[&<>"']/g, ch =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function badge(statut) {
  const s = statut.toLowerCase();
  let color = "blue";
  if (s.includes("payée") || s.includes("confirmée")) color = "green";
  else if (s.includes("attente")) color = "orange";
  else if (s.includes("annulée")) color = "red";
  return `<span class="badge ${color}">${esc(statut)}</span>`;
}

// Construit un tableau HTML filtré par la recherche
function table(columns, rows, query) {
  const q = query.toLowerCase();
  const filtered = rows.filter(r => !q || Object.values(r).join(" ").toLowerCase().includes(q));
  if (filtered.length === 0) return `<p class="empty">Aucun résultat.</p>`;

  const head = columns.map(c => `<th>${c.label}</th>`).join("");
  const body = filtered.map(r =>
    `<tr>${columns.map(c => `<td>${c.render ? c.render(r) : esc(r[c.key])}</td>`).join("")}</tr>`
  ).join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

let toastTimer;
function toast(message, isError = false) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.className = "toast" + (isError ? " error" : "");
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
}

// Boutons d'action d'une commande (visibles uniquement pour le responsable / directeur)
function actionsCommande(r) {
  if (!peutValider()) return `<span class="muted">—</span>`;
  const buttons = [];
  if (r.statutCode === "en_attente") {
    buttons.push(`<button class="btn-action confirm" data-action="confirmee" data-id="${r.id}">Confirmer</button>`);
  }
  if (r.statutCode === "en_attente" || r.statutCode === "confirmee") {
    buttons.push(`<button class="btn-action cancel" data-action="annulee" data-id="${r.id}">Annuler</button>`);
  }
  return buttons.length ? `<div class="actions">${buttons.join("")}</div>` : `<span class="muted">—</span>`;
}

// ---------- Colonnes ----------
const COLS = {
  clients: [
    { label: "N°", key: "id" },
    { label: "Nom", key: "nom" },
    { label: "Entreprise", key: "entreprise" },
    { label: "Email", key: "email" },
    { label: "Consentement RGPD", key: "consentement" },
    { label: "Commandes", key: "commandes" },
  ],
  factures: [
    { label: "N°", key: "num" },
    { label: "Date", key: "date" },
    { label: "Client", key: "client" },
    { label: "Voyage", key: "voyage" },
    { label: "Type", key: "type" },
    { label: "Montant", render: r => eur(r.montant) },
    { label: "Statut", render: r => badge(r.statut) },
  ],
  commandes: [
    { label: "N°", key: "num" },
    { label: "Date", key: "date" },
    { label: "Départ", key: "depart" },
    { label: "Client", key: "client" },
    { label: "Voyage", key: "voyage" },
    { label: "Montant", render: r => eur(r.montant) },
    { label: "Créée par", key: "creePar" },
    { label: "Validée par", key: "validePar" },
    { label: "Statut", render: r => badge(r.statut) },
    { label: "Actions", render: actionsCommande },
  ],
  // Version courte pour l'accueil (sans actions)
  commandesAccueil: [
    { label: "N°", key: "num" },
    { label: "Date", key: "date" },
    { label: "Client", key: "client" },
    { label: "Voyage", key: "voyage" },
    { label: "Statut", render: r => badge(r.statut) },
  ],
  voyages: [
    { label: "Destination", key: "nom" },
    { label: "Pays", key: "destination" },
    { label: "Durée", key: "duree" },
    { label: "Prix par personne", render: r => eur(r.prix) },
    { label: "Annulation", key: "annulation" },
  ],
};

// ---------- Vues ----------
const VIEWS = {
  accueil: query => {
    const enAttente = FACTURES.filter(f => f.statut === "En attente").length;
    const cmdEnCours = COMMANDES.filter(c => c.statutCode === "en_attente" || c.statutCode === "confirmee").length;
    const aValider = COMMANDES.filter(c => c.statutCode === "en_attente").length;
    return `
      <div class="stats">
        <div class="stat"><div class="icon">👤</div><div class="value">${CLIENTS.length}</div><div class="label">Clients</div></div>
        <div class="stat"><div class="icon">📦</div><div class="value">${cmdEnCours}</div><div class="label">Commandes en cours</div></div>
        <div class="stat"><div class="icon">🧾</div><div class="value">${enAttente}</div><div class="label">Factures en attente</div></div>
        <div class="stat"><div class="icon">🗺️</div><div class="value">${VOYAGES.length}</div><div class="label">Voyages au catalogue</div></div>
        ${peutValider() ? `<div class="stat"><div class="icon">✅</div><div class="value">${aValider}</div><div class="label">Commandes à valider</div></div>` : ""}
      </div>
      <div class="card">
        <h2>Dernières factures</h2>
        ${table(COLS.factures, FACTURES.slice(0, 3), query)}
      </div>
      <div class="card">
        <h2>Commandes récentes</h2>
        ${table(COLS.commandesAccueil, COMMANDES.slice(0, 3), query)}
      </div>`;
  },
  clients:   q => `<div class="card">${table(COLS.clients, CLIENTS, q)}</div>`,
  factures:  q => `<div class="card">${table(COLS.factures, FACTURES, q)}</div>`,
  commandes: q => `<div class="card">${table(COLS.commandes, COMMANDES, q)}</div>`,
  voyages:   q => `<div class="card">${table(COLS.voyages, VOYAGES, q)}</div>`,
};

const TITLES = {
  accueil: "Accueil",
  clients: "Clients",
  factures: "Factures",
  commandes: "Commandes",
  voyages: "Voyages",
};

// ---------- Navigation ----------
const contentEl = document.getElementById("content");
const titleEl = document.getElementById("title");
const searchEl = document.getElementById("search");
const menuEl = document.getElementById("menu");

let currentView = "accueil";

function updateChrome() {
  titleEl.textContent = TITLES[currentView];
  menuEl.querySelectorAll("button").forEach(b =>
    b.classList.toggle("active", b.dataset.view === currentView)
  );
}

function render() {
  updateChrome();
  contentEl.innerHTML = VIEWS[currentView](searchEl.value.trim());
}

function showError(err) {
  console.error(err);
  contentEl.innerHTML = `<p class="empty error">Impossible de récupérer les données (${esc(err.message)}). Vérifie que WampServer est démarré (icône verte), que la base « trivalia » existe, que la migration des employés a été exécutée et que api/config.php est correct.</p>`;
}

// Recharge les données depuis la base à chaque changement de page
async function navigate(view) {
  currentView = view;
  searchEl.value = "";
  updateChrome();
  contentEl.innerHTML = `<p class="empty">Chargement…</p>`;
  try {
    await loadData();
    render();
  } catch (err) {
    if (err.message !== "Session expirée") showError(err);
  }
}

menuEl.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  navigate(btn.dataset.view);
});

searchEl.addEventListener("input", render);

// Confirmer / annuler une commande
contentEl.addEventListener("click", async e => {
  const btn = e.target.closest(".btn-action");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const cmd = COMMANDES.find(c => c.id === id);
  if (!cmd) return;

  const verbe = action === "confirmee" ? "confirmer" : "annuler";
  if (!confirm(`Voulez-vous ${verbe} la commande ${cmd.num} de ${cmd.client} (${cmd.voyage}, ${eur(cmd.montant)}) ?\n\nVérifiez le prix, les disponibilités et l'acompte avant de valider.`)) return;

  btn.disabled = true;
  try {
    await api("commande_statut", { id_commande: id, statut: action });
    toast(`Commande ${cmd.num} ${action === "confirmee" ? "confirmée" : "annulée"}.`);
    await loadData();
    render();
  } catch (err) {
    if (err.message !== "Session expirée") toast(err.message, true);
    btn.disabled = false;
  }
});

// Déconnexion
document.getElementById("logout").addEventListener("click", async () => {
  try { await api("logout", {}); } catch (e) { /* on revient quand même à la connexion */ }
  showLogin();
});

// ---------- Connexion ----------
const loginForm = document.getElementById("loginForm");
const loginErrorEl = document.getElementById("loginError");
const loginSubmitEl = document.getElementById("loginSubmit");

function setLoginError(msg) {
  loginErrorEl.textContent = msg;
  loginErrorEl.hidden = !msg;
}

// Affiche l'application pour l'utilisateur connecté
function enterApp(user) {
  USER = user;
  document.getElementById("userName").textContent = `${user.prenom} ${user.nom}`;
  document.getElementById("userRole").textContent = ROLES[user.role] || user.role;
  document.getElementById("userAvatar").textContent = (user.prenom[0] || "?").toUpperCase();
  document.getElementById("loginView").hidden = true;
  document.getElementById("app").hidden = false;
  navigate("accueil");
}

loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  setLoginError("");
  loginSubmitEl.disabled = true;
  loginSubmitEl.textContent = "Connexion…";

  try {
    const res = await fetch("../api/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: loginForm.login.value, password: loginForm.password.value }),
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}

    if (res.ok) {
      loginForm.reset();
      enterApp(data);
    } else {
      setLoginError((data.error || `Connexion impossible (erreur ${res.status})`) + (data.detail ? ` : ${data.detail}` : ""));
    }
  } catch (err) {
    setLoginError("Le serveur ne répond pas. Vérifie que WampServer est démarré (icône verte).");
  }
  loginSubmitEl.disabled = false;
  loginSubmitEl.textContent = "Se connecter";
});

// ---------- Démarrage : déjà connecté ? sinon écran de connexion ----------
async function init() {
  try {
    enterApp(await api("login"));      // GET login.php = utilisateur de la session en cours
  } catch (err) {
    showLogin();
    if (err.message !== "Session expirée") {
      setLoginError(`Impossible de joindre le serveur (${err.message}). Vérifie que WampServer est démarré.`);
    }
  }
}

init();