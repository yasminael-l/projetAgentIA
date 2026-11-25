<?php
// Fichier de test temporaire : à SUPPRIMER une fois que tout fonctionne.
ini_set('display_errors', '1');
error_reporting(E_ALL);
header('Content-Type: text/plain; charset=utf-8');

echo "1. PHP fonctionne (version " . PHP_VERSION . ")\n";
echo "2. Extension mysqli : " . (extension_loaded('mysqli') ? "OK" : "ABSENTE (à activer dans WAMP > PHP > Extensions)") . "\n";

$file = __DIR__ . '/config.php';
echo "3. Fichier config.php : " . (is_file($file) ? "trouvé" : "INTROUVABLE") . "\n";
if (!extension_loaded('mysqli') || !is_file($file)) {
    exit("\nArrêt : corrige le point ci-dessus puis recharge cette page.\n");
}

$config = require $file;
if (!is_array($config)) {
    exit("4. config.php ne renvoie pas un tableau : vérifie qu'il commence par <?php return [ ... ];\n");
}

mysqli_report(MYSQLI_REPORT_OFF);
$db = new mysqli($config['host'], $config['user'], $config['password'], $config['database'], $config['port']);

if ($db->connect_errno) {
    echo "4. Connexion MySQL : ÉCHEC\n";
    echo "   Code " . $db->connect_errno . " : " . $db->connect_error . "\n";
    echo "   (host=" . $config['host'] . ", port=" . $config['port'] . ", user=" . $config['user'] . ", base=" . $config['database'] . ")\n";
    exit;
}
echo "4. Connexion MySQL : OK\n";

foreach (['entreprises', 'clients', 'voyages', 'commandes', 'factures', 'echanges'] as $table) {
    $res = $db->query("SELECT COUNT(*) AS n FROM `$table`");
    echo "5. Table $table : " . ($res ? $res->fetch_assoc()['n'] . " lignes" : "ERREUR - " . $db->error) . "\n";
}