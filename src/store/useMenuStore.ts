import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Category, MenuItem } from '../types';
import { MOCK_CATEGORIES, MOCK_MENU } from '../data/mock';
import { menuApi } from '../services/api';

interface MenuState {
  categories: Category[];
  items: MenuItem[];
  isLoading: boolean;
  error: string | null;
  
  fetchData: () => Promise<void>;
  addItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateItem: (id: string, item: Partial<MenuItem>) => Promise<void>;
  deleteItem: (id: string) => void;
  
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: string) => void;
}

export const useMenuStore = create<MenuState>()(
  persist(
    (set, get) => ({
      categories: MOCK_CATEGORIES,
      items: MOCK_MENU,
      isLoading: false,
      error: null,
      
      fetchData: async () => {
        set({ isLoading: true, error: null });
        try {
          const res = await menuApi.fetchMenu();
          if (res) {
             set({ categories: res.categories, items: res.items, isLoading: false });
          } else {
             // Fallback to mock data handled by not overriding
             set({ isLoading: false });
          }
        } catch (e: any) {
          console.error(e);
          set({ error: e.message, isLoading: false });
        }
      },

      addItem: async (newItem) => {
         try {
           const res = await menuApi.addMenuItem(newItem);
           if (res) {
             set((state) => ({ items: [...state.items, res] }));
           } else {
             // Mock fallback
             set((state) => ({ items: [...state.items, { ...newItem, id: `m${Date.now()}` } as MenuItem] }));
           }
         } catch (e: any) { set({ error: e.message }); }
      },
      
      updateItem: async (id, updatedFields) => {
        // Optimistic UI Update
        set((state) => ({
          items: state.items.map(item => item.id === id ? { ...item, ...updatedFields } : item)
        }));

        try {
          await menuApi.updateMenuItem(id, updatedFields);
        } catch (e: any) { 
          set({ error: e.message }); 
          // Rollback could be implemented here
          get().fetchData(); 
        }
      },
      
      deleteItem: (id) => set((state) => ({
        items: state.items.filter(item => item.id !== id)
      })),
      
      addCategory: async (name) => {
        try {
          const res = await menuApi.addCategory?.(name);
          if (res) {
            set((state) => ({ categories: [...state.categories, { id: res.id, name: res.name }] }));
          } else {
            set((state) => ({ categories: [...state.categories, { id: `c_${Date.now()}`, name }] }));
          }
        } catch (e: any) {
          set((state) => ({ categories: [...state.categories, { id: `c_${Date.now()}`, name }] }));
        }
      },
      
      deleteCategory: (id) => set((state) => {
        const fallback = state.categories.find(c => c.id !== id && c.id !== 'c1')?.id || 'c1';
        return {
          categories: state.categories.filter(c => c.id !== id),
          items: state.items.map(item => item.categoryId === id ? { ...item, categoryId: fallback } : item)
        };
      })
    }),
    {
      name: 'menu-storage',
    }
  )
);

window.addEventListener('storage', (e) => {
  if (e.key === 'menu-storage') {
    useMenuStore.persist.rehydrate();
  }
});
