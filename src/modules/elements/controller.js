const service = require("./service");
const v = require("./validators");

exports.create = async (req, res) => {
  res.status(201).json(
    await service.create(v.createElementSchema.parse(req.body))
  );
};

exports.list = async (_req, res) => {
  res.json(await service.list());
};

exports.getById = async (req, res) => {
  const row = await service.getById(Number(req.params.id));
  if (!row) return res.status(404).json({ message: "Not found" });
  res.json(row);
};

exports.update = async (req, res) => {
  res.json(
    await service.update(
      Number(req.params.id),
      v.updateElementSchema.parse(req.body)
    )
  );
};

exports.remove = async (req, res) => {
  await service.remove(Number(req.params.id));
  res.status(204).send();
};
