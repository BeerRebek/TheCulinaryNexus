import type { Category, MenuItem, Table } from '../types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'c1', name: 'All' },
  { id: 'c2', name: 'Burger' },
  { id: 'c3', name: 'Pizza' },
  { id: 'c4', name: 'Drinks' },
];

export const MOCK_MENU: MenuItem[] = [
  { id: 'm1', categoryId: 'c2', name: 'Classic Cheeseburger', price: 8.50, isAvailable: true, type: 'non-veg' },
  { id: 'm2', categoryId: 'c2', name: 'Double Patty Burger', price: 12.00, isAvailable: true, type: 'non-veg' },
  { id: 'm3', categoryId: 'c2', name: 'Veggie Bean Burger', price: 7.50, isAvailable: true, type: 'veg' },
  { id: 'm4', categoryId: 'c3', name: 'Margherita Pizza', price: 14.00, isAvailable: true, type: 'veg' },
  { id: 'm5', categoryId: 'c3', name: 'Pepperoni Pizza', price: 16.50, isAvailable: true, type: 'non-veg' },
  { id: 'm6', categoryId: 'c4', name: 'Coke', price: 2.00, isAvailable: true, type: 'veg' },
  { id: 'm7', categoryId: 'c4', name: 'Lemonade', price: 3.50, isAvailable: true, type: 'veg' },
];

export const MOCK_TABLES: Table[] = [
  { id: 't1', name: 'T1', status: 'vacant', capacity: 4 },
  { id: 't2', name: 'T2', status: 'occupied', capacity: 4, guestsCount: 2 },
  { id: 't3', name: 'T3', status: 'vacant', capacity: 4 },
  { id: 't4', name: 'T4', status: 'vacant', capacity: 2 },
  { id: 't5', name: 'T5', status: 'billing', capacity: 6, guestsCount: 4 },
  { id: 't6', name: 'T6', status: 'dirty', capacity: 4 },
  { id: 't7', name: 'T7', status: 'vacant', capacity: 4 },
  { id: 't8', name: 'T8', status: 'vacant', capacity: 8 },
];
