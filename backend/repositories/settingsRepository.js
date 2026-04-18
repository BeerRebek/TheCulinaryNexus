const { getDb } = require('../db');

// Ensure only row ID '1' exists
async function getSettings() {
  const db = await getDb();
  let row = await db.get('SELECT * FROM settings WHERE id = "1"');
  if (!row) {
    // Seed default if missing
    await db.run('INSERT INTO settings (id) VALUES ("1")');
    row = await db.get('SELECT * FROM settings WHERE id = "1"');
  }
  
  return {
    currencySymbol: row.currency_symbol,
    taxRate: row.tax_rate,
    gstCategory: row.gst_category,
    lowStockMode: row.low_stock_mode,
    lowStockPercentage: row.low_stock_percentage,
    timezone: row.timezone
  };
}

async function updateSettings(data) {
  const db = await getDb();
  
  const updates = [];
  const params = [];

  if (data.currencySymbol !== undefined) { updates.push('currency_symbol = ?'); params.push(data.currencySymbol); }
  if (data.taxRate !== undefined) { updates.push('tax_rate = ?'); params.push(data.taxRate); }
  if (data.gstCategory !== undefined) { updates.push('gst_category = ?'); params.push(data.gstCategory); }
  if (data.lowStockMode !== undefined) { updates.push('low_stock_mode = ?'); params.push(data.lowStockMode); }
  if (data.lowStockPercentage !== undefined) { updates.push('low_stock_percentage = ?'); params.push(data.lowStockPercentage); }
  if (data.timezone !== undefined) { updates.push('timezone = ?'); params.push(data.timezone); }

  if (updates.length > 0) {
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push('1'); // ID constraint
    await db.run(`UPDATE settings SET ${updates.join(', ')} WHERE id = ?`, params);
  }

  return await getSettings();
}

module.exports = {
  getSettings,
  updateSettings
};
