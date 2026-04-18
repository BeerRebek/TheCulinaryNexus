import { useState } from 'react';
import { AlertOctagon, Filter, CheckCircle2, AlertCircle, TrendingDown } from 'lucide-react';

const alerts = [
  { severity: 'critical', tag: 'Inventory', title: 'Out of Stock', time: '10m ago', desc: 'Pizza Dough stock reached 0 across all outlets.' },
  { severity: 'warning', tag: 'Orders', title: 'High Cancellation Rate', time: '1h ago', desc: 'Swiggy cancellations spiked to 8% in the last hour.' },
  { severity: 'info', tag: 'System', title: 'Aggregator Sync Restored', time: '2h ago', desc: 'Zomato API connectivity normalized.' },
  { severity: 'critical', tag: 'Kitchen', title: 'Printer Offline', time: '3h ago', desc: 'Grill Station KOT Printer is unreachable.' },
  { severity: 'warning', tag: 'Operations', title: 'Delayed KOTs detected', time: '4h ago', desc: '5 orders have exceeded max prep time of 25m.' },
  { severity: 'warning', tag: 'Inventory', title: 'High Wastage Alert', time: '5h ago', desc: 'Wastage value exceeds daily threshold by $40.' },
];

export default function AlertsPanel() {
  const [filter, setFilter] = useState('All');
  
  const displayAlerts = filter === 'All' ? alerts : alerts.filter(a => a.severity.toLowerCase() === filter.toLowerCase());

  return (
    <div className="bg-slate-50 border-l border-slate-200 h-full flex flex-col w-80 shrink-0">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center sticky top-0 z-10 shrink-0">
        <h2 className="text-sm font-bold font-display text-slate-800 uppercase tracking-widest flex items-center gap-2">
          Exceptions <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">3</span>
        </h2>
        <button className="text-slate-400 hover:text-brand transition-colors"><Filter size={16} /></button>
      </div>

      <div className="bg-white px-4 py-2 border-b border-slate-100 flex gap-2 shrink-0 overflow-x-auto scrollbar-hide">
         <button onClick={() => setFilter('All')} className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${filter === 'All' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-800'}`}>All</button>
         <button onClick={() => setFilter('Critical')} className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${filter === 'Critical' ? 'bg-red-500 text-white' : 'text-red-600 hover:bg-red-50'}`}>Critical</button>
         <button onClick={() => setFilter('Warning')} className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${filter === 'Warning' ? 'bg-amber-500 text-white' : 'text-amber-600 hover:bg-amber-50'}`}>Warning</button>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {displayAlerts.map((alert, i) => {
          const isCrit = alert.severity === 'critical';
          const isWarn = alert.severity === 'warning';
          
          return (
            <div key={i} className="bg-white border text-left border-slate-200 rounded-xl p-3 hover:shadow-md cursor-pointer transition-shadow group relative overflow-hidden">
              {/* Left Accent */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${isCrit ? 'bg-red-500' : isWarn ? 'bg-amber-400' : 'bg-blue-400'}`}></div>

              <div className="flex justify-between items-start mb-1.5 pl-2">
                <div className="flex items-center gap-1.5">
                  {isCrit ? <AlertOctagon size={14} className="text-red-500" /> : isWarn ? <AlertCircle size={14} className="text-amber-500" /> : <CheckCircle2 size={14} className="text-blue-500" />}
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{alert.tag}</span>
                </div>
                <span className="text-[10px] font-medium text-slate-400">{alert.time}</span>
              </div>
              
              <div className="pl-2">
                 <h4 className="text-sm font-bold text-slate-800 leading-tight group-hover:text-brand transition-colors">{alert.title}</h4>
                 <p className="text-xs text-slate-500 mt-1 leading-snug">{alert.desc}</p>
              </div>
            </div>
          )
        })}

        <div className="pt-4 pb-2 text-center">
           <button className="text-xs font-bold text-slate-400 hover:text-brand transition-colors">Load Older Alerts</button>
        </div>
      </div>
    </div>
  );
}
