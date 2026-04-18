import { useEffect } from 'react';
import { useInventoryDashboardData } from '../../hooks/useInventoryDashboardData';
import InventoryKPIsPanel from '../../components/inventory/InventoryKPIs';
import StockStatusPanel from '../../components/inventory/StockStatusPanel';
import ConsumptionMovementsPanel from '../../components/inventory/ConsumptionMovementsPanel';
import InventoryDrilldowns from '../../components/inventory/InventoryDrilldowns';
import InventoryFilters from '../../components/inventory/InventoryFilters';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useDashboardStore } from '../../store/useDashboardStore';

export default function InventoryDashboardPage() {
  const { data, isLoading } = useInventoryDashboardData();
  const { filters, fetchInventory } = useInventoryStore();
  const { globalStartDate, globalEndDate } = useDashboardStore();

  useEffect(() => {
    if (fetchInventory) fetchInventory();
  }, [fetchInventory, globalStartDate, globalEndDate]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50/50 overflow-hidden">
      
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto w-full relative">
        <div className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
          
          {/* Header Row */}
          <div className="flex items-center justify-between shrink-0 mb-4">
             <h1 className="text-2xl font-bold font-display text-slate-800">Inventory Overview</h1>
             <div className="flex gap-2">
                <span className="bg-white border md:flex hidden border-slate-200 text-slate-500 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                  {filters.date}
                </span>
             </div>
          </div>

          <InventoryFilters />

          <div className="flex flex-col gap-6">

          {/* Top Section: KPIs */}
          <InventoryKPIsPanel kpis={data.kpis} isLoading={isLoading} />

          {/* Middle Section: Two main panels */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-[600px]">
             {/* Left */}
             <StockStatusPanel stockItems={data.stockItems} isLoading={isLoading} />
             
             {/* Right */}
             <ConsumptionMovementsPanel 
               chartData={data.movementsChart} 
               consumptionLog={data.consumptionLog} 
               stockItems={data.stockItems}
               isLoading={isLoading} 
             />
          </div>

          {/* Bottom Section: Drilldowns */}
          <div className="mt-2">
            <InventoryDrilldowns 
              stockItems={data.stockItems} 
              wastageLog={data.wastageLog} 
              isLoading={isLoading} 
            />
          </div>

          </div> {/* Closes flex-col gap-6 container */}

        </div>
      </div>
    </div>
  );
}
