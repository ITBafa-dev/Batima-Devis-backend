const { z } = require("zod");

exports.createLocalisationSchema = z.object({
  element_id: z.coerce.number().int().positive(),
  devis_id: z.coerce.number().int().positive(),
  nom_affichage: z.string().min(1).max(255),

  longueur_sol: z.coerce.number().positive().nullable().optional(),
  largeur_sol: z.coerce.number().positive().nullable().optional(),
  hauteur_plafond: z.coerce.number().positive().nullable().optional(),

  calcul_surface_auto: z.coerce.boolean().default(true),
});

exports.updateLocalisationSchema = exports.createLocalisationSchema.partial();