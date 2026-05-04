const { z } = require("zod");

const typeClientEnum = z.enum([
  "particulier",
  "professionnel",
  "institutionnel_public",
]);

exports.createClientSchema = z.object({
  nom: z.string().min(1),

  type_client: typeClientEnum.optional().default("particulier"),

  adresse: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  telephone: z.string().optional().nullable(),
  informations_supplementaires: z.string().optional().nullable(),
});

exports.updateClientSchema = exports.createClientSchema.partial();
