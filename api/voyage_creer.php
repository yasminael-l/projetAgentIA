<?php
require __DIR__ . '/db.php';

$user = require_role(ROLES_VALIDATION, 'Seuls le responsable commercial et le directeur peuvent modifier le catalogue');
$in   = read_json_body();

$destination = trim((string)($in['destination'] ?? ''));
$pays        = trim((string)($in['pays'] ?? ''));
$description = trim((string)($in['description'] ?? ''));
$categorie   = (string)($in['categorie_annulation'] ?? '');
$duree       = filter_var($in['duree_jours'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 60]]);
$prixBrut    = $in['prix_par_personne'] ?? null;

$lieuOk = fn(string $s): bool => preg_match('/^[\p{L}0-9][\p{L}0-9\' ().,&-]{0,79}$/u', $s) === 1;

if (!$lieuOk($destination) || !$lieuOk($pays)) {
    json_exit(400, ['error' => 'Destination ou pays invalide']);
}
if ($duree === false) {
    json_exit(400, ['error' => 'Durée invalide (1 à 60 jours)']);
}
if (!is_numeric($prixBrut) || $prixBrut < 1 || $prixBrut > 50000) {
    json_exit(400, ['error' => 'Prix invalide (entre 1 et 50 000 €)']);
}
if (!array_key_exists($categorie, CONDITIONS_ANNULATION)) {
    json_exit(400, ['error' => "Catégorie d'annulation invalide"]);
}
if (mb_strlen($description) > 300) {
    json_exit(400, ['error' => 'Description trop longue (300 caractères maximum)']);
}

$prix       = round((float)$prixBrut, 2);
$conditions = CONDITIONS_ANNULATION[$categorie];
$source     = "Saisie dans l'application par {$user['prenom']} {$user['nom']}";

try {
    $db   = db_connect();
    $stmt = $db->prepare(
        'INSERT INTO voyages
           (destination, pays, duree_jours, prix_par_personne, description,
            categorie_annulation, conditions_annulation, source_info, date_maj, actif)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_DATE(), 1)'
    );
    $stmt->bind_param('ssidssss', $destination, $pays, $duree, $prix, $description, $categorie, $conditions, $source);
    $stmt->execute();

    json_exit(201, ['ok' => true, 'id_voyage' => $db->insert_id]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    json_exit(500, ['error' => 'Erreur base de données']);
}
