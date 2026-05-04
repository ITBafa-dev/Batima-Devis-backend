const { z } = require("zod");

exports.createLigneDevisSchema = z.object({
  devis_id: z.coerce.number().int(),

  prestation_id: z.coerce.number().int().nullable().optional(),
  sous_prestation_id: z.coerce.number().int().nullable().optional(),

  libelle: z.string().min(1),

  quantite: z.coerce.number().default(1),
  unite: z.string().default("unité"),

  prix_unitaire_ht: z.coerce.number().default(0),
  tva_pct: z.coerce.number().default(20),

  localisation_id: z.coerce.number().int().nullable().optional(),

  ordre: z.coerce.number().default(0),

  type_ligne: z.enum([
    "prestation",
    "sous_prestation",
    "option",
    "total",
  ]).default("prestation"),

  parent_ligne_id: z.coerce.number().int().nullable().optional(),
}).refine(
  (d) =>
    (d.prestation_id && !d.sous_prestation_id) ||
    (!d.prestation_id && d.sous_prestation_id),
  {
    message:
      "Une ligne doit référencer soit une prestation soit une sous-prestation",
  }
);

exports.updateLigneDevisSchema =
  exports.createLigneDevisSchema.partial();
