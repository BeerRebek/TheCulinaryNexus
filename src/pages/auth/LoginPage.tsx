import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { authApi } from '../../services/api';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const userDoc = await authApi.login({ username: username.toLowerCase(), password });
      
      if (userDoc) {
        login({ id: userDoc.id, name: userDoc.name, role: userDoc.role, email: userDoc.username + '@restaurant.com' });
        
        // Redirect logic based on Role assignment
        if (userDoc.role === 'chef') navigate('/kds');
        else if (userDoc.role === 'manager') navigate('/pos');
        else navigate('/admin');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex flex-col">
        
        <div className="p-8 pb-6 flex flex-col items-center bg-brand/5 border-b border-brand/10">
           <div className="w-16 h-16 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand/30 transform -rotate-6 mb-4">
             <UtensilsCrossed size={32} />
           </div>
           <h1 className="text-2xl font-display font-bold text-slate-800">QuickServe POS</h1>
           <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Authentication Portal</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 flex-1 flex flex-col space-y-5">
           
           {error && (
             <div className="bg-red-50 text-red-600 border border-red-100 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-bold animate-in slide-in-from-top-2">
               <AlertCircle size={20} className="shrink-0" />
               <p>{error}</p>
             </div>
           )}

           <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Username or ID</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                 <UserIcon size={18} />
               </div>
               <input 
                 type="text" 
                 value={username}
                 onChange={e => setUsername(e.target.value)}
                 className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand focus:ring-4 ring-brand/10 rounded-xl outline-none transition-all font-medium text-slate-800"
                 placeholder="Enter your assigned user ID"
                 required
               />
             </div>
           </div>

           <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Password / PIN</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                 <Lock size={18} />
               </div>
               <input 
                 type="password" 
                 value={password}
                 onChange={e => setPassword(e.target.value)}
                 className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand focus:ring-4 ring-brand/10 rounded-xl outline-none transition-all font-medium text-slate-800"
                 placeholder="Enter secure key"
                 required
               />
             </div>
           </div>

           <button 
             type="submit" 
             disabled={isLoading}
             className="w-full mt-4 bg-brand hover:bg-brand-dark disabled:opacity-70 disabled:cursor-wait text-white select-none shadow-lg shadow-brand/30 py-3.5 rounded-xl font-bold text-lg transition-all active:scale-95 flex items-center justify-center gap-2"
           >
             {isLoading ? (
               <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
             ) : (
               'Secure Sign In'
             )}
           </button>
        </form>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col items-center gap-2 text-xs text-slate-500">
           <p className="font-bold">System Credentials:</p>
           <div className="flex gap-4">
             <span>Admin: <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-700">admin123</code></span>
             <span>Manager: <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-700">manager123</code></span>
           </div>
           <div>Chef: <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-700">chef123</code></div>
        </div>

      </div>
    </div>
  );
}
