const { getDb } = require('../db');
const crypto = require('crypto');

async function getAllOrders(baseDateStr = null, endDateStr = null) {
  const db = await getDb();
  
  let query = 'SELECT * FROM orders';
  let params = [];
  if (baseDateStr && endDateStr) {
     query += ' WHERE date(placed_at) >= date(?) AND date(placed_at) <= date(?)';
     params.push(baseDateStr, endDateStr);
  } else if (baseDateStr) {
     query += ' WHERE date(placed_at) = date(?)';
     params.push(baseDateStr);
  }
  query += ' ORDER BY placed_at DESC';
  
  const orders = await db.all(query, params);
  
  // N+1 problem realistically solved using JOIN or batch, but for SQLite local it's fine
  for (let order of orders) {
    const items = await db.all(`
      SELECT oi.*, m.name as item_name, m.price, m.category_id, m.type, m.is_available 
      FROM order_items oi
      JOIN menu_items m ON m.id = oi.menu_item_id
      WHERE oi.order_id = ?
    `, [order.id]);
    
    // Map to frontend CartItem format
    order.items = items.map(i => ({
       id: i.id,
       quantity: i.quantity,
       notes: i.notes,
       menuItem: {
         id: i.menu_item_id,
         name: i.item_name,
         price: i.price,
         categoryId: i.category_id,
         type: i.type,
         isAvailable: !!i.is_available
       }
    }));
  }
  
  return orders.map(o => ({
     id: o.id,
     displayId: o.display_id,
     orderType: o.order_type,
     tableId: o.table_id,
     status: o.status,
     placedAt: o.placed_at,
     updatedAt: o.updated_at || o.placed_at,
     isHeld: !!o.is_held,
     isPriority: !!o.is_priority,
     items: o.items,
     subtotal: o.subtotal,
     taxTotal: o.tax_total,
     grandTotal: o.grand_total
  }));
}

async function createOrder(data) {
  const db = await getDb();
  const id = 'o_' + crypto.randomBytes(4).toString('hex');
  const displayId = 'TKT-' + (Math.floor(Math.random() * 900) + 100);
  
  await db.run(`
    INSERT INTO orders (id, display_id, order_type, status, table_id, subtotal, tax_total, cgst_total, sgst_total, grand_total, is_priority, is_held)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    id, displayId, data.orderType, 'new', data.tableId || null, 
    data.subtotal || 0, data.taxTotal || 0, data.cgstTotal || 0, data.sgstTotal || 0, data.grandTotal || 0,
    data.isPriority ? 1 : 0, data.isHeld ? 1 : 0
  ]);

  for (let item of data.items) {
    const oiId = 'oi_' + crypto.randomBytes(4).toString('hex');
    await db.run(`
      INSERT INTO order_items (id, order_id, menu_item_id, quantity, notes)
      VALUES (?, ?, ?, ?, ?)
    `, [oiId, id, item.menuItem.id, item.quantity, item.notes || null]);
  }
  
  return await getOrderById(id);
}

async function getOrderById(id) {
    const db = await getDb();
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) return null;
    
    const items = await db.all(`
      SELECT oi.*, m.name as item_name, m.price, m.category_id, m.type, m.is_available 
      FROM order_items oi
      JOIN menu_items m ON m.id = oi.menu_item_id
      WHERE oi.order_id = ?
    `, [order.id]);
    
    order.items = items.map(i => ({
       id: i.id,
       quantity: i.quantity,
       notes: i.notes,
       menuItem: {
         id: i.menu_item_id,
         name: i.item_name,
         price: i.price,
         categoryId: i.category_id,
         type: i.type,
         isAvailable: !!i.is_available
       }
    }));
    return {
       id: order.id,
       displayId: order.display_id,
       orderType: order.order_type,
       tableId: order.table_id,
       status: order.status,
       placedAt: order.placed_at,
       updatedAt: order.updated_at || order.placed_at,
       isHeld: !!order.is_held,
       isPriority: !!order.is_priority,
       items: order.items,
       subtotal: order.subtotal,
       taxTotal: order.tax_total,
       grandTotal: order.grand_total
    };
}

async function updateOrderStatus(id, status) {
  const db = await getDb();
  await db.run('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP, is_held = 0 WHERE id = ?', [status, id]);
  return await getOrderById(id);
}

async function toggleHold(id, isHeld) {
  const db = await getDb();
  await db.run('UPDATE orders SET is_held = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [isHeld ? 1 : 0, id]);
  return await getOrderById(id);
}

async function togglePriority(id, isPriority) {
  const db = await getDb();
  await db.run('UPDATE orders SET is_priority = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [isPriority ? 1 : 0, id]);
  return await getOrderById(id);
}

module.exports = {
  getAllOrders,
  createOrder,
  updateOrderStatus,
  toggleHold,
  togglePriority
};
