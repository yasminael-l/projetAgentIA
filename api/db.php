<?php
// Connexion MySQL et lecture JSON. Toutes les lectures exigent d'être connecté.
require_once __DIR__ . '/auth.php';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function db_connect(): mysqli
{
    $config = require __DIR__ . '/config.php';
    $db = new mysqli(
        $config['host'],
        $config['user'],
        $config['password'],
        $config['database'],
        $config['port']
    );
    $db->set_charset('utf8mb4');
    return $db;
}

function json_query(string $sql): void
{
    require_login();
    try {
        $rows = db_connect()->query($sql)->fetch_all(MYSQLI_ASSOC);

        // INVALID_UTF8_SUBSTITUTE : évite une page blanche si un accent est mal encodé
        $json = json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($json === false) {
            throw new RuntimeException('JSON : ' . json_last_error_msg());
        }
        echo $json;
    } catch (Throwable $e) {
        error_log($e->getMessage());
        // "detail" aide au débogage en local ; à retirer si l'application est mise en ligne
        json_exit(500, ['error' => 'Erreur base de données', 'detail' => $e->getMessage()]);
    }
}