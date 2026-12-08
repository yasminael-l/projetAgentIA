<?php

require __DIR__ . '/db.php';

$user = require_login();
$uid  = (int)$user['id'];

try {
    $db = db_connect();

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        $stmt = $db->prepare('SELECT login, prenom, nom, email, role, date_creation FROM employes WHERE id_employe = ?');
        $stmt->bind_param('i', $uid);
        $stmt->execute();
        json_exit(200, $stmt->get_result()->fetch_assoc());
    }

    $in      = read_json_body();
    $actuel  = (string)($in['mot_de_passe_actuel'] ?? '');
    $nouveau = (string)($in['nouveau_mot_de_passe'] ?? '');

    if (strlen($nouveau) < 8 || strlen($nouveau) > 72) {
        json_exit(400, ['error' => 'Le nouveau mot de passe doit faire entre 8 et 72 caractères']);
    }
    if ($nouveau === $actuel) {
        json_exit(400, ['error' => "Le nouveau mot de passe doit être différent de l'actuel"]);
    }

    $stmt = $db->prepare('SELECT mot_de_passe_hash FROM employes WHERE id_employe = ?');
    $stmt->bind_param('i', $uid);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();

    if (!$row || !$row['mot_de_passe_hash'] || !password_verify($actuel, $row['mot_de_passe_hash'])) {
        usleep(500000);   // ralentit les essais répétés
        json_exit(403, ['error' => 'Mot de passe actuel incorrect']);
    }

    $hash = password_hash($nouveau, PASSWORD_DEFAULT);
    $stmt = $db->prepare('UPDATE employes SET mot_de_passe_hash = ? WHERE id_employe = ?');
    $stmt->bind_param('si', $hash, $uid);
    $stmt->execute();

    session_regenerate_id(true);
    json_exit(200, ['ok' => true]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    json_exit(500, ['error' => 'Erreur base de données']);
}