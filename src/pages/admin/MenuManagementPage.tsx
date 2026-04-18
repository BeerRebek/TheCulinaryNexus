import { useState } from 'react';
import { useMenuStore } from '../../store/useMenuStore';
import { Edit2, Trash2, Plus, X, Layers } from 'lucide-react';
import type { MenuItem } from '../../types';
import { useCurrency } from '../../hooks/useCurrency';

export default function MenuManagementPage() {
  const { items, categories, addItem, updateItem, deleteItem, addCategory, deleteCategory } = useMenuStore();
  const { formatMoney, symbol } = useCurrency();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const [newCatName, setNewCatName] = useState('');

  // Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Form State
  const [formData, setFormData] = useState<Partial<MenuItem>>({
    name: '',
    price: 0,
    categoryId: 'c2',
    isAvailable: true,
    type: 'veg'
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({ name: '', price: 0, categoryId: categories.find(c => c.id !== 'c1')?.id || '', isAvailable: true, type: 'veg' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || formData.price === undefined || !formData.categoryId) {
      alert("Name, Price, and Category are required.");
      return;
    }

    if (editingItem) {
      updateItem(editingItem.id, formData);
    } else {
      addItem(formData as Omit<MenuItem, 'id'>);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      deleteItem(id);
    }
  };

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      addCategory(newCatName.trim());
      setNewCatName('');
    }
  };

  const handleDeleteCategory = (id: string) => {
    if (window.confirm('Delete category? Items in this category will be moved to another category.')) {
      deleteCategory(id);
    }
  }

  // Derive Filtered Data
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || item.categoryId === filterCategory;
    const matchesStatus = filterStatus === 'All' || (filterStatus === 'Active' ? item.isAvailable : !item.isAvailable);
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="w-full flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 relative">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-slate-100 shrink-0">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-800">Menu & Categories</h2>
          <p className="text-sm text-slate-500">Manage digital menu, pricing, and availability</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setIsCategoryModalOpen(true)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 items-center flex gap-2 px-4 py-2 font-bold rounded-lg transition-colors shadow-sm">
            <Layers size={18} /> Manage Categories
          </button>
          <button onClick={handleOpenAdd} className="bg-brand hover:bg-brand-dark text-white items-center flex gap-2 px-4 py-2 font-bold rounded-lg transition-colors shadow-sm">
            <Plus size={18} /> Add New Item
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex gap-4 shrink-0 items-center">
        <input 
          type="text" 
          placeholder="Search item name or ID..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 w-64 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand shadow-sm text-sm" 
        />
        <select 
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 shadow-sm text-sm bg-white focus:outline-none"
        >
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <select 
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 shadow-sm text-sm bg-white focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active Only</option>
          <option value="Disabled">Disabled Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 text-sm font-bold uppercase tracking-wider sticky top-0">
              <th className="px-6 py-4">Item Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4 text-right">Price</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-800">{item.name}</div>
                  <div className="text-xs text-slate-500 mt-1">ID: {item.id.toUpperCase()}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md text-xs font-bold">
                    {categories.find(c => c.id === item.categoryId)?.name || item.categoryId}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${item.type === 'veg' ? 'bg-status-ready/20 text-status-ready' : 'bg-status-delayed/20 text-status-delayed'}`}>
                    {item.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-bold text-slate-800 font-display">
                  {formatMoney(item.price)}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => updateItem(item.id, { isAvailable: !item.isAvailable })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${item.isAvailable ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
                  >
                    {item.isAvailable ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="px-6 py-4 flex justify-end gap-3 text-slate-400">
                  <button onClick={() => handleOpenEdit(item)} className="hover:text-brand transition-colors"><Edit2 size={18} /></button>
                  <button onClick={() => handleDelete(item.id)} className="hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  {items.length === 0 ? "No menu items exist yet." : "No items perfectly match your search filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Categories Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden max-h-[80vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800">Manage Categories</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 border-b border-slate-100 flex gap-2">
               <input 
                  type="text" 
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand outline-none"
                  placeholder="New Category Name"
                />
                <button onClick={handleAddCategory} className="px-4 py-2 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-700">Add</button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {categories.map(cat => (
                <div key={cat.id} className="flex justify-between items-center p-4 hover:bg-slate-50 rounded-lg">
                  <span className="font-bold text-slate-700">{cat.name}</span>
                  {cat.id !== 'c1' && (
                    <button onClick={() => handleDeleteCategory(cat.id)} className="text-slate-400 hover:text-red-500">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800">{editingItem ? 'Edit Item' : 'New Menu Item'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Item Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand outline-none"
                  placeholder="e.g. Classic Cheeseburger"
                />
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-1">Price ({symbol})</label>
                  <input 
                    type="number" 
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
                  <select 
                    value={formData.categoryId}
                    onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-brand outline-none"
                  >
                    {categories.map(c => c.id !== 'c1' && <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-1">Diet Type</label>
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as 'veg' | 'non-veg' })}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-brand outline-none"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                  </select>
                </div>
                <div className="flex-1 flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.isAvailable}
                      onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                      className="w-5 h-5 text-brand rounded focus:ring-brand accent-brand"
                    />
                    <span className="font-bold text-slate-700 text-sm">Is Available</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg font-bold text-slate-600 hover:bg-slate-200 transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} className="px-6 py-2 rounded-lg font-bold text-white bg-brand hover:bg-brand-dark shadow-sm overflow-hidden transition-colors">
                {editingItem ? 'Save Changes' : 'Create Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
