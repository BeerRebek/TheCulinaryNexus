import { Clock, AlertTriangle, ArrowRight, Zap, CheckCircle2, TrendingUp } from 'lucide-react';

const funnelSteps = [
  { name: 'Placed', count: 342, percentage: 100 },
  { name: 'Accepted', count: 338, percentage: 98.8 },
  { name: 'Preparing', count: 335, percentage: 97.9 },
  { name: 'Ready', count: 320, percentage: 93.5 },
  { name: 'Completed', count: 318, percentage: 92.9 },
];

const heatDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const heatTimes = ['Morning', 'Lunch', 'Evening', 'Late Night'];
const heatMatrix = [
  [0.2, 0.6, 0.4, 0.1], [0.2, 0.7, 0.5, 0.1], [0.3, 0.8, 0.6, 0.2],
  [0.3, 0.8, 0.8, 0.4], [0.4, 0.9, 1.0, 0.8], [0.6, 1.0, 1.0, 0.9], [0.5, 0.8, 0.9, 0.5]
];

function getHeatColor(val: number) {
  if (val > 0.8) return 'bg-brand opacity-100';
  if (val > 0.6) return 'bg-brand opacity-80';
  if (val > 0.4) return 'bg-brand opacity-60';
  if (val > 0.2) return 'bg-brand opacity-40';
  return 'bg-brand opacity-20';
}

import { useDashboardStore } from '../../store/useDashboardStore';

export default function OrderPerformance() {
  const { getMultiplier } = useDashboardStore();
  const mult = getMultiplier();

  const currentFunnel = funnelSteps.map(f => ({ ...f, count: Math.ceil(f.count * mult) }));

  // Heatmap adjust logic
  const adjustedHeatMatrix = heatMatrix.map(row => row.map(cell => {
    let adj = cell * mult;
    if (adj > 1.0) return 1.0;
    return adj;
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <h2 className="text-xl font-bold font-display text-slate-800 mb-6">Order Performance</h2>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col items-center text-center justify-center relative overflow-hidden">
          <Clock className="text-slate-300 absolute -right-2 -top-2" size={64} style={{ opacity: 0.3 }} />
          <span className="text-sm font-bold text-slate-500 mb-1 z-10 w-full">Avg Prep Time</span>
          <span className="text-2xl font-bold text-slate-800 z-10">14m 20s</span>
          <span className="text-xs text-status-ready font-bold mt-1 z-10">-1m 10s</span>
        </div>
        
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col items-center text-center justify-center relative overflow-hidden">
          <AlertTriangle className="text-slate-300 absolute -right-2 -top-2" size={64} style={{ opacity: 0.3 }} />
          <span className="text-sm font-bold text-slate-500 mb-1 z-10 w-full">Delayed Orders</span>
          <span className="text-2xl font-bold text-slate-800 z-10">4.2%</span>
          <span className="text-xs text-status-delayed font-bold mt-1 z-10">+0.8%</span>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col items-center text-center justify-center relative overflow-hidden">
          <Zap className="text-slate-300 absolute -right-2 -top-2" size={64} style={{ opacity: 0.3 }} />
          <span className="text-sm font-bold text-slate-500 mb-1 z-10 w-full">Acceptance Rate</span>
          <span className="text-2xl font-bold text-slate-800 z-10">98.8%</span>
          <span className="text-xs text-slate-400 font-bold mt-1 z-10">-</span>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col items-center text-center justify-center relative overflow-hidden">
          <CheckCircle2 className="text-slate-300 absolute -right-2 -top-2" size={64} style={{ opacity: 0.3 }} />
          <span className="text-sm font-bold text-slate-500 mb-1 z-10 w-full">Completion Time</span>
          <span className="text-2xl font-bold text-slate-800 z-10">32m 40s</span>
          <span className="text-xs text-status-ready font-bold mt-1 z-10">-4m</span>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Fulfillment Funnel</h3>
        <div className="space-y-2 relative">
          {currentFunnel.map((step, idx) => (
            <div key={idx} className="relative flex items-center mb-1">
               <div className="w-24 text-right pr-4 text-xs font-bold text-slate-600 shrink-0">{step.name}</div>
               <div className="flex-1 h-8 bg-slate-100 rounded-r-lg overflow-hidden flex items-center relative group">
                 <div className="h-full bg-slate-300 transition-all duration-500 flex items-center px-3" style={{ width: `${step.percentage}%` }}>
                   <span className="text-xs font-bold text-slate-700">{step.count}</span>
                 </div>
                 <div className="absolute right-3 text-xs font-bold text-slate-400 group-hover:text-slate-600">
                    {step.percentage}%
                 </div>
               </div>
            </div>
          ))}
          {/* Connector Line */}
          <div className="absolute left-[95px] top-4 bottom-4 w-px bg-slate-200"></div>
        </div>
      </div>

      <div className="mt-auto">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Volume Heatmap</h3>
        <div className="grid grid-cols-5 gap-1 text-center">
           <div className="text-[10px] font-bold text-slate-400 uppercase"></div>
           {heatTimes.map(t => <div key={t} className="text-[10px] font-bold text-slate-400 uppercase py-1">{t}</div>)}
           
           {heatDays.map((day, dIdx) => (
             <>
               <div key={`d-${day}`} className="text-xs font-bold text-slate-600 flex items-center justify-end pr-2">{day}</div>
               {adjustedHeatMatrix[dIdx].map((val, tIdx) => (
                 <div key={`c-${dIdx}-${tIdx}`} className={`h-8 rounded-sm ${getHeatColor(val)} hover:ring-2 hover:ring-brand hover:opacity-100 transition-all cursor-pointer`} title={`${val * 100} Orders`}></div>
               ))}
             </>
           ))}
        </div>
      </div>

    </div>
  );
}
