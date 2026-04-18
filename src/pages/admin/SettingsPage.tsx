import { useState, useEffect } from 'react';
import { useSettingsStore, GST_ESTABLISHMENT_RULES } from '../../store/useSettingsStore';
import { useUserStore } from '../../store/useUserStore';
import { Settings, Globe, Calculator, Boxes, BarChart2, ToggleRight, Save, Users, PlusCircle, Trash2, KeyRound } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const { users, roles, fetchData, addUser, deleteUser } = useUserStore();

  const [localSettings, setLocalSettings] = useState(settings);
  const [activeTab, setActiveTab] = useState('localization');
  
  // New User Form State
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('waiter');

  useEffect(() => {
     fetchData();
  }, []);

  const handleSave = () => {
    updateSettings(localSettings);
    // Real app would have a toast notification here
    alert('Global settings saved successfully!');
  };

  const tabs = [
    { id: 'localization', label: 'Time & Locale', icon: Globe },
    { id: 'financials', label: 'Tax & Currency', icon: Calculator },
    { id: 'inventory', label: 'Inventory Rules', icon: Boxes },
    { id: 'reporting', label: 'Reporting', icon: BarChart2 },
    { id: 'users', label: 'Staff & Roles', icon: Users },
    { id: 'features', label: 'Feature Toggles', icon: ToggleRight },
  ];

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addUser({ username: newUsername, password: newPassword, name: newName, role_id: newRole });
      setNewUsername(''); setNewPassword(''); setNewName(''); setNewRole('waiter');
      setIsAddingUser(false);
    } catch(e: any) { alert(e.message); }
  };

  const handleDeleteUser = async (id: string, username: string) => {
    if (confirm(`Are you sure you want to delete user @${username}?`)) {
       try { await deleteUser(id); } catch(e:any) { alert(e.message); }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50/50 overflow-hidden">
      <div className="flex-1 overflow-y-auto w-full relative">
        <div className="max-w-5xl mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
          
          <div className="flex items-center justify-between mb-8">
             <div>
               <h1 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-3"><Settings className="text-brand" /> System Configuration</h1>
               <p className="text-sm text-slate-500 mt-1">Manage global app settings spanning POS, KDS, and Admin modules.</p>
             </div>
             <button onClick={handleSave} className="bg-brand text-white font-bold px-6 py-2.5 rounded-xl shadow-sm hover:bg-brand-dark transition-all flex items-center gap-2">
               <Save size={18} /> Save Settings
             </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
             {/* Nav Sidebar */}
             <div className="w-full lg:w-64 shrink-0 space-y-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button 
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${isActive ? 'bg-white text-brand shadow-sm border border-slate-200/60' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      <Icon size={18} /> {tab.label}
                    </button>
                  )
                })}
             </div>

             {/* Content Area */}
             <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 lg:p-8 min-h-[500px]">
                
                {/* 1. Localization */}
                {activeTab === 'localization' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">Time & Localization</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Timezone</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.timezone} onChange={e => setLocalSettings({...localSettings, timezone: e.target.value})}
                        >
                           <option value="America/New_York">Eastern Time (US)</option>
                           <option value="Europe/London">GMT / London</option>
                           <option value="Asia/Kolkata">IST / India</option>
                           <option value={Intl.DateTimeFormat().resolvedOptions().timeZone}>System Default ({Intl.DateTimeFormat().resolvedOptions().timeZone})</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Week Start Day</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.weekStartDay} onChange={e => setLocalSettings({...localSettings, weekStartDay: e.target.value as any})}
                        >
                           <option>Monday</option><option>Sunday</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Time Format</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.timeFormat} onChange={e => setLocalSettings({...localSettings, timeFormat: e.target.value as any})}
                        >
                           <option value="12h">12-Hour (1:00 PM)</option><option value="24h">24-Hour (13:00)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Financials */}
                {activeTab === 'financials' && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Currency Configuration</h2>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Symbol</label>
                          <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.currencySymbol} onChange={e => setLocalSettings({...localSettings, currencySymbol: e.target.value})}
                          >
                             <option value="$">$ (USD/CAD/AUD)</option>
                             <option value="₹">₹ (INR)</option>
                             <option value="€">€ (EUR)</option>
                             <option value="£">£ (GBP)</option>
                             <option value="¥">¥ (JPY/CNY)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Position</label>
                          <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.currencyPosition} onChange={e => setLocalSettings({...localSettings, currencyPosition: e.target.value as any})}
                          >
                             <option value="before">Before ($99)</option><option value="after">After (99 $)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Thousands Separator</label>
                          <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.thousandSeparator} onChange={e => setLocalSettings({...localSettings, thousandSeparator: e.target.value as any})}
                          >
                             <option value=",">Comma (1,000.00)</option><option value=".">Point (1.000,00)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Decimals</label>
                          <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.decimalPlaces} onChange={e => setLocalSettings({...localSettings, decimalPlaces: Number(e.target.value)})}
                          >
                             <option value="0">0 (e.g. $10)</option>
                             <option value="2">2 (e.g. $10.00)</option>
                             <option value="3">3 (e.g. $10.000)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Tax & Charges</h2>
                      <div className="grid grid-cols-2 gap-6">
                        {localSettings.currencySymbol === '₹' ? (
                          <div className="col-span-2 bg-slate-50 border border-brand/20 p-4 rounded-xl">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Indian GST Establishment Type</label>
                            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand bg-white mb-3"
                               value={localSettings.gstCategory} onChange={e => setLocalSettings({...localSettings, gstCategory: e.target.value})}
                            >
                               {GST_ESTABLISHMENT_RULES.map(rule => (
                                  <option key={rule.id} value={rule.id}>{rule.label} — {rule.totalRate}%</option>
                               ))}
                            </select>
                            
                            {(() => {
                              const activeRule = GST_ESTABLISHMENT_RULES.find(r => r.id === localSettings.gstCategory) || GST_ESTABLISHMENT_RULES[0];
                              return (
                                <div className="flex gap-2 text-xs font-bold mt-2">
                                  <span className="bg-brand/10 text-brand px-2 py-1 rounded">Net GST: {activeRule.totalRate}%</span>
                                  <span className="bg-slate-200 text-slate-700 px-2 py-1 rounded">CGST: {activeRule.cgst}%</span>
                                  <span className="bg-slate-200 text-slate-700 px-2 py-1 rounded">SGST: {activeRule.sgst}%</span>
                                  <span className={`px-2 py-1 rounded ${activeRule.itc ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    ITC: {activeRule.itc ? 'Eligible' : 'Not Eligible'}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Default Tax Rate (%)</label>
                            <input type="number" className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                               value={localSettings.taxRate} onChange={e => setLocalSettings({...localSettings, taxRate: Number(e.target.value)})}
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Rounding Rules</label>
                          <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.roundingRule} onChange={e => setLocalSettings({...localSettings, roundingRule: e.target.value as any})}
                          >
                             <option value="none">Exact (No rounding)</option>
                             <option value="half-up">Round Half-Up</option>
                             <option value="nearest-0.05">To nearest 0.05</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Inventory */}
                {activeTab === 'inventory' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Inventory Defaults</h2>
                    
                    <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50 mb-6">
                      <div>
                         <h4 className="font-bold text-slate-800">Auto-Deduct Stock</h4>
                         <p className="text-xs text-slate-500">Automatically reduce inventory based on POS recipe consumption.</p>
                      </div>
                      <div className={`w-12 h-6 rounded-full cursor-pointer transition-colors relative ${localSettings.autoDeductInventory ? 'bg-brand' : 'bg-slate-300'}`}
                           onClick={() => setLocalSettings({...localSettings, autoDeductInventory: !localSettings.autoDeductInventory})}>
                         <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${localSettings.autoDeductInventory ? 'left-7' : 'left-1'}`}></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Low Stock Threshold</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.lowStockMode} onChange={e => setLocalSettings({...localSettings, lowStockMode: e.target.value as any})}
                        >
                           <option value="par-level">Item-specific Par Levels</option>
                           <option value="percentage">Fixed % of Par</option>
                        </select>
                      </div>
                      {localSettings.lowStockMode === 'percentage' && (
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Alert Percentage (%)</label>
                          <input type="number" className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                             value={localSettings.lowStockPercentage} onChange={e => setLocalSettings({...localSettings, lowStockPercentage: Number(e.target.value)})}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. Reporting */}
                {activeTab === 'reporting' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Reporting Preferences</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Default Report Range</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.defaultReportRange} onChange={e => setLocalSettings({...localSettings, defaultReportRange: e.target.value as any})}
                        >
                           <option>Today</option><option>Last 7 Days</option><option>This Month</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Default Revenue Metric</label>
                        <select className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-brand"
                           value={localSettings.defaultMetric} onChange={e => setLocalSettings({...localSettings, defaultMetric: e.target.value as any})}
                        >
                           <option>Gross Sales</option><option>Net Sales</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Users */}
                {activeTab === 'users' && (
                  <div className="space-y-6 animate-in fade-in duration-200 flex flex-col h-full">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                      <h2 className="text-lg font-bold text-slate-800">Staff Management</h2>
                      <button onClick={() => setIsAddingUser(!isAddingUser)} className="text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2 rounded-lg flex gap-2 items-center transition-colors">
                        {isAddingUser ? 'Cancel' : <><PlusCircle size={16}/> Add Staff</>}
                      </button>
                    </div>

                    {isAddingUser && (
                      <form onSubmit={handleAddUser} className="bg-slate-50 border border-slate-200 p-5 rounded-xl mb-6 grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Full Name</label>
                           <input required placeholder="e.g. Gordon Ramsay" value={newName} onChange={e => setNewName(e.target.value)} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand" />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">System Role</label>
                           <select required value={newRole} onChange={e => setNewRole(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand bg-white">
                             {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Login Username</label>
                           <input required placeholder="e.g. gordon" value={newUsername} onChange={e => setNewUsername(e.target.value)} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand" />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Temporary Password</label>
                           <div className="relative">
                             <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                             <input required placeholder="******" value={newPassword} onChange={e => setNewPassword(e.target.value)} type="password" className="pl-9 w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand" />
                           </div>
                        </div>
                        <div className="col-span-2 flex justify-end mt-2">
                           <button type="submit" className="bg-brand text-white font-bold px-6 py-2 rounded-lg shadow-sm hover:bg-brand-dark transition-colors">Create User Profile</button>
                        </div>
                      </form>
                    )}

                    <div className="flex-1 overflow-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left border-collapse">
                         <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                           <tr>
                             <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                             <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Username</th>
                             <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role Access</th>
                             <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                           {users.map(u => (
                             <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                               <td className="p-4 font-bold text-slate-800">{u.name}</td>
                               <td className="p-4 text-sm text-slate-600 font-mono">@{u.username}</td>
                               <td className="p-4">
                                  <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${u.role_id === 'admin' ? 'bg-amber-100 text-amber-700 border border-amber-200' : u.role_id === 'manager' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {u.role_name}
                                  </span>
                               </td>
                               <td className="p-4 text-right">
                                  <button onClick={() => handleDeleteUser(u.id, u.username)} title="Delete Staff" className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                     <Trash2 size={16} />
                                  </button>
                               </td>
                             </tr>
                           ))}
                           {users.length === 0 && (
                             <tr><td colSpan={4} className="p-8 text-center text-slate-400">Loading users...</td></tr>
                           )}
                         </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6. Features */}
                {activeTab === 'features' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Feature Toggles</h2>
                    
                    {[
                      { key: 'enableAggregators', title: 'Online Aggregator Integration', desc: 'Sync orders automatically from UberEats, DoorDash, etc.' },
                      { key: 'enableInventory', title: 'Inventory Module', desc: 'Enable full stock management, recipes, and PO generation.' },
                      { key: 'enableCrm', title: 'CRM & Loyalty', desc: 'Customer database and automated marketing tools.' },
                    ].map(feat => (
                      <div key={feat.key} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                        <div>
                           <h4 className="font-bold text-slate-800">{feat.title}</h4>
                           <p className="text-xs text-slate-500">{feat.desc}</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full cursor-pointer transition-colors relative ${(localSettings as any)[feat.key] ? 'bg-brand' : 'bg-slate-300'}`}
                             onClick={() => setLocalSettings({...localSettings, [feat.key]: !(localSettings as any)[feat.key]})}>
                           <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${(localSettings as any)[feat.key] ? 'left-7' : 'left-1'}`}></div>
                        </div>
                      </div>
                    ))}

                  </div>
                )}

             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
