const { z } = require("zod");

exports.createElementSchema = z.object({
  nom: z.string().min(1),
});

exports.updateElementSchema = exports.createElementSchema.partial();
