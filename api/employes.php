<?php
require __DIR__ . '/db.php';

require_role([ROLE_DIRECTEUR], 'Réservé au directeur');

json_query("
  SELECT id_employe, nom, prenom, email, login, role, actif
  FROM employes
  ORDER BY FIELD(role, 'directeur', 'responsable_commercial', 'commercial'), nom, prenom
");
