import { usePosStore } from '../store/usePosStore';
import { useKdsStore } from '../store/useKdsStore';
import { useMenuStore } from '../store/useMenuStore';
import { useCurrency } from '../hooks/useCurrency';
import { useSettingsStore } from '../store/useSettingsStore';

export default function PosPage() {
  const { 
    cart, orderType, selectedCategoryId, setSelectedCategory, addToCart, 
    updateQuantity, removeFromCart, clearCart, getSubtotal, getTax, getCGST, getSGST, getTotal 
  } = usePosStore();
  
  const { dispatchTicket } = useKdsStore();
  const { formatMoney } = useCurrency();
  const { settings } = useSettingsStore();

  const handleSendKOT = () => {
    dispatchTicket(cart, orderType, undefined, { 
       subtotal: getSubtotal(), 
       taxTotal: getTax(), 
       cgstTotal: getCGST(),
       sgstTotal: getSGST(),
       grandTotal: getTotal() 
    });
    clearCart();
    // Simulate toast/notification
  };

  const { items: globalMenu, categories: globalCategories } = useMenuStore();

  const filteredMenu = selectedCategoryId === 'c1' 
    ? globalMenu 
    : globalMenu.filter(m => m.categoryId === selectedCategoryId);

  return (
    <div className="flex w-full h-full divide-x divide-slate-200">
      {/* Categories Sidebar */}
      <div className="w-24 bg-white flex flex-col items-center py-4 space-y-4 shadow-sm z-10 overflow-y-auto scrollbar-hide">
        {globalCategories.map(cat => {
          const isActive = selectedCategoryId === cat.id;
          return (
            <button 
              key={cat.id} 
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center transition-colors border ${isActive ? 'bg-brand-light text-brand-dark border-brand-light' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}
            >
              <span className="text-xs font-semibold mt-1">{cat.name}</span>
            </button>
          )
        })}
      </div>

      {/* Main Items Grid */}
      <div className="flex-1 bg-slate-50 p-6 flex flex-col">
        <div className="flex justify-between items-center mb-6 shrink-0">
          <h1 className="text-2xl font-display font-bold text-slate-800">Menu</h1>
          <input type="text" placeholder="Search items (Alt+S)" className="px-4 py-2 w-64 rounded-xl border border-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand" />
        </div>
        
        <div className="grid grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-6">
          {filteredMenu.map(item => (
            <div 
              key={item.id} 
              onClick={() => addToCart(item)}
              className="bg-white rounded-2xl p-4 shadow-card hover:shadow-md cursor-pointer border border-transparent hover:border-brand-light transition-all flex flex-col justify-between h-40"
            >
              <div>
                <div className="text-sm text-brand font-bold mb-1">{item.type.toUpperCase()}</div>
                <h3 className="font-bold text-slate-800 leading-tight">{item.name}</h3>
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="font-display font-bold text-lg border-l-4 border-brand pl-2">{formatMoney(item.price)}</span>
                <button className="w-8 h-8 rounded-full bg-brand hover:bg-brand-dark text-white flex items-center justify-center font-bold pb-0.5 transition-colors">+</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart/Checkout Panel */}
      <div className="w-96 bg-white flex flex-col shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-10 shrink-0">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-bold font-display">Current Order</h2>
            <p className="text-sm text-slate-500">Order #042 • Dine In</p>
          </div>
          <button onClick={clearCart} className="text-brand font-medium text-sm hover:underline">Clear All</button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <span className="text-4xl mb-2">🛒</span>
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(c => (
              <div key={c.id} className="flex justify-between items-start bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                <div className="flex-1 mr-2">
                  <h4 className="font-bold text-slate-800">{c.menuItem.name}</h4>
                  <div className="text-brand text-sm font-bold mt-1">{formatMoney(c.menuItem.price * c.quantity)}</div>
                </div>
                <div className="flex items-center space-x-2 bg-slate-50 p-1 rounded-lg border border-slate-100 shrink-0">
                  <button onClick={() => { c.quantity === 1 ? removeFromCart(c.id) : updateQuantity(c.id, -1) }} className="w-7 h-7 bg-white rounded flex items-center justify-center text-slate-600 font-bold shadow-sm hover:text-brand">-</button>
                  <span className="font-semibold w-6 text-center">{c.quantity}</span>
                  <button onClick={() => updateQuantity(c.id, 1)} className="w-7 h-7 bg-white rounded flex items-center justify-center text-slate-600 font-bold shadow-sm hover:text-brand">+</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Actions */}
        <div className="p-6 bg-white border-t border-slate-200 shadow-sticky-bottom shrink-0">
          <div className="space-y-2 mb-4 text-sm font-medium">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatMoney(getSubtotal())}</span>
            </div>
            {settings.currencySymbol === '₹' ? (
              <>
                <div className="flex justify-between text-slate-500">
                  <span>CGST</span>
                  <span>{formatMoney(getCGST())}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>SGST</span>
                  <span>{formatMoney(getSGST())}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-slate-500">
                <span>Tax ({settings.taxRate}%)</span>
                <span>{formatMoney(getTax())}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-xl mt-2 pt-2 border-t border-dashed border-slate-300">
              <span>Total</span>
              <span className="text-brand">{formatMoney(getTotal())}</span>
            </div>
          </div>
          <button disabled={cart.length === 0} onClick={handleSendKOT} className="w-full h-tap-lg bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg shadow-lg flex items-center justify-center space-x-2 transition-transform active:scale-95">
            <span>Pay {formatMoney(getTotal())}</span>
          </button>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button disabled={cart.length === 0} className="h-12 bg-slate-100 disabled:opacity-50 text-slate-700 font-semibold rounded-xl hover:bg-slate-200">Hold</button>
            <button disabled={cart.length === 0} onClick={handleSendKOT} className="h-12 bg-status-preparing disabled:opacity-50 text-white font-semibold rounded-xl hover:bg-amber-600 shadow-sm">Send KOT</button>
          </div>
        </div>
      </div>
    </div>
  );
}
