import { useState } from 'react';
import { X } from 'lucide-react';
import { useInventoryStore } from '../../../store/useInventoryStore';
import type { InventoryItem } from '../../../types/inventory';

export default function ItemFormModal({ isOpen, onClose, initialData }: { isOpen: boolean, onClose: () => void, initialData?: InventoryItem }) {
  const { addItem, updateItem } = useInventoryStore();
  
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    category: initialData?.category || 'Dairy',
    unit: initialData?.unit || 'kg',
    parLevel: initialData?.parLevel || 10,
    quantity: initialData?.quantity || 0,
    supplier: initialData?.supplier || 'Local Dairy Co'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert('Name is required');

    // In a real app we'd fetch item value/cost, but we mock it
    const mockValue = formData.quantity * 15; 

    if (initialData) {
      updateItem(initialData.id, { ...formData, value: mockValue });
    } else {
      addItem({ ...formData, value: mockValue, lastReceived: 'Never' });
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">{initialData ? 'Edit Item' : 'New Inventory Item'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Item Name</label>
            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" required placeholder="e.g. Tomato Sauce" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Category</label>
              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand">
                <option>Dairy</option><option>Produce</option><option>Meat</option><option>Bakery</option><option>Pantry</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Unit</label>
              <input type="text" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" placeholder="e.g. kg, L, pcs" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Initial Qty</label>
               <input type="number" disabled={!!initialData} value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand disabled:bg-slate-50" min="0" step="0.1" />
               {initialData && <p className="text-[10px] text-amber-600 mt-1">Use Adjustment/Stock In to change active qty.</p>}
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Par Level</label>
               <input type="number" value={formData.parLevel} onChange={e => setFormData({...formData, parLevel: Number(e.target.value)})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" min="0" step="0.1" required />
            </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Primary Supplier</label>
             <input type="text" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" required />
          </div>

          <div className="pt-4 flex w-full gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
             <button type="submit" className="flex-1 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-lg transition-colors">Save Item</button>
          </div>
        </form>
      </div>
    </div>
  );
}
