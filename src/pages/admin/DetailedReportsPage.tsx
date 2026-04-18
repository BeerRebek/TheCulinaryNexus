import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search, FileSpreadsheet, Printer, RefreshCcw } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { useCurrency } from '../../hooks/useCurrency';
import { reportsApi, kdsApi } from '../../services/api';
import { useMenuStore } from '../../store/useMenuStore';
import { useDashboardStore } from '../../store/useDashboardStore';

export default function DetailedReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'itemized';
  
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  
  const [activeCategory, setActiveCategory] = useState('All');
  
  // Real Data Streams
  const [ledger, setLedger] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { formatMoney } = useCurrency();
  const { categories: globalCategories } = useMenuStore();
  const { globalStartDate, globalEndDate } = useDashboardStore();

  const getCategoryName = (id: string) => {
    return globalCategories.find(c => c.id === id)?.name || id;
  };

  const fetchData = async () => {
      setIsLoading(true);
      try {
          // Pull financial ledger for 'itemized' tab
          const ledgerRes = await reportsApi.fetchLedger('Month', globalStartDate, globalEndDate);
          if (ledgerRes) setLedger(ledgerRes);
          
          // Pull raw orders for 'orders' tab
          const ordersRes = await kdsApi.fetchOrders(globalStartDate, globalEndDate);
          if (ordersRes) setOrders(ordersRes);
      } catch (e) { console.error("Failed to load reports", e); }
      setIsLoading(false);
  };

  useEffect(() => {
     fetchData();
  }, [globalStartDate, globalEndDate]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
    setSearchTerm('');
    setActiveCategory('All');
  };

  const uniqueCategories = useMemo(() => ['All', ...Array.from(new Set(ledger.map((r: any) => r.category)))], [ledger]);

  // Filter Data
  const filteredData = useMemo(() => {
    let rawData = activeTab === 'itemized' ? ledger : orders;
    
    return rawData.filter((row: any) => {
      if (activeTab === 'itemized' && activeCategory !== 'All' && row.category !== activeCategory) return false;

      // Full text match
      if (debouncedSearch) {
        const match = Object.values(row).some(val => 
          String(val).toLowerCase().includes(debouncedSearch.toLowerCase())
        );
        if (!match) return false;
      }
      
      return true;
    });
  }, [activeTab, debouncedSearch, activeCategory, ledger, orders]);

  // Aggregations
  const totals = useMemo(() => {
    if (activeTab === 'itemized') {
      return {
        qty: filteredData.reduce((sum, r) => sum + r.quantitySold, 0),
        gross: filteredData.reduce((sum, r) => sum + r.grossSales, 0),
        net: filteredData.reduce((sum, r) => sum + r.netSales, 0)
      };
    }
    if (activeTab === 'orders') {
      const completedData = filteredData.filter((r: any) => r.status !== 'new'); // mock condition
      return {
        volume: completedData.reduce((sum, r) => sum + (r.grandTotal || 0), 0),
        items: filteredData.reduce((sum, r) => sum + (r.items ? r.items.length : 0), 0),
      };
    }
    return {};
  }, [filteredData, activeTab]);

  const handleExportCSV = () => {
     // Implement generic CSV export
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-50">
      
      {/* Header & Controls */}
      <div className="bg-white border-b border-slate-200 p-6 shrink-0 z-10 shadow-sm relative">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-3">
              <FileSpreadsheet className="text-brand" size={28} />
              Detailed Reports {isLoading && <RefreshCcw size={18} className="animate-spin text-slate-400" />}
            </h1>
            <p className="text-sm text-slate-500 mt-1">Deep-dive analytics powered by node+sqlite aggregated ledgers.</p>
          </div>
          
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
              <Printer size={16} /> Print
            </button>
            <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 bg-brand text-white rounded-lg text-sm font-bold shadow-sm hover:bg-brand-dark transition-colors">
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1 border border-slate-200 bg-slate-100 p-1 rounded-xl">
            <button onClick={() => handleTabChange('itemized')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'itemized' ? 'bg-white shadow-sm text-brand' : 'text-slate-600 hover:text-slate-900'}`}>Itemized Sales</button>
            <button onClick={() => handleTabChange('orders')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-white shadow-sm text-brand' : 'text-slate-600 hover:text-slate-900'}`}>Raw Orders Table</button>
          </div>

          <div className="flex items-center gap-3">
             {activeTab === 'itemized' && (
               <select 
                 value={activeCategory} 
                 onChange={e => setActiveCategory(e.target.value)}
                 className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-brand"
               >
                 {uniqueCategories.map(c => <option key={c as string} value={c as string}>{c === 'All' ? 'All Categories' : getCategoryName(c as string)}</option>)}
               </select>
             )}

             <div className="relative">
               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                 type="text" 
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
                 placeholder="Search anything..."
                 className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand w-64 shadow-sm"
               />
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-6 relative">
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl flex flex-col h-full overflow-hidden">
          
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm outline outline-1 outline-slate-200">
                <tr>
                  {activeTab === 'itemized' && (
                    <>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Item Name</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Category</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Qty Sold</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Gross Sales</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Net Sales</th>
                    </>
                  )}
                  {activeTab === 'orders' && (
                    <>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Order ID</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Date/Time</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Type</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-center">Total Items</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Amount</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400 font-medium">{isLoading ? 'Fetching live data...' : 'No data recorded.'}</td>
                  </tr>
                ) : (
                  filteredData.map((row: any, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      {activeTab === 'itemized' && (
                        <>
                          <td className="p-4 text-sm font-bold text-slate-800">{row.itemName}</td>
                          <td className="p-4 text-sm"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-bold">{getCategoryName(row.category)}</span></td>
                          <td className="p-4 text-sm font-medium text-slate-700 text-right">{row.quantitySold}</td>
                          <td className="p-4 text-sm text-slate-600 text-right">{formatMoney(row.grossSales)}</td>
                          <td className="p-4 text-sm font-bold text-slate-800 text-right">{formatMoney(row.netSales)}</td>
                        </>
                      )}
                      {activeTab === 'orders' && (
                        <>
                           <td className="p-4 text-sm font-bold text-brand">{row.displayId}</td>
                           <td className="p-4 text-sm text-slate-500">{new Date(row.placedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td>
                           <td className="p-4 text-sm font-medium text-slate-700">{row.orderType}</td>
                           <td className="p-4 text-sm font-bold text-slate-700 text-center">{row.items ? row.items.length : 0}</td>
                           <td className="p-4 text-sm">
                             <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${row.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                               {row.status}
                             </span>
                           </td>
                           <td className={`p-4 text-sm font-bold text-right ${row.status === 'completed' ? 'text-slate-800' : 'text-slate-400'}`}>{formatMoney(row.grandTotal)}</td>
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-800 text-white p-4 shrink-0 flex items-center justify-between border-t border-slate-900 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
             <div className="flex items-center gap-6 text-sm">
                <span className="font-medium text-slate-300">Showing <strong className="text-white">{filteredData.length}</strong> records from Server</span>
             </div>
             
             <div className="flex items-center gap-8 font-display">
               {activeTab === 'itemized' && (
                 <>
                   <div className="flex flex-col items-end"><span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Total Qty</span><span className="font-bold text-lg">{totals.qty}</span></div>
                   <div className="flex flex-col items-end"><span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Total Gross</span><span className="font-bold text-lg">{formatMoney(totals.gross!)}</span></div>
                   <div className="flex flex-col items-end"><span className="text-[10px] text-brand uppercase font-black tracking-widest">Net Sales</span><span className="font-bold text-xl text-brand">{formatMoney(totals.net!)}</span></div>
                 </>
               )}
               {activeTab === 'orders' && (
                 <>
                   <div className="flex flex-col items-end"><span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Item Volume</span><span className="font-bold text-xl text-slate-200">{totals.items} Items</span></div>
                   <div className="flex flex-col items-end"><span className="text-[10px] text-brand uppercase font-black tracking-widest">Gross Volume</span><span className="font-bold text-xl text-brand">{formatMoney(totals.volume!)}</span></div>
                 </>
               )}
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
