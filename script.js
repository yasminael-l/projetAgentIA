

const CLIENTS = [
  { id: "CLI-001", nom: "Martin Dupont",  entreprise: "Dupont & Fils",  email: "martin.dupont@email.fr", tel: "06 12 34 56 78", voyages: 3 },
  { id: "CLI-002", nom: "Sophie Bernard", entreprise: "—",              email: "s.bernard@email.fr",     tel: "06 98 76 54 32", voyages: 1 },
  { id: "CLI-003", nom: "Karim Haddad",   entreprise: "Société Altéa",  email: "k.haddad@altea.fr",      tel: "07 11 22 33 44", voyages: 5 },
  { id: "CLI-004", nom: "Julie Moreau",   entreprise: "Moreau Conseil", email: "julie@moreau.fr",        tel: "06 55 44 33 22", voyages: 2 },
];

const FACTURES = [
  { num: "FAC-2026-0142", date: "03/11/2026", client: "Martin Dupont",  voyage: "Séjour Rome 5j",      montant: 1480, statut: "Payée" },
  { num: "FAC-2026-0138", date: "28/10/2026", client: "Karim Haddad",   voyage: "Séminaire Barcelone", montant: 8900, statut: "En attente" },
  { num: "FAC-2026-0120", date: "02/10/2026", client: "Sophie Bernard", voyage: "Croisière Grèce",     montant: 3250, statut: "Payée" },
  { num: "FAC-2026-0098", date: "14/09/2026", client: "Martin Dupont",  voyage: "Week-end Lisbonne",   montant: 620,  statut: "Payée" },
  { num: "FAC-2026-0051", date: "22/06/2026", client: "Martin Dupont",  voyage: "Circuit Maroc 8j",    montant: 2150, statut: "En attente" },
];

const COMMANDES = [
  { num: "CMD-0356", date: "10/11/2026", client: "Karim Haddad",   voyage: "Séminaire Barcelone", statut: "Devis envoyé" },
  { num: "CMD-0351", date: "05/11/2026", client: "Sophie Bernard", voyage: "Croisière Grèce",     statut: "Confirmée" },
  { num: "CMD-0345", date: "30/10/2026", client: "Martin Dupont",  voyage: "Circuit Maroc 8j",    statut: "Paiement en attente" },
  { num: "CMD-0339", date: "18/10/2026", client: "Julie Moreau",   voyage: "Florence & Toscane",  statut: "Confirmée" },
];

const VOYAGES = [
  { nom: "Séjour Rome",         destination: "Italie",   duree: "5 jours", prix: 1480 },
  { nom: "Florence & Toscane",  destination: "Italie",   duree: "7 jours", prix: 1890 },
  { nom: "Week-end Lisbonne",   destination: "Portugal", duree: "3 jours", prix: 620 },
  { nom: "Circuit Maroc",       destination: "Maroc",    duree: "8 jours", prix: 2150 },
  { nom: "Croisière Grèce",     destination: "Grèce",    duree: "10 jours", prix: 3250 },
  { nom: "Séminaire Barcelone", destination: "Espagne",  duree: "4 jours", prix: 8900 },
];

// ---------- Outils ----------
const eur = n => n.toLocaleString("fr-FR") + " €";

function badge(statut) {
  const s = statut.toLowerCase();
  let color = "blue";
  if (s.includes("payée") || s.includes("confirmée")) color = "green";
  else if (s.includes("attente")) color = "orange";
  return `<span class="badge ${color}">${statut}</span>`;
}

// Construit un tableau HTML filtré par la recherche
function table(columns, rows, query) {
  const q = query.toLowerCase();
  const filtered = rows.filter(r => !q || Object.values(r).join(" ").toLowerCase().includes(q));
  if (filtered.length === 0) return `<p class="empty">Aucun résultat.</p>`;

  const head = columns.map(c => `<th>${c.label}</th>`).join("");
  const body = filtered.map(r =>
    `<tr>${columns.map(c => `<td>${c.render ? c.render(r) : r[c.key]}</td>`).join("")}</tr>`
  ).join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

// ---------- Colonnes ----------
const COLS = {
  clients: [
    { label: "N°", key: "id" },
    { label: "Nom", key: "nom" },
    { label: "Entreprise", key: "entreprise" },
    { label: "Email", key: "email" },
    { label: "Téléphone", key: "tel" },
    { label: "Voyages", key: "voyages" },
  ],
  factures: [
    { label: "N°", key: "num" },
    { label: "Date", key: "date" },
    { label: "Client", key: "client" },
    { label: "Voyage", key: "voyage" },
    { label: "Montant", render: r => eur(r.montant) },
    { label: "Statut", render: r => badge(r.statut) },
  ],
  commandes: [
    { label: "N°", key: "num" },
    { label: "Date", key: "date" },
    { label: "Client", key: "client" },
    { label: "Voyage", key: "voyage" },
    { label: "Statut", render: r => badge(r.statut) },
  ],
  voyages: [
    { label: "Voyage", key: "nom" },
    { label: "Destination", key: "destination" },
    { label: "Durée", key: "duree" },
    { label: "Prix à partir de", render: r => eur(r.prix) },
  ],
};

// ---------- Vues ----------
const VIEWS = {
  accueil: query => {
    const enAttente = FACTURES.filter(f => f.statut === "En attente").length;
    const cmdEnCours = COMMANDES.filter(c => c.statut !== "Confirmée").length;
    return `
      <div class="stats">
        <div class="stat"><div class="icon">👤</div><div class="value">${CLIENTS.length}</div><div class="label">Clients</div></div>
        <div class="stat"><div class="icon">📦</div><div class="value">${cmdEnCours}</div><div class="label">Commandes en cours</div></div>
        <div class="stat"><div class="icon">🧾</div><div class="value">${enAttente}</div><div class="label">Factures en attente</div></div>
        <div class="stat"><div class="icon">🗺️</div><div class="value">${VOYAGES.length}</div><div class="label">Voyages au catalogue</div></div>
      </div>
      <div class="card">
        <h2>Dernières factures</h2>
        ${table(COLS.factures, FACTURES.slice(0, 3), query)}
      </div>
      <div class="card">
        <h2>Commandes récentes</h2>
        ${table(COLS.commandes, COMMANDES.slice(0, 3), query)}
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

function render() {
  titleEl.textContent = TITLES[currentView];
  contentEl.innerHTML = VIEWS[currentView](searchEl.value.trim());
  menuEl.querySelectorAll("button").forEach(b =>
    b.classList.toggle("active", b.dataset.view === currentView)
  );
}

menuEl.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  currentView = btn.dataset.view;
  searchEl.value = "";
  render();
});

searchEl.addEventListener("input", render);

render();