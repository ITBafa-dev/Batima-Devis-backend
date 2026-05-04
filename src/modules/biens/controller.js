const service = require("./service");
const v = require("./validators");

exports.create = async (req, res) => {
  const row = await service.create(v.createBienSchema.parse(req.body));
  res.status(201).json(row);
};

exports.listByClient = async (req, res) => {
  res.json(await service.listByClient(Number(req.params.clientId)));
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
      v.updateBienSchema.parse(req.body)
    )
  );
};

exports.remove = async (req, res) => {
  await service.remove(Number(req.params.id));
  res.status(204).send();
};