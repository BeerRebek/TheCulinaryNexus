export interface InventoryKPIs {
  stockValue: number;
  stockValueTrend: number;
  lowStockCount: number;
  lowStockTrend: number;
  outOfStockCount: number;
  outOfStockTrend: number;
  consumptionValue: number;
  wastageValue: number;
  inventoryTurnover: number;
}

export type StockStatus = 'OK' | 'Low' | 'Out';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  parLevel: number;
  daysOfStock: number;
  status: StockStatus;
  lastReceived: string;
  value: number; // current monetary value tied up
  supplier: string;
}

export interface ConsumptionEntry {
  id: string;
  itemName: string;
  qtyUsed: number;
  unit: string;
  value: number;
  linkedMenuItems: string[];
}

export interface WastageEntry {
  id: string;
  date: string;
  itemName: string;
  quantity: number;
  unit: string;
  value: number;
  type: 'Spoilage' | 'Over-prep' | 'Damage' | 'Return';
  notes: string;
}

export interface MovementChartData {
  timeLabel: string;
  consumption: number;
  purchases: number;
}

export interface DashboardDataPayload {
  kpis: InventoryKPIs;
  stockItems: InventoryItem[];
  movementsChart: MovementChartData[];
  consumptionLog: ConsumptionEntry[];
  wastageLog: WastageEntry[];
}
