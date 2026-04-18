import { create } from 'zustand';
import type { CartItem, MenuItem } from '../types';
import { useSettingsStore, GST_ESTABLISHMENT_RULES } from './useSettingsStore';

interface POSState {
  cart: CartItem[];
  orderType: 'dine-in' | 'takeaway';
  selectedCategoryId: string;
  
  // Actions
  setSelectedCategory: (id: string) => void;
  setOrderType: (type: 'dine-in' | 'takeaway') => void;
  addToCart: (item: MenuItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  
  // Computed (accessed via store.getState() or hooks)
  getSubtotal: () => number;
  getCGST: () => number;
  getSGST: () => number;
  getTax: () => number;
  getTotal: () => number;
}

export const usePosStore = create<POSState>((set, get) => ({
  cart: [],
  orderType: 'dine-in',
  selectedCategoryId: 'c1', // 'All'

  setSelectedCategory: (id) => set({ selectedCategoryId: id }),
  setOrderType: (type) => set({ orderType: type }),
  
  addToCart: (item) => set((state) => {
    const existing = state.cart.find(c => c.menuItem.id === item.id);
    if (existing) {
      return {
        cart: state.cart.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
      };
    }
    return {
      cart: [...state.cart, { id: crypto.randomUUID(), menuItem: item, quantity: 1 }]
    };
  }),

  removeFromCart: (id) => set((state) => ({
    cart: state.cart.filter(c => c.id !== id)
  })),

  updateQuantity: (id, delta) => set((state) => ({
    cart: state.cart.map(c => {
      if (c.id === id) {
        const newQ = c.quantity + delta;
        return { ...c, quantity: newQ > 0 ? newQ : 1 };
      }
      return c;
    })
  })),

  clearCart: () => set({ cart: [] }),

  getSubtotal: () => {
    return get().cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  },
  
  getCGST: () => {
    const { settings } = useSettingsStore.getState();
    if (settings.currencySymbol !== '₹') return 0;
    const rule = GST_ESTABLISHMENT_RULES.find(r => r.id === settings.gstCategory) || GST_ESTABLISHMENT_RULES[0];
    return get().getSubtotal() * (rule.cgst / 100);
  },

  getSGST: () => {
    const { settings } = useSettingsStore.getState();
    if (settings.currencySymbol !== '₹') return 0;
    const rule = GST_ESTABLISHMENT_RULES.find(r => r.id === settings.gstCategory) || GST_ESTABLISHMENT_RULES[0];
    return get().getSubtotal() * (rule.sgst / 100);
  },

  getTax: () => {
    const { settings } = useSettingsStore.getState();
    if (settings.currencySymbol === '₹') {
      return get().getCGST() + get().getSGST();
    }
    return get().getSubtotal() * (settings.taxRate / 100);
  },
  
  getTotal: () => {
    return get().getSubtotal() + get().getTax();
  }
}));
