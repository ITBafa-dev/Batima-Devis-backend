-- =============================================================================
-- Schéma base de données - Devis & chiffrage travaux / rénovation
-- Version consolidée (tous les ALTER intégrés dans les CREATE)
-- Janvier 2026
-- =============================================================================

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS lignes_devis;
DROP TABLE IF EXISTS catalogue_option_valeurs;
DROP TABLE IF EXISTS catalogue_options;
DROP TABLE IF EXISTS sous_prestations;
DROP TABLE IF EXISTS prestations;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS lots;
DROP TABLE IF EXISTS localisations;
DROP TABLE IF EXISTS elements;
DROP TABLE IF EXISTS biens;
DROP TABLE IF EXISTS types_bien;
DROP TABLE IF EXISTS devis;
DROP TABLE IF EXISTS clients;
DROP TABLE IF EXISTS sous_prestation_groupes;
DROP TABLE IF EXISTS catalogue_option_valeur_groupes;

SET FOREIGN_KEY_CHECKS = 1;


-- Clients
CREATE TABLE clients (
    id                           INT AUTO_INCREMENT PRIMARY KEY,
    nom                          VARCHAR(255) NOT NULL,
    type_client                  ENUM('particulier','professionnel','institutionnel_public') NOT NULL DEFAULT 'particulier',
    adresse                      TEXT,
    email                        VARCHAR(255),
    telephone                    VARCHAR(50),
    informations_supplementaires TEXT,
    created_at                   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Types de biens
CREATE TABLE types_bien (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    nom         VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Biens / propriétés
CREATE TABLE biens (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    client_id      INT NOT NULL,
    type_bien_id   INT NOT NULL,
    nom            VARCHAR(255),
    adresse        TEXT,
    surface_totale DECIMAL(10,2),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (client_id)    REFERENCES clients(id)    ON DELETE CASCADE  ON UPDATE CASCADE,
    FOREIGN KEY (type_bien_id) REFERENCES types_bien(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Types d'éléments / pièces génériques (Chambre, Cuisine, Salle de bain...)
CREATE TABLE elements (
    id  INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Devis
CREATE TABLE devis (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    client_id       INT NOT NULL,
    bien_id         INT NULL,
    titre           VARCHAR(255) NOT NULL,
    date            DATE NULL,
    status          ENUM('brouillon','envoye','accepte','refuse') NOT NULL DEFAULT 'brouillon',

    tva_pct         DECIMAL(5,2) NOT NULL DEFAULT 20.00,
    marge_pct       DECIMAL(5,2) NOT NULL DEFAULT 0.00,          -- ← ajouté ici
    remise_pct      DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    frais_fixe_ht   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    ajustement_ttc  DECIMAL(10,2) NOT NULL DEFAULT 0.00,

    montant_ajoute  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    montant_elimine DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    libelle_ajoute  VARCHAR(255) DEFAULT '',
    libelle_elimine VARCHAR(255) DEFAULT '',

    total_ht        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    montant_tva     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_ttc       DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (bien_id)   REFERENCES biens(id)   ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Localisations (pièces concrètes dans un devis)
CREATE TABLE localisations (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    element_id          INT NOT NULL,
    devis_id            INT NOT NULL,
    nom_affichage       VARCHAR(255) NOT NULL,

    longueur_sol        DECIMAL(8,2)  NULL,
    largeur_sol         DECIMAL(8,2)  NULL,
    hauteur_plafond     DECIMAL(8,2)  NULL,

    longueur_murs       DECIMAL(8,2) GENERATED ALWAYS AS (
        IF(longueur_sol > 0 AND largeur_sol > 0, ROUND((longueur_sol + largeur_sol) * 2, 2), NULL)
    ) STORED,

    surface_sol         DECIMAL(8,2) GENERATED ALWAYS AS (
        IF(longueur_sol > 0 AND largeur_sol > 0, ROUND(longueur_sol * largeur_sol, 2), NULL)
    ) STORED,

    surface_murs        DECIMAL(8,2) GENERATED ALWAYS AS (
        IF(longueur_sol > 0 AND largeur_sol > 0 AND hauteur_plafond > 0,
           ROUND(((longueur_sol + largeur_sol) * 2) * hauteur_plafond, 2),
           NULL)
    ) STORED,

    calcul_surface_auto BOOLEAN NOT NULL DEFAULT TRUE,

    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uk_devis_element_nom (devis_id, element_id, nom_affichage),

    FOREIGN KEY (element_id) REFERENCES elements(id) ON DELETE RESTRICT,
    FOREIGN KEY (devis_id)   REFERENCES devis(id)   ON DELETE CASCADE,

    INDEX idx_devis   (devis_id),
    INDEX idx_element (element_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Lots (Gros œuvre, Second œuvre, Finitions...)
CREATE TABLE lots (
    id    INT AUTO_INCREMENT PRIMARY KEY,
    nom   VARCHAR(255) NOT NULL UNIQUE,
    ordre INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Catégories dans les lots
CREATE TABLE categories (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    lot_id    INT NOT NULL,
    parent_id INT NULL,
    nom       VARCHAR(255) NOT NULL,
    ordre     INT NOT NULL,

    UNIQUE KEY uk_lot_ordre      (lot_id, ordre),
    UNIQUE KEY uk_lot_parent_nom (lot_id, parent_id, nom),

    FOREIGN KEY (lot_id)    REFERENCES lots(id)     ON DELETE CASCADE  ON UPDATE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Prestations (articles du catalogue)
CREATE TABLE prestations (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    lot_id              INT NOT NULL,
    categorie_id        INT NOT NULL,
    designation         VARCHAR(255) NOT NULL,
    nom                 VARCHAR(255) NOT NULL,
    unite               VARCHAR(50)  NOT NULL DEFAULT 'unité',
    prix_unitaire_ht    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    prix_fourniture_ht  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    marge_pct           DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
    tva_pct             DECIMAL(5,2)  NOT NULL DEFAULT 20.00,
    calcul_ouvrage      VARCHAR(100) NULL,
    description         TEXT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (lot_id)       REFERENCES lots(id)       ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Groupes de sous-prestations
CREATE TABLE sous_prestation_groupes (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    titre      VARCHAR(255) NOT NULL,
    ordre      INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Sous-prestations / détails
CREATE TABLE sous_prestations (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    prestation_id       INT NOT NULL,
    groupe_id           INT NULL,               -- ← ajouté
    designation         VARCHAR(255) NOT NULL,
    nom                 VARCHAR(255) NOT NULL,
    unite               VARCHAR(50)  NOT NULL DEFAULT 'unité',
    quantite            DECIMAL(10,2) NOT NULL DEFAULT 1.00,
    prix_unitaire_ht    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    prix_fourniture_ht  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tva_pct             DECIMAL(5,2)  NOT NULL DEFAULT 20.00,
    description         TEXT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (prestation_id) REFERENCES prestations(id)          ON DELETE CASCADE  ON UPDATE CASCADE,
    FOREIGN KEY (groupe_id)     REFERENCES sous_prestation_groupes(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Groupes d'options
CREATE TABLE catalogue_option_valeur_groupes (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    titre      VARCHAR(255) NOT NULL,
    ordre      INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Options du catalogue
CREATE TABLE catalogue_options (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    prestation_id     INT NULL,
    sous_prestation_id INT NULL,
    libelle           VARCHAR(255) NOT NULL,
    type              ENUM('checkbox','radio','select','switch') NOT NULL DEFAULT 'checkbox',
    prix_ht           DECIMAL(10,2) DEFAULT 0.00,
    ordre             INT DEFAULT 0,
    localisation      BOOLEAN NOT NULL DEFAULT FALSE,          -- ← ajouté
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (prestation_id)     REFERENCES prestations(id)     ON DELETE CASCADE,
    FOREIGN KEY (sous_prestation_id) REFERENCES sous_prestations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Valeurs possibles des options
CREATE TABLE catalogue_option_valeurs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    option_id   INT NOT NULL,
    groupe_id   INT NULL,                                 -- ← ajouté
    type        ENUM('choice','input') DEFAULT 'choice',
    input_type  ENUM('text','number','decimal','integer') DEFAULT 'text',  -- ← ajouté
    libelle     VARCHAR(255) NOT NULL,
    prix_ht     DECIMAL(10,2) DEFAULT 0.00,
    localisation BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (option_id) REFERENCES catalogue_options(id)               ON DELETE CASCADE,
    FOREIGN KEY (groupe_id) REFERENCES catalogue_option_valeur_groupes(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Lignes du devis (version finale consolidée)
CREATE TABLE lignes_devis (
    id                        INT AUTO_INCREMENT PRIMARY KEY,
    devis_id                  INT NOT NULL,
    prestation_id             INT DEFAULT NULL,
    sous_prestation_id        INT DEFAULT NULL,
    catalogue_option_id       INT DEFAULT NULL,
    catalogue_option_valeur_id INT DEFAULT NULL,
    localisation_id           INT DEFAULT NULL,
    parent_ligne_id           INT DEFAULT NULL,

    quantite                  DECIMAL(12,4) DEFAULT 1.0000,
    unite                     VARCHAR(20)   DEFAULT 'unité',
    prix_unitaire_ht          DECIMAL(12,2) DEFAULT 0.00,
    tva_pct                   DECIMAL(5,2)  DEFAULT 20.00,   -- arrondi à 5,2 plus courant

    est_option                TINYINT(1) DEFAULT 0,
    incluse                   TINYINT(1) DEFAULT 1,
    lot_id                    INT DEFAULT NULL,

    ordre                     INT DEFAULT 0,
    type_ligne                ENUM(
        'prestation',
        'sous_prestation',
        'option',
        'total',
        'localisation_detail'
    ) NOT NULL DEFAULT 'prestation',

    created_at                TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Clés étrangères
    FOREIGN KEY (devis_id)                  REFERENCES devis(id)                    ON DELETE CASCADE,
    FOREIGN KEY (prestation_id)             REFERENCES prestations(id)             ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (sous_prestation_id)        REFERENCES sous_prestations(id)        ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (catalogue_option_id)       REFERENCES catalogue_options(id)       ON DELETE RESTRICT,
    FOREIGN KEY (catalogue_option_valeur_id) REFERENCES catalogue_option_valeurs(id) ON DELETE SET NULL,
    FOREIGN KEY (localisation_id)           REFERENCES localisations(id)           ON DELETE SET NULL,
    FOREIGN KEY (parent_ligne_id)           REFERENCES lignes_devis(id)            ON DELETE CASCADE,
    FOREIGN KEY (lot_id)                    REFERENCES lots(id)                    ON DELETE SET NULL,

    INDEX idx_devis_ordre    (devis_id, ordre),
    INDEX idx_parent         (parent_ligne_id),
    INDEX idx_lot            (lot_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;



    -- Ajout dans bd Itbafa



ALTER TABLE prestations
ADD COLUMN afficher_quantite TINYINT(1) NOT NULL DEFAULT 1
AFTER unite;

ALTER TABLE catalogue_options
CHANGE COLUMN type_affichage type_affichage
ENUM('checkbox','radio','select','switch','input')
NOT NULL DEFAULT 'checkbox';


ALTER TABLE catalogue_options
ADD COLUMN unite VARCHAR(50) NULL AFTER prix_ht;

ALTER TABLE catalogue_option_valeurs
ADD COLUMN unite VARCHAR(50) NULL AFTER prix_ht;


ALTER TABLE catalogue_options
ADD COLUMN surface_localisation ENUM('mur','sol') NULL
AFTER ordre;

ALTER TABLE catalogue_option_valeurs
ADD COLUMN surface_localisation ENUM('mur','sol') NULL
AFTER localisation;


SET SQL_SAFE_UPDATES = 0;

UPDATE catalogue_options
SET surface_localisation = 'mur'
WHERE libelle = 'Quantités localisées par pièce'
AND localisation = TRUE;

SET SQL_SAFE_UPDATES = 1;



ALTER TABLE catalogue_options
ADD COLUMN add_with_prestation BOOLEAN NOT NULL DEFAULT TRUE
AFTER localisation;

ALTER TABLE sous_prestations
ADD COLUMN add_with_prestation BOOLEAN NOT NULL DEFAULT TRUE
AFTER quantite;
UPDATE catalogue_options
SET add_with_prestation = FALSE;
UPDATE sous_prestations
SET add_with_prestation = FALSE;

CREATE TABLE catalogue_dependances (
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- ───────────────
    -- ENTITÉ SOURCE
    -- ───────────────
    source_type ENUM(
        'sous_prestation',
        'option',
        'option_valeur'
    ) NOT NULL,

    source_id INT NOT NULL,

    -- ───────────────
    -- ENTITÉ CIBLE
    -- ───────────────
    target_type ENUM(
        'sous_prestation',
        'option',
        'option_valeur'
    ) NOT NULL,

    target_id INT NOT NULL,

    -- ───────────────
    -- COMPORTEMENT
    -- ───────────────
    auto_add BOOLEAN NOT NULL DEFAULT TRUE,

    -- facultatif mais utile
    commentaire VARCHAR(255) NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- éviter les doublons
    UNIQUE KEY uk_dependance (
        source_type,
        source_id,
        target_type,
        target_id
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



  -- ───────────────
    -- Ajout taw taw 
    -- ───────────────

ALTER TABLE catalogue_options
MODIFY COLUMN surface_localisation
ENUM('defaut', 'mur', 'sol')
DEFAULT 'mur';


ALTER TABLE catalogue_options
ADD COLUMN tva DECIMAL(5,2) NOT NULL DEFAULT 20.00 AFTER prix_ht;
ALTER TABLE catalogue_options
ADD COLUMN multiplier_quantite BOOLEAN NOT NULL DEFAULT TRUE
AFTER unite;
