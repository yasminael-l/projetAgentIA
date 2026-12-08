<?php
require_once __DIR__ . '/auth.php';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

// Conditions d'annulation par catégorie (identiques aux règles de réservation et d'annulation)
const CONDITIONS_ANNULATION = [
    'Flexible' => "Gratuite jusqu'à 30 jours avant le départ ; 50 % du prix entre 29 et 15 jours ; 100 % à moins de 15 jours.",
    'Standard' => "Gratuite jusqu'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.",
    'Strict'   => "Gratuite jusqu'à 90 jours avant le départ ; 50 % du prix entre 89 et 45 jours ; 100 % à moins de 45 jours.",
];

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

        $json = json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($json === false) {
            throw new RuntimeException('JSON : ' . json_last_error_msg());
        }
        echo $json;
    } catch (Throwable $e) {
        error_log($e->getMessage());
        json_exit(500, ['error' => 'Erreur base de données', 'detail' => $e->getMessage()]);
    }
}