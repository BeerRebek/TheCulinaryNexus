import { useState, useEffect, useMemo } from 'react';
import type { DashboardDataPayload } from '../types/inventory';
import { useInventoryStore } from '../store/useInventoryStore';

export function useInventoryDashboardData(): {
  data: DashboardDataPayload;
  isLoading: boolean;
  isError: boolean;
} {
  const { items, logs, movementsChart, filters } = useInventoryStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isError] = useState(false);

  // Derive filtered items dynamically
  const filteredItems = useMemo(() => {
    let result = [...items];

    if (filters.category !== 'All') {
      result = result.filter(i => i.category === filters.category);
    }
    if (filters.status !== 'All') {
      result = result.filter(i => i.status === filters.status);
    }
    if (filters.supplier !== 'All') {
      result = result.filter(i => i.supplier === filters.supplier);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(q) || i.id.toLowerCase().includes(q));
    }

    if (filters.sortBy === 'Name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (filters.sortBy === 'Stock Value') {
      result.sort((a, b) => (b.quantity * (b.value/Math.max(1, b.quantity))) - (a.quantity * (a.value/Math.max(1, a.quantity))));
    } else if (filters.sortBy === 'Days of Stock') {
      result.sort((a, b) => a.daysOfStock - b.daysOfStock);
    }

    return result;
  }, [items, filters]);

  // Derive KPIs from filtered items and logs
  const dynamicKPIs = useMemo(() => {
    let tv = 0, low = 0, out = 0;
    filteredItems.forEach(i => {
      tv += i.value; // Simplification
      if (i.status === 'Low') low++;
      if (i.status === 'Out') out++;
    });

    const consTotal = logs ? logs.filter(l => l.type === 'CONSUMPTION').reduce((acc, c) => acc + (c.value || c.qty || 0), 0) : 0;
    const wasteTotal = logs ? logs.filter(l => l.type === 'WASTAGE').reduce((acc, w) => acc + (w.value || w.qty || 0), 0) : 0;

    return {
      stockValue: tv,
      stockValueTrend: 2.1,
      lowStockCount: low,
      lowStockTrend: 1,
      outOfStockCount: out,
      outOfStockTrend: 0,
      consumptionValue: consTotal,
      wastageValue: wasteTotal,
      inventoryTurnover: 4.8
    };
  }, [filteredItems, logs]);

  const [data, setData] = useState<DashboardDataPayload>({
    kpis: dynamicKPIs,
    stockItems: filteredItems,
    movementsChart: movementsChart,
    consumptionLog: logs ? logs.filter(l => l.type === 'CONSUMPTION') : [],
    wastageLog: logs ? logs.filter(l => l.type === 'WASTAGE') : []
  });

  useEffect(() => {
    setIsLoading(true);
    const delay = setTimeout(() => {
      setData({
        kpis: dynamicKPIs,
        stockItems: filteredItems,
        movementsChart: movementsChart,
        consumptionLog: logs ? logs.filter(l => l.type === 'CONSUMPTION') : [],
        wastageLog: logs ? logs.filter(l => l.type === 'WASTAGE') : []
      });
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(delay);
  }, [dynamicKPIs, filteredItems, movementsChart, logs, filters.date]);

  return { data, isLoading, isError };
}
