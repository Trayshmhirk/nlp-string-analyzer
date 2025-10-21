const itemsById = new Map();
const idByValue = new Map();

function hasByValue(value) {
  return idByValue.has(value);
}

function getByValue(value) {
  const id = idByValue.get(value);
  if (!id) return null;
  return itemsById.get(id) || null;
}

function getById(id) {
  return itemsById.get(id) || null;
}

function save(item) {
  // item must have id and value
  itemsById.set(item.id, item); // ✅ fixed here (was "value")
  idByValue.set(item.value, item.id);

  return item;
}

function deleteByValue(value) {
  const id = idByValue.get(value);
  if (!id) return false;
  idByValue.delete(value);
  itemsById.delete(id);
  return true;
}

function listAll() {
  return Array.from(itemsById.values());
}

module.exports = {
  hasByValue,
  getByValue,
  getById,
  save,
  deleteByValue,
  listAll,
};
