import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import { useAppStore } from './store/useAppStore';
import { AppLayout } from './components/layout/AppLayout';

// --- Lazy-load all pages for performance and code splitting ---

// Auth / Onboarding
const SplashScreen = lazy(() => import('./pages/auth/SplashScreen'));
const LandingPage = lazy(() => import('./pages/auth/LandingPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const OTPPage = lazy(() => import('./pages/auth/OTPPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ShopOnboarding = lazy(() => import('./pages/auth/ShopOnboarding'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ProfileSetup = lazy(() => import('./pages/auth/ProfileSetup'));

// Core
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));

// Inventory
const ProductList = lazy(() => import('./pages/inventory/ProductList'));
const AddEditProduct = lazy(() => import('./pages/inventory/AddEditProduct'));
const BarcodeScanner = lazy(() => import('./pages/inventory/BarcodeScanner'));
const BarcodeGenerator = lazy(() => import('./pages/inventory/BarcodeGenerator'));
const InventoryAnalytics = lazy(() => import('./pages/inventory/InventoryAnalytics'));
const ReceiptOCR = lazy(() => import('./pages/inventory/ReceiptOCR'));

// Customers
const CustomerList = lazy(() => import('./pages/customers/CustomerList'));
const AddCustomer = lazy(() => import('./pages/customers/AddCustomer'));
const CustomerProfile = lazy(() => import('./pages/customers/CustomerProfile'));
const CustomerPortal = lazy(() => import('./pages/customers/CustomerPortal'));
const CustomerGroups = lazy(() => import('./pages/customers/CustomerGroups'));

// Vendors
const VendorList = lazy(() => import('./pages/vendors/VendorList'));
const AddVendor = lazy(() => import('./pages/vendors/AddVendor'));
const VendorProfile = lazy(() => import('./pages/vendors/VendorProfile'));
const VendorPortal = lazy(() => import('./pages/vendors/VendorPortal'));

// Billing
const InvoiceGenerator = lazy(() => import('./pages/billing/InvoiceGenerator'));
const DigitalReceipt = lazy(() => import('./pages/billing/DigitalReceipt'));
const CashBook = lazy(() => import('./pages/billing/CashBook'));
const ExpenseManager = lazy(() => import('./pages/billing/ExpenseManager'));
const AddExpense = lazy(() => import('./pages/billing/AddExpense'));
const QRPaymentPage = lazy(() => import('./pages/billing/QRPaymentModal'));

// Orders
const OrderList = lazy(() => import('./pages/orders/OrderList'));
const CreateOrder = lazy(() => import('./pages/orders/CreateOrder'));
const OrderDetail = lazy(() => import('./pages/orders/OrderDetail'));
const OrderCalendar = lazy(() => import('./pages/orders/OrderCalendar'));

// AI Features
const AIAdvisor = lazy(() => import('./pages/ai/AIAdvisor'));
const AIProfitSimulator = lazy(() => import('./pages/ai/AIProfitSimulator'));
const AIDashboard = lazy(() => import('./pages/ai/AIDashboard'));

// Analytics & Reports
const AnalyticsDashboard = lazy(() => import('./pages/analytics/AnalyticsDashboard'));
const ReportsCenter = lazy(() => import('./pages/analytics/ReportsCenter'));

// Loyalty Program
const LoyaltyProgram = lazy(() => import('./pages/loyalty/LoyaltyProgram'));

// Employee Management
const EmployeeManagement = lazy(() => import('./pages/employees/EmployeeManagement'));
const AddEmployee = lazy(() => import('./pages/employees/AddEmployee'));

// Multi-Store
const MultiStoreManagement = lazy(() => import('./pages/multistore/MultiStoreManagement'));
const AddStore = lazy(() => import('./pages/multistore/AddStore'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

// System
const SyncDashboard = lazy(() => import('./pages/system/SyncDashboard'));
const NotificationCenter = lazy(() => import('./pages/system/NotificationCenter'));
const SettingsPage = lazy(() => import('./pages/system/SettingsPage'));
const BackupRestore = lazy(() => import('./pages/system/BackupRestore'));
const ActivityLogs = lazy(() => import('./pages/system/ActivityLogs'));
const HelpCenter = lazy(() => import('./pages/system/HelpCenter'));
const NotFound = lazy(() => import('./pages/system/NotFound'));
const ServerError = lazy(() => import('./pages/system/ServerError'));
const OfflineFallback = lazy(() => import('./pages/system/OfflineFallback'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
    <div className="flex flex-col items-center gap-4">
      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
        <svg className="animate-spin h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading Smart Microshop Hub...</p>
    </div>
  </div>
);

function App() {
  const checkSession = useAuthStore(state => state.checkSession);
  const setOnlineStatus = useAppStore(state => state.setOnlineStatus);

  useEffect(() => {
    checkSession();

    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkSession, setOnlineStatus]);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public / Auth Routes */}
          <Route path="/" element={<Navigate to="/splash" replace />} />
          <Route path="/splash" element={<SplashScreen />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/otp" element={<OTPPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={<ShopOnboarding />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/offline" element={<OfflineFallback />} />
          <Route path="/500" element={<ServerError />} />

          {/* Customer Self-Service Portal (public-facing) */}
          <Route path="/portal/:storeId" element={<CustomerPortal />} />

          {/* Vendor Self-Service Portal (public-facing) */}
          <Route path="/vendor-portal/:storeId" element={<VendorPortal />} />

          {/* Protected App Routes */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Inventory */}
            <Route path="/inventory" element={<ProductList />} />
            <Route path="/inventory/add" element={<AddEditProduct />} />
            <Route path="/inventory/edit/:id" element={<AddEditProduct />} />
            <Route path="/inventory/scanner" element={<BarcodeScanner />} />
            <Route path="/inventory/barcode-generator" element={<BarcodeGenerator />} />
            <Route path="/inventory/analytics" element={<InventoryAnalytics />} />
            <Route path="/inventory/ocr" element={<ReceiptOCR />} />

            {/* Customers */}
            <Route path="/customers" element={<CustomerList />} />
            <Route path="/customers/new" element={<AddCustomer />} />
            <Route path="/customers/:id" element={<CustomerProfile />} />
            <Route path="/customers/groups" element={<CustomerGroups />} />

            {/* Vendors */}
            <Route path="/vendors" element={<VendorList />} />
            <Route path="/vendors/new" element={<AddVendor />} />
            <Route path="/vendors/:id" element={<VendorProfile />} />

            {/* Billing */}
            <Route path="/billing/new" element={<InvoiceGenerator />} />
            <Route path="/billing/receipt/:id" element={<DigitalReceipt />} />
            <Route path="/billing/qr-payment" element={<QRPaymentPage />} />
            <Route path="/cashbook" element={<CashBook />} />
            <Route path="/expenses" element={<ExpenseManager />} />
            <Route path="/expenses/new" element={<AddExpense />} />

            {/* Orders */}
            <Route path="/orders" element={<OrderList />} />
            <Route path="/orders/new" element={<CreateOrder />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/orders/calendar" element={<OrderCalendar />} />

            {/* AI */}
            <Route path="/ai" element={<AIDashboard />} />
            <Route path="/ai/advisor" element={<AIAdvisor />} />
            <Route path="/ai/simulator" element={<AIProfitSimulator />} />

            {/* Analytics */}
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="/reports" element={<ReportsCenter />} />

            {/* Loyalty */}
            <Route path="/loyalty" element={<LoyaltyProgram />} />

            {/* Employees */}
            <Route path="/employees" element={<EmployeeManagement />} />
            <Route path="/employees/new" element={<AddEmployee />} />

            {/* Multi-Store */}
            <Route path="/stores" element={<MultiStoreManagement />} />
            <Route path="/stores/new" element={<AddStore />} />

            {/* Admin */}
            <Route path="/admin" element={<AdminDashboard />} />

            {/* System */}
            <Route path="/sync" element={<SyncDashboard />} />
            <Route path="/notifications" element={<NotificationCenter />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/backup" element={<BackupRestore />} />
            <Route path="/activity-logs" element={<ActivityLogs />} />
            <Route path="/help" element={<HelpCenter />} />
          </Route>

          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
