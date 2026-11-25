<?php
require __DIR__ . '/db.php';

json_query("
  SELECT id_voyage, destination, pays, duree_jours, prix_par_personne,
         categorie_annulation, date_maj
  FROM voyages
  ORDER BY prix_par_personne
");