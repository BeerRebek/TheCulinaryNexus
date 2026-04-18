import { Banknote, ShoppingBag, Users, Clock, XCircle, RefreshCcw, Tag, ListOrdered, AlertTriangle, AlertOctagon, Trash2, Smartphone } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { useCurrency } from '../../hooks/useCurrency';

function KPICard({ title, value, trend, icon: Icon, alert = false, comparison = 'Prev' }: { title: string, value: string, trend: string, icon: any, alert?: boolean, comparison?: string }) {
  const isUp = trend.startsWith('+');
  const isNeutral = trend === '0%';
  const trendColor = isNeutral ? 'text-slate-400' : isUp ? (alert ? 'text-status-delayed' : 'text-status-ready') : (alert ? 'text-status-ready' : 'text-status-delayed');

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md hover:border-brand/30 transition-all cursor-pointer group">
      <div className="flex justify-between items-start mb-2">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide group-hover:text-slate-700 transition-colors">{title}</p>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${alert ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400'} group-hover:scale-110 transition-transform`}>
          <Icon size={16} />
        </div>
      </div>
      <h3 className="text-2xl font-display font-bold text-slate-800 mb-1">{value}</h3>
      <p className={`text-xs font-bold ${trendColor}`}>
        {trend} <span className="text-slate-400 font-medium whitespace-nowrap">vs {comparison.replace('Previous ', '')}</span>
      </p>
    </div>
  )
}

export default function DashboardKPIs() {
  const { getMultiplier, comparisonFilter, metrics } = useDashboardStore();
  const mult = getMultiplier();
  const { symbol, formatMoney } = useCurrency();

  // Basic formatter helper
  const f = (val: number, isMoney = false) => {
    const adjusted = val * mult;
    if (isMoney) return `${symbol}${adjusted > 1000 ? (adjusted/1000).toFixed(1) + 'k' : adjusted.toFixed(0)}`;
    return adjusted > 1000 ? (adjusted/1000).toFixed(1) + 'k' : Math.ceil(adjusted).toString();
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7 gap-4">
      <KPICard title="Gross Sales" value={metrics ? formatMoney(metrics.netSales) : f(8450, true)} trend={metrics ? metrics.revenueChange : "+14.2%"} icon={Banknote} comparison={comparisonFilter} />
      <KPICard title="Net Sales" value={metrics ? formatMoney(metrics.netSales * 0.9) : f(7980, true)} trend={metrics ? metrics.revenueChange : "+12.5%"} icon={Banknote} comparison={comparisonFilter} />
      <KPICard title="Total Orders" value={metrics ? metrics.ordersCount.toString() : f(342)} trend={metrics ? metrics.ordersChange : "+8.4%"} icon={ShoppingBag} comparison={comparisonFilter} />
      <KPICard title="Avg Order Value" value={metrics ? formatMoney(metrics.avgOrderValue) : `${symbol}24.70`} trend={metrics ? metrics.aovChange : "-1.2%"} icon={Banknote} comparison={comparisonFilter} />
      <KPICard title="Total Guests" value={f(812)} trend="+18.0%" icon={Users} comparison={comparisonFilter} />
      
      <KPICard title="Open Orders" value={f(28)} trend="+4" icon={ListOrdered} comparison={comparisonFilter} />
      <KPICard title="Cancelled" value={f(12)} trend="+2%" icon={XCircle} alert comparison={comparisonFilter} />
      <KPICard title="Refunds" value={f(120, true)} trend="-15%" icon={RefreshCcw} alert comparison={comparisonFilter} />
      <KPICard title="Discounts" value={f(470, true)} trend="+5%" icon={Tag} comparison={comparisonFilter} />
      <KPICard title="Pending KOTs" value={f(15)} trend="-2" icon={Clock} comparison={comparisonFilter} />

      <KPICard title="Low Stock" value="8" trend="+3" icon={AlertTriangle} alert comparison={comparisonFilter} />
      <KPICard title="Out of Stock" value="2" trend="-1" icon={AlertOctagon} alert comparison={comparisonFilter} />
      <KPICard title="Wastage" value={f(85, true)} trend="-10%" icon={Trash2} alert comparison={comparisonFilter} />
      <KPICard title="Online Orders" value={f(145)} trend="+22%" icon={Smartphone} comparison={comparisonFilter} />
    </div>
  );
}
