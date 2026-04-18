import { AlertTriangle, TrendingDown, ArrowRight, Package } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const consumData = [
  { day: 'M', consum: 400, sales: 500 }, { day: 'T', consum: 450, sales: 600 },
  { day: 'W', consum: 420, sales: 550 }, { day: 'T', consum: 500, sales: 700 },
  { day: 'F', consum: 800, sales: 1100 }, { day: 'S', consum: 950, sales: 1300 },
  { day: 'S', consum: 850, sales: 1200 },
];

const lowStock = [
  { item: 'Tomatoes', outlet: 'All', qty: '12 kg', par: '25 kg', days: 1 },
  { item: 'Pizza Dough', outlet: 'Downtown', qty: '40 b', par: '150 b', days: 0 },
  { item: 'Chicken Breast', outlet: 'Mall', qty: '8 kg', par: '30 kg', days: 0 },
];

const wastageLog = [
  { item: 'Lettuce', qty: '2 kg', value: '$12.00', reason: 'Spoiled' },
  { item: 'Margherita (Prep)', qty: '1 pc', value: '$8.50', reason: 'Burnt' },
  { item: 'Milk', qty: '1 L', value: '$2.50', reason: 'Expired' },
];

export default function InventoryInsights() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <h2 className="text-xl font-bold font-display text-slate-800 mb-6">Inventory & Stock</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 shrink-0">
        <div className="border border-slate-100 bg-slate-50 rounded-xl p-4 flex flex-col items-center">
          <span className="text-4xl font-bold text-amber-500 mb-1">8</span>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Low Stock</span>
        </div>
        <div className="border border-slate-100 bg-red-50 rounded-xl p-4 flex flex-col items-center">
          <span className="text-4xl font-bold text-red-500 mb-1">2</span>
          <span className="text-xs font-bold text-red-700 uppercase tracking-widest text-center">Out of Stock</span>
        </div>
        <div className="border border-slate-100 bg-slate-50 rounded-xl p-4 flex flex-col items-center">
          <span className="text-2xl font-bold text-slate-800 mb-1 mt-2">$840</span>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Consumption</span>
        </div>
        <div className="border border-slate-100 bg-slate-50 rounded-xl p-4 flex flex-col items-center">
          <span className="text-2xl font-bold text-slate-800 mb-1 mt-2">$85</span>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Wastage Day</span>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-8 flex-1 min-h-[300px]">
        {/* Alerts Tables */}
        <div className="w-full xl:w-[45%] flex flex-col gap-6">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500"/> Action Required
            </h3>
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-100">
                {lowStock.map((ls, i) => (
                  <tr key={`ls-${i}`} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                    <td className="py-2.5">
                      <div className="font-bold text-slate-700 text-sm">{ls.item}</div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">{ls.outlet}</div>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className={`text-sm font-bold ${ls.days === 0 ? 'text-red-500' : 'text-amber-500'}`}>
                        {ls.qty}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Par: {ls.par}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
             <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-2 mt-2">
              <TrendingDown size={16} className="text-slate-500"/> Today's Wastage Log
             </h3>
             <table className="w-full text-left">
              <tbody className="divide-y divide-slate-100">
                {wastageLog.map((w, i) => (
                  <tr key={`w-${i}`} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 text-sm font-bold text-slate-700">{w.item}</td>
                    <td className="py-2.5 text-xs text-slate-500 font-medium">{w.reason}</td>
                    <td className="py-2.5 text-sm text-right font-display font-medium text-slate-600">{w.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="text-xs font-bold text-brand flex items-center gap-1 mt-3 hover:text-brand-dark transition-colors">View full log <ArrowRight size={12} /></button>
          </div>
        </div>

        {/* Consumption Chart */}
        <div className="flex-1 flex flex-col xl:border-l xl:border-t-0 border-t border-slate-100 xl:pl-8 pt-8 xl:pt-0">
           <div className="flex justify-between items-center mb-4">
             <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Consumption vs Sales</h3>
             <div className="flex items-center gap-3">
               <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase"><div className="w-2 h-2 bg-brand rounded-full"></div> Sales</span>
               <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase"><div className="w-2 h-2 bg-slate-300 rounded-full"></div> Consumed</span>
             </div>
           </div>
           <div className="flex-1 min-h-[200px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={consumData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                 <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12, fontWeight: 'bold' }} dy={10} />
                 <Tooltip />
                 <Area type="monotone" dataKey="sales" stroke="#E3342F" fill="#E3342F" fillOpacity={0.1} strokeWidth={2} />
                 <Area type="monotone" dataKey="consum" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.1} strokeWidth={2} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
           
           <div className="mt-4 flex gap-2">
              <div className="bg-slate-100 rounded-md px-3 py-1.5 flex items-center gap-2 cursor-pointer hover:bg-slate-200 transition-colors">
                <Package size={14} className="text-slate-500" />
                <span className="text-xs font-bold text-slate-700">12 Slow-moving items detected</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
