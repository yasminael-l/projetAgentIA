<?php
require __DIR__ . '/db.php';

$user = require_role([ROLE_DIRECTEUR], 'Réservé au directeur');
$in   = read_json_body();

$id = (int)($in['id_employe'] ?? 0);
if ($id <= 0) {
    json_exit(400, ['error' => 'Requête invalide']);
}

$hasRole  = array_key_exists('role', $in);
$hasActif = array_key_exists('actif', $in);
$hasPass  = array_key_exists('mot_de_passe', $in);

if (!$hasRole && !$hasActif && !$hasPass) {
    json_exit(400, ['error' => 'Rien à modifier']);
}

if ($hasRole && !in_array($in['role'], ['commercial', 'responsable_commercial', 'directeur'], true)) {
    json_exit(400, ['error' => 'Rôle invalide']);
}
if ($hasActif && !in_array($in['actif'], [0, 1, true, false], true)) {
    json_exit(400, ['error' => 'Statut invalide']);
}
if ($hasPass && (!is_string($in['mot_de_passe']) || strlen($in['mot_de_passe']) < 8 || strlen($in['mot_de_passe']) > 72)) {
    json_exit(400, ['error' => 'Le mot de passe doit faire entre 8 et 72 caractères']);
}

// le directeur ne peut pas se retirer ses droits ni se désactiver 
if ($id === $user['id'] && ($hasRole || $hasActif)) {
    json_exit(409, ['error' => 'Tu ne peux pas modifier ton propre rôle ni désactiver ton propre compte']);
}

try {
    $db = db_connect();

    $stmt = $db->prepare('SELECT 1 FROM employes WHERE id_employe = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    if (!$stmt->get_result()->fetch_row()) {
        json_exit(404, ['error' => 'Employé introuvable']);
    }

    $db->begin_transaction();

    if ($hasRole) {
        $role = (string)$in['role'];
        $stmt = $db->prepare('UPDATE employes SET role = ? WHERE id_employe = ?');
        $stmt->bind_param('si', $role, $id);
        $stmt->execute();
    }
    if ($hasActif) {
        $actif = $in['actif'] ? 1 : 0;
        $stmt  = $db->prepare('UPDATE employes SET actif = ? WHERE id_employe = ?');
        $stmt->bind_param('ii', $actif, $id);
        $stmt->execute();
    }
    if ($hasPass) {
        $hash = password_hash($in['mot_de_passe'], PASSWORD_DEFAULT);
        $stmt = $db->prepare('UPDATE employes SET mot_de_passe_hash = ? WHERE id_employe = ?');
        $stmt->bind_param('si', $hash, $id);
        $stmt->execute();
    }

    $db->commit();
    json_exit(200, ['ok' => true]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    json_exit(500, ['error' => 'Erreur base de données']);
}
