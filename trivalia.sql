-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : mar. 08 déc. 2026 à 16:17
-- Version du serveur : 8.4.7
-- Version de PHP : 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `trivalia`
--

-- --------------------------------------------------------

--
-- Structure de la table `clients`
--

DROP TABLE IF EXISTS `clients`;
CREATE TABLE IF NOT EXISTS `clients` (
  `id_client` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_entreprise` int DEFAULT NULL,
  `consentement_rgpd` tinyint(1) NOT NULL DEFAULT '0',
  `date_consentement` date DEFAULT NULL,
  PRIMARY KEY (`id_client`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_client_entreprise` (`id_entreprise`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `clients`
--

INSERT INTO `clients` (`id_client`, `nom`, `prenom`, `email`, `telephone`, `id_entreprise`, `consentement_rgpd`, `date_consentement`) VALUES
(1, 'Dupont', 'Martin', 'martin.dupont@technova-solutions.example', '06 39 98 01 01', 1, 1, '2025-02-10'),
(2, 'Bernard', 'Camille', 'camille.bernard@boulangeries-delmas.example', '06 39 98 02 02', 2, 1, '2024-03-15'),
(3, 'Lefèvre', 'Julien', 'julien.lefevre@lefevre-associes.example', '06 39 98 03 03', 3, 1, '2025-09-10'),
(4, 'Moreau', 'Sarah', 'sarah.moreau@pharmasud.example', '06 39 98 04 04', 4, 1, '2026-09-28'),
(5, 'Garcia', 'Antoine', 'antoine.garcia@aerocompetences.example', '06 39 98 05 05', 5, 1, '2025-06-05'),
(6, 'Petit', 'Emma', 'emma.petit@saint-exupery-albi.example', '06 39 98 06 06', 6, 1, '2026-04-28'),
(7, 'Marty', 'Lucas', 'lucas.marty@vignobles-marty.example', '06 39 98 07 07', 7, 1, '2026-08-10'),
(8, 'Mercier', 'Chloé', 'chloe.mercier@mercier-design.example', '06 39 98 08 08', 8, 1, '2024-09-28'),
(9, 'Roux', 'Hugo', 'hugo.roux@technova-solutions.example', '06 39 98 09 09', 1, 1, '2026-06-28'),
(10, 'Fournier', 'Léa', 'lea.fournier@mailbox.example', '06 39 98 10 10', NULL, 1, '2026-10-18'),
(11, 'Girard', 'Thomas', 'thomas.girard@aerocompetences.example', '06 39 98 11 11', 5, 1, '2026-11-14'),
(12, 'Lambert', 'Inès', 'ines.lambert@mailbox.example', '06 39 98 12 12', NULL, 0, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `commandes`
--

DROP TABLE IF EXISTS `commandes`;
CREATE TABLE IF NOT EXISTS `commandes` (
  `id_commande` int NOT NULL AUTO_INCREMENT,
  `id_client` int NOT NULL,
  `id_voyage` int NOT NULL,
  `id_employe` int NOT NULL,
  `id_validateur` int DEFAULT NULL,
  `date_validation` date DEFAULT NULL,
  `date_commande` date NOT NULL,
  `date_depart` date NOT NULL,
  `nb_voyageurs` int NOT NULL DEFAULT '1',
  `montant_total` decimal(10,2) NOT NULL,
  `statut` enum('en_attente','confirmee','annulee','terminee') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_commande`),
  KEY `fk_cmd_client` (`id_client`),
  KEY `fk_cmd_voyage` (`id_voyage`),
  KEY `fk_cmd_employe` (`id_employe`),
  KEY `fk_cmd_validateur` (`id_validateur`)
) ;

--
-- Déchargement des données de la table `commandes`
--

INSERT INTO `commandes` (`id_commande`, `id_client`, `id_voyage`, `id_employe`, `id_validateur`, `date_validation`, `date_commande`, `date_depart`, `nb_voyageurs`, `montant_total`, `statut`) VALUES
(1, 1, 1, 3, 2, '2026-03-10', '2026-03-10', '2026-06-12', 2, 2960.00, 'terminee'),
(2, 1, 5, 3, 2, '2026-12-03', '2026-09-05', '2027-06-04', 2, 3780.00, 'annulee'),
(3, 2, 3, 3, 2, '2026-02-14', '2026-02-14', '2026-04-18', 3, 2940.00, 'terminee'),
(4, 3, 8, 3, 2, '2026-06-20', '2026-06-20', '2026-10-09', 2, 5900.00, 'terminee'),
(5, 4, 2, 5, 2, '2026-11-25', '2026-10-02', '2026-12-04', 2, 2180.00, 'annulee'),
(6, 5, 9, 3, 2, '2026-11-25', '2026-11-10', '2027-04-03', 2, 7780.00, 'confirmee'),
(7, 6, 4, 4, 2, '2026-05-03', '2026-05-03', '2026-07-10', 4, 3160.00, 'terminee'),
(8, 7, 7, 4, 2, '2026-08-18', '2026-08-18', '2026-11-06', 2, 2240.00, 'terminee'),
(9, 8, 6, 5, 2, '2026-09-12', '2026-09-12', '2026-12-11', 2, 1440.00, 'confirmee'),
(10, 9, 10, 4, 2, '2026-07-01', '2026-07-01', '2026-10-17', 1, 1350.00, 'annulee'),
(11, 10, 1, 3, 2, '2026-10-20', '2026-10-20', '2027-02-13', 1, 1480.00, 'confirmee'),
(12, 11, 3, 3, 2, '2026-12-04', '2026-11-15', '2027-01-23', 2, 1960.00, 'confirmee'),
(13, 2, 2, 4, 2, '2026-11-25', '2026-11-18', '2027-03-12', 2, 2180.00, 'confirmee'),
(14, 4, 5, 3, NULL, NULL, '2026-12-03', '2027-05-21', 2, 3780.00, 'en_attente'),
(15, 7, 7, 4, NULL, NULL, '2026-12-04', '2027-03-26', 2, 2240.00, 'en_attente'),
(16, 6, 4, 5, NULL, NULL, '2026-12-05', '2027-04-16', 4, 3160.00, 'en_attente'),
(17, 1, 2, 3, 2, '2025-02-13', '2025-02-12', '2025-05-09', 2, 2180.00, 'terminee'),
(18, 3, 1, 3, 2, '2025-09-16', '2025-09-15', '2025-11-21', 3, 4440.00, 'terminee'),
(19, 8, 3, 4, 2, '2024-10-04', '2024-10-03', '2024-12-14', 2, 1960.00, 'terminee'),
(20, 5, 10, 5, 2, '2025-06-11', '2025-06-10', '2025-09-05', 2, 2700.00, 'terminee'),
(21, 2, 7, 3, 2, '2024-03-19', '2024-03-18', '2024-06-07', 4, 4480.00, 'terminee'),
(22, 5, 6, 3, 2, '2026-12-08', '2026-12-08', '2027-01-19', 1, 720.00, 'confirmee');

--
-- Déclencheurs `commandes`
--
DROP TRIGGER IF EXISTS `trg_commandes_validation_insert`;
DELIMITER $$
CREATE TRIGGER `trg_commandes_validation_insert` BEFORE INSERT ON `commandes` FOR EACH ROW BEGIN
  IF NEW.statut IN ('confirmee','annulee') THEN
    IF NEW.id_validateur IS NULL OR NOT EXISTS (
         SELECT 1 FROM employes
         WHERE id_employe = NEW.id_validateur AND actif = 1
           AND role IN ('responsable_commercial','directeur')) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Seul un responsable commercial peut confirmer ou annuler une commande';
    END IF;
    IF NEW.date_validation IS NULL THEN
      SET NEW.date_validation = CURRENT_DATE();
    END IF;
  END IF;
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `trg_commandes_validation_update`;
DELIMITER $$
CREATE TRIGGER `trg_commandes_validation_update` BEFORE UPDATE ON `commandes` FOR EACH ROW BEGIN
  IF NEW.statut IN ('confirmee','annulee') AND OLD.statut <> NEW.statut THEN
    IF OLD.statut = 'confirmee' AND NEW.statut = 'annulee' THEN
      -- annuler une commande déjà confirmée : directeur uniquement
      IF NEW.id_validateur IS NULL OR NOT EXISTS (
           SELECT 1 FROM employes
           WHERE id_employe = NEW.id_validateur AND actif = 1 AND role = 'directeur') THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'Seul le directeur peut annuler une commande déjà confirmée';
      END IF;
    ELSEIF NEW.id_validateur IS NULL OR NOT EXISTS (
           SELECT 1 FROM employes
           WHERE id_employe = NEW.id_validateur AND actif = 1
             AND role IN ('responsable_commercial','directeur')) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Seul un responsable commercial peut confirmer ou annuler une commande';
    END IF;
    IF NEW.date_validation IS NULL OR NEW.date_validation = OLD.date_validation THEN
      SET NEW.date_validation = CURRENT_DATE();
    END IF;
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `echanges`
--

DROP TABLE IF EXISTS `echanges`;
CREATE TABLE IF NOT EXISTS `echanges` (
  `id_echange` int NOT NULL AUTO_INCREMENT,
  `id_client` int NOT NULL,
  `id_employe` int NOT NULL,
  `date_echange` date NOT NULL,
  `canal` enum('email','telephone','rendez-vous') COLLATE utf8mb4_unicode_ci NOT NULL,
  `resume` varchar(400) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_echange`),
  KEY `fk_ech_client` (`id_client`),
  KEY `fk_ech_employe` (`id_employe`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `echanges`
--

INSERT INTO `echanges` (`id_echange`, `id_client`, `id_employe`, `date_echange`, `canal`, `resume`) VALUES
(1, 3, 3, '2026-06-15', 'telephone', 'M. Lefèvre souhaite un séjour à New York en octobre pour 2 personnes. Budget environ 6 000 €. Devis envoyé après validation.'),
(2, 2, 3, '2026-02-10', 'rendez-vous', 'Mme Bernard organise un voyage à Marrakech pour 3 personnes. Elle demande un riad avec petit-déjeuner. Commande validée.'),
(3, 1, 3, '2026-03-08', 'telephone', 'M. Dupont souhaite partir à Rome en juin avec sa conjointe. Proposition du séjour Rome 5 jours.'),
(4, 6, 4, '2026-04-28', 'telephone', 'Mme Petit prépare un voyage familial à Barcelone (4 personnes) pendant les vacances de juillet.'),
(5, 10, 3, '2026-10-18', 'email', 'Mme Fournier demande un séjour à Rome pour 1 personne, budget 1 500 €. Offre à 1 480 € proposée.'),
(6, 4, 5, '2026-09-28', 'email', 'Mme Moreau souhaite un week-end prolongé à Lisbonne début décembre. Devis envoyé.'),
(7, 5, 3, '2026-11-08', 'rendez-vous', 'M. Garcia prépare un voyage au Japon au printemps 2027 pour 2 personnes. Questions sur les conditions d\'annulation (catégorie Strict).'),
(8, 8, 5, '2026-09-10', 'email', 'Mme Mercier demande un city-trip à Prague en décembre (marchés de Noël).'),
(9, 9, 4, '2026-09-19', 'telephone', 'M. Roux annule son voyage à Tenerife pour raisons personnelles. Information donnée sur les frais d\'annulation (50 %).'),
(10, 11, 3, '2026-11-14', 'telephone', 'M. Girard souhaite un séjour à Marrakech en janvier pour 2 personnes. Commande en attente de paiement de l\'acompte.'),
(11, 1, 5, '2026-09-03', 'email', 'M. Dupont envisage Santorin en juin 2027 pour 2 personnes. Devis envoyé.'),
(12, 1, 3, '2026-11-05', 'email', 'M. Dupont demande une copie de la facture de solde de son voyage à Rome (comptabilité Technova).'),
(13, 2, 4, '2026-11-17', 'email', 'Mme Bernard souhaite un week-end à Lisbonne en mars 2027 pour 2 personnes. Devis envoyé.'),
(14, 2, 3, '2024-03-15', 'rendez-vous', 'Mme Bernard prépare un voyage à Istanbul pour 4 personnes en juin. Séjour 5 jours proposé, commande validée.'),
(15, 1, 3, '2025-02-10', 'email', 'M. Dupont demande une proposition pour un week-end à Lisbonne en mai pour 2 personnes. Devis envoyé.'),
(16, 3, 3, '2025-09-10', 'telephone', 'M. Lefèvre souhaite un séjour à Rome en novembre pour 3 personnes (cabinet). Séjour Rome 5 jours proposé.'),
(17, 4, 3, '2026-12-02', 'email', 'Mme Moreau souhaite partir à Santorin en mai 2027 pour 2 personnes. Devis envoyé, commande créée en attente de validation.'),
(18, 7, 4, '2026-12-03', 'telephone', 'M. Marty organise un séjour à Istanbul en mars 2027 pour 2 personnes. Commande créée, acompte à régler.'),
(19, 6, 5, '2026-12-04', 'rendez-vous', 'Mme Petit prépare un voyage familial à Barcelone (4 personnes) pour Pâques 2027. Commande créée en attente de validation.');

-- --------------------------------------------------------

--
-- Structure de la table `employes`
--

DROP TABLE IF EXISTS `employes`;
CREATE TABLE IF NOT EXISTS `employes` (
  `id_employe` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `login` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('commercial','responsable_commercial','directeur') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'commercial',
  `mot_de_passe_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  `date_creation` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_employe`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `login` (`login`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `employes`
--

INSERT INTO `employes` (`id_employe`, `nom`, `prenom`, `email`, `login`, `role`, `mot_de_passe_hash`, `actif`, `date_creation`) VALUES
(1, 'Haddad', 'Nabil', 'n.haddad@trivalia.example', 'nhaddad', 'directeur', '$2y$10$K1ktBbG7RZ1jlKFkQVUOTuTVRfngBKcVtzBLPWZ9KJQ8/VlotkQbG', 1, '2026-11-25 11:20:37'),
(2, 'Rousseau', 'Marie', 'm.rousseau@trivalia.example', 'mrousseau', 'responsable_commercial', '$2y$10$XnjNJBtPNFhtUCIbCDEaH.JUB0ARThQvLlhqu2ABtWQaqbeOHMOLy', 1, '2026-11-25 11:20:37'),
(3, 'Laurent', 'Sophie', 's.laurent@trivalia.example', 'slaurent', 'commercial', '$2y$10$EdsbR7oOV8.7mI7FCv0kEeW4iE4oVFLuLysGwRXfCuXkPaEnJ5itK', 1, '2026-11-25 11:20:37'),
(4, 'Benali', 'Karim', 'k.benali@trivalia.example', 'kbenali', 'commercial', '$2y$10$zCXrkLCsMeZfuWgQEQkP..6zvVd5UAkU83eBYrcTOlEcS/X0I5Xvi', 1, '2026-11-25 11:20:37'),
(5, 'Perrin', 'Nadia', 'n.perrin@trivalia.example', 'nperrin', 'commercial', '$2y$10$wCWxfFI74o/c3mIyblQ4meL9RWzQs2Bipf3mpiuH27jTVjvxfyScm', 1, '2026-11-25 11:20:37');

-- --------------------------------------------------------

--
-- Structure de la table `entreprises`
--

DROP TABLE IF EXISTS `entreprises`;
CREATE TABLE IF NOT EXISTS `entreprises` (
  `id_entreprise` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `secteur` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `code_postal` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ville` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_entreprise`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `entreprises`
--

INSERT INTO `entreprises` (`id_entreprise`, `nom`, `secteur`, `adresse`, `code_postal`, `ville`, `telephone`) VALUES
(1, 'Technova Solutions', 'Informatique', '14 avenue de Muret', '31300', 'Toulouse', '05 61 11 22 33'),
(2, 'Boulangeries Delmas', 'Agroalimentaire', '8 rue de la Paix', '34000', 'Montpellier', '04 67 22 33 44'),
(3, 'Cabinet Lefèvre & Associés', 'Juridique', '25 cours du Chapeau Rouge', '33000', 'Bordeaux', '05 56 33 44 55'),
(4, 'Pharma Sud', 'Santé', '3 allée des Sciences', '31400', 'Toulouse', '05 61 44 55 66'),
(5, 'Aéro Compétences', 'Aéronautique', '120 route de Bayonne', '31700', 'Blagnac', '05 61 55 66 77'),
(6, 'Groupe Scolaire Saint-Exupéry', 'Éducation', '5 rue Jean Jaurès', '81000', 'Albi', '05 63 66 77 88'),
(7, 'Vignobles Marty', 'Viticulture', 'Domaine de la Combe', '11000', 'Carcassonne', '04 68 77 88 99'),
(8, 'Atelier Mercier Design', 'Architecture', '18 quai Saint-Antoine', '69002', 'Lyon', '04 72 88 99 00');

-- --------------------------------------------------------

--
-- Structure de la table `factures`
--

DROP TABLE IF EXISTS `factures`;
CREATE TABLE IF NOT EXISTS `factures` (
  `id_facture` int NOT NULL AUTO_INCREMENT,
  `numero_facture` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_commande` int NOT NULL,
  `type_facture` enum('acompte','solde','frais_annulation') COLLATE utf8mb4_unicode_ci NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `date_emission` date NOT NULL,
  `statut_paiement` enum('payee','en_attente') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_facture`),
  UNIQUE KEY `numero_facture` (`numero_facture`),
  KEY `fk_fac_cmd` (`id_commande`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `factures`
--

INSERT INTO `factures` (`id_facture`, `numero_facture`, `id_commande`, `type_facture`, `montant`, `date_emission`, `statut_paiement`) VALUES
(1, 'FAC-2026-0001', 3, 'acompte', 882.00, '2026-02-14', 'payee'),
(2, 'FAC-2026-0002', 1, 'acompte', 888.00, '2026-03-10', 'payee'),
(3, 'FAC-2026-0003', 3, 'solde', 2058.00, '2026-03-19', 'payee'),
(4, 'FAC-2026-0004', 7, 'acompte', 948.00, '2026-05-03', 'payee'),
(5, 'FAC-2026-0005', 1, 'solde', 2072.00, '2026-05-12', 'payee'),
(6, 'FAC-2026-0006', 7, 'solde', 2212.00, '2026-06-10', 'payee'),
(7, 'FAC-2026-0007', 4, 'acompte', 1770.00, '2026-06-20', 'payee'),
(8, 'FAC-2026-0008', 10, 'acompte', 405.00, '2026-07-01', 'payee'),
(9, 'FAC-2026-0009', 8, 'acompte', 672.00, '2026-08-18', 'payee'),
(10, 'FAC-2026-0010', 2, 'acompte', 1134.00, '2026-09-05', 'payee'),
(11, 'FAC-2026-0011', 4, 'solde', 4130.00, '2026-09-09', 'payee'),
(12, 'FAC-2026-0012', 9, 'acompte', 432.00, '2026-09-12', 'payee'),
(13, 'FAC-2026-0013', 10, 'frais_annulation', 270.00, '2026-09-20', 'payee'),
(14, 'FAC-2026-0014', 5, 'acompte', 654.00, '2026-10-02', 'payee'),
(15, 'FAC-2026-0015', 8, 'solde', 1568.00, '2026-10-07', 'payee'),
(16, 'FAC-2026-0016', 11, 'acompte', 444.00, '2026-10-20', 'payee'),
(17, 'FAC-2026-0017', 5, 'solde', 1526.00, '2026-11-04', 'en_attente'),
(18, 'FAC-2026-0018', 6, 'acompte', 2334.00, '2026-11-10', 'en_attente'),
(19, 'FAC-2026-0019', 9, 'solde', 1008.00, '2026-11-11', 'en_attente'),
(20, 'FAC-2026-0020', 12, 'acompte', 588.00, '2026-11-15', 'en_attente'),
(21, 'FAC-2026-0021', 13, 'acompte', 654.00, '2026-11-18', 'en_attente'),
(22, 'FAC-2024-0001', 21, 'acompte', 1344.00, '2024-03-18', 'payee'),
(23, 'FAC-2024-0002', 21, 'solde', 3136.00, '2024-05-08', 'payee'),
(24, 'FAC-2024-0003', 19, 'acompte', 588.00, '2024-10-03', 'payee'),
(25, 'FAC-2024-0004', 19, 'solde', 1372.00, '2024-11-14', 'payee'),
(26, 'FAC-2025-0001', 17, 'acompte', 654.00, '2025-02-12', 'payee'),
(27, 'FAC-2025-0002', 17, 'solde', 1526.00, '2025-04-09', 'payee'),
(28, 'FAC-2025-0003', 20, 'acompte', 810.00, '2025-06-10', 'payee'),
(29, 'FAC-2025-0004', 20, 'solde', 1890.00, '2025-08-06', 'payee'),
(30, 'FAC-2025-0005', 18, 'acompte', 1332.00, '2025-09-15', 'payee'),
(31, 'FAC-2025-0006', 18, 'solde', 3108.00, '2025-10-22', 'payee'),
(32, 'FAC-2026-0022', 14, 'acompte', 1134.00, '2026-12-03', 'en_attente'),
(33, 'FAC-2026-0023', 15, 'acompte', 672.00, '2026-12-04', 'en_attente'),
(34, 'FAC-2026-0024', 16, 'acompte', 948.00, '2026-12-05', 'en_attente'),
(35, 'FAC-2026-0025', 22, 'acompte', 216.00, '2026-12-08', 'en_attente');

-- --------------------------------------------------------

--
-- Structure de la table `voyages`
--

DROP TABLE IF EXISTS `voyages`;
CREATE TABLE IF NOT EXISTS `voyages` (
  `id_voyage` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pays` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duree_jours` int NOT NULL,
  `prix_par_personne` decimal(10,2) NOT NULL,
  `description` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `categorie_annulation` enum('Flexible','Standard','Strict') COLLATE utf8mb4_unicode_ci NOT NULL,
  `conditions_annulation` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `source_info` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_maj` date NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_voyage`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `voyages`
--

INSERT INTO `voyages` (`id_voyage`, `destination`, `pays`, `duree_jours`, `prix_par_personne`, `description`, `categorie_annulation`, `conditions_annulation`, `source_info`, `date_maj`, `actif`) VALUES
(1, 'Rome', 'Italie', 5, 1480.00, 'Vol A/R, hôtel 4* centre historique, petits-déjeuners, visite guidée Colisée et Vatican.', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(2, 'Lisbonne', 'Portugal', 4, 1090.00, 'Vol A/R, hôtel 4* quartier Baixa, petits-déjeuners, excursion à Sintra.', 'Flexible', 'Gratuite jusqu\'à 30 jours avant le départ ; 50 % du prix entre 29 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(3, 'Marrakech', 'Maroc', 6, 980.00, 'Vol A/R, riad avec petit-déjeuner, visite de la médina, excursion dans l\'Atlas.', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(4, 'Barcelone', 'Espagne', 6, 800.00, 'Vol A/R, hôtel 3* près des Ramblas, petits-déjeuners, visite de la Sagrada Família.', 'Flexible', 'Gratuite jusqu\'à 30 jours avant le départ ; 50 % du prix entre 29 et 15 jours ; 100 % à moins de 15 jours.', 'Mis à jour dans l\'application par Marie Rousseau', '2026-12-04', 1),
(5, 'Santorin', 'Grèce', 7, 1890.00, 'Vol A/R, hôtel 4* vue caldeira, petits-déjeuners, croisière au coucher du soleil.', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(6, 'Prague', 'Tchéquie', 4, 720.00, 'Vol A/R, hôtel 3* vieille ville, petits-déjeuners, visite guidée du château.', 'Flexible', 'Gratuite jusqu\'à 30 jours avant le départ ; 50 % du prix entre 29 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(7, 'Istanbul', 'Turquie', 5, 1120.02, 'Vol A/R, hôtel 4* Sultanahmet, petits-déjeuners, croisière sur le Bosphore.', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Mis à jour dans l\'application par Marie Rousseau', '2026-12-04', 1),
(8, 'New York', 'États-Unis', 8, 2950.00, 'Vol A/R, hôtel 4* Manhattan, petits-déjeuners, City Pass, croisière Statue de la Liberté.', 'Strict', 'Gratuite jusqu\'à 90 jours avant le départ ; 50 % du prix entre 89 et 45 jours ; 100 % à moins de 45 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(9, 'Tokyo', 'Japon', 10, 3890.00, 'Vol A/R, hôtel 4* Shinjuku, petits-déjeuners, Japan Rail Pass 7 jours, excursion au Mont Fuji.', 'Strict', 'Gratuite jusqu\'à 90 jours avant le départ ; 50 % du prix entre 89 et 45 jours ; 100 % à moins de 45 jours.', 'Catalogue Trivalia 2026-2027', '2026-11-01', 1),
(10, 'Tenerife (Canaries)', 'Espagne', 7, 1350.00, 'Vol A/R, hôtel 4* demi-pension, excursion au volcan Teide.', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Catalogue Trivalia 2026-2027', '2026-10-15', 1),
(11, 'paris', 'France', 7, 1988.00, '', 'Standard', 'Gratuite jusqu\'à 45 jours avant le départ ; 50 % du prix entre 44 et 15 jours ; 100 % à moins de 15 jours.', 'Mis à jour dans l\'application par Marie Rousseau', '2026-12-08', 0);

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `clients`
--
ALTER TABLE `clients`
  ADD CONSTRAINT `fk_client_entreprise` FOREIGN KEY (`id_entreprise`) REFERENCES `entreprises` (`id_entreprise`) ON DELETE SET NULL;

--
-- Contraintes pour la table `commandes`
--
ALTER TABLE `commandes`
  ADD CONSTRAINT `fk_cmd_client` FOREIGN KEY (`id_client`) REFERENCES `clients` (`id_client`),
  ADD CONSTRAINT `fk_cmd_employe` FOREIGN KEY (`id_employe`) REFERENCES `employes` (`id_employe`),
  ADD CONSTRAINT `fk_cmd_validateur` FOREIGN KEY (`id_validateur`) REFERENCES `employes` (`id_employe`),
  ADD CONSTRAINT `fk_cmd_voyage` FOREIGN KEY (`id_voyage`) REFERENCES `voyages` (`id_voyage`);

--
-- Contraintes pour la table `echanges`
--
ALTER TABLE `echanges`
  ADD CONSTRAINT `fk_ech_client` FOREIGN KEY (`id_client`) REFERENCES `clients` (`id_client`),
  ADD CONSTRAINT `fk_ech_employe` FOREIGN KEY (`id_employe`) REFERENCES `employes` (`id_employe`);

--
-- Contraintes pour la table `factures`
--
ALTER TABLE `factures`
  ADD CONSTRAINT `fk_fac_cmd` FOREIGN KEY (`id_commande`) REFERENCES `commandes` (`id_commande`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
