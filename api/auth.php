<?php

const ROLES_VALIDATION = ['responsable_commercial', 'directeur'];
const ROLE_DIRECTEUR   = 'directeur';

header('Content-Type: application/json; charset=utf-8');

session_name('trivalia_session');
session_set_cookie_params([
    'lifetime' => 0,           
    'path'     => '/',
    'httponly' => true,        
    'samesite' => 'Lax',       
]);
session_start();

function json_exit(int $code, array $data): never
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function current_user(): ?array
{
    return $_SESSION['user'] ?? null;
}

// Arrête la requête si personne n'est connecté.
// Le compte est revérifié dans la base à chaque requête : un compte désactivé ou dont le rôle

function require_login(): array
{
    static $verified = null;
    if ($verified !== null) {
        return $verified;
    }

    $user = current_user();
    if ($user === null) {
        json_exit(401, ['error' => 'Non connecté']);
    }

    try {
        $uid  = (int)$user['id'];
        $db   = db_connect();   
        $stmt = $db->prepare('SELECT nom, prenom, role, actif FROM employes WHERE id_employe = ?');
        $stmt->bind_param('i', $uid);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
    } catch (Throwable $e) {
        error_log($e->getMessage());
        json_exit(500, ['error' => 'Erreur serveur']);
    }

    if (!$row || (int)$row['actif'] !== 1) {
        $_SESSION = [];
        session_destroy();
        json_exit(401, ['error' => 'Non connecté']);
    }

    $_SESSION['user'] = [
        'id'     => $uid,
        'nom'    => $row['nom'],
        'prenom' => $row['prenom'],
        'role'   => $row['role'],
    ];
    return $verified = $_SESSION['user'];
}

// Arrête la requête si le rôle n'est pas autorisé
function require_role(array $roles, string $message = 'Action non autorisée pour ton rôle'): array
{
    $user = require_login();
    if (!in_array($user['role'], $roles, true)) {
        json_exit(403, ['error' => $message]);
    }
    return $user;
}

function read_json_body(): array
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_exit(405, ['error' => 'Méthode non autorisée']);
    }
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($type, 'application/json') !== 0) {
        json_exit(415, ['error' => 'Format non supporté']);
    }
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        json_exit(400, ['error' => 'Requête invalide']);
    }
    return $data;
}