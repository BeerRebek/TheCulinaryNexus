import { Download, RefreshCw, Filter, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useMenuStore } from '../../store/useMenuStore';
import { useDashboardStore } from '../../store/useDashboardStore';

export default function DashboardFilters() {
  const { categories } = useMenuStore();
  
  const { 
    dateFilter, setDateFilter, 
    orderType, setOrderType, 
    channel, setChannel,
    category, setCategory,
    paymentMethod, setPaymentMethod,
    comparisonFilter, setComparisonFilter
  } = useDashboardStore();

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-40 p-4 shadow-sm flex flex-col gap-4">
      {/* Top Row: Date Pills and Exports */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {['Today', 'Week', 'Month', 'Year', 'Custom'].map((period, i) => (
              <button 
                key={period} 
                onClick={() => setDateFilter(period)}
                className={`text-xs font-bold px-4 py-1.5 rounded-md transition-colors ${dateFilter === period ? 'bg-white shadow-sm text-brand' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {period}
              </button>
            ))}
          </div>
          <select 
            value={comparisonFilter}
            onChange={(e) => setComparisonFilter(e.target.value)}
            className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors ml-2 focus:outline-none appearance-none"
          >
            <option value="Previous Day">vs Previous Day</option>
            <option value="Previous Week">vs Previous Week</option>
            <option value="Previous Month">vs Previous Month</option>
            <option value="Previous Year">vs Previous Year</option>
            <option value="Custom Date">vs Custom Date</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <div className="w-2 h-2 rounded-full bg-status-ready animate-pulse"></div> Live
            <span className="text-slate-400">| Last updated: Just now</span>
          </div>
          <div className="h-4 w-px bg-slate-200 mx-2"></div>
          <button className="flex items-center gap-2 text-slate-600 hover:text-brand font-bold text-sm px-2 py-1.5 transition-colors">
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="flex items-center gap-2 bg-brand text-white font-bold text-sm px-4 py-1.5 rounded-lg hover:bg-brand-dark transition-colors shadow-sm cursor-pointer">
            <Download size={14} /> Export <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Bottom Row: Additional Specific Dropdowns */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-hide">
        <div className="flex bg-slate-100 p-1 rounded-lg shrink-0">
          {['All', 'Dine-in', 'Takeaway', 'Delivery'].map((type, i) => (
            <button 
              key={type} 
              onClick={() => setOrderType(type)}
              className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${orderType === type ? 'bg-white shadow-sm text-slate-800' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg shrink-0">
          {['All Sources', 'Direct', 'Swiggy', 'Zomato', 'Walk-in'].map((c, i) => (
            <button 
              key={c} 
              onClick={() => setChannel(c)}
              className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${channel === c ? 'bg-white shadow-sm text-slate-800' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <select 
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white focus:outline-none shrink-0 cursor-pointer"
        >
          <option value="All Categories">All Categories</option>
          {categories.filter(c => c.id !== 'c1').map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        
        <select 
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white focus:outline-none shrink-0 cursor-pointer"
        >
          <option>All Payment Methods</option>
          <option>Cash</option>
          <option>Card</option>
          <option>UPI</option>
        </select>

        <button className="ml-auto text-slate-400 hover:text-brand text-xs font-bold flex items-center gap-1">
          <Filter size={12} /> More Filters
        </button>
      </div>
    </div>
  );
}
