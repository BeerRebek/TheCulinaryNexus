import { useState, useMemo, useEffect } from 'react';
import type { OrderTicket } from '../../types';
import { FileText, Eye, CheckCircle2, Clock, X } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useDashboardStore } from '../../store/useDashboardStore';
import { kdsApi } from '../../services/api';

export default function OrdersDashboardPage() {
  const [filter, setFilter] = useState<'All' | 'Active' | 'Completed'>('All');
  const [selectedOrder, setSelectedOrder] = useState<OrderTicket | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  
  const { formatMoney } = useCurrency();
  const { settings } = useSettingsStore();
  const { globalStartDate, globalEndDate } = useDashboardStore();

  useEffect(() => {
     kdsApi.fetchOrders(globalStartDate, globalEndDate).then(ret => {
        if (ret) setTickets(ret);
     });
  }, [globalStartDate, globalEndDate]);

  // Derive stats
  const activeCount = tickets.filter(t => t.status !== 'completed').length;
  const completedCount = tickets.filter(t => t.status === 'completed').length;
  const totalRevenue = tickets.filter(t => t.status === 'completed').reduce((acc, t) => {
    const sub = t.items.reduce((sum, i) => sum + (i.menuItem.price * i.quantity), 0);
    return acc + sub + (sub * (settings.taxRate / 100)); // dynamic tax
  }, 0);

  // Filter list
  const displayTickets = useMemo(() => {
    let list = [...tickets].sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
    if (filter === 'Active') list = list.filter(t => t.status !== 'completed');
    if (filter === 'Completed') list = list.filter(t => t.status === 'completed');
    return list;
  }, [tickets, filter]);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'new': return <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">New</span>;
      case 'preparing': return <span className="bg-amber-100 text-amber-700 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">Preparing</span>;
      case 'ready': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">Ready</span>;
      case 'completed': return <span className="bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">Completed</span>;
      default: return null;
    }
  };

  const calculateTotal = (items: any[]) => {
    const sub = items.reduce((sum, i) => sum + (i.menuItem.price * i.quantity), 0);
    return sub + (sub * (settings.taxRate / 100));
  };

  return (
    <div className="flex w-full h-full"> 
      <div className="flex-1 flex flex-col p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto">
        <h1 className="text-2xl font-bold font-display text-slate-800 mb-6">Orders Ledger</h1>

        {/* Global KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-3 mb-2 text-slate-500"><FileText size={18}/> <h3 className="font-bold text-sm uppercase tracking-wider">Total Orders</h3></div>
             <p className="text-3xl font-display font-bold text-slate-800">{tickets.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-3 mb-2 text-amber-500"><Clock size={18}/> <h3 className="font-bold text-sm uppercase tracking-wider">Active Pending</h3></div>
             <p className="text-3xl font-display font-bold text-slate-800">{activeCount}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-3 mb-2 text-emerald-500"><CheckCircle2 size={18}/> <h3 className="font-bold text-sm uppercase tracking-wider">Completed Value</h3></div>
             <p className="text-3xl font-display font-bold text-slate-800">{formatMoney(totalRevenue)}</p>
          </div>
        </div>

        {/* Orders Table Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
             <h2 className="text-lg font-bold text-slate-800">Recent Transactions</h2>
             <div className="flex bg-slate-200/50 p-1 rounded-xl">
               {['All', 'Active', 'Completed'].map(f => (
                 <button key={f} onClick={() => setFilter(f as any)} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === f ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}>
                   {f}
                 </button>
               ))}
             </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Items</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayTickets.map(ticket => (
                  <tr key={ticket.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-800">{ticket.displayId}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-medium">
                      {ticket.placedAt ? new Date(ticket.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Unknown'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-sm text-slate-700 capitalize">{ticket.orderType}</span>
                      {ticket.tableId && <span className="text-xs text-slate-400 ml-2">({ticket.tableId})</span>}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{ticket.items.length} items</td>
                    <td className="px-6 py-4 font-bold text-brand">{formatMoney(calculateTotal(ticket.items))}</td>
                    <td className="px-6 py-4">{getStatusBadge(ticket.status)}</td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => setSelectedOrder(ticket)} className="text-slate-400 hover:text-brand transition-colors p-2 rounded-lg hover:bg-brand/10">
                         <Eye size={18} />
                       </button>
                    </td>
                  </tr>
                ))}
                {displayTickets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400 font-medium">
                      No orders found matching the filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Slide-out Detail View */}
      {selectedOrder && (
        <div className="w-[400px] border-l border-slate-200 bg-white shadow-[-10px_0_30px_rgba(0,0,0,0.05)] flex flex-col z-10 shrink-0 animate-in slide-in-from-right duration-200">
           <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-800">{selectedOrder.displayId}</h2>
                <p className="text-sm text-slate-500 font-medium mt-1">{selectedOrder.placedAt ? new Date(selectedOrder.placedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-700 p-1"><X size={20}/></button>
           </div>
           
           <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                 {getStatusBadge(selectedOrder.status)}
              </div>
              
              {/* Admin status override */}
              {selectedOrder.status !== 'completed' && (
                <button 
                  onClick={async () => {
                    await kdsApi.updateOrderStatus(selectedOrder.id, 'completed');
                    setTickets(tickets.map(t => t.id === selectedOrder.id ? {...t, status: 'completed'} : t));
                    setSelectedOrder({...selectedOrder, status: 'completed'}); // local visual patch immediately
                  }}
                  className="bg-brand text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm hover:bg-brand-dark transition-colors"
                >
                  Mark Completed
                </button>
              )}
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Itemized Receipt</h3>
              {selectedOrder.items.map(cartItem => (
                <div key={cartItem.id} className="flex justify-between items-start">
                   <div>
                     <div className="flex items-center gap-2">
                       <span className="font-bold text-slate-700">{cartItem.quantity}x</span>
                       <span className="font-semibold text-slate-800">{cartItem.menuItem.name}</span>
                     </div>
                     {cartItem.notes && <p className="text-xs text-slate-500 mt-1 italic pl-6">{cartItem.notes}</p>}
                   </div>
                   <span className="font-bold text-slate-600">{formatMoney(cartItem.menuItem.price * cartItem.quantity)}</span>
                </div>
              ))}
           </div>

           <div className="p-6 bg-slate-50 border-t border-slate-200">
              <div className="flex justify-between items-center mb-2 text-slate-500 font-medium">
                <span>Subtotal</span>
                <span>{formatMoney(calculateTotal(selectedOrder.items) / (1 + (settings.taxRate / 100)))}</span>
              </div>
              <div className="flex justify-between items-center mb-4 text-slate-500 font-medium">
                <span>Tax ({settings.taxRate}%)</span>
                <span>{formatMoney(calculateTotal(selectedOrder.items) - (calculateTotal(selectedOrder.items) / (1 + (settings.taxRate / 100))))}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-slate-300 font-bold text-xl text-slate-800">
                <span>Total</span>
                <span className="text-brand">{formatMoney(calculateTotal(selectedOrder.items))}</span>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}
