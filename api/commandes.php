<?php
require __DIR__ . '/db.php';

json_query("
  SELECT c.id_commande, c.date_commande, c.date_depart, c.nb_voyageurs,
         c.montant_total, c.statut, c.date_validation,
         CONCAT(cl.prenom, ' ', cl.nom) AS client,
         v.destination AS voyage,
         CONCAT(e.prenom, ' ', e.nom)  AS cree_par,
         CONCAT(va.prenom, ' ', va.nom) AS valide_par
  FROM commandes c
  JOIN clients cl  ON cl.id_client  = c.id_client
  JOIN voyages v   ON v.id_voyage   = c.id_voyage
  JOIN employes e  ON e.id_employe  = c.id_employe
  LEFT JOIN employes va ON va.id_employe = c.id_validateur
  ORDER BY c.date_commande DESC, c.id_commande DESC
");