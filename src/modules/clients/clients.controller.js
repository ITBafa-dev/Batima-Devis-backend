const service = require("./clients.service");
const v = require("./clients.validators");

exports.create = async (req, res) => {
  const data = v.createClientSchema.parse(req.body);
  const client = await service.create(data);
  res.status(201).json(client);
};

exports.list = async (req, res) => {
  const search = req.query.search?.toString();
  const rows = await service.list(search);
  res.json(rows);
};

exports.getById = async (req, res) => {
  const id = Number(req.params.id);
  const row = await service.getById(id);
  if (!row) return res.status(404).json({ message: "Client not found" });
  res.json(row);
};

exports.update = async (req, res) => {
  const id = Number(req.params.id);
  const patch = v.updateClientSchema.parse(req.body);
  const row = await service.update(id, patch);
  res.json(row);
};

exports.remove = async (req, res) => {
  const id = Number(req.params.id);
  await service.remove(id);
  res.status(204).send();
};
