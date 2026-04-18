const { getDb } = require('../db');
const crypto = require('crypto');

async function getAllMenuItems() {
  const db = await getDb();
  const items = await db.all('SELECT * FROM menu_items');
  return items.map(i => ({
    id: i.id,
    categoryId: i.category_id,
    name: i.name,
    price: i.price,
    type: i.type,
    isAvailable: !!i.is_available
  }));
}

async function getAllCategories() {
  const db = await getDb();
  return db.all('SELECT * FROM categories');
}

async function addCategory(name) {
  const db = await getDb();
  const id = 'c_' + crypto.randomBytes(4).toString('hex');
  await db.run('INSERT INTO categories (id, name) VALUES (?, ?)', [id, name]);
  return id;
}

async function deleteCategory(id) {
  const db = await getDb();
  await db.run('DELETE FROM categories WHERE id = ? AND id != "c1"', [id]);
}

async function addMenuItem(data) {
  const db = await getDb();
  const id = 'm_' + crypto.randomBytes(4).toString('hex');
  await db.run(
    'INSERT INTO menu_items (id, category_id, name, price, type, is_available) VALUES (?, ?, ?, ?, ?, ?)',
    [id, data.categoryId, data.name, data.price, data.type, data.isAvailable ? 1 : 0]
  );
  return id;
}

async function updateMenuItem(id, data) {
  const db = await getDb();
  const updates = [];
  const params = [];
  
  if (data.name !== undefined) { updates.push('name = ?'); params.push(data.name); }
  if (data.price !== undefined) { updates.push('price = ?'); params.push(data.price); }
  if (data.categoryId !== undefined) { updates.push('category_id = ?'); params.push(data.categoryId); }
  if (data.isAvailable !== undefined) { updates.push('is_available = ?'); params.push(data.isAvailable ? 1 : 0); }
  if (data.type !== undefined) { updates.push('type = ?'); params.push(data.type); }

  if (updates.length === 0) return;

  params.push(id);
  await db.run(`UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`, params);
}

async function deleteMenuItem(id) {
  const db = await getDb();
  await db.run('DELETE FROM menu_items WHERE id = ?', [id]);
}

// Initial Data Seeding Mock
async function seedMenu() {
  const db = await getDb();
  const catCount = await db.get('SELECT COUNT(*) as c FROM categories');
  if (catCount.c === 0) {
    await db.run('INSERT INTO categories (id, name) VALUES ("c1", "Burgers"), ("c2", "Pizza"), ("c3", "Drinks")');
    await db.run('INSERT INTO menu_items (id, category_id, name, price, type, is_available) VALUES ("m1", "c1", "Classic Cheeseburger", 8.50, "non-veg", 1)');
    await db.run('INSERT INTO menu_items (id, category_id, name, price, type, is_available) VALUES ("m2", "c2", "Margherita Pizza", 14.00, "veg", 1)');
  }
}

module.exports = {
  getAllMenuItems,
  getAllCategories,
  addCategory,
  deleteCategory,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  seedMenu
};
