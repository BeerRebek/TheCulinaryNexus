import { useState } from 'react';
import { X } from 'lucide-react';
import { useInventoryStore } from '../../../store/useInventoryStore';
import type { InventoryItem } from '../../../types/inventory';

export default function AdjustmentFormModal({ isOpen, onClose, items }: { isOpen: boolean, onClose: () => void, items: InventoryItem[] }) {
  const { adjustStock } = useInventoryStore();
  
  const [formData, setFormData] = useState({
    itemId: items[0]?.id || '',
    diff: 0,
    type: 'Count Correction',
    notes: ''
  });

  if (!isOpen) return null;

  const activeItem = items.find(i => i.id === formData.itemId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemId) return alert('Select an item');
    if (formData.diff === 0) return alert('Adjustment difference cannot be 0');

    adjustStock(formData.itemId, formData.diff);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Adjust Stock Level</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Item</label>
            <select value={formData.itemId} onChange={e => setFormData({...formData, itemId: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" required>
              <option value="" disabled>Select item...</option>
              {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit}) [Current: {i.quantity}]</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Diff (+ / -)</label>
               <input type="number" value={formData.diff} onChange={e => setFormData({...formData, diff: Number(e.target.value)})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" step="0.1" required />
               {activeItem && (
                 <p className="text-[10px] text-slate-500 mt-1 font-bold">New total: {Math.max(0, activeItem.quantity + formData.diff)}</p>
               )}
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Adjustment Type</label>
               <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand">
                 <option>Count Correction</option>
                 <option>Transfer</option>
                 <option>Other</option>
               </select>
            </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Audit Note</label>
             <input type="text" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" placeholder="e.g. End of day physical count mismatch" required />
          </div>

          <div className="pt-4 flex w-full gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
             <button type="submit" className="flex-1 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-lg transition-colors">Commit Adjust</button>
          </div>
        </form>
      </div>
    </div>
  );
}
