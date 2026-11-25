<?php

const ROLES_VALIDATION = ['responsable_commercial', 'directeur'];   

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

// Arrête la requête si personne n'est connecté
function require_login(): array
{
    $user = current_user();
    if ($user === null) {
        json_exit(401, ['error' => 'Non connecté']);
    }
    return $user;
}

// Arrête la requête si le rôle n'est pas autorisé
function require_role(array $roles): array
{
    $user = require_login();
    if (!in_array($user['role'], $roles, true)) {
        json_exit(403, ['error' => "Action réservée au responsable commercial ou au directeur"]);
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