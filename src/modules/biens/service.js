const repo = require("./repo");

exports.create = async (data) => {
  const id = await repo.insert(data);
  return repo.getById(id);
};

exports.listByClient = repo.listByClient;
exports.getById = repo.getById;

exports.update = async (id, patch) => {
  await repo.update(id, patch);
  return repo.getById(id);
};

exports.remove = repo.remove;