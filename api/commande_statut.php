<?php
// Confirme ou annule une commande. Réservé au responsable commercial et au directeur.
require __DIR__ . '/db.php';

$user = require_role(ROLES_VALIDATION);   
$in   = read_json_body();

$id     = (int)($in['id_commande'] ?? 0);
$statut = (string)($in['statut'] ?? '');

if ($id <= 0 || !in_array($statut, ['confirmee', 'annulee'], true)) {
    json_exit(400, ['error' => 'Requête invalide']);
}

// Changements de statut autorisés : statut actuel => nouveaux statuts possibles
$transitions = [
    'en_attente' => ['confirmee', 'annulee'],
    'confirmee'  => ['annulee'],
];

try {
    $db = db_connect();

    $stmt = $db->prepare('SELECT statut FROM commandes WHERE id_commande = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();

    if (!$row) {
        json_exit(404, ['error' => 'Commande introuvable']);
    }
    $actuel = $row['statut'];
    if (!in_array($statut, $transitions[$actuel] ?? [], true)) {
        json_exit(409, ['error' => "Impossible de passer cette commande de « $actuel » à « $statut »"]);
    }

    // "AND statut = ?" évite d'écraser un changement fait entre-temps par quelqu'un d'autre
    $stmt = $db->prepare(
        'UPDATE commandes SET statut = ?, id_validateur = ?, date_validation = CURRENT_DATE()
         WHERE id_commande = ? AND statut = ?'
    );
    $stmt->bind_param('siis', $statut, $user['id'], $id, $actuel);
    $stmt->execute();

    if ($stmt->affected_rows !== 1) {
        json_exit(409, ['error' => 'La commande a été modifiée entre-temps, recharge la page']);
    }
    json_exit(200, ['ok' => true, 'id_commande' => $id, 'statut' => $statut]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    
    if ($e->getCode() === 1644) {
        json_exit(403, ['error' => $e->getMessage()]);
    }
    json_exit(500, ['error' => 'Erreur base de données']);
}