const repo = require("./repo");

exports.create = async (data) => {
  const id = await repo.insert(data);
  return repo.getById(id);
};

exports.listByOption = repo.listByOption;

exports.getById = repo.getById;

exports.update = async (id, patch) => {
  await repo.update(id, patch);
  return repo.getById(id);
};
exports.listAll = repo.listAll;

exports.remove = repo.remove;
