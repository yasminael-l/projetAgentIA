<?php
require __DIR__ . '/db.php';

json_query("
  SELECT f.id_facture, f.numero_facture, f.type_facture, f.montant,
         f.date_emission, f.statut_paiement,
         CONCAT(cl.prenom, ' ', cl.nom) AS client,
         v.destination AS voyage
  FROM factures f
  JOIN commandes c ON c.id_commande = f.id_commande
  JOIN clients cl  ON cl.id_client  = c.id_client
  JOIN voyages v   ON v.id_voyage   = c.id_voyage
  ORDER BY f.date_emission DESC, f.id_facture DESC
");