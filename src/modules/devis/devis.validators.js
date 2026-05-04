const { z } = require("zod");

// src/modules/devis/devis.validators.js

exports.updateAjustementsSchema = z.object({
  tva_pct: z.number().min(0).max(100).optional(),
  marge_pct: z.number().min(0).max(100).optional(),
  remise_pct: z.number().min(0).max(100).optional(),
  frais_fixe_ht: z.number().min(0).optional(),
  ajustement_ttc: z.number().optional(),
  montant_ajoute: z.number().min(0).optional(),
  libelle_ajoute: z.string().optional(),
  montant_elimine: z.number().min(0).optional(),
  libelle_elimine: z.string().optional(),
})
// SUPPRIME .strict() ← C'EST LA CAUSE DU BUG
.refine((d) => (d.montant_ajoute ?? 0) > 0 ? !!d.libelle_ajoute?.trim() : true, {
  message: "Libellé obligatoire pour montant_ajoute",
  path: ["libelle_ajoute"],
})
.refine((d) => (d.montant_elimine ?? 0) > 0 ? !!d.libelle_elimine?.trim() : true, {
  message: "Libellé obligatoire pour montant_elimine",
  path: ["libelle_elimine"],
});

exports.createDevisSchema = z.object({
  client_id: z.number().int().positive(),
  titre: z.string().min(1),
  date: z.string().optional(),

  tva_pct: z.number().min(0).max(100).default(20),
  marge_pct: z.number().min(0).max(100).default(0),
  remise_pct: z.number().min(0).max(100).default(0),

  frais_fixe_ht: z.number().min(0).default(0),
  ajustement_ttc: z.number().default(0),
  montant_ajoute: z.number().min(0).default(0),
  montant_elimine: z.number().min(0).default(0),

  libelle_ajoute: z.string().default(""),
  libelle_elimine: z.string().default(""),

  status: z.enum(["brouillon", "envoye", "accepte", "refuse"]).default("brouillon"),
})
.refine((d) => (d.montant_ajoute ?? 0) === 0 || !!d.libelle_ajoute?.trim(), {
  message: "Libellé obligatoire pour montant_ajoute",
})
.refine((d) => (d.montant_elimine ?? 0) === 0 || !!d.libelle_elimine?.trim(), {
  message: "Libellé obligatoire pour montant_elimine",
});

exports.addLigneSchema = z.object({
  prestation_id: z.number({ required_error: "prestation_id doit être un nombre" })
    .int()
    .positive()
    .nullable()
    .default(null),

  sous_prestation_id: z.number({ required_error: "sous_prestation_id doit être un nombre" })
    .int()
    .positive()
    .nullable()
    .default(null),

    catalogue_option_id: z.number().int().positive().nullable().default(null),
    catalogue_option_valeur_id: z.number().int().positive().nullable().default(null),

    quantite: z.number().min(0.0001).default(1),
    unite: z.string().min(1).default("unité"),
    prix_unitaire_ht: z.number().nullable().optional(),
    tva_pct: z.number().min(0).max(100).default(20),

    localisation_id: z.number().int().positive().nullable().default(null),
    lot_id: z.number().int().positive().nullable().default(null),

    est_option: z.coerce.boolean().default(false),
    incluse: z.coerce.boolean().default(true),

  type_ligne: z.enum([
    "prestation",
    "sous_prestation",
    "option",
    "total",
    "localisation_detail"
  ]).default("prestation"),

  ordre: z.number().int().min(0).default(0),
})
// Règle corrigée : exactement une référence non-nulle
.refine((data) => {
  const count = [
    data.prestation_id != null,
    data.sous_prestation_id != null,
    data.catalogue_option_id != null
  ].filter(Boolean).length;

  return count === 1;
}, {
  message: "Il faut exactement une référence : prestation_id OU sous_prestation_id OU catalogue_option_id",
  path: ["references"]
})
// Règles strictes par type_ligne
.refine((data) => data.type_ligne !== "prestation" || data.prestation_id != null, {
  message: "prestation_id obligatoire pour type_ligne = 'prestation'",
  path: ["prestation_id"]
})
.refine((data) => data.type_ligne !== "sous_prestation" || data.sous_prestation_id != null, {
  message: "sous_prestation_id obligatoire pour type_ligne = 'sous_prestation'",
  path: ["sous_prestation_id"]
})
.refine((data) => !data.est_option || data.catalogue_option_id != null, {
  message: "catalogue_option_id obligatoire quand est_option = true",
  path: ["catalogue_option_id"]
})
// Accepte les champs en trop (comme devis_id envoyé par erreur)
.passthrough();

exports.updateLigneSchema = z.object({
  quantite: z.number().min(0.0001).optional(),
  unite: z.string().min(1).optional(),
prix_unitaire_ht: z.number().nullable().optional(),
  tva_pct: z.number().min(0).max(100).optional(),
  localisation_id: z.number().int().positive().nullable().optional(),
  catalogue_option_id: z.number().int().positive().nullable().optional(),
  catalogue_option_valeur_id: z.number().int().positive().nullable().optional(),
  type_ligne: z.enum(["prestation", "sous_prestation", "option", "total"]).optional(),
  parent_ligne_id: z.number().int().positive().nullable().optional(),
  ordre: z.number().int().min(0).optional(),
})
.strict();

exports.updateStatusSchema = z.object({
  status: z.enum(["brouillon", "envoye", "accepte", "refuse"], {
    message: "Statut doit être brouillon, envoye, accepte ou refuse",
  }),
});