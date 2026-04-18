import type { InventoryItem, WastageEntry } from '../../types/inventory';
import { PackageX, Flame, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ReorderModal from './modals/ReorderModal';
import WastageFormModal from './modals/WastageFormModal';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useCurrency } from '../../hooks/useCurrency';

export default function InventoryDrilldowns({
  stockItems,
  wastageLog,
  isLoading
}: {
  stockItems: InventoryItem[];
  wastageLog: WastageEntry[];
  isLoading: boolean;
}) {
  const [isWastageModalOpen, setIsWastageModalOpen] = useState(false);
  const [activeReorderItem, setActiveReorderItem] = useState<InventoryItem | undefined>(undefined);
  const { deleteWastage } = useInventoryStore();
  const { formatMoney } = useCurrency();

  const problemStock = stockItems.filter(i => i.status !== 'OK');

  const handleDeleteWastage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Delete this wastage record? (Stock levels will NOT be auto-restored in this mock)')){
      deleteWastage(id);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-8">
      
      {/* Low & Out of Stock */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <PackageX size={18} className="text-brand" />
            <h2 className="text-lg font-bold font-display text-slate-800">Low & Out-of-Stock</h2>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-lg">
             <button className="text-[10px] font-bold px-3 py-1 bg-white shadow-sm text-slate-800 rounded">All Risk</button>
             <button className="text-[10px] font-bold px-3 py-1 text-slate-500 hover:text-slate-800">Out Only</button>
          </div>
        </div>

        {isLoading ? (
          <div className="h-40 bg-slate-50 rounded-xl animate-pulse"></div>
        ) : (
          <div className="overflow-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-2 px-3">Item</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Par</th>
                  <th className="py-2 px-3">Supplier</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {problemStock.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <p className="text-xs font-bold text-slate-800">{item.name}</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${item.status === 'Out' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs font-display font-bold text-slate-700">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-500 font-medium">{item.parLevel}</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-medium truncate max-w-[100px]">{item.supplier}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button onClick={() => setActiveReorderItem(item)} className="text-[10px] font-bold bg-brand text-white px-2 py-1 rounded hover:bg-brand-dark transition-colors">
                        Create PO
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Wastage Log */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Flame size={18} className="text-brand" />
            <h2 className="text-lg font-bold font-display text-slate-800">Wastage Log</h2>
          </div>
          <button onClick={() => setIsWastageModalOpen(true)} className="text-xs font-bold text-brand hover:text-brand-dark px-3 py-1 bg-brand/10 rounded-lg transition-colors">
            Log Wastage
          </button>
        </div>

        {isLoading ? (
          <div className="h-40 bg-slate-50 rounded-xl animate-pulse"></div>
        ) : (
          <div className="overflow-auto border border-slate-100 rounded-xl">
             <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-2 px-3">Date/Time</th>
                  <th className="py-2 px-3">Item</th>
                  <th className="py-2 px-3">Loss</th>
                  <th className="py-2 px-3">Reason</th>
                  <th className="py-2 px-3 text-right w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wastageLog.map(entry => (
                  <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-2.5 px-3 text-[10px] font-medium text-slate-500">{entry.date}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800 text-sm">
                      <p className="text-xs font-bold text-slate-800">{entry.itemName}</p>
                      <span className="text-[10px] font-display text-slate-500">{entry.quantity} {entry.unit}</span>
                    </td>
                    <td className="py-2.5 px-3 text-red-600 font-bold text-xs">{formatMoney(entry.value)}</td>
                    <td className="py-2.5 px-3">
                      <span className="bg-red-50 border border-red-100 text-red-600 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">{entry.type}</span>
                      <p className="text-[9px] text-slate-500 mt-1 truncate max-w-[120px]">{entry.notes}</p>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                       <button onClick={(e) => handleDeleteWastage(entry.id, e)} className="p-1 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"><Trash2 size={14}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReorderModal isOpen={!!activeReorderItem} onClose={() => setActiveReorderItem(undefined)} item={activeReorderItem} />
      <WastageFormModal isOpen={isWastageModalOpen} onClose={() => setIsWastageModalOpen(false)} items={stockItems} />

    </div>
  );
}
