let USER = null;      
let COMPTE = null;
let CLIENTS = [];
let FACTURES = [];
let COMMANDES = [];
let VOYAGES = [];
let EMPLOYES = [];   
let EDIT_VOYAGE = null; 

const STATUT_FACTURE  = { payee: "Payée", en_attente: "En attente" };
const TYPE_FACTURE    = { acompte: "Acompte", solde: "Solde", frais_annulation: "Frais d'annulation" };
const STATUT_COMMANDE = { en_attente: "En attente", confirmee: "Confirmée", annulee: "Annulée", terminee: "Terminée" };
const ROLES = {
  commercial: "Commercial",
  responsable_commercial: "Responsable commercial",
  directeur: "Directeur",
};
const CATEGORIES_ANNULATION = ["Flexible", "Standard", "Strict"];

const ROLES_VALIDATION = ["responsable_commercial", "directeur"];
const peutValider = () => USER && ROLES_VALIDATION.includes(USER.role);   
const estDirecteur = () => USER && USER.role === "directeur";           

function showLogin() {
  USER = null;
  COMPTE = null; CLIENTS = []; FACTURES = []; COMMANDES = []; VOYAGES = []; EMPLOYES = [];
  EDIT_VOYAGE = null;
  const menuEmployes = document.getElementById("menuEmployes");
  if (menuEmployes) menuEmployes.hidden = true;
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
  const [compte, clients, factures, commandes, voyages, employes] = await Promise.all([
    api("mon_compte"), api("clients"), api("factures"), api("commandes"), api("voyages"),
    estDirecteur() ? api("employes") : Promise.resolve([]),
  ]);

  COMPTE = compte;

  CLIENTS = clients.map(c => ({
    id: "CLI-" + pad(c.id, 3),
    idNum: Number(c.id),
    telephone: c.telephone || "—",
    rgpd: Number(c.consentement_rgpd) === 1,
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
    id: Number(v.id_voyage),
    nom: v.destination,
    destination: v.pays,
    dureeJours: Number(v.duree_jours),
    duree: v.duree_jours + " jours",
    prix: Number(v.prix_par_personne),
    description: v.description || "",
    annulation: v.categorie_annulation,
    conditions: v.conditions_annulation || "",
    maj: dateFR(v.date_maj),
    actif: Number(v.actif) === 1,
  }));

  EMPLOYES = employes.map(e => ({
    id: Number(e.id_employe),
    login: e.login,
    nom: `${e.prenom} ${e.nom}`,
    email: e.email,
    role: e.role,
    actif: Number(e.actif) === 1,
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

const badgeActif = (actif, oui, non) =>
  `<span class="badge ${actif ? "green" : "red"}">${esc(actif ? oui : non)}</span>`;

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

// Exécute une action sur l'API, affiche le résultat, puis recharge les données
async function runAction(path, body, okMessage) {
  try {
    const res = await api(path, body);
    toast(typeof okMessage === "function" ? okMessage(res) : okMessage);
    await loadData();
    render();
    return true;
  } catch (err) {
    if (err.message !== "Session expirée") toast(err.message, true);
    return false;
  }
}

// ---------- Boutons d'action ----------
// Commandes : confirmer / annuler une commande en attente (responsable, directeur),
// annuler une commande déjà confirmée (directeur uniquement)
function actionsCommande(r) {
  const buttons = [];
  if (peutValider() && r.statutCode === "en_attente") {
    buttons.push(`<button class="btn-action confirm" data-action="confirmee" data-id="${r.id}">Confirmer</button>`);
    buttons.push(`<button class="btn-action cancel" data-action="annulee" data-id="${r.id}">Annuler</button>`);
  } else if (estDirecteur() && r.statutCode === "confirmee") {
    buttons.push(`<button class="btn-action cancel" data-action="annulee" data-id="${r.id}">Annuler</button>`);
  }
  return buttons.length ? `<div class="actions">${buttons.join("")}</div>` : `<span class="muted">—</span>`;
}

// Voyages : modifier / retirer du catalogue / remettre au catalogue
function actionsVoyage(r) {
  const b = [`<button class="btn-action neutral" data-voy="modifier" data-id="${r.id}">Modifier</button>`];
  b.push(r.actif
    ? `<button class="btn-action cancel" data-voy="retirer" data-id="${r.id}">Retirer</button>`
    : `<button class="btn-action confirm" data-voy="remettre" data-id="${r.id}">Remettre</button>`);
  return `<div class="actions">${b.join("")}</div>`;
}

// Employés : changer le rôle (liste déroulante), désactiver / réactiver, nouveau mot de passe
function selectRole(r) {
  const opts = Object.entries(ROLES).map(([v, l]) =>
    `<option value="${v}"${v === r.role ? " selected" : ""}>${esc(l)}</option>`).join("");
  return `<select class="role-select" data-id="${r.id}"${r.id === USER.id ? " disabled" : ""}>${opts}</select>`;
}

function actionsEmploye(r) {
  const b = [`<button class="btn-action neutral" data-emp="mdp" data-id="${r.id}">Nouveau mot de passe</button>`];
  if (r.id !== USER.id) {
    b.push(r.actif
      ? `<button class="btn-action cancel" data-emp="desactiver" data-id="${r.id}">Désactiver</button>`
      : `<button class="btn-action confirm" data-emp="activer" data-id="${r.id}">Réactiver</button>`);
  }
  return `<div class="actions">${b.join("")}</div>`;
}

// ---------- Formulaires ----------
function voyageForm() {
  const v = EDIT_VOYAGE !== null ? VOYAGES.find(x => x.id === EDIT_VOYAGE) : null;
  const cats = CATEGORIES_ANNULATION.map(c =>
    `<option value="${c}"${v && v.annulation === c ? " selected" : ""}>${c}</option>`).join("");
  return `
    <div class="card">
      <h2>${v ? `Modifier le voyage : ${esc(v.nom)}` : "Ajouter un voyage au catalogue"}</h2>
      <form id="voyageForm" class="inline-form" data-id="${v ? v.id : ""}">
        <input name="destination" placeholder="Destination" required maxlength="80" value="${esc(v ? v.nom : "")}"${v ? " disabled" : ""}>
        <input name="pays" placeholder="Pays" required maxlength="60" value="${esc(v ? v.destination : "")}"${v ? " disabled" : ""}>
        <input name="duree_jours" type="number" min="1" max="60" placeholder="Durée (jours)" required value="${v ? v.dureeJours : ""}">
        <input name="prix_par_personne" type="number" min="1" max="50000" step="0.01" placeholder="Prix / personne (€)" required value="${v ? v.prix : ""}">
        <select name="categorie_annulation" title="Catégorie d'annulation">${cats}</select>
        <input name="description" class="grow" placeholder="Description (hébergement, activités incluses…)" maxlength="300" value="${esc(v ? v.description : "")}">
        <button class="btn-primary small" type="submit">${v ? "Enregistrer" : "Ajouter"}</button>
        ${v ? `<button type="button" class="btn-action neutral" data-voy="annuler-edition">Annuler</button>` : ""}
      </form>
      <p class="note">Les conditions d'annulation sont déduites de la catégorie. La destination ne peut pas être modifiée : pour changer de destination, retire ce voyage du catalogue et ajoutes-en un nouveau. Un voyage retiré n'est pas supprimé : l'historique des commandes est conservé.</p>
    </div>`;
}

function comptePage() {
  const c = COMPTE || {};
  return `
    <div class="card">
      <h2>Mes informations</h2>
      <dl class="infos">
        <dt>Nom</dt><dd>${esc(c.prenom)} ${esc(c.nom)}</dd>
        <dt>Identifiant</dt><dd>${esc(c.login)}</dd>
        <dt>E-mail</dt><dd>${esc(c.email)}</dd>
        <dt>Rôle</dt><dd>${esc(ROLES[c.role] || c.role)}</dd>
      </dl>
    </div>
    <div class="card">
      <h2>Changer mon mot de passe</h2>
      <form id="compteForm" class="inline-form">
        <input name="actuel" type="password" placeholder="Mot de passe actuel" required autocomplete="current-password" maxlength="72">
        <input name="nouveau" type="password" placeholder="Nouveau (8 car. min.)" required minlength="8" maxlength="72" autocomplete="new-password">
        <input name="confirmation" type="password" placeholder="Confirmer le nouveau" required minlength="8" maxlength="72" autocomplete="new-password">
        <button class="btn-primary small" type="submit">Modifier</button>
      </form>
    </div>`;
}

function commandeForm() {
  const clients = CLIENTS.filter(c => c.rgpd).map(c => `<option value="${c.idNum}">${esc(c.nom)}${c.entreprise !== "—" ? " – " + esc(c.entreprise) : ""}</option>`).join("");
  const voyages = VOYAGES.filter(v => v.actif).map(v => `<option value="${v.id}" data-prix="${v.prix}">${esc(v.nom)} (${esc(v.duree)}) – ${eur(v.prix)}/pers.</option>`).join("");
  const min = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  return `
    <div class="card">
      <h2>Nouvelle commande</h2>
      <form id="commandeForm" class="inline-form">
        <select name="id_client" required><option value="">Client…</option>${clients}</select>
        <select name="id_voyage" required><option value="">Voyage…</option>${voyages}</select>
        <input name="date_depart" type="date" required min="${min}" title="Date de départ (au moins 30 jours après aujourd'hui)">
        <input name="nb_voyageurs" type="number" min="1" max="20" value="1" required title="Nombre de voyageurs">
        <span class="note" id="commandeTotal">Total : —</span>
        <button class="btn-primary small" type="submit">Créer la commande</button>
      </form>
      <p class="note">La commande est créée « en attente » avec sa facture d'acompte (30 %). Un responsable commercial ou le directeur doit ensuite la confirmer. Seuls les clients ayant donné leur consentement RGPD sont proposés.</p>
    </div>`;
}

function employeForm() {
  const roles = Object.entries(ROLES).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
  return `
    <div class="card">
      <h2>Nouvel employé</h2>
      <form id="employeForm" class="inline-form">
        <input name="prenom" placeholder="Prénom" required maxlength="60">
        <input name="nom" placeholder="Nom" required maxlength="60">
        <input name="email" type="email" placeholder="E-mail" required maxlength="120">
        <select name="role">${roles}</select>
        <input name="mot_de_passe" type="password" placeholder="Mot de passe initial (8 car. min.)" required minlength="8" maxlength="72" autocomplete="new-password">
        <button class="btn-primary small" type="submit">Créer le compte</button>
      </form>
      <p class="note">L'identifiant est généré automatiquement : première lettre du prénom + nom (ex. slaurent).</p>
    </div>`;
}

// ---------- Colonnes ----------
const COLS = {
  clients: [
    { label: "N°", key: "id" },
    { label: "Nom", key: "nom" },
    { label: "Entreprise", key: "entreprise" },
    { label: "Email", key: "email" },
    { label: "Téléphone", key: "telephone" },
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
    { label: "Description", render: r => `<span class="cell-text">${esc(r.description || "—")}</span>` },
    { label: "Annulation", render: r => `<strong>${esc(r.annulation)}</strong><br><small class="cell-text">${esc(r.conditions)}</small>` },
    { label: "Mis à jour", key: "maj" },
  ],
  voyagesGestion: [
    { label: "Destination", key: "nom" },
    { label: "Pays", key: "destination" },
    { label: "Durée", key: "duree" },
    { label: "Prix par personne", render: r => eur(r.prix) },
    { label: "Description", render: r => `<span class="cell-text">${esc(r.description || "—")}</span>` },
    { label: "Annulation", render: r => `<strong>${esc(r.annulation)}</strong><br><small class="cell-text">${esc(r.conditions)}</small>` },
    { label: "Mis à jour", key: "maj" },
    { label: "Statut", render: r => badgeActif(r.actif, "Au catalogue", "Retiré") },
    { label: "Actions", render: actionsVoyage },
  ],
  employes: [
    { label: "Identifiant", key: "login" },
    { label: "Nom", key: "nom" },
    { label: "E-mail", key: "email" },
    { label: "Rôle", render: selectRole },
    { label: "Statut", render: r => badgeActif(r.actif, "Actif", "Inactif") },
    { label: "Actions", render: actionsEmploye },
  ],
};

// ---------- Filtres (cartes cliquables de l'accueil) ----------
const FILTERS = {
  commandes: {
    encours:  { label: "Commandes en cours",  test: c => c.statutCode === "en_attente" || c.statutCode === "confirmee" },
    avalider: { label: "Commandes à valider", test: c => c.statutCode === "en_attente" },
  },
  factures: {
    attente:  { label: "Factures en attente", test: f => f.statut === "En attente" },
  },
  voyages: {
    catalogue: { label: "Voyages au catalogue", test: v => v.actif },
  },
};
let ACTIVE_FILTER = null;   // ex. "avalider" (valable pour la vue courante)

function rowsFor(view, rows) {
  const f = ACTIVE_FILTER && FILTERS[view] && FILTERS[view][ACTIVE_FILTER];
  return f ? rows.filter(f.test) : rows;
}

function filterBar(view) {
  const f = ACTIVE_FILTER && FILTERS[view] && FILTERS[view][ACTIVE_FILTER];
  if (!f) return "";
  return `<div class="filter-bar">Filtre : <span class="chip">${esc(f.label)}</span>
    <button type="button" class="chip-clear" data-clear-filter>✕ Tout afficher</button></div>`;
}

function statCard(icon, value, label, view, filter) {
  return `<button type="button" class="stat stat-link" data-go="${view}"${filter ? ` data-filter="${filter}"` : ""}>
    <div class="icon">${icon}</div><div class="value">${value}</div><div class="label">${label}</div></button>`;
}

// ---------- Vues ----------
const VIEWS = {
  accueil: query => {
    const enAttente = FACTURES.filter(FILTERS.factures.attente.test).length;
    const cmdEnCours = COMMANDES.filter(FILTERS.commandes.encours.test).length;
    const aValider = COMMANDES.filter(FILTERS.commandes.avalider.test).length;
    const auCatalogue = VOYAGES.filter(FILTERS.voyages.catalogue.test).length;
    return `
      <div class="stats">
        ${statCard("👤", CLIENTS.length, "Clients", "clients")}
        ${statCard("📦", cmdEnCours, "Commandes en cours", "commandes", "encours")}
        ${statCard("🧾", enAttente, "Factures en attente", "factures", "attente")}
        ${statCard("🗺️", auCatalogue, "Voyages au catalogue", "voyages", "catalogue")}
        ${peutValider() ? statCard("✅", aValider, "Commandes à valider", "commandes", "avalider") : ""}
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
  factures:  q => filterBar("factures") + `<div class="card">${table(COLS.factures, rowsFor("factures", FACTURES), q)}</div>`,
  commandes: q => commandeForm() + filterBar("commandes") + `<div class="card">${table(COLS.commandes, rowsFor("commandes", COMMANDES), q)}</div>`,
  voyages:   q => peutValider()
    ? voyageForm() + filterBar("voyages") + `<div class="card">${table(COLS.voyagesGestion, rowsFor("voyages", VOYAGES), q)}</div>`
    : `<div class="card">${table(COLS.voyages, VOYAGES, q)}</div>`,
  compte:    () => comptePage(),
  employes:  q => estDirecteur()
    ? employeForm() + `<div class="card">${table(COLS.employes, EMPLOYES, q)}</div>`
    : `<p class="empty error">Page réservée au directeur.</p>`,
};

const TITLES = {
  accueil: "Accueil",
  clients: "Clients",
  factures: "Factures",
  commandes: "Commandes",
  voyages: "Voyages",
  employes: "Employés",
  compte: "Mon compte",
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
  contentEl.innerHTML = `<p class="empty error">Impossible de récupérer les données (${esc(err.message)}). Vérifie que WampServer est démarré (icône verte), que la base « trivalia » existe, que les scripts SQL ont été exécutés et que api/config.php est correct.</p>`;
}

// Recharge les données depuis la base à chaque changement de page
async function navigate(view, filter = null) {
  ACTIVE_FILTER = filter;
  if (view === "employes" && !estDirecteur()) view = "accueil";
  currentView = view;
  EDIT_VOYAGE = null;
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

contentEl.addEventListener("click", e => {
  const go = e.target.closest("[data-go]");
  if (go) { navigate(go.dataset.go, go.dataset.filter || null); return; }
  if (e.target.closest("[data-clear-filter]")) { ACTIVE_FILTER = null; render(); }
});

searchEl.addEventListener("input", render);

contentEl.addEventListener("click", async e => {
  const btn = e.target.closest(".btn-action[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const cmd = COMMANDES.find(c => c.id === id);
  if (!cmd) return;

  const verbe = action === "confirmee" ? "confirmer" : "annuler";
  if (!confirm(`Voulez-vous ${verbe} la commande ${cmd.num} de ${cmd.client} (${cmd.voyage}, ${eur(cmd.montant)}) ?\n\nVérifiez le prix, les disponibilités et l'acompte avant de valider.`)) return;

  btn.disabled = true;
  const ok = await runAction("commande_statut", { id_commande: id, statut: action },
    `Commande ${cmd.num} ${action === "confirmee" ? "confirmée" : "annulée"}.`);
  if (!ok) btn.disabled = false;
});

// ---------- Actions : catalogue de voyages ----------
contentEl.addEventListener("click", async e => {
  const btn = e.target.closest("[data-voy]");
  if (!btn) return;

  const what = btn.dataset.voy;
  if (what === "annuler-edition") { EDIT_VOYAGE = null; render(); return; }

  const id = Number(btn.dataset.id);
  const v = VOYAGES.find(x => x.id === id);
  if (!v) return;

  if (what === "modifier") {
    EDIT_VOYAGE = id;
    render();
    contentEl.scrollTo({ top: 0, behavior: "smooth" });
  } else if (what === "retirer") {
    if (!confirm(`Retirer « ${v.nom} » du catalogue ?\n\nIl ne sera plus proposé pour de nouveaux devis. Les commandes et factures existantes ne sont pas modifiées. Tu pourras le remettre au catalogue plus tard.`)) return;
    await runAction("voyage_modifier", { id_voyage: id, actif: 0 }, `« ${v.nom} » retiré du catalogue.`);
  } else if (what === "remettre") {
    if (!confirm(`Remettre « ${v.nom} » au catalogue au prix de ${eur(v.prix)} par personne ?\n\nVérifie que ce prix est toujours valable.`)) return;
    await runAction("voyage_modifier", { id_voyage: id, actif: 1 }, `« ${v.nom} » remis au catalogue.`);
  }
});

contentEl.addEventListener("submit", async e => {
  if (e.target.id !== "voyageForm") return;
  e.preventDefault();
  const f = e.target;
  const data = {
    duree_jours: Number(f.duree_jours.value),
    prix_par_personne: Number(f.prix_par_personne.value),
    description: f.description.value,
    categorie_annulation: f.categorie_annulation.value,
  };

  if (EDIT_VOYAGE !== null) {
    const v = VOYAGES.find(x => x.id === EDIT_VOYAGE);
    if (!v) return;
    const prix = v.prix !== data.prix_par_personne
      ? `Prix : ${eur(v.prix)} → ${eur(data.prix_par_personne)} par personne.\n\n` : "";
    if (!confirm(`Enregistrer les modifications de « ${v.nom} » ?\n\n${prix}Ce prix sera proposé pour les nouveaux devis. Les commandes déjà passées gardent leur montant.`)) return;
    const ok = await runAction("voyage_modifier", { id_voyage: v.id, ...data }, `« ${v.nom} » mis à jour.`);
    if (ok) { EDIT_VOYAGE = null; render(); }
  } else {
    data.destination = f.destination.value;
    data.pays = f.pays.value;
    if (!confirm(`Ajouter « ${data.destination} » au catalogue à ${eur(data.prix_par_personne)} par personne ?`)) return;
    await runAction("voyage_creer", data, `« ${data.destination} » ajouté au catalogue.`);
  }
});

contentEl.addEventListener("click", async e => {
  const btn = e.target.closest("[data-emp]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const emp = EMPLOYES.find(x => x.id === id);
  if (!emp) return;

  const what = btn.dataset.emp;
  if (what === "mdp") {
    const pwd = prompt(`Nouveau mot de passe pour ${emp.nom} (8 caractères minimum) :`);
    if (pwd === null) return;
    await runAction("employe_modifier", { id_employe: id, mot_de_passe: pwd }, `Mot de passe de ${emp.nom} modifié.`);
  } else if (what === "desactiver") {
    if (!confirm(`Désactiver le compte de ${emp.nom} ?\n\nIl ne pourra plus se connecter.`)) return;
    await runAction("employe_modifier", { id_employe: id, actif: 0 }, `Compte de ${emp.nom} désactivé.`);
  } else if (what === "activer") {
    await runAction("employe_modifier", { id_employe: id, actif: 1 }, `Compte de ${emp.nom} réactivé.`);
  }
});

contentEl.addEventListener("change", async e => {
  const sel = e.target.closest(".role-select");
  if (!sel) return;

  const id = Number(sel.dataset.id);
  const emp = EMPLOYES.find(x => x.id === id);
  if (!emp) return;

  if (!confirm(`Changer le rôle de ${emp.nom} : ${ROLES[emp.role]} → ${ROLES[sel.value]} ?`)) {
    render();   // remet la liste déroulante sur l'ancien rôle
    return;
  }
  const ok = await runAction("employe_modifier", { id_employe: id, role: sel.value }, `Rôle de ${emp.nom} modifié.`);
  if (!ok) render();
});

contentEl.addEventListener("submit", async e => {
  if (e.target.id !== "employeForm") return;
  e.preventDefault();
  const f = e.target;
  const body = {
    prenom: f.prenom.value,
    nom: f.nom.value,
    email: f.email.value,
    role: f.role.value,
    mot_de_passe: f.mot_de_passe.value,
  };
  await runAction("employe_creer", body, res => `Compte créé : identifiant « ${res.login} ».`);
});

document.getElementById("logout").addEventListener("click", async () => {
  try { await api("logout", {}); } catch (e) { /* on revient quand même à la connexion */ }
  showLogin();
});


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
  // Menu « Employés » : créé ici si absent de la page, visible uniquement pour le directeur
  let menuEmployes = document.getElementById("menuEmployes");
  if (!menuEmployes) {
    menuEmployes = document.createElement("button");
    menuEmployes.id = "menuEmployes";
    menuEmployes.dataset.view = "employes";
    menuEmployes.textContent = "👥 Employés";
    menuEl.appendChild(menuEmployes);
  }
  menuEmployes.hidden = !estDirecteur();
  if (!document.getElementById("menuCompte")) {
    const mc = document.createElement("button");
    mc.id = "menuCompte"; mc.dataset.view = "compte"; mc.textContent = "⚙️ Mon compte";
    menuEl.appendChild(mc);
  }
  document.getElementById("loginView").hidden = true;
  document.getElementById("app").hidden = false;
  navigate("accueil");
}

loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  setLoginError("");
  let loggedUser = null;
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
      loggedUser = data;
    } else {
      setLoginError((data.error || `Connexion impossible (erreur ${res.status})`) + (data.detail ? ` : ${data.detail}` : ""));
    }
  } catch (err) {
    setLoginError(`Le serveur ne répond pas (${err.message}). Vérifie que WampServer est démarré (icône verte) et que l'adresse est bien http://localhost/SI/public/`);
  }
  loginSubmitEl.disabled = false;
  loginSubmitEl.textContent = "Se connecter";

  if (loggedUser) {
    try {
      enterApp(loggedUser);
    } catch (err) {
      console.error(err);
      setLoginError(`Connexion réussie, mais erreur d'affichage : ${err.message}. Vérifie que public/index.html est la dernière version.`);
    }
  }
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

// ---------- Création d'une commande (tous les employés) ----------
function majTotalCommande(f) {
  const opt = f.id_voyage.selectedOptions[0];
  const prix = opt ? Number(opt.dataset.prix) : NaN;
  const nb = Number(f.nb_voyageurs.value);
  document.getElementById("commandeTotal").textContent =
    prix && nb > 0 ? `Total : ${eur(prix * nb)} (acompte ${eur(Math.round(prix * nb * 30) / 100)})` : "Total : —";
}
contentEl.addEventListener("input", e => { if (e.target.form && e.target.form.id === "commandeForm") majTotalCommande(e.target.form); });
contentEl.addEventListener("change", e => { if (e.target.form && e.target.form.id === "commandeForm") majTotalCommande(e.target.form); });
contentEl.addEventListener("submit", async e => {
  if (e.target.id !== "commandeForm") return;
  e.preventDefault();
  const f = e.target;
  const client = f.id_client.selectedOptions[0].textContent, voyage = f.id_voyage.selectedOptions[0].textContent;
  if (!confirm(`Créer la commande ?\n\nClient : ${client}\nVoyage : ${voyage}\nDépart : ${f.date_depart.value}, ${f.nb_voyageurs.value} voyageur(s)\n\nElle sera en attente de confirmation par un responsable.`)) return;
  await runAction("commande_creer", {
    id_client: Number(f.id_client.value), id_voyage: Number(f.id_voyage.value),
    date_depart: f.date_depart.value, nb_voyageurs: Number(f.nb_voyageurs.value),
  }, r => `Commande créée (${eur(r.montant_total)}), facture d'acompte ${r.facture} émise. En attente de confirmation.`);
});

// ---------- Mon compte : changer son propre mot de passe ----------
contentEl.addEventListener("submit", async e => {
  if (e.target.id !== "compteForm") return;
  e.preventDefault();
  const f = e.target;
  if (f.nouveau.value !== f.confirmation.value) { toast("Les deux nouveaux mots de passe ne sont pas identiques.", true); return; }
  const ok = await runAction("mon_compte",
    { mot_de_passe_actuel: f.actuel.value, nouveau_mot_de_passe: f.nouveau.value },
    "Mot de passe modifié.");
  if (ok) f.reset();
});