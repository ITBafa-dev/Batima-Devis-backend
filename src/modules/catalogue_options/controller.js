const service = require("./service");
const v = require("./validators");

exports.create = async (req, res) => {
  const data = v.createSchema.parse(req.body);
  const row = await service.create(data);
  res.status(201).json(row);
};

exports.getById = async (req, res) => {
  const row = await service.getById(Number(req.params.id));
  if (!row) return res.status(404).json({ message: "Option introuvable" });
  res.json(row);
};
exports.listAll = async (req, res) => {
  res.json(await service.listAll());
};

exports.listByPrestation = async (req, res) => {
  res.json(await service.listByPrestation(Number(req.params.id)));
};

exports.listBySousPrestation = async (req, res) => {
  res.json(await service.listBySousPrestation(Number(req.params.id)));
};

exports.update = async (req, res) => {
  const patch = v.updateSchema.parse(req.body);
  res.json(await service.update(Number(req.params.id), patch));
};

exports.remove = async (req, res) => {
  await service.remove(Number(req.params.id));
  res.status(204).send();
};
