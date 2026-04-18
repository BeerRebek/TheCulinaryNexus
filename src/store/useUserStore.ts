import { create } from 'zustand';
import { userApi } from '../services/api';

export interface Role {
  id: string;
  name: string;
}

export interface User {
  id: string;
  username: string;
  name: string | null;
  role_id: string;
  role_name: string;
  is_active: boolean | number;
}

interface UserState {
  users: User[];
  roles: Role[];
  isLoading: boolean;
  
  fetchData: () => Promise<void>;
  addUser: (data: any) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  roles: [],
  isLoading: false,

  fetchData: async () => {
    set({ isLoading: true });
    try {
      const [users, roles] = await Promise.all([
        userApi.fetchUsers(),
        userApi.fetchRoles()
      ]);
      set({ users: users || [], roles: roles || [] });
    } catch (e: any) { console.error("Failed to fetch user data", e); }
    set({ isLoading: false });
  },

  addUser: async (data) => {
    const prevUsers = get().users;
    try {
      const newUser = await userApi.createUser(data);
      if (newUser) {
         set({ users: [...prevUsers, newUser] });
      }
    } catch (e: any) { 
      throw e; 
    }
  },

  deleteUser: async (id) => {
    const prevUsers = get().users;
    try {
       set({ users: prevUsers.filter(u => u.id !== id) });
       await userApi.deleteUser(id);
    } catch (e: any) {
       set({ users: prevUsers });
       throw e;
    }
  }
}));
