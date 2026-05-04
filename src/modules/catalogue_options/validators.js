const { z } = require("zod");
const baseSchema = z.object({
  prestation_id: z.coerce.number().int().nullable().optional(),
  sous_prestation_id: z.coerce.number().int().nullable().optional(),

  libelle: z.string().min(1),

  type_affichage: z
    .enum(["checkbox", "radio", "select", "switch", "input"])
    .default("checkbox"),

  prix_ht: z.coerce.number().default(0),

  tva: z.coerce.number().default(20),

  unite: z.string().min(1).nullable().optional(),

  // ✅ AJOUT ICI
  multiplier_quantite: z.coerce.boolean().default(true),

  ordre: z.coerce.number().default(0),
  localisation: z.coerce.boolean().default(false),
  add_with_prestation: z.coerce.boolean().default(true),

  surface_localisation: z
    .enum(["mur", "sol", "defaut"])
    .nullable()
    .optional(),
});

// ✅ règle métier : EXACTEMENT UN des deux
exports.createSchema = baseSchema.refine(
  (data) =>
    (data.prestation_id != null && data.sous_prestation_id == null) ||
    (data.prestation_id == null && data.sous_prestation_id != null),
  {
    message:
      "Une option doit être liée soit à une prestation, soit à une sous-prestation",
  }
);

// ✅ Update partiel cohérent
exports.updateSchema = baseSchema.partial().refine(
  (data) => {
    if (
      data.prestation_id !== undefined ||
      data.sous_prestation_id !== undefined
    ) {
      return (
        (data.prestation_id != null && data.sous_prestation_id == null) ||
        (data.prestation_id == null && data.sous_prestation_id != null)
      );
    }
    return true;
  },
  {
    message:
      "prestation_id et sous_prestation_id ne peuvent pas être définis ensemble",
    path: ["prestation_id"],
  }
);
