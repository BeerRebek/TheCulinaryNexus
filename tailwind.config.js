/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#ffaa99',
          DEFAULT: '#E3342F', // High-contrast Red for appetite 
          dark: '#CC1F1A',
        },
        status: {
          new: '#3b82f6',      // Blue
          preparing: '#f59e0b',// Amber
          ready: '#10b981',    // Emerald
          delayed: '#ef4444',  // Red
          offline: '#6b7280',  // Gray
        },
        pos: {
          bg: '#f8fafc',
          panel: '#ffffff',
          cart: '#f1f5f9'
        }
      },
      spacing: {
        'tap': '44px', // Minimum touch target size
        'tap-lg': '64px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'], // For POS Totals & KDS Headers
      },
      boxShadow: {
        'card': '0 2px 8px -2px rgba(0, 0, 0, 0.05)',
        'sticky-bottom': '0 -4px 12px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
