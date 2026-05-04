const { z } = require("zod");

exports.createPrestationSchema = z.object({
  lot_id: z.number().int(),
  categorie_id: z.number().int(),

  designation: z.string().min(1),
  nom: z.string().min(1),

  unite: z.string().min(1),

  // ✅ NOUVEAU CHAMP
  afficher_quantite: z.boolean().optional(),

  calcul_ouvrage: z.number().min(0).optional(),
  marge_pct: z.number().min(0).max(100),

  prix_unitaire_ht: z.number().min(0),
  prix_fourniture_ht: z.number().min(0),

  tva_pct: z.number().min(0).max(100),

  description: z.string().nullable().optional(),
});

exports.updatePrestationSchema =
  exports.createPrestationSchema.partial();

exports.updatePrestationSchema =
  exports.createPrestationSchema.partial();
