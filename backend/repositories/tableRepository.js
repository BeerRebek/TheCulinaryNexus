const { getDb } = require('../db');

async function getAllTables() {
  const db = await getDb();
  return db.all('SELECT * FROM tables');
}

async function updateTableStatus(id, status) {
  const db = await getDb();
  await db.run('UPDATE tables SET status = ? WHERE id = ?', [status, id]);
}

async function seatGuests(id, guestsCount) {
  const db = await getDb();
  await db.run('UPDATE tables SET status = "occupied", guests_count = ? WHERE id = ?', [guestsCount, id]);
}

async function clearTable(id) {
  const db = await getDb();
  await db.run('UPDATE tables SET status = "dirty", guests_count = 0 WHERE id = ?', [id]);
}

async function getTableById(id) {
  const db = await getDb();
  return db.get('SELECT * FROM tables WHERE id = ?', [id]);
}

async function addTable(data) {
  if (!data.name?.trim()) throw new Error("Table name is required.");
  if (!data.capacity || data.capacity < 1 || data.capacity > 50) throw new Error("Capacity must be between 1 and 50.");
  
  const db = await getDb();
  const newId = 't_' + Date.now();
  await db.run(
    'INSERT INTO tables (id, name, capacity, area, pos_x, pos_y, status) VALUES (?, ?, ?, ?, ?, ?, "vacant")',
    [newId, data.name.trim(), data.capacity, data.area || 'Main Floor', data.pos_x || 0, data.pos_y || 0]
  );
  return newId;
}

async function updateTable(id, data) {
  if (data.name !== undefined && !data.name.trim()) throw new Error("Table name cannot be empty.");
  if (data.capacity !== undefined && (data.capacity < 1 || data.capacity > 50)) throw new Error("Capacity must be between 1 and 50.");

  const db = await getDb();
  const updates = [];
  const params = [];
  
  if (data.name !== undefined) { updates.push('name = ?'); params.push(data.name.trim()); }
  if (data.capacity !== undefined) { updates.push('capacity = ?'); params.push(data.capacity); }
  if (data.area !== undefined) { updates.push('area = ?'); params.push(data.area); }
  if (data.pos_x !== undefined) { updates.push('pos_x = ?'); params.push(data.pos_x); }
  if (data.pos_y !== undefined) { updates.push('pos_y = ?'); params.push(data.pos_y); }

  if (updates.length > 0) {
    params.push(id);
    await db.run(`UPDATE tables SET ${updates.join(', ')} WHERE id = ?`, params);
  }
}

async function removeTable(id) {
  const db = await getDb();
  // Protection against active orders
  const activeOrder = await db.get(
    'SELECT id FROM orders WHERE table_id = ? AND status NOT IN ("completed", "cancelled", "voided")', 
    [id]
  );
  
  if (activeOrder) {
    const error = new Error("Active orders found.");
    error.code = 'CONFLICT';
    throw error;
  }
  
  await db.run('DELETE FROM tables WHERE id = ?', [id]);
}

// Initial Data Seeding
async function seedTables() {
  const db = await getDb();
  const count = await db.get('SELECT COUNT(*) as c FROM tables');
  if (count.c === 0) {
    await db.run('INSERT INTO tables (id, name, capacity, area, status) VALUES ("t1", "T01", 4, "Main Floor", "vacant")');
    await db.run('INSERT INTO tables (id, name, capacity, area, status) VALUES ("t2", "T02", 2, "Main Floor", "occupied")');
    await db.run('INSERT INTO tables (id, name, capacity, area, status) VALUES ("t3", "T03", 6, "Patio", "vacant")');
  }
}

module.exports = {
  getAllTables,
  getTableById,
  addTable,
  updateTable,
  removeTable,
  updateTableStatus,
  seatGuests,
  clearTable,
  seedTables
};
