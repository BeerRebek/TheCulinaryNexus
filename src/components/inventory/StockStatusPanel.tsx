import type { InventoryItem } from '../../types/inventory';
import { ChevronDown, Edit2, Trash2, Plus } from 'lucide-react';
import { useState } from 'react';
import ItemFormModal from './modals/ItemFormModal';
import { useInventoryStore } from '../../store/useInventoryStore';

const renderStatusChip = (status: string) => {
  if (status === 'OK') return <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">OK</span>;
  if (status === 'Low') return <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-bold">Low (&lt; Par)</span>;
  return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold">Out (0)</span>;
};

const getRowBorderLight = (status: string) => {
  if (status === 'Out') return 'border-l-red-500';
  if (status === 'Low') return 'border-l-amber-500';
  return 'border-l-transparent';
};

export default function StockStatusPanel({ stockItems, isLoading }: { stockItems: InventoryItem[], isLoading: boolean }) {
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);
  const { deleteItem } = useInventoryStore();

  const handleEdit = (item: InventoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setIsItemModalOpen(true);
  };

  const handleDelete = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete ${name}?`)) {
      deleteItem(id);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      
      {/* Panel Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
        <h2 className="text-lg font-bold font-display text-slate-800">Stock Status</h2>
        
        <button 
          onClick={() => { setEditingItem(undefined); setIsItemModalOpen(true); }}
          className="flex items-center gap-1.5 bg-brand text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-brand-dark transition-colors shadow-sm"
        >
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Dynamic Data Table Area */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-5 space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 rounded w-full animate-pulse"></div>
            ))}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-white sticky top-0 z-10 border-b border-slate-100 shadow-sm">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-5">Item</th>
                <th className="py-3 px-4">On-hand</th>
                <th className="py-3 px-4">Par Level</th>
                <th className="py-3 px-4">Days Left</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right bg-white z-10 w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stockItems.map((item) => (
                <tr key={item.id} className={`hover:bg-slate-50 transition-colors group border-l-4 ${getRowBorderLight(item.status)}`}>
                  <td className="py-3 px-5">
                    <p className="font-bold text-slate-800 text-sm">{item.name}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{item.category}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-display font-medium text-slate-700">{item.quantity}</span>
                    <span className="text-xs text-slate-500 ml-1">{item.unit}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-bold text-slate-400">Par:</span>
                    <span className="text-sm font-medium text-slate-600 ml-1">{item.parLevel}</span>
                  </td>
                  <td className="py-3 px-4 text-sm font-medium text-slate-700">
                    {item.daysOfStock}d
                  </td>
                  <td className="py-3 px-5">
                    {renderStatusChip(item.status)}
                  </td>
                  <td className="py-3 px-5 text-right w-20">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleEdit(item, e)} className="p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 rounded transition-colors"><Edit2 size={14}/></button>
                      <button onClick={(e) => handleDelete(item.id, item.name, e)} className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded transition-colors"><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {/* Modals */}
      <ItemFormModal isOpen={isItemModalOpen} onClose={() => setIsItemModalOpen(false)} initialData={editingItem} />

    </div>
  );
}
