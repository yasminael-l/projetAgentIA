<?php
// Crée une commande EN ATTENTE (tout employé connecté). Elle devra ensuite être confirmée
// par un responsable commercial ou le directeur. Le montant est calculé ici (jamais envoyé par le navigateur).
// Une facture d'acompte (30 %) est émise en même temps, comme dans les règles de réservation.
require __DIR__ . '/db.php';

$user = require_login();
$in   = read_json_body();

$idClient = (int)($in['id_client'] ?? 0);
$idVoyage = (int)($in['id_voyage'] ?? 0);
$nb       = filter_var($in['nb_voyageurs'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 20]]);
$depart   = (string)($in['date_depart'] ?? '');

if ($idClient <= 0 || $idVoyage <= 0 || $nb === false) {
    json_exit(400, ['error' => 'Requête invalide (client, voyage et nombre de voyageurs 1 à 20)']);
}
$d = DateTime::createFromFormat('Y-m-d', $depart);
if (!$d || $d->format('Y-m-d') !== $depart) {
    json_exit(400, ['error' => 'Date de départ invalide']);
}
if ($d < new DateTime('today +30 days')) {
    json_exit(400, ['error' => 'Le départ doit être au moins 30 jours après la commande']);
}

try {
    $db = db_connect();
    $db->begin_transaction();

    $stmt = $db->prepare('SELECT consentement_rgpd FROM clients WHERE id_client = ?');
    $stmt->bind_param('i', $idClient);
    $stmt->execute();
    $client = $stmt->get_result()->fetch_assoc();
    if (!$client) { $db->rollback(); json_exit(404, ['error' => 'Client introuvable']); }
    if ((int)$client['consentement_rgpd'] !== 1) {
        $db->rollback();
        json_exit(409, ['error' => "Ce client n'a pas donné son consentement RGPD : impossible de créer une commande"]);
    }

    $stmt = $db->prepare('SELECT prix_par_personne FROM voyages WHERE id_voyage = ? AND actif = 1');
    $stmt->bind_param('i', $idVoyage);
    $stmt->execute();
    $voyage = $stmt->get_result()->fetch_assoc();
    if (!$voyage) { $db->rollback(); json_exit(404, ['error' => 'Voyage introuvable ou retiré du catalogue']); }

    $total    = round((float)$voyage['prix_par_personne'] * $nb, 2);
    $acompte  = round($total * 0.30, 2);
    $uid      = (int)$user['id'];
    $today    = date('Y-m-d');

    $stmt = $db->prepare(
        "INSERT INTO commandes (id_client, id_voyage, id_employe, date_commande, date_depart, nb_voyageurs, montant_total, statut)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'en_attente')");
    $stmt->bind_param('iiissid', $idClient, $idVoyage, $uid, $today, $depart, $nb, $total);
    $stmt->execute();
    $idCmd = $db->insert_id;

    // Numéro de facture suivant de l'année : FAC-AAAA-NNNN
    $prefix = 'FAC-' . date('Y') . '-';
    $like   = $prefix . '%';
    $stmt = $db->prepare('SELECT MAX(CAST(SUBSTRING(numero_facture, 10) AS UNSIGNED)) FROM factures WHERE numero_facture LIKE ? FOR UPDATE');
    $stmt->bind_param('s', $like);
    $stmt->execute();
    $seq = (int)($stmt->get_result()->fetch_row()[0] ?? 0) + 1;
    $numero = $prefix . str_pad((string)$seq, 4, '0', STR_PAD_LEFT);

    $stmt = $db->prepare(
        "INSERT INTO factures (numero_facture, id_commande, type_facture, montant, date_emission, statut_paiement)
         VALUES (?, ?, 'acompte', ?, ?, 'en_attente')");
    $stmt->bind_param('sids', $numero, $idCmd, $acompte, $today);
    $stmt->execute();

    $db->commit();
    json_exit(201, ['ok' => true, 'id_commande' => $idCmd, 'montant_total' => $total, 'acompte' => $acompte, 'facture' => $numero]);

} catch (mysqli_sql_exception $e) {
    if (isset($db)) { try { $db->rollback(); } catch (Throwable $t) {} }
    error_log($e->getMessage());
    json_exit(500, ['error' => 'Erreur base de données', 'detail' => $e->getMessage()]);
}