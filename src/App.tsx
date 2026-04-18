import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PosLayout from './layouts/PosLayout';
import PosPage from './pages/PosPage';
import KdsPage from './pages/KdsPage';
import TablesPage from './pages/TablesPage';
import AdminLayout from './layouts/AdminLayout';
import ReportsDashboardPage from './pages/admin/ReportsDashboardPage';
import DetailedReportsPage from './pages/admin/DetailedReportsPage';
import MenuManagementPage from './pages/admin/MenuManagementPage';
import InventoryDashboardPage from './pages/admin/InventoryDashboardPage';
import OrdersDashboardPage from './pages/admin/OrdersDashboardPage';
import SettingsPage from './pages/admin/SettingsPage';
import LoginPage from './pages/auth/LoginPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Catch-all Auth Redirect */}
        <Route path="/" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'chef']}><Navigate to="/login" replace /></ProtectedRoute>} />
        
        {/* POS Module */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'manager']}><PosLayout /></ProtectedRoute>}>
          <Route path="/pos" element={<PosPage />} />
          <Route path="/tables" element={<TablesPage />} />
        </Route>

        {/* KDS Module */}
        <Route path="/kds" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'chef']}><KdsPage /></ProtectedRoute>} />

        {/* Admin Module */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'manager']}><AdminLayout /></ProtectedRoute>}>
          <Route path="/admin" element={<Navigate to="/admin/reports" replace />} />
          <Route path="/admin/reports" element={<ReportsDashboardPage />} />
          <Route path="/admin/detailed-reports" element={<DetailedReportsPage />} />
          <Route path="/admin/orders" element={<OrdersDashboardPage />} />
          <Route path="/admin/inventory" element={<InventoryDashboardPage />} />
          
          {/* Strict Admin Only Routes inside Admin Hub */}
          <Route path="/admin/menu" element={<ProtectedRoute allowedRoles={['admin']}><MenuManagementPage /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><SettingsPage /></ProtectedRoute>} />
          
          <Route path="/admin/crm" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><div className="p-8 font-bold text-slate-500">CRM Module Coming Soon</div></ProtectedRoute>} />
        </Route>

        {/* Generic 404 */}
        <Route path="*" element={<div className="p-8 text-xl font-bold flex justify-center items-center h-screen">404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
