import { create } from 'zustand';
import type { CartItem, OrderTicket, TicketStatus } from '../types';
import { kdsApi } from '../services/api';
import { persist } from 'zustand/middleware';

interface KdsState {
  tickets: OrderTicket[];
  isLoading: boolean;
  error: string | null;
  
  fetchTickets: () => Promise<void>;
  dispatchTicket: (items: CartItem[], orderType: 'dine-in' | 'takeaway', tableId?: string, totals?: any) => Promise<void>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  toggleHold: (ticketId: string) => Promise<void>;
  togglePriority: (ticketId: string) => Promise<void>;
}

export const useKdsStore = create<KdsState>()(
  persist(
    (set, get) => ({
      tickets: [],
      isLoading: false,
      error: null,

      fetchTickets: async () => {
         set({ isLoading: true });
         try {
           const res = await kdsApi.fetchOrders();
           if (res) set({ tickets: res, isLoading: false });
           else set({ isLoading: false });
         } catch(e: any) { set({ error: e.message, isLoading: false }) }
      },
  
  dispatchTicket: async (items, orderType, tableId, totals = { subtotal: 0, taxTotal: 0, grandTotal: 0 }) => {
    const payload = {
        items: items.map(item => ({ ...item })),
        orderType,
        tableId,
        isHeld: false,
        isPriority: Math.random() > 0.8,
        ...totals
    };

    const mockFallback: OrderTicket = {
      id: crypto.randomUUID(),
      displayId: `TKT-${Math.floor(Math.random() * 900) + 100}`,
      orderType,
      tableId,
      status: 'new',
      items: items.map(item => ({ ...item })),
      placedAt: new Date(),
      updatedAt: new Date(),
      isHeld: payload.isHeld,
      isPriority: payload.isPriority,
      tags: Math.random() > 0.7 ? ['VIP', 'Hot'] : []
    };

    try {
        const res = await kdsApi.createOrder(payload);
        if (res) {
            // Need to ensure placedAt/updatedAt are Date objects for local render
            res.placedAt = new Date(res.placedAt);
            res.updatedAt = new Date(res.updatedAt);
            set(state => ({ tickets: [res, ...state.tickets] }));
        } else {
            set(state => ({ tickets: [mockFallback, ...state.tickets] }));
        }
    } catch(e) {
        set(state => ({ tickets: [mockFallback, ...state.tickets] }));
    }
  },
  
  updateTicketStatus: async (ticketId, status) => {
    // Optimistic Update
    set((state) => ({
      tickets: state.tickets.map(t => 
        t.id === ticketId ? { ...t, status, updatedAt: new Date(), isHeld: false } : t
      )
    }));
    await kdsApi.updateOrderStatus(ticketId, status);
  },

  toggleHold: async (ticketId) => {
    const ticket = get().tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    const newHold = !ticket.isHeld;

    set((state) => ({
      tickets: state.tickets.map(t => t.id === ticketId ? { ...t, isHeld: newHold, updatedAt: new Date() } : t)
    }));
    await kdsApi.toggleHold(ticketId, newHold);
  },

  togglePriority: async (ticketId) => {
    const ticket = get().tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    const newPriority = !ticket.isPriority;

    set((state) => ({
      tickets: state.tickets.map(t => t.id === ticketId ? { ...t, isPriority: newPriority, updatedAt: new Date() } : t)
    }));
    await kdsApi.togglePriority(ticketId, newPriority);
  }
}),
    {
      name: 'kds-storage',
      deserialize: (str) => {
        const state = JSON.parse(str);
        if (state.state && state.state.tickets) {
          state.state.tickets = state.state.tickets.map((t: any) => ({
            ...t,
            placedAt: new Date(t.placedAt),
            updatedAt: new Date(t.updatedAt)
          }));
        }
        return state;
      }
    }
  )
);

window.addEventListener('storage', (e) => {
  if (e.key === 'kds-storage') {
    useKdsStore.persist.rehydrate();
  }
});
