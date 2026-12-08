<?php

require __DIR__ . '/db.php';

$user = require_role(ROLES_VALIDATION, 'Seuls le responsable commercial et le directeur peuvent confirmer ou annuler une commande');
$in   = read_json_body();

$id     = (int)($in['id_commande'] ?? 0);
$statut = (string)($in['statut'] ?? '');

if ($id <= 0 || !in_array($statut, ['confirmee', 'annulee'], true)) {
    json_exit(400, ['error' => 'Requête invalide']);
}

// statut actuel => nouveau statut => rôles autorisés
$transitions = [
    'en_attente' => ['confirmee' => ROLES_VALIDATION, 'annulee' => ROLES_VALIDATION],
    'confirmee'  => ['annulee'   => [ROLE_DIRECTEUR]],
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

    $autorises = $transitions[$actuel][$statut] ?? null;
    if ($autorises === null) {
        json_exit(409, ['error' => "Impossible de passer cette commande de « $actuel » à « $statut »"]);
    }
    if (!in_array($user['role'], $autorises, true)) {
        json_exit(403, ['error' => 'Seul le directeur peut annuler une commande déjà confirmée']);
    }

    $uid  = $user['id'];
    $stmt = $db->prepare(
        'UPDATE commandes SET statut = ?, id_validateur = ?, date_validation = CURRENT_DATE()
         WHERE id_commande = ? AND statut = ?'
    );
    $stmt->bind_param('siis', $statut, $uid, $id, $actuel);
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