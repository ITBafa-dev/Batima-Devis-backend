const service = require("./prestations.service");

exports.list = async (_, res) => {
  try {
    res.json(await service.list());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const row = await service.getById(Number(req.params.id));
    if (!row) return res.status(404).json({ message: "Introuvable" });
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const created = await service.create(req.body);
    res.status(201).json(created);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updated = await service.update(
      Number(req.params.id),
      req.body
    );
    if (!updated) return res.status(404).json({ message: "Introuvable" });
    res.json(updated);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await service.remove(Number(req.params.id));
    if (!ok) return res.status(404).json({ message: "Introuvable" });
    res.status(204).send();
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
};
