import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Utensils, LayoutGrid, MonitorPlay, Settings, LogOut, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function PosLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-pos-bg">
      {/* Mini Sidebar */}
      <nav className="w-20 bg-brand-dark flex flex-col items-center py-6 text-white space-y-8">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand font-bold text-xl mb-4 shadow-md">
          R
        </div>
        
        <NavLink to="/pos" className={({isActive}) => `flex flex-col items-center mt-4 p-2 rounded-xl transition-colors ${isActive ? 'bg-brand' : 'hover:bg-brand/50'}`}>
          <Utensils size={28} />
          <span className="text-xs mt-1 font-medium">POS</span>
        </NavLink>
        
        <NavLink to="/tables" className={({isActive}) => `flex flex-col items-center mt-4 p-2 rounded-xl transition-colors ${isActive ? 'bg-brand' : 'hover:bg-brand/50'}`}>
          <LayoutGrid size={28} />
          <span className="text-xs mt-1 font-medium">Tables</span>
        </NavLink>

        <NavLink to="/kds" className={({isActive}) => `flex flex-col items-center mt-4 p-2 rounded-xl transition-colors ${isActive ? 'bg-brand' : 'hover:bg-brand/50'}`}>
          <MonitorPlay size={28} />
          <span className="text-xs mt-1 font-medium">KDS</span>
        </NavLink>

        <div className="flex-1" />
        
        {user?.role === 'admin' && (
          <NavLink to="/admin" className={({isActive}) => `flex flex-col items-center p-2 rounded-xl transition-colors ${isActive ? 'bg-brand' : 'hover:bg-brand/50'} mb-2`}>
            <Settings size={28} />
            <span className="text-xs mt-1 font-medium">Admin</span>
          </NavLink>
        )}

        <button onClick={handleLogout} className="flex flex-col items-center p-2 rounded-xl text-red-300 hover:bg-brand/50 hover:text-red-200 transition-colors cursor-pointer mb-2">
            <LogOut size={28} />
            <span className="text-[10px] mt-1 font-bold">Log Out</span>
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <Outlet />
      </main>
    </div>
  );
}
