import { useState, useMemo, useEffect } from 'react';
import { Users, Clock, CalendarCheck, DoorOpen, Plus, UserPlus, CheckCircle2, XCircle, Trash2, ArrowRight, Edit3, PlusCircle, Minus, AlertTriangle, Save, X } from 'lucide-react';
import { useTableStore } from '../store/useTableStore';
import { useAuthStore } from '../store/useAuthStore';
import type { Table } from '../types';

export default function TablesPage() {
  const { 
    tables, waitlists, reservations, 
    updateTableStatus, seatGuests, 
    addWaitlist, removeWaitlist, updateReservationStatus, addReservation,
    addTable, editTable, deleteTable
  } = useTableStore();

  const { user } = useAuthStore();
  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';

  const [activeTab, setActiveTab] = useState<'reservations' | 'waitlist'>('reservations');
  
  // Floor Plan Edit State
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCapacity, setEditCapacity] = useState(2);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  
  // Quick Waitlist Form State
  const [isAdding, setIsAdding] = useState(false);
  const [partyName, setPartyName] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [quotedTime, setQuotedTime] = useState(15);
  const [phone, setPhone] = useState('');

  // Quick Reservation Form State
  const [isAddingRes, setIsAddingRes] = useState(false);
  const [resName, setResName] = useState('');
  const [resSize, setResSize] = useState(2);
  const [resTime, setResTime] = useState('19:00');
  const [resPhone, setResPhone] = useState('');

  // Clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const intv = setInterval(() => setNow(new Date()), 60000); // update every minute
    return () => clearInterval(intv);
  }, []);

  // Compute KPIs
  const kpis = useMemo(() => {
    const totalCapacity = tables.reduce((sum, t) => sum + t.capacity, 0);
    const totalSeated = tables.reduce((sum, t) => sum + (t.status === 'occupied' || t.status === 'billing' ? (t.guestsCount || t.capacity) : 0), 0);
    const dirtyTables = tables.filter(t => t.status === 'dirty').length;
    return {
      capacity: totalCapacity,
      seated: totalSeated,
      utilization: totalCapacity > 0 ? Math.round((totalSeated / totalCapacity) * 100) : 0,
      waitlistSize: waitlists.length,
      upcomingRes: reservations.filter(r => r.status === 'upcoming').length,
      dirtyTables
    };
  }, [tables, waitlists, reservations]);

  // Actions
  const handleTableClick = (t: Table) => {
    if (isEditingMode) {
      setEditingTableId(t.id);
      setEditName(t.name);
      setEditCapacity(t.capacity);
      setDeleteConfirmId(null);
      setDeleteError(null);
      return;
    }

    if (t.status === 'vacant') {
      seatGuests(t.id, t.capacity); // Quick seat max capacity
    } else if (t.status === 'occupied' || t.status === 'billing') {
      updateTableStatus(t.id, 'dirty');
    } else if (t.status === 'dirty') {
      updateTableStatus(t.id, 'vacant');
    }
  };

  const toggleEditMode = () => {
    if (!isEditingMode) {
       const occupiedFound = tables.some(t => t.status === 'occupied' || t.status === 'billing');
       if (occupiedFound && !confirm("Some tables are occupied. You cannot delete them until closed. Continue?")) return;
    }
    setIsEditingMode(!isEditingMode);
    setEditingTableId(null);
  };

  const handleAddTable = async () => {
    // Generate next table name conceptually
    const nextNum = tables.length + 1;
    await addTable(`T${nextNum}`, 4);
  };

  const saveTableEdit = async () => {
    if (!editingTableId) return;
    try {
      await editTable(editingTableId, { name: editName, capacity: editCapacity });
      setEditingTableId(null);
    } catch (e: any) {}
  };

  const triggerDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirmId !== id) {
       setDeleteConfirmId(id);
       setDeleteError(null);
       return;
    }
    // Perform delete
    try {
      await deleteTable(id);
      setEditingTableId(null);
    } catch (err: any) {
      setDeleteError("Table has an active order. Close it first.");
      setDeleteConfirmId(null);
    }
  };

  const handleAddWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyName) return;
    addWaitlist({ name: partyName, partySize, quotedTime, phone });
    setPartyName(''); setPartySize(2); setQuotedTime(15); setPhone('');
    setIsAdding(false);
  };

  const handleAddReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName) return;
    addReservation({ name: resName, partySize: resSize, time: resTime, phone: resPhone, status: 'upcoming' });
    setResName(''); setResSize(2); setResTime('19:00'); setResPhone('');
    setIsAddingRes(false);
  };

  const handleSeatWaitlist = (id: string, partySize: number) => {
    // Find first vacant table that fits
    const targetTable = tables.find(t => t.status === 'vacant' && t.capacity >= partySize) || tables.find(t => t.status === 'vacant');
    if (targetTable) {
      seatGuests(targetTable.id, partySize);
      removeWaitlist(id);
    } else {
      alert("No vacant tables available to seat this party!");
    }
  };

  const handleReservationAction = (id: string, currentStatus: string) => {
    if (currentStatus === 'upcoming') {
       updateReservationStatus(id, 'arrived');
    } else if (currentStatus === 'arrived') {
       const reservation = reservations.find(r => r.id === id);
       if (reservation) {
         const targetTable = tables.find(t => t.status === 'vacant' && t.capacity >= reservation.partySize) || tables.find(t => t.status === 'vacant');
         if (targetTable) {
           seatGuests(targetTable.id, reservation.partySize);
           updateReservationStatus(id, 'seated');
         } else {
           alert("No vacant tables available to seat this reservation!");
         }
       }
    }
  };

  // Rendering Helpers
  const getTableStyle = (status: string) => {
    switch (status) {
      case 'vacant': return 'bg-white border-slate-200 hover:border-slate-400 hover:shadow-md';
      case 'occupied': return 'bg-brand/10 border-brand ring-1 ring-brand';
      case 'billing': return 'bg-amber-100 border-amber-400';
      case 'dirty': return 'bg-slate-200 border-slate-400 opacity-60';
      default: return 'bg-white border-slate-200';
    }
  };

  const getTableBadge = (status: string) => {
    switch (status) {
      case 'occupied': return <span className="bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-sm">Occupied</span>;
      case 'billing': return <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-sm">Billing</span>;
      case 'dirty': return <span className="bg-slate-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-sm">Dirty</span>;
      default: return null;
    }
  };

  const getCapacityColor = (cap: number) => {
    if (cap <= 2) return 'bg-blue-100 text-blue-700';
    if (cap <= 6) return 'bg-emerald-100 text-emerald-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <div className="flex w-full h-full bg-slate-100 overflow-hidden font-sans">
      
      {/* LEFT ZONE: Floor Plan & KPIs (70%) */}
      <div className="flex-1 flex flex-col pt-6 px-8 h-full overflow-hidden">
        
        {/* KPI Banner */}
        <div className="flex gap-4 shrink-0 mb-6">
          <div className="flex-1 bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Users size={20} /></div>
               <div>
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Utilization</p>
                 <p className="text-2xl font-black text-slate-800">{kpis.utilization}% <span className="text-sm font-medium text-slate-400 ml-1">({kpis.seated}/{kpis.capacity})</span></p>
               </div>
             </div>
             {kpis.utilization > 80 && <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>}
          </div>

          <div className="flex-[0.8] bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-brand-light flex items-center justify-center text-brand"><Clock size={20} /></div>
             <div>
               <p className="text-xs font-bold text-brand uppercase tracking-wider">Waitlist</p>
               <p className="text-2xl font-black text-slate-800">{kpis.waitlistSize} <span className="text-sm font-medium text-slate-400 ml-1">Parties</span></p>
             </div>
          </div>

          <div className="flex-[0.8] bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><CalendarCheck size={20} /></div>
             <div>
               <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Upcoming Res</p>
               <p className="text-2xl font-black text-slate-800">{kpis.upcomingRes}</p>
             </div>
          </div>
          
          <div className="flex-[0.8] bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"><DoorOpen size={20} /></div>
             <div>
               <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dirty Tables</p>
               <p className="text-2xl font-black text-slate-800">{kpis.dirtyTables}</p>
             </div>
          </div>
        </div>

        {/* Floor Plan Header */}
        {isEditingMode && (
          <div className="bg-amber-500 text-white px-4 py-2 mb-4 rounded-lg font-bold text-sm flex items-center gap-2 shadow-sm animate-in slide-in-from-top-4">
             <AlertTriangle size={16} /> Edit Mode Active: Floor plan modifications open.
          </div>
        )}
        <div className="flex justify-between items-end mb-4 shrink-0">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-800">Main Dining Floor</h2>
            <p className="text-sm text-slate-500 mt-1">Tap a table to {isEditingMode ? 'edit structural details.' : 'update status or assign guests.'}</p>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Legend */}
            <div className="flex gap-4 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full border-2 border-slate-300 bg-white"></div> Vacant</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-brand"></div> Occupied</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-amber-400"></div> Billing</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-slate-400"></div> Dirty</span>
            </div>

            {isAdminOrManager && (
              <button onClick={toggleEditMode} className={`flex items-center gap-2 px-4 py-2 font-bold text-sm rounded-lg transition-colors border shadow-sm ${isEditingMode ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300'}`}>
                {isEditingMode ? <X size={16} /> : <Edit3 size={16} />} 
                {isEditingMode ? 'Close Editor' : 'Edit Floor Plan'}
              </button>
            )}
          </div>
        </div>

        {/* The Grid Canvas */}
        <div className={`flex-1 overflow-y-auto pb-8 scrollbar-hide rounded-xl ${isEditingMode ? 'border-2 border-dashed border-amber-300 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(251,191,36,0.05)_10px,rgba(251,191,36,0.05)_20px)] p-4 relative' : ''}`}>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 auto-rows-max">
            {tables.map(table => (
              <div 
                key={table.id}
                onClick={() => handleTableClick(table)}
                className={`flex flex-col justify-between h-36 rounded-2xl p-5 border-2 transition-all relative overflow-hidden group ${isEditingMode ? 'cursor-text hover:border-amber-400 bg-white border-slate-300' : 'cursor-pointer ' + getTableStyle(table.status)}`}
              >
                {/* INLINE EDIT FORM */}
                {isEditingMode && editingTableId === table.id ? (
                  <div className="absolute inset-0 z-10 bg-white border-2 border-amber-500 rounded-xl p-3 flex flex-col shadow-xl cursor-default" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-2">
                       <input autoFocus type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-16 font-display font-bold text-lg border-b border-amber-300 focus:outline-none" />
                       <button onClick={() => setEditingTableId(null)} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
                    </div>

                    <div className="flex items-center justify-between mb-3 bg-slate-50 rounded-lg p-1">
                       <button onClick={() => setEditCapacity(Math.max(1, editCapacity - 1))} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-brand"><Minus size={14}/></button>
                       <span className="text-sm font-bold">{editCapacity}</span>
                       <button onClick={() => setEditCapacity(Math.min(50, editCapacity + 1))} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-brand"><Plus size={14}/></button>
                    </div>

                    <div className="flex gap-2 mt-auto">
                       {deleteConfirmId === table.id ? (
                         <button onClick={(e) => triggerDelete(table.id, e)} className="flex-1 bg-red-500 text-white rounded text-xs font-bold py-1 hover:bg-red-600">Yes, Delete?</button>
                       ) : (
                         <button onClick={(e) => triggerDelete(table.id, e)} className="p-1 px-2 bg-red-50 text-red-500 rounded hover:bg-red-100"><Trash2 size={14}/></button>
                       )}
                       <button onClick={saveTableEdit} className="flex-[3] bg-brand text-white rounded text-xs font-bold py-1 flex justify-center items-center gap-1 hover:bg-brand-dark"><Save size={12}/> Save</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start">
                      <h3 className="text-2xl font-display font-bold text-slate-800">{table.name}</h3>
                      {getTableBadge(table.status)}
                    </div>
                    
                    <div className="mt-auto flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{table.status === 'vacant' ? 'Capacity' : 'Seated'}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-base font-bold ${table.status !== 'vacant' ? 'text-brand' : 'text-slate-700'}`}>
                            {table.status !== 'vacant' && table.status !== 'dirty' ? `${table.guestsCount || table.capacity}/${table.capacity}` : `${table.capacity} Seats`}
                          </span>
                          {isEditingMode && <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${getCapacityColor(table.capacity)}`}>C-{table.capacity}</span>}
                        </div>
                      </div>
                      {!isEditingMode && table.status === 'vacant' && (
                         <div className="text-xs font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">Quick Seat</div>
                      )}
                      {isEditingMode && (
                        <div className="text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity"><Edit3 size={16}/></div>
                      )}
                    </div>

                    {isEditingMode && deleteError && deleteConfirmId === table.id && (
                       <div className="absolute top-1 left-2 right-2 bg-red-500 text-white text-[9px] font-bold py-0.5 px-1 rounded shadow-md truncate pointer-events-none z-20">
                         {deleteError}
                       </div>
                    )}
                  </>
                )}
              </div>
            ))}

            {/* Phantom Add Card */}
            {isEditingMode && (
              <div 
                onClick={handleAddTable}
                className="flex flex-col justify-center items-center h-36 rounded-2xl border-2 border-dashed border-slate-300 text-slate-400 hover:text-brand hover:border-brand hover:bg-brand/5 cursor-pointer transition-all"
              >
                 <PlusCircle size={32} className="mb-2" />
                 <span className="font-bold text-sm">Add Table</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Host Stand CRM (30%) */}
      <div className="w-96 bg-white border-l border-slate-200 flex flex-col shrink-0 relative z-10 shadow-[-4px_0_20px_-5px_rgba(0,0,0,0.05)]">
         
         <div className="p-6 border-b border-slate-100 shrink-0">
           <h2 className="text-xl font-display font-bold text-slate-800 mb-1 flex items-center gap-2">Host Stand CMS</h2>
           <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
         </div>

         {/* Tabs */}
         <div className="px-6 pt-4 border-b border-slate-200 flex gap-6 shrink-0 font-bold text-sm">
           <button 
             onClick={() => setActiveTab('reservations')}
             className={`pb-3 border-b-2 transition-colors ${activeTab === 'reservations' ? 'border-brand text-brand' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
             Reservations ({kpis.upcomingRes})
           </button>
           <button 
             onClick={() => setActiveTab('waitlist')}
             className={`pb-3 border-b-2 transition-colors ${activeTab === 'waitlist' ? 'border-brand text-brand' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
             Live Waitlist ({kpis.waitlistSize})
           </button>
         </div>

         {/* Tab Content */}
         <div className="flex-1 overflow-y-auto bg-slate-50 relative">
            
            {activeTab === 'reservations' && (
              <div className="p-4 flex flex-col h-full">
                 <div className="flex-1 space-y-3 mb-4">
                   {reservations.filter(r => r.status !== 'cancelled' && r.status !== 'no-show').sort((a,b) => a.time.localeCompare(b.time)).map(res => (
                     <div key={res.id} className={`bg-white border rounded-xl p-4 shadow-sm transition-opacity ${res.status === 'seated' ? 'opacity-50 border-slate-200' : 'border-brand/20'}`}>
                       <div className="flex justify-between items-start mb-2">
                         <div>
                           <p className="font-bold text-slate-800 text-lg">{res.name}</p>
                           <p className="text-xs font-bold text-slate-500">{res.phone}</p>
                         </div>
                         <div className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-black tracking-wider">{res.time}</div>
                       </div>
                       <div className="flex justify-between items-end mt-4">
                         <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"><Users size={14} className="text-slate-400"/> Party of {res.partySize}</span>
                         
                         {res.status !== 'seated' && (
                           <div className="flex gap-2">
                             {res.status === 'upcoming' && (
                               <button onClick={() => handleReservationAction(res.id, res.status)} className="text-xs font-bold px-3 py-1.5 bg-brand/10 text-brand rounded hover:bg-brand hover:text-white transition-colors">Mark Arrived</button>
                             )}
                             {res.status === 'arrived' && (
                               <button onClick={() => handleReservationAction(res.id, res.status)} className="text-xs font-bold px-3 py-1.5 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition-colors shadow-sm flex items-center gap-1">Seat <CheckCircle2 size={12}/></button>
                             )}
                           </div>
                         )}
                         {res.status === 'seated' && <span className="text-xs font-black text-emerald-500 uppercase tracking-widest">Seated</span>}
                       </div>
                     </div>
                   ))}
                   {reservations.filter(r => r.status !== 'cancelled' && r.status !== 'no-show').length === 0 && !isAddingRes && (
                     <div className="p-8 text-center text-slate-400 font-medium">No upcoming reservations.</div>
                   )}
                 </div>

                 {/* Add Reservation Form */}
                 {isAddingRes ? (
                  <form onSubmit={handleAddReservation} className="bg-white p-4 rounded-xl shadow-lg border border-slate-200 shrink-0 mb-4 animate-in slide-in-from-bottom-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider">New Reservation</h4>
                      <button type="button" onClick={() => setIsAddingRes(false)} className="text-slate-400 hover:text-slate-600"><XCircle size={18}/></button>
                    </div>
                    <input autoFocus required type="text" placeholder="Guest Name" value={resName} onChange={e => setResName(e.target.value)} className="w-full mb-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                    <input type="text" placeholder="Phone Number (Optional)" value={resPhone} onChange={e => setResPhone(e.target.value)} className="w-full mb-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                    <div className="flex gap-3 mb-4">
                      <div className="flex-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Size</label>
                        <input required type="number" min="1" value={resSize} onChange={e => setResSize(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Time</label>
                        <input required type="time" value={resTime} onChange={e => setResTime(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-2 bg-brand text-white rounded font-bold text-sm hover:bg-brand-dark transition-colors">Book Table</button>
                  </form>
                 ) : (
                  <button onClick={() => setIsAddingRes(true)} className="w-full py-3 bg-slate-800 text-white rounded-xl shadow-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-700 transition-transform active:scale-95 shrink-0 mt-auto mb-4">
                     <Plus size={18} /> Book Reservation
                  </button>
                 )}
              </div>
            )}

            {activeTab === 'waitlist' && (
              <div className="p-4 flex flex-col h-full">
                {/* Waitlist List */}
                <div className="flex-1 space-y-3 mb-4">
                  {waitlists.map((party, idx) => {
                    const elapsedMins = Math.floor((now.getTime() - new Date(party.arrivedAt).getTime()) / 60000);
                    const overQuoted = elapsedMins > party.quotedTime;

                    return (
                      <div key={party.id} className={`bg-white border rounded-xl p-4 shadow-sm relative overflow-hidden ${overQuoted ? 'border-red-300' : 'border-slate-200'}`}>
                        {overQuoted && <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>}
                        
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-black text-slate-500">{idx + 1}</div>
                            <h4 className="font-bold text-slate-800">{party.name}</h4>
                          </div>
                          <span className={`text-xs font-black ${overQuoted ? 'text-red-500 animate-pulse' : 'text-amber-500'}`}>{elapsedMins}m / {party.quotedTime}m</span>
                        </div>
                        
                        <div className="flex justify-between items-end mt-4">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"><Users size={14} className="text-slate-400"/> Party of {party.partySize}</span>
                          <div className="flex gap-2">
                            <button onClick={() => removeWaitlist(party.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button>
                            <button onClick={() => handleSeatWaitlist(party.id, party.partySize)} className="text-xs font-bold px-3 py-1.5 bg-brand text-white rounded hover:bg-brand-dark transition-colors shadow-sm flex items-center gap-1">Seat <ArrowRight size={12}/></button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  {waitlists.length === 0 && !isAdding && (
                     <div className="flex flex-col justify-center items-center h-40 text-slate-400">
                        <Users size={32} className="mb-2 opacity-50" />
                        <p className="font-medium text-sm">Waitlist is clear.</p>
                     </div>
                  )}
                </div>

                {/* Add Form */}
                {isAdding ? (
                  <form onSubmit={handleAddWaitlist} className="bg-white p-4 rounded-xl shadow-lg border border-slate-200 shrink-0 mb-4 animate-in slide-in-from-bottom-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider">New Walk-In</h4>
                      <button type="button" onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600"><XCircle size={18}/></button>
                    </div>
                    <input autoFocus required type="text" placeholder="Party Name" value={partyName} onChange={e => setPartyName(e.target.value)} className="w-full mb-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                    <div className="flex gap-3 mb-4">
                      <div className="flex-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Size</label>
                        <input required type="number" min="1" value={partySize} onChange={e => setPartySize(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Quote (min)</label>
                        <input required type="number" min="0" step="5" value={quotedTime} onChange={e => setQuotedTime(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-brand text-sm font-medium" />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-2 bg-brand text-white rounded font-bold text-sm hover:bg-brand-dark transition-colors">Add to List</button>
                  </form>
                ) : (
                  <button onClick={() => setIsAdding(true)} className="w-full py-3 bg-slate-800 text-white rounded-xl shadow-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-700 transition-transform active:scale-95 shrink-0 mt-auto mb-4">
                     <UserPlus size={18} /> Add to Waitlist
                  </button>
                )}
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
