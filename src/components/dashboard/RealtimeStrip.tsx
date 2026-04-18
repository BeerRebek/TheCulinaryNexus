import { Printer, Cloud, Activity } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const hourlyMock = [
  { sales: 10 }, { sales: 25 }, { sales: 15 }, { sales: 40 }, { sales: 80 }, { sales: 65 }, { sales: 90 }, { sales: 120 }
];

export default function RealtimeStrip() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex items-center justify-between gap-6 flex-wrap">
      
      {/* Live Orders Tracker */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-slate-500 uppercase mr-2 tracking-wider">Orders Now</span>
        <div className="flex bg-slate-50 rounded-lg p-1 border border-slate-100">
          <div className="px-3 py-1 text-xs font-bold text-slate-600 border-r border-slate-200">Open <span className="bg-slate-200 text-slate-800 px-1.5 rounded ml-1">12</span></div>
          <div className="px-3 py-1 text-xs font-bold text-brand border-r border-slate-200">Prep <span className="bg-brand/10 px-1.5 rounded ml-1">8</span></div>
          <div className="px-3 py-1 text-xs font-bold text-status-ready">Ready <span className="bg-status-ready/10 px-1.5 rounded ml-1">4</span></div>
        </div>
      </div>

      {/* Dine-in Occupancy */}
      <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Table Occupancy</span>
        <div className="w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand rounded-full relative" style={{ width: '65%' }}>
          </div>
        </div>
        <span className="text-sm font-bold text-slate-700">65%</span>
      </div>

      {/* Oldest Pending KOT */}
      <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Oldest KOT</span>
        <div className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          14m 20s
        </div>
      </div>

      {/* Live Hourly Sparkline */}
      <div className="flex items-center gap-3 border-l border-slate-200 pl-6 flex-1 min-w-[150px]">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-brand" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Sales</span>
        </div>
        <div className="h-8 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hourlyMock}>
              <Line type="basis" dataKey="sales" stroke="#E3342F" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Status Indicators */}
      <div className="flex items-center gap-4 border-l border-slate-200 pl-6 shrink-0">
        <div className="flex items-center gap-2" title="Printer Network Online">
          <Printer size={16} className="text-status-ready" />
          <span className="text-xs font-bold text-slate-600">Online</span>
        </div>
        <div className="flex items-center gap-2" title="Aggregator Sync Stable">
          <Cloud size={16} className="text-status-ready" />
          <span className="text-xs font-bold text-slate-600">Synced</span>
        </div>
      </div>
    </div>
  );
}
