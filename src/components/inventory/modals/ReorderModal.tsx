import { useState } from 'react';
import { X, Send } from 'lucide-react';
import type { InventoryItem } from '../../../types/inventory';

export default function ReorderModal({ isOpen, onClose, item }: { isOpen: boolean, onClose: () => void, item?: InventoryItem }) {
  if (!isOpen || !item) return null;

  // Calculate generic suggestion based on Par
  const suggestedOrder = Math.max(0, item.parLevel - item.quantity);

  const [qty, setQty] = useState(suggestedOrder);
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0) return alert('Order quantity must be positive');

    // In a real implementation this pushes to a reorderDraft array in Zustand.
    // For V1 frontend scope, we just mock confirmation.
    console.log(`Reordering ${qty} ${item.unit} of ${item.name} from ${item.supplier}`);
    alert(`Successfully generated Draft PO for ${item.name}. Supplier assigned: ${item.supplier}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Draft PO Request</h2>
            <p className="text-xs font-semibold text-slate-500">Supplier: {item.supplier}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
             <div>
               <p className="font-bold text-slate-800 text-sm">{item.name}</p>
               <p className="text-xs text-slate-500">Currently: {item.quantity} (Par: {item.parLevel})</p>
             </div>
             <span className="bg-amber-100 text-amber-700 font-bold text-[10px] px-2 py-0.5 rounded">{item.status}</span>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Order Quantity ({item.unit})</label>
             <input type="number" value={qty} onChange={e => setQty(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" min="0.1" step="0.1" required />
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Instructions to Supplier</label>
             <textarea rows={2} value={note} onChange={e => setNote(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand resize-none" placeholder="e.g. URGENT, drop window 6AM-9AM..." />
          </div>

          <div className="pt-4 flex w-full gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
             <button type="submit" className="flex-1 py-2 text-sm font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors flex items-center justify-center gap-2">
               <Send size={16} /> Submit Draft
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
