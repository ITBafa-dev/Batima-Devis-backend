const { z } = require("zod");

exports.createSchema = z.object({
  option_id: z.coerce.number().int(),

  groupe_id: z.coerce.number().int().nullable().optional(),

  libelle: z.string().min(1),

  prix_ht: z.coerce.number().default(0),

  unite: z.string().min(1).nullable().optional(),

  localisation: z.coerce.boolean().default(false),

  // ✅ NOUVEAU CHAMP
  surface_localisation: z
    .enum(["mur", "sol"])
    .nullable()
    .optional(),

  type: z.enum(["choice", "input"]).default("choice"),

  input_type: z
    .enum(["text", "number", "decimal", "integer"])
    .default("text"),
})
.refine(
  (d) => d.type !== "input" || !!d.input_type,
  {
    message: "input_type est requis lorsque type = input",
    path: ["input_type"],
  }
)
.refine(
  // ✅ règle métier surface
  (d) => !d.localisation || d.surface_localisation != null,
  {
    message:
      "surface_localisation est obligatoire lorsque localisation est activée",
    path: ["surface_localisation"],
  }
);

exports.updateSchema = exports.createSchema.partial();
