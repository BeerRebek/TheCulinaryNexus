import { useState } from 'react';
import { X, PackagePlus } from 'lucide-react';
import { useInventoryStore } from '../../../store/useInventoryStore';
import type { InventoryItem } from '../../../types/inventory';
import { useCurrency } from '../../../hooks/useCurrency';

export default function StockInFormModal({ isOpen, onClose, items }: { isOpen: boolean, onClose: () => void, items: InventoryItem[] }) {
  const { logStockIn } = useInventoryStore();
  const { formatMoney } = useCurrency();
  
  const [formData, setFormData] = useState({
    itemId: items[0]?.id || '',
    qty: 0,
    cost: 0,
    invoiceNumber: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemId) return alert('Select an item');
    if (formData.qty <= 0) return alert('Quantity must be greater than 0');

    logStockIn({
      itemId: formData.itemId,
      qty: formData.qty,
      value: formData.cost
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Add Stock In (Receive)</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Item</label>
            <select value={formData.itemId} onChange={e => setFormData({...formData, itemId: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" required>
              <option value="" disabled>Select item...</option>
              {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Quantity Received</label>
               <input type="number" value={formData.qty} onChange={e => setFormData({...formData, qty: Number(e.target.value)})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" min="0.1" step="0.1" required />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Total Cost (₹)</label>
               <input type="number" value={formData.cost} onChange={e => setFormData({...formData, cost: Number(e.target.value)})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" min="0" step="1" required />
            </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Invoice / PO Number</label>
             <input type="text" value={formData.invoiceNumber} onChange={e => setFormData({...formData, invoiceNumber: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" placeholder="e.g. INV-2024-998" />
          </div>

          <div className="pt-4 flex w-full gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
             <button type="submit" className="flex-1 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-lg transition-colors">Confirm Receipt</button>
          </div>
        </form>
      </div>
    </div>
  );
}
