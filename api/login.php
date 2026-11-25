<?php
require __DIR__ . '/db.php';

// GET : renvoie l'utilisateur déjà connecté (401 si personne). POST : connexion.
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_exit(200, require_login());
}

$in    = read_json_body();
$login = trim((string)($in['login'] ?? ''));
$pass  = (string)($in['password'] ?? '');

try {
    $db   = db_connect();   // la connexion doit rester dans une variable pendant toute la requête
    $stmt = $db->prepare(
        'SELECT id_employe, nom, prenom, role, mot_de_passe_hash
         FROM employes WHERE login = ? AND actif = 1'
    );
    $stmt->bind_param('s', $login);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
} catch (Throwable $e) {
    error_log($e->getMessage());
    // "detail" aide au débogage en local ; à retirer si l'application est mise en ligne
    json_exit(500, ['error' => 'Erreur serveur', 'detail' => $e->getMessage()]);
}

$ok = $row && $row['mot_de_passe_hash'] && password_verify($pass, $row['mot_de_passe_hash']);

if (!$ok) {
    usleep(500000);   // ralentit les tentatives répétées
    // Même message dans tous les cas : on ne révèle pas si l'identifiant existe
    json_exit(401, ['error' => 'Identifiant ou mot de passe incorrect']);
}

session_regenerate_id(true);   // nouvelle session à chaque connexion
$_SESSION['user'] = [
    'id'     => (int)$row['id_employe'],
    'nom'    => $row['nom'],
    'prenom' => $row['prenom'],
    'role'   => $row['role'],
];

json_exit(200, $_SESSION['user']);