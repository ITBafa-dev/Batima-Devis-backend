const service = require("./service");
const v = require("./validators");

exports.create = async (req, res) => {
  const data = v.createSchema.parse(req.body);
  const row = await service.create(data);
  res.status(201).json(row);
};

exports.listByOption = async (req, res) => {
  const optionId = Number(req.params.id);
  const rows = await service.listByOption(optionId);
  res.json(rows);
};
exports.listAll = async (req, res) => {
  res.json(await service.listAll());
};

exports.getById = async (req, res) => {
  const id = Number(req.params.id);
  const row = await service.getById(id);

  if (!row) {
    return res.status(404).json({ message: "Valeur d’option introuvable" });
  }

  res.json(row);
};

exports.update = async (req, res) => {
  const id = Number(req.params.id);
  const patch = v.updateSchema.parse(req.body);
  const row = await service.update(id, patch);
  res.json(row);
};

exports.remove = async (req, res) => {
  const id = Number(req.params.id);
  await service.remove(id);
  res.status(204).send();
};
