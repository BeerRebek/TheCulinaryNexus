const { getDb } = require('../db');
const crypto = require('crypto');

async function getInventoryItems() {
  const db = await getDb();
  return db.all('SELECT * FROM inventory_items');
}

async function addInventoryItem(data) {
  const db = await getDb();
  const id = 'inv_' + crypto.randomBytes(4).toString('hex');
  await db.run(
    'INSERT INTO inventory_items (id, name, category, unit, quantity, par_level, unit_cost) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, data.name, data.category, data.unit, data.quantity || 0, data.parLevel || 0, data.unitCost || 0]
  );
  return id;
}

async function getInventoryLogs(itemId, startDateStr = null, endDateStr = null) {
    const db = await getDb();
    
    let query = 'SELECT * FROM inventory_logs';
    let params = [];
    let conditions = [];
    
    if (itemId) {
        conditions.push('item_id = ?');
        params.push(itemId);
    }
    
    if (startDateStr && endDateStr) {
        conditions.push('date(timestamp) >= date(?) AND date(timestamp) <= date(?)');
        params.push(startDateStr, endDateStr);
    }
    
    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY timestamp DESC';
    return await db.all(query, params);
}

// Transactional log wrapper enforcing >= 0 integrity
async function addInventoryLog(data) {
  const db = await getDb();
  
  // Begin explicit transaction
  await db.run('BEGIN TRANSACTION');
  try {
    const item = await db.get('SELECT quantity FROM inventory_items WHERE id = ?', [data.itemId]);
    if (!item) throw new Error("Item not found");

    // Recalculate quantity based on Enum
    let diff = 0;
    if (data.type === 'STOCK_IN' || data.type === 'ADJUSTMENT') {
        diff = data.qty; // Note: Adjustment can be negative, so data.qty handles it.
    } else if (data.type === 'WASTAGE' || data.type === 'CONSUMPTION') {
        diff = -Math.abs(data.qty);
    }
    
    const newQty = item.quantity + diff;
    
    // Check constraint BEFORE update (though SQLite CHECK(quantity>=0) would throw anyway)
    if (newQty < 0) {
        throw new Error("Insufficient stock: Cannot drop below 0");
    }

    // Write Log
    const logId = 'log_' + crypto.randomBytes(4).toString('hex');
    await db.run(
      'INSERT INTO inventory_logs (id, item_id, type, qty, note) VALUES (?, ?, ?, ?, ?)',
      [logId, data.itemId, data.type, diff, data.note || null]
    );

    // Update master row
    await db.run('UPDATE inventory_items SET quantity = ? WHERE id = ?', [newQty, data.itemId]);
    
    await db.run('COMMIT');
    return logId;
  } catch (err) {
    await db.run('ROLLBACK');
    throw err;
  }
}

// Initial Data Seeding Mock
async function seedInventory() {
  const db = await getDb();
  const count = await db.get('SELECT COUNT(*) as c FROM inventory_items');
  if (count.c === 0) {
    await db.run('INSERT INTO inventory_items (id, name, category, unit, quantity, par_level, unit_cost) VALUES ("inv1", "Angus Beef Patties", "Meat", "boxes", 12, 10, 45.00)');
    await db.run('INSERT INTO inventory_items (id, name, category, unit, quantity, par_level, unit_cost) VALUES ("inv2", "Brioche Buns", "Bakery", "packs", 4, 15, 12.50)');
  }
}

module.exports = {
  getInventoryItems,
  addInventoryItem,
  getInventoryLogs,
  addInventoryLog,
  seedInventory
};
