import { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

const hourlySales = [
  { time: '10am', gross: 200, net: 180 }, { time: '11am', gross: 500, net: 450 },
  { time: '12pm', gross: 1200, net: 1100 }, { time: '1pm', gross: 1400, net: 1300 },
  { time: '2pm', gross: 900, net: 850 }, { time: '3pm', gross: 600, net: 550 },
  { time: '4pm', gross: 500, net: 450 }, { time: '5pm', gross: 800, net: 750 },
  { time: '6pm', gross: 1600, net: 1500 }, { time: '7pm', gross: 2100, net: 1950 },
  { time: '8pm', gross: 2400, net: 2200 }, { time: '9pm', gross: 1800, net: 1650 },
];

const paymentData = [
  { name: 'Card', value: 45 }, { name: 'UPI', value: 35 }, { name: 'Cash', value: 20 }
];
const COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

const outletData = [
  { name: 'Downtown', revenue: 5200 }, { name: 'Mall', revenue: 3800 }, 
  { name: 'Airport', revenue: 4100 }, { name: 'Metro', revenue: 2100 }
];

import { useDashboardStore } from '../../store/useDashboardStore';
import { useCurrency } from '../../hooks/useCurrency';

export default function SalesAnalytics() {
  const [metric, setMetric] = useState('gross'); // gross, net
  const [viewType, setViewType] = useState('Revenue'); // Revenue, Orders, AOV

  const { getMultiplier } = useDashboardStore();
  const mult = getMultiplier();
  const { symbol, formatMoney } = useCurrency();

  // Apply mult to data on the fly
  const currentHourly = hourlySales.map(h => ({
    ...h,
    gross: h.gross * mult,
    net: h.net * mult,
    orders: Math.floor((h.gross * mult) / 25), // Mock Orders (AOV roughly $25)
    aov: 25 + (Math.random() * 5 - 2.5) // Mock AOV between $22.5 and $27.5
  }));

  const currentOutlet = outletData.map(o => ({ ...o, revenue: o.revenue * mult }));

  return (
    <div className="flex flex-col gap-6">
      
      {/* Main Chart Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold font-display text-slate-800">Sales Over Time</h2>
          
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setViewType('Revenue')}
                className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${viewType === 'Revenue' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-600 hover:text-slate-900'}`}
              >Revenue</button>
              <button 
                onClick={() => setViewType('Orders')}
                className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${viewType === 'Orders' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-600 hover:text-slate-900'}`}
              >Orders</button>
              <button 
                onClick={() => setViewType('AOV')}
                className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${viewType === 'AOV' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-600 hover:text-slate-900'}`}
              >AOV</button>
            </div>
            
            {viewType === 'Revenue' && (
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                  onClick={() => setMetric('gross')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${metric === 'gross' ? 'bg-brand text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >Gross</button>
                <button 
                  onClick={() => setMetric('net')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors ${metric === 'net' ? 'bg-brand text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >Net</button>
              </div>
            )}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer>
            <LineChart data={currentHourly} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dx={-10} tickFormatter={(val) => viewType === 'Orders' ? val : `${symbol}${val}`} />
              <Tooltip cursor={{ stroke: '#CBD5E1', strokeWidth: 1, strokeDasharray: '5 5' }} formatter={(val) => viewType === 'Orders' ? val : formatMoney(Number(val))} />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line 
                name={viewType === 'Revenue' ? (metric === 'gross' ? 'Gross Sales' : 'Net Sales') : viewType === 'Orders' ? 'Total Orders' : 'AOV'}
                type="monotone" 
                dataKey={viewType === 'Revenue' ? metric : viewType === 'Orders' ? 'orders' : 'aov'} 
                stroke="#E3342F" 
                strokeWidth={3} 
                dot={{ r: 0 }} 
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} 
              />
              {viewType === 'Revenue' && (
                <Line name="Previous Day" type="monotone" dataKey={metric === 'gross' ? 'net' : 'gross'} stroke="#94A3B8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sub Charts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Payment Methods</h3>
          <div className="h-48 w-full flex-1 relative">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={paymentData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                  {paymentData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none pr-[120px]">
              <span className="text-2xl font-bold font-display text-slate-800">100%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Revenue by Outlet</h3>
          <div className="h-48 w-full flex-1">
            <ResponsiveContainer>
              <BarChart data={currentOutlet} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 'bold' }} width={70} />
                <Tooltip cursor={{ fill: '#F1F5F9' }} />
                <Bar dataKey="revenue" fill="#E3342F" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}
