import { useInventoryStore } from '../../store/useInventoryStore';
import { Search, Filter, Calendar, MapPin, Tag, Archive, Users, SortDesc } from 'lucide-react';

export default function InventoryFilters() {
  const { filters, setFilters } = useInventoryStore();

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center">
      
      {/* Search Bar */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input 
          type="text" 
          placeholder="Search items by name or SKU..." 
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all"
        />
      </div>

      {/* Selectors Group */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
          <Tag size={14} className="text-slate-400" />
          <select value={filters.category} onChange={(e) => setFilters({ category: e.target.value })} className="bg-transparent outline-none cursor-pointer">
            <option value="All">All Categories</option>
            <option value="Dairy">Dairy</option>
            <option value="Produce">Produce</option>
            <option value="Meat">Meat</option>
            <option value="Bakery">Bakery</option>
            <option value="Pantry">Pantry</option>
          </select>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
          <Archive size={14} className="text-slate-400" />
          <select value={filters.status} onChange={(e) => setFilters({ status: e.target.value })} className="bg-transparent outline-none cursor-pointer">
            <option value="All">All Status</option>
            <option value="OK">OK</option>
            <option value="Low">Low Stock</option>
            <option value="Out">Out of Stock</option>
          </select>
        </div>

        {/* Supplier */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
          <Users size={14} className="text-slate-400" />
          <select value={filters.supplier} onChange={(e) => setFilters({ supplier: e.target.value })} className="bg-transparent outline-none cursor-pointer">
            <option value="All">All Suppliers</option>
            <option value="Local Dairy Co">Local Dairy Co</option>
            <option value="Sysco Foods">Sysco Foods</option>
            <option value="Fresh Meats Ltd">Fresh Meats Ltd</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
          <SortDesc size={14} className="text-slate-400" />
          <select value={filters.sortBy} onChange={(e) => setFilters({ sortBy: e.target.value })} className="bg-transparent outline-none cursor-pointer">
            <option value="Name">Sort: Name (A-Z)</option>
            <option value="Stock Value">Sort: Highest Value</option>
            <option value="Days of Stock">Sort: Lowest Days Left</option>
          </select>
        </div>

      </div>
    </div>
  );
}
