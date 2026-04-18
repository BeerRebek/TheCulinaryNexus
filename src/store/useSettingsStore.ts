import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { settingsApi } from '../services/api';

export interface GlobalSettings {
  // Currency & Locale
  currencySymbol: string;
  currencyPosition: 'before' | 'after';
  decimalPlaces: number;
  thousandSeparator: ',' | '.';
  
  // Tax & Charges
  taxRate: number;
  gstCategory: string;
  serviceCharge: number;
  enableServiceCharge: boolean;
  roundingRule: 'none' | 'half-up' | 'nearest-0.05' | 'nearest-1';

  // Time & Localization
  timezone: string;
  weekStartDay: 'Monday' | 'Sunday';
  timeFormat: '12h' | '24h';

  // Inventory Defaults
  autoDeductInventory: boolean;
  lowStockMode: 'par-level' | 'percentage';
  lowStockPercentage: number;
  
  // Reporting
  defaultReportRange: 'Today' | 'Last 7 Days' | 'This Month';
  defaultMetric: 'Net Sales' | 'Gross Sales';

  // Feature Toggles
  enableAggregators: boolean;
  enableInventory: boolean;
  enableCrm: boolean;
}

interface SettingsState {
  settings: GlobalSettings;
  isLoading: boolean;
  error: string | null;
  fetchSettings: () => Promise<void>;
  updateSettings: (updates: Partial<GlobalSettings>) => Promise<void>;
}

export const GST_ESTABLISHMENT_RULES = [
  { id: 'Standalone (5%)', label: 'Standalone (AC/Non-AC)', type: 'standalone', totalRate: 5, cgst: 2.5, sgst: 2.5, itc: false },
  { id: 'Takeaway/QSR (5%)', label: 'Takeaway / QSR', type: 'standalone', totalRate: 5, cgst: 2.5, sgst: 2.5, itc: false },
  { id: 'Hotel < ₹7500 (5%)', label: 'Hotel restaurant (room < ₹7,500)', type: 'hotel', totalRate: 5, cgst: 2.5, sgst: 2.5, itc: false },
  { id: 'Hotel >= ₹7500 (18%)', label: 'Hotel restaurant (room ≥ ₹7,500)', type: 'hotel', totalRate: 18, cgst: 9, sgst: 9, itc: true },
  { id: 'Outdoor Catering (5%)', label: 'Outdoor Catering (Standalone)', type: 'catering', totalRate: 5, cgst: 2.5, sgst: 2.5, itc: false },
  { id: 'Outdoor Catering (18%)', label: 'Outdoor Catering (Specified Premises)', type: 'catering', totalRate: 18, cgst: 9, sgst: 9, itc: true },
  { id: 'Packaged Goods (18%)', label: 'Packaged Food / Bottled Water', type: 'packaged', totalRate: 18, cgst: 9, sgst: 9, itc: true },
];

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: {
        currencySymbol: '₹',
        currencyPosition: 'before',
        decimalPlaces: 2,
        thousandSeparator: ',',
        
        taxRate: 10,
        gstCategory: 'Standalone (5%)',
        serviceCharge: 0,
        enableServiceCharge: false,
        roundingRule: 'none',

        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        weekStartDay: 'Monday',
        timeFormat: '12h',

        autoDeductInventory: true,
        lowStockMode: 'par-level',
        lowStockPercentage: 20,
        
        defaultReportRange: 'Today',
        defaultMetric: 'Gross Sales',

        enableAggregators: true,
        enableInventory: true,
        enableCrm: false,
      },
      isLoading: false,
      error: null,
      fetchSettings: async () => {
         set({ isLoading: true, error: null });
         try {
           const res = await settingsApi.fetchSettings();
           if (res) {
             set((state) => ({ settings: { ...state.settings, ...res }, isLoading: false }));
           } else {
             set({ isLoading: false }); // Fallback natively
           }
         } catch(e: any) { set({ error: e.message, isLoading: false }) }
      },
      updateSettings: async (updates) => {
        // Optimistic
        set((state) => ({ settings: { ...state.settings, ...updates } }));
        try {
           await settingsApi.updateSettings(updates);
        } catch(e: any) {
           set({ error: e.message });
        }
      }
    }),
    {
      name: 'global-settings',
    }
  )
);

// Cross-tab sync for settings
window.addEventListener('storage', (e) => {
  if (e.key === 'global-settings') {
    useSettingsStore.persist.rehydrate();
  }
});
