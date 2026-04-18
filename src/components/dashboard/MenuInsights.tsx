import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, FileWarning } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';

const categoryData = [
  { name: 'Pizza', sales: 4500 }, { name: 'Burgers', sales: 3200 }, 
  { name: 'Drinks', sales: 1500 }, { name: 'Desserts', sales: 800 },
  { name: 'Sides', sales: 1100 }
];

const mockItems = [
  { item: 'Margherita Pizza', category: 'Pizza', qty: 145, rev: 1250, price: 8.5 },
  { item: 'Classic Cheese', category: 'Burgers', qty: 120, rev: 900, price: 7.5 },
  { item: 'Pepsi Large', category: 'Drinks', qty: 210, rev: 630, price: 3.0 },
  { item: 'Spicy Paneer', category: 'Pizza', qty: 95, rev: 1140, price: 12.0 },
  { item: 'Fries Large', category: 'Sides', qty: 180, rev: 720, price: 4.0 },
  { item: 'Double Patty', category: 'Burgers', qty: 45, rev: 405, price: 9.0 },
  { item: 'Vanilla Shake', category: 'Drinks', qty: 30, rev: 150, price: 5.0 },
  { item: 'Chocolate Lava', category: 'Desserts', qty: 25, rev: 200, price: 8.0 }
];

const problemItems = [
  { item: 'Truffle Burger', status: 'Sold Out', reason: 'Missing Truffle Oil' },
  { item: 'Vegan Wrap', status: 'High Mods', reason: '65% orders ask "No Mayo"' },
  { item: 'Coke 500ml', status: 'Stock Warning', reason: 'Only 12 left' }
];

export default function MenuInsights() {
  const [filterMode, setFilterMode] = useState<'Top 10' | 'Lowest'>('Top 10');
  const { formatMoney } = useCurrency();

  const displayItems = [...mockItems].sort((a,b) => filterMode === 'Top 10' ? b.qty - a.qty : a.qty - b.qty).slice(0, 5);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col xl:flex-row gap-8">
      
      {/* Category Chart Section */}
      <div className="w-full xl:w-1/3 xl:border-r border-b xl:border-b-0 border-slate-100 xl:pr-8 pb-8 xl:pb-0 flex flex-col">
        <h3 className="text-xl font-bold font-display text-slate-800 mb-6">Menu & Categories</h3>
        <p className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Sales by Category</p>
        <div className="h-64 mt-auto">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 'bold' }} width={70} />
              <Tooltip cursor={{ fill: '#F1F5F9' }} />
              <Bar dataKey="sales" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Items Table */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm font-bold text-slate-800 uppercase tracking-widest">{filterMode === 'Top 10' ? 'Top Selling Items' : 'Lowest Selling Items'}</p>
          <div className="flex bg-slate-100 p-1 rounded-lg">
             <button onClick={() => setFilterMode('Top 10')} className={`text-xs font-bold px-3 py-1 rounded transition-colors ${filterMode === 'Top 10' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}>Top 10</button>
             <button onClick={() => setFilterMode('Lowest')} className={`text-xs font-bold px-3 py-1 rounded transition-colors ${filterMode === 'Lowest' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}>Lowest</button>
          </div>
        </div>
        
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3">Item</th>
              <th className="py-3">Category</th>
              <th className="py-3 text-right">Qty Sold</th>
              <th className="py-3 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayItems.map((item, i) => (
              <tr key={item.item} className="hover:bg-slate-50 transition-colors group cursor-pointer">
                <td className="py-3 font-bold text-slate-700">{item.item}</td>
                <td className="py-3 text-xs text-slate-500"><span className="bg-slate-100 px-2 py-1 rounded text-slate-600 font-bold">{item.category}</span></td>
                <td className="py-3 text-right font-display font-medium text-slate-700">{item.qty}</td>
                <td className="py-3 text-right font-display font-bold text-slate-800">{formatMoney(item.rev)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Problem Items List */}
        <p className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4 mt-8">Problem Items</p>
        <div className="flex flex-col md:flex-row gap-4">
          {problemItems.map((prob, i) => (
            <div key={i} className="bg-red-50/50 border border-red-100 rounded-xl p-3 flex-1 flex items-start gap-3 hover:border-red-200 cursor-pointer transition-colors">
              <div className="mt-0.5 text-red-500">{prob.status.includes('Stock') ? <AlertCircle size={16} /> : <FileWarning size={16} />}</div>
              <div>
                <p className="text-sm font-bold text-slate-800">{prob.item}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-700">{prob.status}</span>
                  <span className="text-xs font-medium text-slate-500">{prob.reason}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
