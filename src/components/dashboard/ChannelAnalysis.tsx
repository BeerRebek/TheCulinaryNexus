import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const typeData = [
  { name: 'Revenue', DineIn: 4500, Takeaway: 1200, Delivery: 2280 }
];

const platformData = [
  { name: 'Swiggy', revenue: 1500 }, { name: 'Zomato', revenue: 800 },
  { name: 'Direct', revenue: 450 }, { name: 'Walk-in', revenue: 5230 }
];

const summaryData = [
  { channel: 'Walk-in (Dine-in)', orders: 120, rev: 5230, aov: 43.5, cx: '1.2%', ref: '$0' },
  { channel: 'Swiggy', orders: 45, rev: 1500, aov: 33.3, cx: '4.5%', ref: '$40' },
  { channel: 'Zomato', orders: 32, rev: 800, aov: 25.0, cx: '3.1%', ref: '$15' },
  { channel: 'Direct Web', orders: 15, rev: 450, aov: 30.0, cx: '0.0%', ref: '$0' },
];

import { useDashboardStore } from '../../store/useDashboardStore';

export default function ChannelAnalysis() {
  const { getMultiplier } = useDashboardStore();
  const mult = getMultiplier();

  const cType = typeData.map(t => ({
    ...t,
    DineIn: t.DineIn * mult,
    Takeaway: t.Takeaway * mult,
    Delivery: t.Delivery * mult
  }));

  const cPlatform = platformData.map(p => ({ ...p, revenue: p.revenue * mult }));
  
  const cSummary = summaryData.map(s => ({
    ...s,
    orders: Math.ceil(s.orders * mult),
    rev: s.rev * mult,
    // AOV and Cancellation stay relatively flat or fluctuate slightly, but let's keep AOV static 
    // to simulate a realistic scaling (AOV doesn't 10x just because volume 10x'd)
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <h2 className="text-xl font-bold font-display text-slate-800 mb-6">Channels & Sources</h2>

      <div className="flex flex-col xl:flex-row gap-8 mb-8 xl:h-48 border-b border-slate-100 pb-8">
        
        {/* Order Type Stacked */}
        <div className="w-full xl:w-1/2 flex flex-col items-center h-48 xl:h-auto">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 w-full text-left">Revenue by Order Type</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cType} layout="vertical" stackOffset="expand">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip cursor={{fill: '#f8fafc'}} formatter={(val) => `$${val}`} />
              <Legend verticalAlign="bottom" height={20} iconType="circle" wrapperStyle={{fontSize: "12px", fontWeight: "bold"}} />
              <Bar dataKey="DineIn" stackId="a" fill="#3B82F6" radius={[4, 0, 0, 4]} />
              <Bar dataKey="Takeaway" stackId="a" fill="#10B981" />
              <Bar dataKey="Delivery" stackId="a" fill="#F59E0B" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Horizontal */}
        <div className="w-full xl:w-1/2 flex flex-col h-48 xl:h-auto mt-6 xl:mt-0">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 w-full text-left">Revenue by Platform</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cPlatform} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 'bold' }} width={50} />
              <Tooltip cursor={{ fill: '#F1F5F9' }} formatter={(val) => `$${val}`} />
              <Bar dataKey="revenue" fill="#E3342F" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Summary Table */}
      <div className="flex-1 w-full overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <th className="py-2">Channel</th>
            <th className="py-2 text-right">Orders</th>
            <th className="py-2 text-right">Revenue</th>
            <th className="py-2 text-right">AOV</th>
            <th className="py-2 text-right">CX %</th>
            <th className="py-2 text-right">Refunds</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {cSummary.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50 transition-colors">
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${row.channel.includes('Swiggy') ? 'bg-[#FC8019]' : row.channel.includes('Zomato') ? 'bg-[#CB202D]' : 'bg-slate-800'}`}></div>
                  <span className="font-bold text-slate-700 text-sm">{row.channel}</span>
                </div>
              </td>
              <td className="py-3 text-right font-display font-medium text-slate-700">{row.orders}</td>
              <td className="py-3 text-right font-display font-bold text-slate-800">${row.rev.toFixed(2)}</td>
              <td className="py-3 text-right text-sm font-medium text-slate-600">${row.aov.toFixed(2)}</td>
              <td className="py-3 text-right text-sm font-bold text-slate-600">{row.cx}</td>
              <td className="py-3 text-right text-sm font-bold text-status-delayed">{row.ref}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
