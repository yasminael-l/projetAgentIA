<?php
require __DIR__ . '/db.php';

require_role([ROLE_DIRECTEUR], 'Réservé au directeur');
$in = read_json_body();

$prenom = trim((string)($in['prenom'] ?? ''));
$nom    = trim((string)($in['nom'] ?? ''));
$email  = trim((string)($in['email'] ?? ''));
$role   = (string)($in['role'] ?? '');
$pass   = (string)($in['mot_de_passe'] ?? '');

// Identifiant : 1re lettre du prénom + nom, en minuscules, sans accents ni espaces
function make_login(string $prenom, string $nom): string
{
    $accents = [
        'à' => 'a', 'â' => 'a', 'ä' => 'a', 'á' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
        'î' => 'i', 'ï' => 'i', 'í' => 'i', 'ô' => 'o', 'ö' => 'o', 'ó' => 'o', 'ù' => 'u', 'û' => 'u',
        'ü' => 'u', 'ú' => 'u', 'ÿ' => 'y', 'ç' => 'c', 'ñ' => 'n', 'œ' => 'oe', 'æ' => 'ae',
    ];
    $s = strtr(mb_strtolower(mb_substr($prenom, 0, 1) . $nom), $accents);
    return substr(preg_replace('/[^a-z0-9]/', '', $s), 0, 25);
}

$nameOk = fn(string $s): bool => preg_match('/^[\p{L}][\p{L}\' -]{0,59}$/u', $s) === 1;

if (!$nameOk($prenom) || !$nameOk($nom)) {
    json_exit(400, ['error' => 'Nom ou prénom invalide (lettres, espaces, tirets ou apostrophes)']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120) {
    json_exit(400, ['error' => 'Adresse e-mail invalide']);
}
if (!in_array($role, ['commercial', 'responsable_commercial', 'directeur'], true)) {
    json_exit(400, ['error' => 'Rôle invalide']);
}
if (strlen($pass) < 8 || strlen($pass) > 72) {
    json_exit(400, ['error' => 'Le mot de passe doit faire entre 8 et 72 caractères']);
}

$base = make_login($prenom, $nom);
if ($base === '') {
    json_exit(400, ['error' => "Impossible de générer un identifiant à partir de ce nom"]);
}

try {
    $db = db_connect();

    // Si l'identifiant existe déjà, on ajoute un numéro : slaurent, slaurent2, slaurent3...
    $login = $base;
    $n     = 1;
    $check = $db->prepare('SELECT 1 FROM employes WHERE login = ?');
    while (true) {
        $check->bind_param('s', $login);
        $check->execute();
        if (!$check->get_result()->fetch_row()) {
            break;
        }
        $n++;
        $login = $base . $n;
    }

    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $stmt = $db->prepare(
        'INSERT INTO employes (nom, prenom, email, login, role, mot_de_passe_hash) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->bind_param('ssssss', $nom, $prenom, $email, $login, $role, $hash);
    $stmt->execute();

    json_exit(201, ['ok' => true, 'id_employe' => $db->insert_id, 'login' => $login]);

} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    if ($e->getCode() === 1062) {   
        json_exit(409, ['error' => 'Cette adresse e-mail est déjà utilisée par un autre employé']);
    }
    json_exit(500, ['error' => 'Erreur base de données']);
}
