import { Box, AlertTriangle, AlertOctagon, Activity, Trash2, Repeat } from 'lucide-react';
import type { InventoryKPIs } from '../../types/inventory';
import { useCurrency } from '../../hooks/useCurrency';

// Format helper
const formatTrend = (val: number) => val > 0 ? `+${val}` : val.toString();

const KPICard = ({ title, value, subtext, trend, icon: Icon, alert = false, inverse = false }: any) => {
  const isUp = trend > 0;
  const isNeutral = trend === 0;
  
  // Logic: for things like Value/Turnover, higher is good (green). 
  // For Wastage/LowStock, higher is bad (red) - hence `inverse`.
  let trendColor = 'text-slate-400';
  if (!isNeutral) {
    if (inverse) trendColor = isUp ? 'text-red-500' : 'text-emerald-500';
    else trendColor = isUp ? 'text-emerald-500' : 'text-red-500';
  }

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md hover:border-brand/30 transition-all cursor-pointer group">
      <div className="flex justify-between items-start mb-2">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide group-hover:text-slate-700 transition-colors">{title}</p>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${alert ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400'} group-hover:scale-110 transition-transform`}>
          <Icon size={16} />
        </div>
      </div>
      <h3 className="text-2xl font-display font-bold text-slate-800 mb-1">{value}</h3>
      <p className="text-xs font-medium text-slate-400 mb-2">{subtext}</p>
      {trend !== null && (
        <p className={`text-[10px] font-bold ${trendColor}`}>
          {formatTrend(trend)}{trend % 1 !== 0 || inverse ? '%' : ''} <span className="text-slate-400 font-medium whitespace-nowrap">vs last week</span>
        </p>
      )}
    </div>
  );
};

export default function InventoryKPIsPanel({ kpis, isLoading }: { kpis: InventoryKPIs, isLoading: boolean }) {
  const { formatMoney } = useCurrency();
  const formatNumber = (val: number) => val.toLocaleString();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 h-36 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-1/2 mb-6"></div>
            <div className="h-8 bg-slate-200 rounded w-3/4 mb-3"></div>
            <div className="h-2 bg-slate-200 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      <KPICard 
        title="On-hand Value" 
        value={formatMoney(kpis.stockValue)} 
        subtext="Total inventory value" 
        trend={kpis.stockValueTrend} 
        icon={Box} 
      />
      <KPICard 
        title="Low-stock Items" 
        value={kpis.lowStockCount.toString()} 
        subtext="Below par level" 
        trend={kpis.lowStockTrend} 
        icon={AlertTriangle} 
        inverse 
        alert 
      />
      <KPICard 
        title="Out-of-stock Items" 
        value={kpis.outOfStockCount.toString()} 
        subtext="Unavailable for recipes" 
        trend={kpis.outOfStockTrend} 
        icon={AlertOctagon} 
        inverse 
        alert 
      />
      <KPICard 
        title="Today's Consumption" 
        value={formatMoney(kpis.consumptionValue)} 
        subtext="Calculated from COGS" 
        trend={null} 
        icon={Activity} 
      />
      <KPICard 
        title="Today's Wastage" 
        value={formatMoney(kpis.wastageValue)} 
        subtext="Recorded wastage" 
        trend={null} 
        icon={Trash2} 
        alert 
      />
    </div>
  );
}
