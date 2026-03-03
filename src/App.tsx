import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Dashboard } from './pages/Dashboard';
import { LandingPage } from './pages/LandingPage';
import { AppShell } from './components/layout/AppShell';

// Client pages
import { ClientList } from './pages/clients/ClientList';
import { ClientNew } from './pages/clients/ClientNew';
import { ClientDetail } from './pages/clients/ClientDetail';

// Case pages
import { CaseList } from './pages/cases/CaseList';
import { CaseNew } from './pages/cases/CaseNew';
import { CaseDetail } from './pages/cases/CaseDetail';

// Other pages
import { TemplateList } from './pages/documents/TemplateList';
import { BillingOverview } from './pages/billing/BillingOverview';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsTabs } from './pages/settings/SettingsTabs';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--navy)] mb-2">NOTARE</h1>
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }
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
    </BrowserRouter>
  );
}
