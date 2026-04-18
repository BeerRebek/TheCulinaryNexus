import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Command, FileText, Database, PackageSearch, Layers, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMenuStore } from '../../store/useMenuStore';
import { useKdsStore } from '../../store/useKdsStore';
import { useAuthStore } from '../../store/useAuthStore';

type SearchResult = {
  id: string;
  type: 'page' | 'menu' | 'action' | 'order';
  title: string;
  subtitle?: string;
  icon: any;
  action: () => void;
};

export default function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  
  // Data Silos
  const { items: menuItems } = useMenuStore();
  const { tickets: kdsTickets } = useKdsStore();
  const { logout } = useAuthStore();

  // Handle Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
        inputRef.current?.blur();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Process Results
  const results = useMemo(() => {
    if (!query) return [];
    
    const term = query.toLowerCase();
    const hits: SearchResult[] = [];

    // Static Pages
    const pages = [
      { id: 'p1', title: 'Dashboard & Reports', path: '/admin/reports' },
      { id: 'p2', title: 'Detailed Reports', path: '/admin/detailed-reports' },
      { id: 'p3', title: 'Order History', path: '/admin/orders' },
      { id: 'p4', title: 'Menu Management', path: '/admin/menu' },
      { id: 'p5', title: 'Inventory Analytics', path: '/admin/inventory' },
      { id: 'p6', title: 'Live Kitchen (KDS)', path: '/kds' },
      { id: 'p7', title: 'Point of Sale (POS)', path: '/pos' }
    ];

    pages.forEach(p => {
      if (p.title.toLowerCase().includes(term)) {
        hits.push({
          id: p.id,
          type: 'page',
          title: p.title,
          subtitle: 'Navigation',
          icon: Layers,
          action: () => navigate(p.path)
        });
      }
    });

    // Menu Query
    menuItems.forEach(item => {
      if (item.name.toLowerCase().includes(term)) {
        hits.push({
          id: `menu-${item.id}`,
          type: 'menu',
          title: item.name,
          subtitle: `In ${item.type.toUpperCase()} Menu`,
          icon: Database,
          action: () => navigate('/admin/menu')
        });
      }
    });

    // KDS Order Query
    kdsTickets.forEach(ticket => {
      if (ticket.displayId.toLowerCase().includes(term)) {
        hits.push({
          id: `tkt-${ticket.id}`,
          type: 'order',
          title: `Order ${ticket.displayId}`,
          subtitle: `Status: ${ticket.status.toUpperCase()} • Type: ${ticket.orderType}`,
          icon: FileText,
          action: () => navigate('/kds')
        });
      }
    });

    // Quick Actions
    if ('logout'.includes(term)) {
      hits.push({
        id: 'act-1',
        type: 'action',
        title: 'Sign Out',
        subtitle: 'End Session',
        icon: LogOut,
        action: () => { logout(); navigate('/login'); }
      });
    }

    // Limit and return
    return hits.slice(0, 10);
  }, [query, menuItems, kdsTickets, navigate, logout]);

  const fireAction = (result: SearchResult) => {
    setIsOpen(false);
    setQuery('');
    result.action();
  };

  return (
    <div className="relative w-72 z-50" ref={containerRef}>
      <div className="relative flex items-center">
        <Search size={16} className={`absolute left-3 transition-colors ${isOpen ? 'text-brand' : 'text-slate-400'}`} />
        <input 
          ref={inputRef}
          type="text" 
          placeholder="Search anything..." 
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className={`w-full bg-slate-100 rounded-lg pl-9 pr-10 py-2 text-sm focus:outline-none transition-all ${isOpen ? 'bg-white ring-2 ring-brand shadow-md' : 'hover:bg-slate-200 focus:bg-white'}`}
        />
        <div className="absolute right-3 flex items-center justify-center p-1 border border-slate-300 rounded text-slate-400 pointer-events-none bg-slate-50 opacity-80">
          <Command size={10} className="mr-0.5" />
          <span className="text-[10px] font-bold">K</span>
        </div>
      </div>

      {/* Overlay Dropdown */}
      {isOpen && query.length > 0 && (
        <div className="absolute top-full mt-2 w-full max-h-96 overflow-y-auto bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-200 py-2">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center flex flex-col items-center justify-center text-slate-400">
              <PackageSearch size={32} className="mb-2 opacity-50" />
              <p className="text-sm font-medium">No results found for "{query}"</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {results.map((result) => {
                const Icon = result.icon;
                return (
                  <button 
                    key={result.id}
                    onClick={() => fireAction(result)}
                    className="flex items-start gap-4 mx-2 px-3 py-2 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none rounded-lg text-left transition-colors group border border-transparent hover:border-slate-100"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-brand-light group-hover:text-brand transition-colors shrink-0 mt-0.5">
                      <Icon size={14} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{result.title}</h4>
                      {result.subtitle && (
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">{result.subtitle}</p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
