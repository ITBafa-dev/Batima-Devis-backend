const { z } = require("zod");

exports.createBienSchema = z.object({
  client_id: z.coerce.number().int(),
  type_bien_id: z.coerce.number().int(), // 👈 IMPORTANT
  nom: z.string().optional().nullable(),
  adresse: z.string().optional().nullable(),
  surface_totale: z.coerce.number().optional().nullable(),
});

exports.updateBienSchema = exports.createBienSchema.partial();