import { create } from 'zustand';
import type { InventoryItem, ConsumptionEntry, WastageEntry, MovementChartData } from '../types/inventory';
import { mockStockItems, mockConsumptionLog, mockWastageLog, mockMovementsChart } from '../data/mockInventory';
import { inventoryApi } from '../services/api';
import { useDashboardStore } from './useDashboardStore';

export interface InventoryFilters {
  date: string;
  outlet: string;
  category: string;
  search: string;
  status: string;
  supplier: string;
  sortBy: string;
}

interface InventoryState {
  items: InventoryItem[];
  logs: any[];
  movementsChart: MovementChartData[];
  filters: InventoryFilters;
  isLoading: boolean;
  error: string | null;

  fetchInventory: () => Promise<void>;
  setFilters: (filters: Partial<InventoryFilters>) => void;

  addItem: (item: Omit<InventoryItem, 'id' | 'daysOfStock' | 'status'>) => Promise<void>;
  updateItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;

  logStockIn: (entry: { itemId: string, qty: number, value: number }) => Promise<void>;
  logWastage: (entry: Omit<WastageEntry, 'id'>) => Promise<void>;
  deleteWastage: (id: string) => Promise<void>;
  adjustStock: (itemId: string, diff: number) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: mockStockItems,
  logs: [
    ...mockWastageLog.map(w => ({...w, type: 'WASTAGE'})),
    ...mockConsumptionLog.map(c => ({...c, type: 'CONSUMPTION'}))
  ],
  movementsChart: mockMovementsChart,
  isLoading: false,
  error: null,
  
  filters: {
    date: 'Today',
    outlet: 'All Outlets',
    category: 'All',
    search: '',
    status: 'All',
    supplier: 'All',
    sortBy: 'Name'
  },

  fetchInventory: async () => {
     set({ isLoading: true, error: null });
     try {
        const { globalStartDate, globalEndDate } = useDashboardStore.getState();
        const items = await inventoryApi.fetchItems();
        const logs = await inventoryApi.fetchLogs(globalStartDate, globalEndDate);
        if (items && logs) {
            set({ 
              items: items.map((i: any) => ({
                id: i.id, name: i.name, category: i.category, unit: i.unit,
                quantity: i.quantity, parLevel: i.par_level, unitCost: i.unit_cost,
                value: i.quantity * i.unit_cost,
                status: i.quantity <= 0 ? 'Out' : (i.quantity < i.par_level ? 'Low' : 'OK'),
                daysOfStock: 10 // Derived in UI Layer
              })), 
              logs, 
              isLoading: false 
            });
        } else {
            set({ isLoading: false }); // preserve mocks
        }
     } catch (e: any) { set({ error: e.message, isLoading: false }) }
  },

  setFilters: (updates) => set((state) => ({ 
    filters: { ...state.filters, ...updates } 
  })),

  addItem: async (payload) => {
    try {
        const res = await inventoryApi.addItem({ ...payload, parLevel: payload.parLevel, unitCost: payload.unitCost });
        if (res) {
           get().fetchInventory();
        } else {
           // Mock fallback
           const id = `item-${Date.now()}`;
           const status = payload.quantity === 0 ? 'Out' : (payload.quantity < payload.parLevel ? 'Low' : 'OK');
           set((state) => ({ items: [{ ...payload, id, daysOfStock: 10, status }, ...state.items] }));
        }
    } catch(e: any) { set({ error: e.message }); }
  },

  updateItem: async (id, updates) => set((state) => ({
    // Implement mock optimistic update for now since we don't have Put route configured
    items: state.items.map(item => {
      if (item.id !== id) return item;
      const merged = { ...item, ...updates };
      merged.status = merged.quantity <= 0 ? 'Out' : (merged.quantity < merged.parLevel ? 'Low' : 'OK');
      return merged;
    })
  })),

  deleteItem: async (id) => set((state) => ({
    items: state.items.filter(i => i.id !== id)
  })),

  logStockIn: async (entry) => {
    try {
      const res = await inventoryApi.addLog({ itemId: entry.itemId, type: 'STOCK_IN', qty: entry.qty, note: 'Manual receiving' });
      if (res) get().fetchInventory();
    } catch (e: any) { set({ error: e.message }) }
  },

  logWastage: async (entry) => {
    // We must find the itemId associated with the entry.itemName locally, since UI sends itemName right now
    const item = get().items.find(i => i.name === entry.itemName);
    if (!item) return;

    try {
      const res = await inventoryApi.addLog({ itemId: item.id, type: 'WASTAGE', qty: entry.quantity, note: entry.reason });
      if (res) get().fetchInventory();
      else {
          // Add to local mock safely
          set((state) => ({
            logs: [{ ...entry, id: `waste-${Date.now()}`, type: 'WASTAGE' }, ...state.logs],
            items: state.items.map(i => {
                if (i.id !== item.id) return i;
                const n = Math.max(0, i.quantity - entry.quantity);
                return { ...i, quantity: n, status: n <= 0 ? 'Out' : (n < i.parLevel ? 'Low' : 'OK') };
            })
          }))
      }
    } catch (e: any) { set({ error: e.message }) }
  },

  deleteWastage: async (id) => set((state) => ({
    logs: state.logs.filter(w => w.id !== id)
  })),

  adjustStock: async (itemId, diff) => {
    try {
      const res = await inventoryApi.addLog({ itemId, type: 'ADJUSTMENT', qty: diff, note: 'Manual adjustment' });
      if (res) get().fetchInventory();
    } catch(e: any) { set({ error: e.message }) }
  }
}));
