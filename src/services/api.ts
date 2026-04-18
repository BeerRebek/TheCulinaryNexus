// Service Layer for API communication
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true';
const USE_BACKEND_ADMIN = import.meta.env.VITE_USE_BACKEND_ADMIN === 'true';

async function fetchWrapper(endpoint: string, options: RequestInit = {}, requiresAdminFlag = false) {
  if (requiresAdminFlag && !USE_BACKEND_ADMIN) return null;
  else if (!requiresAdminFlag && !USE_BACKEND) return null;
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    let msg = response.statusText;
    try {
      const errData = await response.json();
      if (errData.message) msg = errData.message;
    } catch(e) {}
    throw new Error(msg);
  }
  
  if (response.status === 204) return null;
  return response.json();
}

export const menuApi = {
  fetchMenu: () => fetchWrapper('/menu'),
  addMenuItem: (item: any) => fetchWrapper('/menu-items', { method: 'POST', body: JSON.stringify(item) }),
  updateMenuItem: (id: string, item: any) => fetchWrapper(`/menu-items/${id}`, { method: 'PUT', body: JSON.stringify(item) }),
  addCategory: (name: string) => fetchWrapper('/menu/categories', { method: 'POST', body: JSON.stringify({ name }) }),
};

export const tableApi = {
  fetchTables: () => fetchWrapper('/tables'),
  addTable: (data: any) => fetchWrapper('/tables', { method: 'POST', body: JSON.stringify(data) }),
  updateTable: (id: string, data: any) => fetchWrapper(`/tables/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  removeTable: (id: string) => fetchWrapper(`/tables/${id}`, { method: 'DELETE' }),
  seatGuests: (id: string, count: number) => fetchWrapper(`/tables/${id}/seat`, { method: 'PATCH', body: JSON.stringify({ guests_count: count }) }),
  updateStatus: (id: string, status: string) => fetchWrapper(`/tables/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const crmApi = {
  fetchWaitlist: () => fetchWrapper('/waitlist'),
  addWaitlist: (party: any) => fetchWrapper('/waitlist', { method: 'POST', body: JSON.stringify(party) }),
  removeWaitlist: (id: string) => fetchWrapper(`/waitlist/${id}`, { method: 'DELETE' }),
  
  fetchReservations: () => fetchWrapper('/reservations'),
  addReservation: (res: any) => fetchWrapper('/reservations', { method: 'POST', body: JSON.stringify(res) }),
  updateReservationStatus: (id: string, status: string) => fetchWrapper(`/reservations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const authApi = {
  login: (credentials: any) => fetchWrapper('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, true)
};

export const kdsApi = {
  fetchOrders: (baseDate?: string, endDate?: string) => {
    let url = '/orders';
    if (baseDate && endDate) url += `?baseDate=${baseDate}&endDate=${endDate}`;
    else if (baseDate) url += `?baseDate=${baseDate}`;
    return fetchWrapper(url);
  },
  createOrder: (order: any) => fetchWrapper('/orders', { method: 'POST', body: JSON.stringify(order) }),
  updateOrderStatus: (id: string, status: string) => fetchWrapper(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  toggleHold: (id: string, isHeld: boolean) => fetchWrapper(`/orders/${id}/hold`, { method: 'PATCH', body: JSON.stringify({ isHeld }) }),
  togglePriority: (id: string, isPriority: boolean) => fetchWrapper(`/orders/${id}/priority`, { method: 'PATCH', body: JSON.stringify({ isPriority }) }),
};

export const settingsApi = {
  fetchSettings: () => fetchWrapper('/settings', {}, true),
  updateSettings: (settings: any) => fetchWrapper('/settings', { method: 'PUT', body: JSON.stringify(settings) }, true)
};

export const userApi = {
  fetchUsers: () => fetchWrapper('/users', {}, true),
  fetchRoles: () => fetchWrapper('/roles', {}, true),
  createUser: (user: any) => fetchWrapper('/users', { method: 'POST', body: JSON.stringify(user) }, true),
  deleteUser: (id: string) => fetchWrapper(`/users/${id}`, { method: 'DELETE' }, true),
};

export const inventoryApi = {
  fetchItems: () => fetchWrapper('/inventory', {}, true),
  addItem: (item: any) => fetchWrapper('/inventory/items', { method: 'POST', body: JSON.stringify(item) }, true),
  fetchLogs: (startDate?: string, endDate?: string, itemId?: string) => {
    let url = `/inventory/logs?`;
    if (startDate && endDate) url += `startDate=${startDate}&endDate=${endDate}&`;
    if (itemId) url += `itemId=${itemId}`;
    return fetchWrapper(url, {}, true);
  },
  addLog: (log: any) => fetchWrapper('/inventory/logs', { method: 'POST', body: JSON.stringify(log) }, true)
};

export const reportsApi = {
  fetchDashboard: (range: string, baseDate?: string, endDate?: string) => {
    let url = `/reports/dashboard?range=${range}`;
    if (baseDate && endDate) url += `&baseDate=${baseDate}&endDate=${endDate}`;
    else if (baseDate) url += `&baseDate=${baseDate}`;
    return fetchWrapper(url, {}, true);
  },
  fetchLedger: (range: string, baseDate?: string, endDate?: string) => {
    let url = `/reports/ledger?range=${range}`;
    if (baseDate && endDate) url += `&baseDate=${baseDate}&endDate=${endDate}`;
    else if (baseDate) url += `&baseDate=${baseDate}`;
    return fetchWrapper(url, {}, true);
  },
};
