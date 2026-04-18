import { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListPlus, Box, Users, Utensils, Settings, FileText, ChevronDown, Calendar, Store, LogOut, MonitorPlay, TableProperties } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useMenuStore } from '../store/useMenuStore';
import { useTableStore } from '../store/useTableStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useDashboardStore } from '../store/useDashboardStore';
import GlobalSearch from '../components/admin/GlobalSearch';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const fetchMenu = useMenuStore(s => s.fetchData);
  const fetchTablesContent = useTableStore(s => s.fetchTablesContent);
  const fetchSettings = useSettingsStore(s => s.fetchSettings);
  const { globalStartDate, globalEndDate, setGlobalStartDate, setGlobalEndDate } = useDashboardStore();

  useEffect(() => {
    if (fetchMenu) fetchMenu();
    if (fetchTablesContent) fetchTablesContent();
    if (fetchSettings) fetchSettings();
  }, [fetchMenu, fetchTablesContent, fetchSettings]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = [
    { name: 'Dashboard', path: '/admin/reports', icon: LayoutDashboard, roles: ['admin', 'manager'] },
    { name: 'Orders', path: '/admin/orders', icon: FileText, roles: ['admin', 'manager'] },
    { name: 'Menu', path: '/admin/menu', icon: ListPlus, roles: ['admin'] },
    { name: 'Inventory', path: '/admin/inventory', icon: Box, roles: ['admin', 'manager'] },
    { name: 'Reports', path: '/admin/detailed-reports', icon: TableProperties, roles: ['admin', 'manager'] },
    { name: 'Settings', path: '/admin/settings', icon: Settings, roles: ['admin'] },
  ];

  const visibleLinks = links.filter(link => user?.role && link.roles.includes(user.role));

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans overflow-hidden print:h-auto print:w-auto print:overflow-visible print:bg-white">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 print:hidden">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center text-white font-bold text-xl gap-3">
            <div className="w-8 h-8 bg-brand rounded flex items-center justify-center">
              R
            </div>
            Admin Hub
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 px-2">Management</div>
          {visibleLinks.map(link => {
            const Icon = link.icon;
            return (
              <NavLink 
                key={link.path} 
                to={link.path} 
                className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive ? 'bg-brand text-white' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <Icon size={20} />
                {link.name}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <NavLink to="/pos" className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <Utensils size={20} />
            Back to POS
          </NavLink>
          <NavLink to="/kds" className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <MonitorPlay size={20} />
            Open KDS
          </NavLink>
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col overflow-hidden print:overflow-visible print:h-auto print:block">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-50 print:hidden">
          <div className="flex items-center gap-6 w-full">
             
             <GlobalSearch />
             
             {/* Outlet Selector */}
             <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
               <Store size={16} className="text-slate-500" />
               <span className="text-sm font-bold text-slate-700">Downtown Branch</span>
               <ChevronDown size={14} className="text-slate-400" />
             </div>

             {/* Date Range Shortcut */}
             <div className="relative flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors mr-auto">
               <Calendar size={16} className="text-slate-500" />
               <input 
                 type="date" 
                 value={globalStartDate} 
                 onChange={(e) => setGlobalStartDate(e.target.value)}
                 className="bg-transparent text-sm font-bold text-slate-700 outline-none w-[115px] cursor-pointer"
               />
               <span className="text-slate-400 font-bold px-1">to</span>
               <input 
                 type="date" 
                 value={globalEndDate} 
                 onChange={(e) => setGlobalEndDate(e.target.value)}
                 className="bg-transparent text-sm font-bold text-slate-700 outline-none w-[115px] cursor-pointer"
               />
             </div>

             {/* User Profile */}
             <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
               <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-brand-dark font-bold shadow-sm">
                 {user?.name?.charAt(0) || 'A'}
               </div>
               <div>
                 <div className="text-sm font-bold text-slate-800 leading-tight">{user?.name || 'Admin User'}</div>
                 <div className="text-xs text-slate-500 capitalize">{user?.role || 'Manager'}</div>
               </div>
             </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50 print:overflow-visible print:h-auto print:bg-white">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
