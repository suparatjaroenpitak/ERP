import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from './store';
import { Suspense, lazy } from 'react';

// Layouts
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';

// Auth Pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));

// Loading component
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-900">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      <p className="text-secondary-600 dark:text-secondary-400">กำลังโหลด...</p>
    </div>
  </div>
);

// Lazy loaded pages - Dashboard
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

// Sales Module
const CustomerListPage = lazy(() => import('./pages/sales/CustomerListPage'));
const SalesOrderListPage = lazy(() => import('./pages/sales/SalesOrderListPage'));
const QuotationListPage = lazy(() => import('./pages/sales/QuotationListPage'));
const InvoiceListPage = lazy(() => import('./pages/sales/InvoiceListPage'));

// Purchase Module
const SupplierListPage = lazy(() => import('./pages/purchase/SupplierListPage'));
const PurchaseOrderListPage = lazy(() => import('./pages/purchase/PurchaseOrderListPage'));
const GoodsReceiptPage = lazy(() => import('./pages/purchase/GoodsReceiptPage'));

// Inventory Module
const ItemListPage = lazy(() => import('./pages/inventory/ItemListPage'));
const WarehouseListPage = lazy(() => import('./pages/inventory/WarehouseListPage'));

// Production Module
const ProductionOrderListPage = lazy(() => import('./pages/production/ProductionOrderListPage'));

// QC Module
const QCInspectionListPage = lazy(() => import('./pages/qc/QCInspectionListPage'));

// Maintenance Module
const MaintenanceRequestListPage = lazy(() => import('./pages/maintenance/MaintenanceRequestListPage'));

// HR Module
const EmployeeListPage = lazy(() => import('./pages/hr/EmployeeListPage'));

// Accounting Module
const ChartOfAccountsPage = lazy(() => import('./pages/accounting/ChartOfAccountsPage'));
const JournalEntryPage = lazy(() => import('./pages/accounting/JournalEntryPage'));
const FinancialReportsPage = lazy(() => import('./pages/accounting/FinancialReportsPage'));

// Admin Pages
const SubscriptionPage = lazy(() => import('./pages/admin/SubscriptionPage'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const RoleManagementPage = lazy(() => import('./pages/admin/RoleManagementPage'));
const CompanySettingsPage = lazy(() => import('./pages/admin/CompanySettingsPage'));

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route wrapper (redirect to dashboard if authenticated)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPasswordPage />
              </PublicRoute>
            }
          />
        </Route>

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Sales Module */}
          <Route path="/sales/customers" element={<CustomerListPage />} />
          <Route path="/sales/orders" element={<SalesOrderListPage />} />
          <Route path="/sales/quotations" element={<QuotationListPage />} />
          <Route path="/sales/invoices" element={<InvoiceListPage />} />

          {/* Purchase Module */}
          <Route path="/purchase/suppliers" element={<SupplierListPage />} />
          <Route path="/purchase/orders" element={<PurchaseOrderListPage />} />
          <Route path="/purchase/goods-receipt" element={<GoodsReceiptPage />} />

          {/* Inventory Module */}
          <Route path="/inventory/items" element={<ItemListPage />} />
          <Route path="/inventory/warehouses" element={<WarehouseListPage />} />

          {/* Production Module */}
          <Route path="/production/orders" element={<ProductionOrderListPage />} />

          {/* QC Module */}
          <Route path="/qc/inspections" element={<QCInspectionListPage />} />

          {/* Maintenance Module */}
          <Route path="/maintenance/requests" element={<MaintenanceRequestListPage />} />

          {/* HR Module */}
          <Route path="/hr/employees" element={<EmployeeListPage />} />

          {/* Accounting Module */}
          <Route path="/accounting/chart-of-accounts" element={<ChartOfAccountsPage />} />
          <Route path="/accounting/journal-entries" element={<JournalEntryPage />} />
          <Route path="/accounting/reports" element={<FinancialReportsPage />} />

          {/* Admin */}
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/roles" element={<RoleManagementPage />} />
          <Route path="/admin/subscription" element={<SubscriptionPage />} />
          <Route path="/admin/company" element={<CompanySettingsPage />} />
        </Route>

        {/* Redirect root to dashboard or login */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-900">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-secondary-300 dark:text-secondary-600">404</h1>
                <p className="mt-4 text-xl text-secondary-600 dark:text-secondary-400">
                  ไม่พบหน้าที่คุณต้องการ
                </p>
                <a href="/dashboard" className="btn-primary mt-6 inline-block">
                  กลับหน้าหลัก
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;
