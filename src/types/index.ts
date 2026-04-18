export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  isAvailable: boolean;
  type: 'veg' | 'non-veg';
}

export interface CartItem {
  id: string; // unique ID for the cart entry
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export interface Table {
  id: string;
  name: string;
  status: 'vacant' | 'occupied' | 'billing' | 'dirty';
  capacity: number;
  guestsCount?: number;
  currentOrderId?: string;
}

export interface Category {
  id: string;
  name: string;
}

export type TicketStatus = 'new' | 'preparing' | 'ready' | 'completed';

export interface OrderTicket {
  id: string;
  displayId: string;
  orderType: 'dine-in' | 'takeaway';
  tableId?: string;
  status: TicketStatus;
  items: CartItem[];
  placedAt: Date;
  updatedAt: Date;
  
// Clappia KDS Specifics
  isHeld?: boolean;
  isPriority?: boolean;
  tags?: string[];
}

export type ReservationStatus = 'upcoming' | 'arrived' | 'seated' | 'cancelled' | 'no-show';

export interface Reservation {
  id: string;
  name: string;
  phone: string;
  partySize: number;
  time: string;
  status: ReservationStatus;
  notes?: string;
}

export interface WaitlistParty {
  id: string;
  name: string;
  phone: string;
  partySize: number;
  quotedTime: number; // in minutes
  arrivedAt: Date;
}
