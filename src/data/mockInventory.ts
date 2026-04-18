import type { InventoryKPIs, InventoryItem, ConsumptionEntry, WastageEntry, MovementChartData } from '../types/inventory';

export const mockKPIs: InventoryKPIs = {
  stockValue: 245000,
  stockValueTrend: 3.2,
  lowStockCount: 14,
  lowStockTrend: 4,
  outOfStockCount: 3,
  outOfStockTrend: -2,
  consumptionValue: 18750,
  wastageValue: 1320,
  inventoryTurnover: 5.2
};

export const mockStockItems: InventoryItem[] = [
  { id: 'i1', name: 'Mozzarella Cheese', category: 'Dairy', quantity: 12, unit: 'kg', parLevel: 20, daysOfStock: 2.3, status: 'Low', lastReceived: '2 days ago', value: 3600, supplier: 'Local Dairy Co' },
  { id: 'i2', name: 'Pizza Dough', category: 'Bakery', quantity: 0, unit: 'kg', parLevel: 15, daysOfStock: 0, status: 'Out', lastReceived: '1 day ago', value: 0, supplier: 'In-house' },
  { id: 'i3', name: 'Tomato Sauce', category: 'Pantry', quantity: 45, unit: 'L', parLevel: 30, daysOfStock: 12.5, status: 'OK', lastReceived: '5 days ago', value: 1800, supplier: 'Sysco Foods' },
  { id: 'i4', name: 'Truffle Oil', category: 'Pantry', quantity: 0.5, unit: 'L', parLevel: 2, daysOfStock: 4.1, status: 'Low', lastReceived: '3 weeks ago', value: 4500, supplier: 'Gourmet Imports' },
  { id: 'i5', name: 'Chicken Breast', category: 'Meat', quantity: 28, unit: 'kg', parLevel: 25, daysOfStock: 5.0, status: 'OK', lastReceived: 'Today', value: 6720, supplier: 'Fresh Meats Ltd' },
  { id: 'i6', name: 'Burger Buns', category: 'Bakery', quantity: 250, unit: 'pcs', parLevel: 200, daysOfStock: 4.5, status: 'OK', lastReceived: 'Yesterday', value: 2500, supplier: 'City Bakery' },
  { id: 'i7', name: 'Romaine Lettuce', category: 'Produce', quantity: 0, unit: 'heads', parLevel: 30, daysOfStock: 0, status: 'Out', lastReceived: '3 days ago', value: 0, supplier: 'Green Valley Farms' },
];

export const mockMovementsChart: MovementChartData[] = [
  { timeLabel: '10am', consumption: 400, purchases: 0 },
  { timeLabel: '11am', consumption: 800, purchases: 15000 },
  { timeLabel: '12pm', consumption: 2100, purchases: 0 },
  { timeLabel: '1pm', consumption: 2500, purchases: 0 },
  { timeLabel: '2pm', consumption: 1600, purchases: 0 },
  { timeLabel: '3pm', consumption: 900, purchases: 4200 },
  { timeLabel: '4pm', consumption: 1100, purchases: 0 },
  { timeLabel: '5pm', consumption: 1800, purchases: 0 },
  { timeLabel: '6pm', consumption: 2900, purchases: 0 },
  { timeLabel: '7pm', consumption: 3800, purchases: 0 }
];

export const mockConsumptionLog: ConsumptionEntry[] = [
  { id: 'c1', itemName: 'Mozzarella Cheese', qtyUsed: 8.5, unit: 'kg', value: 2550, linkedMenuItems: ['Margherita Pizza', 'Cheese Burst'] },
  { id: 'c2', itemName: 'Pizza Dough', qtyUsed: 42, unit: 'kg', value: 1680, linkedMenuItems: ['All Pizzas'] },
  { id: 'c3', itemName: 'Chicken Breast', qtyUsed: 12, unit: 'kg', value: 2880, linkedMenuItems: ['Chicken Burger', 'Grilled Salad'] },
  { id: 'c4', itemName: 'Burger Buns', qtyUsed: 140, unit: 'pcs', value: 1400, linkedMenuItems: ['All Burgers'] },
];

export const mockWastageLog: WastageEntry[] = [
  { id: 'w1', date: 'Today, 2:15 PM', itemName: 'Romaine Lettuce', quantity: 12, unit: 'heads', value: 360, type: 'Spoilage', notes: 'Wilted edges' },
  { id: 'w2', date: 'Today, 11:30 AM', itemName: 'Pizza Dough', quantity: 2.5, unit: 'kg', value: 100, type: 'Over-prep', notes: 'Discarded after proofing time exceeded' },
  { id: 'w3', date: 'Yesterday, 9:00 PM', itemName: 'Burger Buns', quantity: 8, unit: 'pcs', value: 80, type: 'Damage', notes: 'Crushed in storage' },
];
