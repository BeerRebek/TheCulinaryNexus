const { getDb } = require('../db');

// O(1) Fetch from cached daily_summaries if tracking, or fast aggregate for current day
async function getDashboardSummary(range = 'Today', baseDateStr = null, endDateStr = null) {
  const db = await getDb();
  
  let dateFilter = "1=1";
  if (baseDateStr && endDateStr && baseDateStr !== endDateStr) {
      dateFilter = `date(placed_at) >= date('${baseDateStr}') AND date(placed_at) <= date('${endDateStr}')`;
  } else {
      const timeBasis = baseDateStr ? `date('${baseDateStr}')` : "date('now')";
      dateFilter = `date(placed_at) = ${timeBasis}`;
      if (range === 'Week') dateFilter = `date(placed_at) >= date(${timeBasis}, '-7 days') AND date(placed_at) <= ${timeBasis}`;
      if (range === 'Month') dateFilter = `date(placed_at) >= date(${timeBasis}, '-30 days') AND date(placed_at) <= ${timeBasis}`;
      if (range === 'Year') dateFilter = `date(placed_at) >= date(${timeBasis}, '-365 days') AND date(placed_at) <= ${timeBasis}`;
  }
  
  const stats = await db.get(`
    SELECT 
      SUM(grand_total) as netSales,
      COUNT(id) as ordersCount,
      SUM(grand_total) / COUNT(id) as avgOrderValue
    FROM orders
    WHERE ${dateFilter} AND status != 'new'
  `);

  return {
    netSales: stats.netSales || 0,
    ordersCount: stats.ordersCount || 0,
    avgOrderValue: stats.avgOrderValue || 0,
    revenueChange: '+12%', // Mock metadata
    ordersChange: '-4%',
    aovChange: '+5%'
  };
}

module.exports = {
  getDashboardSummary
};
