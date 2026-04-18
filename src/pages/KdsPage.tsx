import { useEffect, useState, useMemo } from 'react';
import { Clock, ArrowLeft, LogOut, Search, Settings, Flame, Play, CheckCircle, Star, PauseCircle, Check } from 'lucide-react';
import { useKdsStore } from '../store/useKdsStore';
import type { OrderTicket } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { Link, useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  new: 'bg-red-500 text-white',
  preparing: 'bg-amber-500 text-white',
  ready: 'bg-emerald-500 text-white',
  completed: 'bg-slate-700 text-white'
};

const BORDER_COLORS = {
  new: 'border-red-500',
  preparing: 'border-amber-500',
  ready: 'border-emerald-500',
  completed: 'border-slate-500'
};

function TicketCard({ 
  ticket, 
  isFocused, 
  onClick, 
  onAction 
}: { 
  ticket: OrderTicket, 
  isFocused: boolean, 
  onClick: () => void, 
  onAction: (action: string) => void 
}) {
  const [durationSecs, setDurationSecs] = useState(0);

  useEffect(() => {
    if (ticket.status === 'completed') {
      const placed = new Date(ticket.placedAt).getTime();
      const updated = new Date(ticket.updatedAt || ticket.placedAt).getTime();
      setDurationSecs(Math.max(0, Math.floor((updated - placed) / 1000)));
      return;
    }
    const calc = () => setDurationSecs(Math.floor((new Date().getTime() - new Date(ticket.placedAt).getTime()) / 1000));
    calc();
    const intv = setInterval(calc, 1000);
    return () => clearInterval(intv);
  }, [ticket.placedAt, ticket.updatedAt, ticket.status]);

  const mins = Math.floor(durationSecs / 60);
  const secs = durationSecs % 60;
  const isWarning = mins >= 10 && ticket.status !== 'completed';
  
  // Advance status logic
  const advanceLabel = ticket.status === 'new' ? 'Start Prep' : ticket.status === 'preparing' ? 'Mark Ready' : 'Complete';

  return (
    <div 
      onClick={onClick}
      className={`
        bg-white rounded-xl flex flex-col shadow-sm cursor-pointer transition-all border-l-8 
        ${BORDER_COLORS[ticket.status]}
        ${isFocused ? 'ring-4 ring-brand ring-offset-2 scale-[1.02]' : 'hover:scale-[1.01] hover:shadow-md'}
        ${ticket.isHeld ? 'opacity-60' : ''}
        overflow-hidden
      `}
    >
      {/* Card Header */}
      <div className={`px-4 py-3 flex justify-between items-start ${STATUS_COLORS[ticket.status]} ${isWarning && !ticket.isHeld && ticket.status !== 'ready' ? 'animate-pulse' : ''}`}>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tight">{ticket.displayId}</span>
            {ticket.isPriority && <Star size={16} fill="currentColor" className="text-yellow-200" />}
          </div>
          <span className="text-xs font-medium uppercase tracking-wider opacity-80">{(ticket.orderType || 'Order').replace('-', ' ')} {ticket.tableId && `• ${ticket.tableId}`}</span>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          {ticket.status !== 'completed' && (
            <div className={`flex items-center gap-1.5 font-bold px-2 py-1 rounded bg-black/20 text-sm`}>
              <Clock size={14} /> 
              {mins}:{secs.toString().padStart(2, '0')}
            </div>
          )}
          {ticket.isHeld && (
            <span className="bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded-full uppercase font-bold flex items-center gap-1">
              <PauseCircle size={10} /> Held
            </span>
          )}
        </div>
      </div>

      {/* Ticket Body: Items */}
      <div className="p-4 flex-1 space-y-3">
        {ticket.tags && ticket.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {ticket.tags.map(tag => (
              <span key={tag} className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded border border-red-200">{tag}</span>
            ))}
          </div>
        )}

        {ticket.items.map((item, idx) => {
          // Mock Station based on category just for rendering visuals
          const stationMock = item.menuItem.type === 'non-veg' ? 'Grill' : 'Prep';
          
          return (
            <div key={idx} className="flex justify-between items-start pb-2 border-b border-slate-100 last:border-0 last:pb-0">
              <div className="flex gap-2">
                <span className="font-bold text-slate-800">{item.quantity}x</span>
                <div>
                  <p className="font-bold text-slate-700 leading-tight">{item.menuItem.name}</p>
                  {/* Mock Modifier visual */}
                  <p className="text-xs text-red-500 font-medium mt-0.5 ml-1">- No Onion</p>
                </div>
              </div>
              <span className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">{stationMock}</span>
            </div>
          )
        })}
      </div>

      {/* Action Footer / Read-Only Footer */}
      {ticket.status === 'completed' ? (
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-center items-center gap-2">
           <CheckCircle size={16} className="text-slate-400" />
           <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ticket Archived</span>
        </div>
      ) : (
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onAction('bump'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${ticket.isPriority ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
          >
            (B)ump
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onAction('hold'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${ticket.isHeld ? 'bg-slate-700 text-white hover:bg-slate-800' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
          >
            (H)old
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onAction('advance'); }}
            className="flex-[2] py-2 bg-brand hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
          >
             {advanceLabel} (C)
          </button>
        </div>
      )}
    </div>
  );
}

export default function KdsPage() {
  const { tickets, updateTicketStatus, toggleHold, togglePriority, fetchTickets } = useKdsStore();
  
  useEffect(() => {
    if (fetchTickets) fetchTickets();
  }, [fetchTickets]);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  
  const [activeStation, setActiveStation] = useState('All');
  const [activeStatus, setActiveStatus] = useState('active'); // active vs completed
  const [searchQuery, setSearchQuery] = useState('');
  
  // Real-time clock for header
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Filter Logic
  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      if (activeStatus === 'active') {
        if (t.status === 'completed') return false;
      } else {
        if (t.status !== 'completed') return false;
      }
      
      if (searchQuery && !t.displayId.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      
      return true;
    }).sort((a, b) => {
      // Sort logic: Priorities first, then chronological
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      return new Date(a.placedAt).getTime() - new Date(b.placedAt).getTime();
    });
  }, [tickets, activeStatus, searchQuery]);

  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent | any) => {
      // Don't trigger if user is typing in search or viewing historical
      if (document.activeElement?.tagName === 'INPUT' || activeStatus === 'completed') return;

      if (e.key === 'ArrowRight') {
        setFocusedIndex(prev => Math.min(prev + 1, filteredTickets.length - 1));
      } else if (e.key === 'ArrowLeft') {
        setFocusedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key.toLowerCase() === 'b' && focusedIndex >= 0) {
        togglePriority(filteredTickets[focusedIndex].id);
      } else if (e.key.toLowerCase() === 'h' && focusedIndex >= 0) {
        toggleHold(filteredTickets[focusedIndex].id);
      } else if (e.key.toLowerCase() === 'c' && focusedIndex >= 0) {
        const ticket = filteredTickets[focusedIndex];
        const next = ticket.status === 'new' ? 'preparing' : ticket.status === 'preparing' ? 'ready' : 'completed';
        updateTicketStatus(ticket.id, next as any);
        // If we just completed it, reset focus
        if (next === 'completed' && activeStatus === 'active') setFocusedIndex(-1);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex, filteredTickets, togglePriority, toggleHold, updateTicketStatus, activeStatus]);

  const handleAction = (ticket: OrderTicket, action: string) => {
    if (action === 'bump') togglePriority(ticket.id);
    if (action === 'hold') toggleHold(ticket.id);
    if (action === 'advance') {
       const next = ticket.status === 'new' ? 'preparing' : ticket.status === 'preparing' ? 'ready' : 'completed';
       updateTicketStatus(ticket.id, next as any);
    }
  };

  const stations = ['All', 'Grill', 'Fry', 'Salad', 'Expo'];

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] font-sans">
      
      {/* Top Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 text-white select-none">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center font-bold">K</div>
          <h1 className="text-lg font-bold font-display tracking-tight">QuickServe KDS</h1>
          <div className="h-6 w-px bg-slate-700 mx-2"></div>
          <p className="font-mono text-sm font-bold text-slate-300">
             {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {user?.role === 'manager' && (
             <Link to="/pos" className="bg-slate-800 hover:bg-slate-700 px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 transition-colors border border-slate-700">
               <ArrowLeft size={16} /> Back to POS
             </Link>
          )}
          {user?.role === 'admin' && (
             <div className="flex gap-2">
               <Link to="/admin" className="bg-slate-800 hover:bg-slate-700 px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 transition-colors border border-slate-700">
                 <ArrowLeft size={16} /> Admin Hub
               </Link>
               <button className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded transition-colors border border-slate-700">
                 <Settings size={20} className="text-slate-300"/>
               </button>
             </div>
          )}

          <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
            <div className="text-right">
              <p className="text-sm font-bold leading-tight">{user?.name || 'Chef'}</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase">{user?.role}</p>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-56 bg-slate-100 border-r border-slate-200 shrink-0 flex flex-col pt-6">
          <div className="px-5 mb-4">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Kitchen Sections</h2>
            <div className="space-y-1">
              {stations.map(station => (
                <button 
                  key={station}
                  onClick={() => setActiveStation(station)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeStation === station ? 'bg-brand text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                >
                  {station} Station
                </button>
              ))}
            </div>
          </div>
          
          <div className="px-5 mt-4">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Order Status</h2>
             <div className="space-y-1">
                <button 
                  onClick={() => setActiveStatus('active')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeStatus === 'active' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                >
                  Active Orders
                </button>
                <button 
                  onClick={() => setActiveStatus('completed')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeStatus === 'completed' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                >
                  Completed Log
                </button>
             </div>
          </div>
          
          <div className="mt-auto p-5 border-t border-slate-200 bg-white">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Keyboard Actions</h2>
            <ul className="text-xs font-bold text-slate-600 space-y-2">
               <li className="flex justify-between items-center"><span>Next Ticket</span><kbd className="bg-slate-100 px-1 border border-slate-200 rounded">🡒</kbd></li>
               <li className="flex justify-between items-center"><span>Toggle Bump</span><kbd className="bg-slate-100 px-1 border border-slate-200 rounded text-brand">B</kbd></li>
               <li className="flex justify-between items-center"><span>Hold Ticket</span><kbd className="bg-slate-100 px-1 border border-slate-200 rounded text-slate-800">H</kbd></li>
               <li className="flex justify-between items-center"><span>Complete Step</span><kbd className="bg-slate-100 px-1 border border-slate-200 rounded text-emerald-600">C</kbd></li>
            </ul>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col h-full bg-[#F1F5F9]">
          
          {/* Sub Header Filters */}
          <div className="h-16 px-6 flex items-center justify-between shrink-0 bg-white border-b border-slate-200 shadow-sm z-10">
            <h2 className="font-display font-bold text-xl text-slate-800">
              {activeStation} {activeStatus === 'completed' ? '- Historical' : '- Active Operations'} 
              <span className="ml-3 bg-slate-100 text-slate-600 text-sm px-2 py-0.5 rounded-full">{filteredTickets.length}</span>
            </h2>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Order ID..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-brand outline-none"
                />
              </div>
            </div>
          </div>

          {/* Grid Area */}
          <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
            {filteredTickets.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <CheckCircle size={64} className="mb-4 opacity-50 text-emerald-500" />
                 <p className="text-xl font-bold">Kitchen is clear!</p>
                 <p className="text-sm">No tickets found for current filters.</p>
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-max">
                 {filteredTickets.map((ticket, idx) => (
                   <TicketCard 
                     key={ticket.id}
                     ticket={ticket}
                     isFocused={activeStatus === 'active' && focusedIndex === idx}
                     onClick={() => activeStatus === 'active' && setFocusedIndex(idx)}
                     onAction={(action) => handleAction(ticket, action)}
                   />
                 ))}
               </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
