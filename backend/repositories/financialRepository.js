const { getDb } = require('../db');

async function getSalesLedger(range = 'Today', baseDateStr = null, endDateStr = null) {
  const db = await getDb();
  
  let dateFilter = "1=1";
  if (baseDateStr && endDateStr && baseDateStr !== endDateStr) {
      dateFilter = `date(o.placed_at) >= date('${baseDateStr}') AND date(o.placed_at) <= date('${endDateStr}')`;
  } else {
      const timeBasis = baseDateStr ? `date('${baseDateStr}')` : "date('now')";
      dateFilter = `date(o.placed_at) = ${timeBasis}`;
      if (range === 'Week') dateFilter = `date(o.placed_at) >= date(${timeBasis}, '-7 days') AND date(o.placed_at) <= ${timeBasis}`;
      if (range === 'Month') dateFilter = `date(o.placed_at) >= date(${timeBasis}, '-30 days') AND date(o.placed_at) <= ${timeBasis}`;
      if (range === 'Year') dateFilter = `date(o.placed_at) >= date(${timeBasis}, '-365 days') AND date(o.placed_at) <= ${timeBasis}`;
  }

  // Deep join mapping
  const ledger = await db.all(`
    SELECT 
      m.name as itemName,
      m.category_id as category,
      SUM(oi.quantity) as quantitySold,
      SUM(oi.quantity * m.price) as grossSales
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN menu_items m ON m.id = oi.menu_item_id
    WHERE ${dateFilter}
    GROUP BY m.name, m.category_id
    ORDER BY grossSales DESC
  `);
  
  return ledger.map(row => ({
    id: 'ld_' + Math.random().toString(36).substr(2, 9),
    itemName: row.itemName,
    category: row.category,
    quantitySold: row.quantitySold,
    grossSales: row.grossSales,
    netSales: row.grossSales * 0.9, // Mocking deduction
    refunds: 0
  }));
}

module.exports = {
  getSalesLedger
};
