<?php

require __DIR__ . '/db.php';

$user  = require_login();
$where = in_array($user['role'], ROLES_VALIDATION, true) ? '' : 'WHERE actif = 1';

json_query("
  SELECT id_voyage, destination, pays, duree_jours, prix_par_personne, description,
         categorie_annulation, conditions_annulation, source_info, date_maj, actif
  FROM voyages
  $where
  ORDER BY actif DESC, prix_par_personne
");