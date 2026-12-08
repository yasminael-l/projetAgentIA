<?php

require __DIR__ . '/db.php';

$user = require_role(ROLES_VALIDATION, 'Seuls le responsable commercial et le directeur peuvent modifier le catalogue');
$in   = read_json_body();

$id = (int)($in['id_voyage'] ?? 0);
if ($id <= 0) {
    json_exit(400, ['error' => 'Requête invalide']);
}

$sets  = [];   
$types = '';   
$vals  = [];   

if (array_key_exists('duree_jours', $in)) {
    $duree = filter_var($in['duree_jours'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 60]]);
    if ($duree === false) {
        json_exit(400, ['error' => 'Durée invalide (1 à 60 jours)']);
    }
    $sets[] = 'duree_jours = ?'; $types .= 'i'; $vals[] = $duree;
}
if (array_key_exists('prix_par_personne', $in)) {
    $p = $in['prix_par_personne'];
    if (!is_numeric($p) || $p < 1 || $p > 50000) {
        json_exit(400, ['error' => 'Prix invalide (entre 1 et 50 000 €)']);
    }
    $sets[] = 'prix_par_personne = ?'; $types .= 'd'; $vals[] = round((float)$p, 2);
}
if (array_key_exists('description', $in)) {
    $d = trim((string)$in['description']);
    if (mb_strlen($d) > 300) {
        json_exit(400, ['error' => 'Description trop longue (300 caractères maximum)']);
    }
    $sets[] = 'description = ?'; $types .= 's'; $vals[] = $d;
}
if (array_key_exists('categorie_annulation', $in)) {
    $c = (string)$in['categorie_annulation'];
    if (!array_key_exists($c, CONDITIONS_ANNULATION)) {
        json_exit(400, ['error' => "Catégorie d'annulation invalide"]);
    }
    $sets[] = 'categorie_annulation = ?';  $types .= 's'; $vals[] = $c;
    $sets[] = 'conditions_annulation = ?'; $types .= 's'; $vals[] = CONDITIONS_ANNULATION[$c];
}
if (array_key_exists('actif', $in)) {
    if (!in_array($in['actif'], [0, 1, true, false], true)) {
        json_exit(400, ['error' => 'Statut invalide']);
    }
    $sets[] = 'actif = ?'; $types .= 'i'; $vals[] = $in['actif'] ? 1 : 0;
}

if (!$sets) {
    json_exit(400, ['error' => 'Rien à modifier']);
}

// Traçabilité : date de mise à jour et auteur de la dernière modification
$sets[] = 'date_maj = CURRENT_DATE()';
$sets[] = 'source_info = ?';
$types .= 's';
$vals[] = "Mis à jour dans l'application par {$user['prenom']} {$user['nom']}";

$types .= 'i';
$vals[]  = $id;

try {
    $db = db_connect();

    $stmt = $db->prepare('SELECT 1 FROM voyages WHERE id_voyage = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    if (!$stmt->get_result()->fetch_row()) {
        json_exit(404, ['error' => 'Voyage introuvable']);
    }

    $stmt = $db->prepare('UPDATE voyages SET ' . implode(', ', $sets) . ' WHERE id_voyage = ?');
    $stmt->bind_param($types, ...$vals);
    $stmt->execute();

    json_exit(200, ['ok' => true]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    json_exit(500, ['error' => 'Erreur base de données']);
}
