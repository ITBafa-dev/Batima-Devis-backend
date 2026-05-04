const { z } = require("zod");

const entityTypeEnum = z.enum([
  "sous_prestation",
  "option",
  "option_valeur",
]);

const baseSchema = z.object({
  source_type: entityTypeEnum,
  source_id: z.coerce.number().int().positive(),

  target_type: entityTypeEnum,
  target_id: z.coerce.number().int().positive(),

  auto_add: z.coerce.boolean().default(true),
  commentaire: z.string().max(255).nullable().optional(),
});

// ➜ Création
exports.createSchema = baseSchema.refine(
  (data) =>
    !(data.source_type === data.target_type &&
      data.source_id === data.target_id),
  {
    message: "Une dépendance ne peut pas pointer vers elle-même",
  }
);

// ➜ Update partiel
exports.updateSchema = baseSchema.partial().refine(
  (data) => {
    if (
      data.source_type &&
      data.target_type &&
      data.source_id &&
      data.target_id
    ) {
      return !(
        data.source_type === data.target_type &&
        data.source_id === data.target_id
      );
    }
    return true;
  },
  {
    message: "Une dépendance ne peut pas pointer vers elle-même",
  }
);
