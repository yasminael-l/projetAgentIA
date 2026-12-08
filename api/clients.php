<?php
require __DIR__ . '/db.php';

json_query("
  SELECT c.id_client AS id,
         CONCAT(c.prenom, ' ', c.nom) AS nom,
         e.nom AS entreprise,
         c.email,
         c.telephone,
         c.consentement_rgpd,
         (SELECT COUNT(*) FROM commandes cmd WHERE cmd.id_client = c.id_client) AS nb_commandes
  FROM clients c
  LEFT JOIN entreprises e ON e.id_entreprise = c.id_entreprise
  ORDER BY c.id_client
");