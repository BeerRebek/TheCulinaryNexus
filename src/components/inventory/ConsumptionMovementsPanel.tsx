import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import type { MovementChartData, ConsumptionEntry, InventoryItem } from '../../types/inventory';
import { Plus, SlidersHorizontal } from 'lucide-react';
import StockInFormModal from './modals/StockInFormModal';
import AdjustmentFormModal from './modals/AdjustmentFormModal';
import { useCurrency } from '../../hooks/useCurrency';

export default function ConsumptionMovementsPanel({ 
  chartData, 
  consumptionLog, 
  stockItems,
  isLoading 
}: { 
  chartData: MovementChartData[], 
  consumptionLog: ConsumptionEntry[], 
  stockItems: InventoryItem[],
  isLoading: boolean 
}) {
  const [activeTab, setActiveTab] = useState<'Consumption' | 'Purchases' | 'Wastage' | 'Adjustments'>('Consumption');
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const { formatMoney } = useCurrency();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Panel Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
        <h2 className="text-lg font-bold font-display text-slate-800">Consumption & Movements</h2>
      </div>

      <div className="p-5 flex-1 flex flex-col overflow-auto">
        
        {/* Top Chart Section */}
        <div className="mb-6 shrink-0">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Consumption vs Purchases</p>
          
          {isLoading ? (
            <div className="h-48 bg-slate-50 rounded-xl border border-slate-100 animate-pulse"></div>
          ) : (
            <div className="h-48 w-full min-h-[192px]">
              <ResponsiveContainer width="100%" height="100%" minHeight={1} minWidth={1}>
                <ComposedChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="timeLabel" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} dy={10} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} />
                  <YAxis yAxisId="right" orientation="right" hide />
                  <Tooltip cursor={{ fill: '#F1F5F9' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Bar yAxisId="left" name="Purchases (₹)" dataKey="purchases" fill="#3B82F6" barSize={12} radius={[2, 2, 0, 0]} />
                  <Line yAxisId="left" name="Consumption (₹)" type="monotone" dataKey="consumption" stroke="#E3342F" strokeWidth={2} dot={{ r: 0 }} activeDot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Tab Controls */}
        <div className="flex justify-between border-b border-slate-200 mb-4 shrink-0">
           <div className="flex">
             {['All', 'Consumption', 'Purchases', 'Wastage', 'Adjustments'].map(tab => (
               <button 
                 key={tab}
                 onClick={() => setActiveTab(tab as any)}
                 className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-px ${activeTab === tab || (tab === 'All' && activeTab === 'Consumption') ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
               >
                 {tab}
               </button>
             ))}
           </div>
           
           <div className="py-1">
             {(activeTab === 'Purchases' || activeTab === 'All' || activeTab === 'Consumption' || activeTab === 'Adjustments') && (
               <div className="flex gap-2">
                 {(activeTab === 'Purchases' || activeTab === 'Consumption' || activeTab === 'All') && (
                   <button onClick={() => setIsStockInModalOpen(true)} className="flex items-center gap-1.5 text-[10px] font-bold bg-brand/10 text-brand px-2 py-1.5 rounded hover:bg-brand/20 transition-colors">
                     <Plus size={12} /> Stock In
                   </button>
                 )}
                 {(activeTab === 'Adjustments' || activeTab === 'Consumption' || activeTab === 'All') && (
                   <button onClick={() => setIsAdjustModalOpen(true)} className="flex items-center gap-1.5 text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1.5 rounded hover:bg-slate-200 transition-colors">
                     <SlidersHorizontal size={12} /> Adjust Stock
                   </button>
                 )}
               </div>
             )}
           </div>
        </div>

        {/* Dynamic Table Section (V1 primarily Consumption) */}
        <div className="flex-1 overflow-auto">
          {isLoading ? (
             <div className="space-y-3">
               {[...Array(4)].map((_, i) => <div key={i} className="h-8 bg-slate-50 rounded" />)}
             </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="py-2 px-2">Item</th>
                  <th className="py-2 px-2">Qty Used</th>
                  <th className="py-2 px-2 text-right">Value</th>
                  <th className="py-2 px-2">Linked Menu Items</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {consumptionLog.map(entry => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="py-3 px-2 font-bold text-slate-800 text-xs">{entry.itemName}</td>
                    <td className="py-3 px-2">
                       <span className="font-display font-medium text-slate-700">{entry.qtyUsed}</span>
                       <span className="text-[10px] text-slate-500 ml-1">{entry.unit}</span>
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-slate-800 text-xs">
                      ₹{entry.value.toLocaleString()}
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex gap-1 flex-wrap">
                         {entry.linkedMenuItems.map(m => (
                           <span key={m} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase">{m}</span>
                         ))}
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Mock Footer Totals */}
        {!isLoading && (
          <div className="pt-3 mt-auto border-t border-slate-100 flex justify-between items-center shrink-0">
             <span className="text-xs font-bold text-slate-500">Total Consumption</span>
             <span className="text-sm font-bold text-slate-800 shadow-sm bg-slate-100 px-2 py-1 rounded">{formatMoney(consumptionLog.reduce((a,b)=>a+b.value, 0))}</span>
          </div>
        )}

      </div>

      {/* Modals */}
      <StockInFormModal isOpen={isStockInModalOpen} onClose={() => setIsStockInModalOpen(false)} items={stockItems} />
      <AdjustmentFormModal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} items={stockItems} />

    </div>
  );
}
