import { create } from 'zustand';
import type { Table, Reservation, WaitlistParty } from '../types';
import { MOCK_TABLES } from '../data/mock';
import { tableApi, crmApi } from '../services/api';
import { persist } from 'zustand/middleware';

interface TableState {
  tables: Table[];
  waitlists: WaitlistParty[];
  reservations: Reservation[];
  isLoading: boolean;
  error: string | null;
  
  fetchTablesContent: () => Promise<void>;
  
  updateTableStatus: (id: string, status: Table['status']) => Promise<void>;
  seatGuests: (id: string, count: number) => Promise<void>;
  addTable: (name: string, capacity: number) => Promise<void>;
  editTable: (id: string, updates: Partial<Table>) => Promise<void>;
  deleteTable: (id: string) => Promise<void>;
  
  // CRM Actions
  addWaitlist: (party: Omit<WaitlistParty, 'id' | 'arrivedAt'>) => Promise<void>;
  removeWaitlist: (id: string) => Promise<void>;
  updateReservationStatus: (id: string, status: Reservation['status']) => Promise<void>;
  addReservation: (res: Omit<Reservation, 'id'>) => Promise<void>;
}

export const useTableStore = create<TableState>()(
  persist(
    (set, get) => ({
      tables: MOCK_TABLES,
      waitlists: [
        { id: 'w1', name: 'James Smith', phone: '555-0100', partySize: 2, quotedTime: 15, arrivedAt: new Date(Date.now() - 600000) },
      ],
      reservations: [
        { id: 'r1', name: 'Dr. John', phone: '555-1234', partySize: 2, time: '19:00', status: 'upcoming' },
      ],
      isLoading: false,
      error: null,

      fetchTablesContent: async () => {
         set({ isLoading: true });
         try {
           const tablesRes = await tableApi.fetchTables();
           const waitRes = await crmApi.fetchWaitlist();
           const resRes = await crmApi.fetchReservations();
           if (tablesRes) set({ tables: tablesRes });
           if (waitRes) set({ waitlists: waitRes });
           if (resRes) set({ reservations: resRes });
           set({ isLoading: false });
         } catch(e: any) { set({ error: e.message, isLoading: false }) }
      },
  
  updateTableStatus: async (id, status) => {
    // Optimistic Update
    set((state) => ({ tables: state.tables.map(t => t.id === id ? { ...t, status } : t) }));
    await tableApi.updateStatus(id, status);
  },

  seatGuests: async (id, count) => {
    const previousTables = get().tables;
    try {
      set((state) => ({ tables: state.tables.map(t => t.id === id ? { ...t, status: 'occupied', guestsCount: count } : t) }));
      await tableApi.seatGuests(id, count);
    } catch (e: any) { alert(e.message); set({ tables: previousTables }); }
  },

  addTable: async (name, capacity) => {
    const previousTables = get().tables;
    const tempId = 'temp_' + Date.now();
    const optimisticTable: Table = {
       id: tempId, name, capacity, status: 'vacant', guestsCount: 0, area: 'Main Floor'
    };
    
    try {
      set(state => ({ tables: [...state.tables, optimisticTable] }));
      const realTable = await tableApi.addTable({ name, capacity });
      if (realTable) {
         set(state => ({ tables: state.tables.map(t => t.id === tempId ? { ...realTable } : t) }));
      }
    } catch(e: any) { alert(e.message); set({ tables: previousTables }); }
  },

  editTable: async (id, updates) => {
    const previousTables = get().tables;
    try {
      set(state => ({ tables: state.tables.map(t => t.id === id ? { ...t, ...updates } : t) }));
      const realTable = await tableApi.updateTable(id, updates);
      if (realTable) {
         set(state => ({ tables: state.tables.map(t => t.id === id ? { ...realTable } : t) }));
      }
    } catch(e: any) { alert(e.message); set({ tables: previousTables }); }
  },

  deleteTable: async (id) => {
    const previousTables = get().tables;
    try {
      set(state => ({ tables: state.tables.filter(t => t.id !== id) }));
      await tableApi.removeTable(id);
    } catch(e: any) { 
       alert(e.message); 
       set({ tables: previousTables }); 
       throw e; 
    }
  },

  addWaitlist: async (party) => {
     const fallbackMock = { ...party, id: crypto.randomUUID(), arrivedAt: new Date() } as WaitlistParty;
     try {
       const res = await crmApi.addWaitlist(party);
       if (res) set((state) => ({ waitlists: [...state.waitlists, res] }));
       else set((state) => ({ waitlists: [...state.waitlists, fallbackMock] }));
     } catch (e) {
       set((state) => ({ waitlists: [...state.waitlists, fallbackMock] }));
     }
  },

  removeWaitlist: async (id) => {
    set((state) => ({ waitlists: state.waitlists.filter(w => w.id !== id) }));
    await crmApi.removeWaitlist(id);
  },

  updateReservationStatus: async (id, status) => {
    set((state) => ({ reservations: state.reservations.map(r => r.id === id ? { ...r, status } : r) }));
    await crmApi.updateReservationStatus(id, status);
  },

  addReservation: async (res) => {
     const fallbackMock = { ...res, id: crypto.randomUUID() } as Reservation;
     try {
       const apiRes = await crmApi.addReservation(res);
       if (apiRes) set((state) => ({ reservations: [...state.reservations, apiRes] }));
       else set((state) => ({ reservations: [...state.reservations, fallbackMock] }));
     } catch (e) {
       set((state) => ({ reservations: [...state.reservations, fallbackMock] }));
     }
  }
}),
    {
      name: 'table-storage',
    }
  )
);

window.addEventListener('storage', (e) => {
  if (e.key === 'table-storage') {
    useTableStore.persist.rehydrate();
  }
});
