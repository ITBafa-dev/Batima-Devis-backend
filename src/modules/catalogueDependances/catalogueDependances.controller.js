const service = require("./catalogueDependances.service");
const {
  createSchema,
  updateSchema,
} = require("./catalogueDependances.validator");

exports.listAll = async (req, res) => {
  try {
    const data = await service.listAll();
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.listBySource = async (req, res) => {
  try {
    const { source_type, source_id } = req.params;
    const data = await service.listBySource(
      source_type,
      Number(source_id)
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const payload = createSchema.parse(req.body);
    const result = await service.create(payload);
    res.status(201).json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const payload = updateSchema.parse(req.body);
    const result = await service.update(
      Number(req.params.id),
      payload
    );
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await service.remove(Number(req.params.id));
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
