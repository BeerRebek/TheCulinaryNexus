import { useEffect } from 'react';
import DashboardFilters from '../../components/dashboard/DashboardFilters';
import DashboardKPIs from '../../components/dashboard/DashboardKPIs';
import RealtimeStrip from '../../components/dashboard/RealtimeStrip';
import SalesAnalytics from '../../components/dashboard/SalesAnalytics';
import OrderPerformance from '../../components/dashboard/OrderPerformance';
import MenuInsights from '../../components/dashboard/MenuInsights';
import InventoryInsights from '../../components/dashboard/InventoryInsights';
import ChannelAnalysis from '../../components/dashboard/ChannelAnalysis';
import AlertsPanel from '../../components/dashboard/AlertsPanel';
import { useDashboardStore } from '../../store/useDashboardStore';

export default function ReportsDashboardPage() {
  const { fetchDashboardSummary } = useDashboardStore();

  useEffect(() => {
    if (fetchDashboardSummary) fetchDashboardSummary();
  }, [fetchDashboardSummary]);

  return (
    <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
      
      {/* Main Dashboard Content */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        <DashboardFilters />
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
          <DashboardKPIs />
          
          <RealtimeStrip />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <SalesAnalytics />
            <OrderPerformance />
          </div>

          <MenuInsights />
          
          <InventoryInsights />

          <ChannelAnalysis />

          {/* Padding for bottom scroll */}
          <div className="h-8 w-full"></div>
        </div>
      </div>

      {/* Right Side Alerts Panel */}
      <AlertsPanel />

    </div>
  );
}
