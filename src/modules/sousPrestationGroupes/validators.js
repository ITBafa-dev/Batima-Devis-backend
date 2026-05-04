const { z } = require("zod");

exports.createSchema = z.object({
  titre: z.string().min(1),
  ordre: z.coerce.number().default(0),
});

exports.updateSchema = exports.createSchema.partial();
