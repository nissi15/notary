import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { AppShell } from './components/layout/AppShell';

// Lazy-loaded pages
const Login = lazy(() => import('./pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/auth/Register').then(m => ({ default: m.Register })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const ClientList = lazy(() => import('./pages/clients/ClientList').then(m => ({ default: m.ClientList })));
const ClientNew = lazy(() => import('./pages/clients/ClientNew').then(m => ({ default: m.ClientNew })));
const ClientDetail = lazy(() => import('./pages/clients/ClientDetail').then(m => ({ default: m.ClientDetail })));
const CaseList = lazy(() => import('./pages/cases/CaseList').then(m => ({ default: m.CaseList })));
const CaseNew = lazy(() => import('./pages/cases/CaseNew').then(m => ({ default: m.CaseNew })));
const CaseDetail = lazy(() => import('./pages/cases/CaseDetail').then(m => ({ default: m.CaseDetail })));
const TemplateList = lazy(() => import('./pages/documents/TemplateList').then(m => ({ default: m.TemplateList })));
const BillingOverview = lazy(() => import('./pages/billing/BillingOverview').then(m => ({ default: m.BillingOverview })));
const ReportsPage = lazy(() => import('./pages/reports/ReportsPage').then(m => ({ default: m.ReportsPage })));
const SettingsTabs = lazy(() => import('./pages/settings/SettingsTabs').then(m => ({ default: m.SettingsTabs })));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[var(--navy)] mb-2">NOTARE</h1>
        <div className="flex items-center justify-center gap-1 mt-3">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0ms]"></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:150ms]"></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:300ms]"></div>
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const { fetchSession } = useAuthStore();

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected app shell */}
          <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Clients */}
            <Route path="/clients" element={<ClientList />} />
            <Route path="/clients/new" element={<ClientNew />} />
            <Route path="/clients/:id" element={<ClientDetail />} />

            {/* Cases */}
            <Route path="/cases" element={<CaseList />} />
            <Route path="/cases/new" element={<CaseNew />} />
            <Route path="/cases/:id" element={<CaseDetail />} />

            {/* Other modules */}
            <Route path="/templates" element={<TemplateList />} />
            <Route path="/billing" element={<BillingOverview />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsTabs />} />
          </Route>

          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
