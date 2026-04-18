import { create } from 'zustand';
import { reportsApi } from '../services/api';
import { useSettingsStore } from './useSettingsStore';

const getLocalTzDate = () => {
   try {
      const tz = useSettingsStore.getState().settings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      const f = new Intl.DateTimeFormat('en-CA', {timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit'});
      return f.format(new Date());
   } catch(e) { 
      return new Date().toISOString().split('T')[0]; 
   }
};

interface DashboardState {
  globalStartDate: string;
  globalEndDate: string;
  dateFilter: string;
  orderType: string;
  channel: string;
  category: string;
  paymentMethod: string;
  comparisonFilter: string;
  
  setGlobalStartDate: (val: string) => void;
  setGlobalEndDate: (val: string) => void;
  setDateFilter: (val: string) => void;
  setOrderType: (val: string) => void;
  setChannel: (val: string) => void;
  setCategory: (val: string) => void;
  setPaymentMethod: (val: string) => void;
  setComparisonFilter: (val: string) => void;
  
  metrics: any;
  isLoading: boolean;
  error: null | string;
  fetchDashboardSummary: () => Promise<void>;
  
  getMultiplier: () => number;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  globalStartDate: getLocalTzDate(),
  globalEndDate: getLocalTzDate(),
  dateFilter: 'Today',
  orderType: 'All',
  channel: 'All Sources',
  category: 'All Categories',
  paymentMethod: 'All Payment Methods',
  comparisonFilter: 'Previous Day',
  
  setGlobalStartDate: (val) => { set({ globalStartDate: val, dateFilter: 'Custom' }); get().fetchDashboardSummary(); },
  setGlobalEndDate: (val) => { set({ globalEndDate: val, dateFilter: 'Custom' }); get().fetchDashboardSummary(); },
  setDateFilter: (val) => { 
    set({ dateFilter: val }); 
    const todayVal = getLocalTzDate();
    const d = new Date(todayVal);
    
    if (val === 'Today') {
       set({ globalStartDate: todayVal, globalEndDate: todayVal });
    } else if (val === 'Week') {
       d.setDate(d.getDate() - 7);
       set({ globalStartDate: d.toISOString().split('T')[0], globalEndDate: todayVal });
    } else if (val === 'Month') {
       d.setDate(d.getDate() - 30);
       set({ globalStartDate: d.toISOString().split('T')[0], globalEndDate: todayVal });
    } else if (val === 'Year') {
       d.setDate(d.getDate() - 365);
       set({ globalStartDate: d.toISOString().split('T')[0], globalEndDate: todayVal });
    }
    get().fetchDashboardSummary(); 
  },
  setOrderType: (val) => { set({ orderType: val }); get().fetchDashboardSummary(); },
  setChannel: (val) => { set({ channel: val }); get().fetchDashboardSummary(); },
  setCategory: (val) => { set({ category: val }); get().fetchDashboardSummary(); },
  setPaymentMethod: (val) => { set({ paymentMethod: val }); get().fetchDashboardSummary(); },
  setComparisonFilter: (val) => { set({ comparisonFilter: val }); get().fetchDashboardSummary(); },
  
  metrics: null,
  isLoading: false,
  error: null,
  
  fetchDashboardSummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const state = get();
      const res = await reportsApi.fetchDashboard(state.dateFilter, state.globalStartDate, state.globalEndDate);
      if (res) {
          set({ metrics: res, isLoading: false });
      } else {
          set({ isLoading: false }); // Fallback natively
      }
    } catch(e: any) { set({ error: e.message, isLoading: false }); }
  },
  
  // Calculate a simulated scale factor based on filters to easily update UI mock data
  getMultiplier: () => {
    let m = 1.0;
    const s = get();
    
    // Order Type impacts
    if (s.orderType === 'Dine-in') m *= 0.55;
    else if (s.orderType === 'Takeaway') m *= 0.25;
    else if (s.orderType === 'Delivery') m *= 0.20;

    // Channel impacts
    if (s.channel === 'Direct') m *= 0.15;
    else if (s.channel === 'Swiggy') m *= 0.35;
    else if (s.channel === 'Zomato') m *= 0.25;
    else if (s.channel === 'Walk-in') m *= 0.25;
    
    // Date impacts
    if (s.dateFilter === 'Week') m *= 6.8;
    else if (s.dateFilter === 'Month') m *= 28.5;
    else if (s.dateFilter === 'Year') m *= 340.2;
    
    return m;
  }
}));
