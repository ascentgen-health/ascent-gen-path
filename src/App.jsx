import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Layout from '@/components/Layout';
import Landing from '@/pages/Landing';
import Dashboard from '@/pages/Dashboard';
import Records from '@/pages/Records';
import About from '@/pages/About';
import Trends from '@/pages/Trends';
import Settings from '@/pages/Settings';
import Admin from '@/pages/Admin';
import Subscribe from '@/pages/Subscribe';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import OnboardingFlow from '@/components/OnboardingFlow';
import FlameVisualizationDemo from '@/pages/FlameVisualizationDemo';

const RedirectToLogin = () => {
  useEffect(() => { base44.auth.redirectToLogin('/'); }, []);
  return null;
};

// Handles the dashboard route with three outcomes:
// 1. Subscribed (trial/active) → show Dashboard
// 2. Cancelled/expired → redirect to /subscribe
// 3. New user (null status) → show OnboardingFlow fullscreen
const DashboardGate = () => {
  const { isAuthenticated, authChecked, user } = useAuth();

  if (!authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: '#080910' }}>
        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    base44.auth.redirectToLogin('/');
    return null;
  }

  // Founder always gets dashboard
  if (user?.email === 'bendcwilliamson@me.com') return <Dashboard />;

  const status = user?.subscription_status;

  // Checkout grace period — just returned from Stripe
  const checkoutPending = localStorage.getItem('ascentgen_checkout_pending');
  if (checkoutPending) {
    const age = Date.now() - parseInt(checkoutPending, 10);
    if (age < 120000) return <Dashboard />;
    localStorage.removeItem('ascentgen_checkout_pending');
  }

  // Active subscription — show dashboard
  if (status === 'trial' || status === 'active') {
    localStorage.removeItem('ascentgen_checkout_pending');
    return <Dashboard />;
  }

  // Cancelled or expired — send to subscribe page
  if (status === 'cancelled' || status === 'expired') {
    return <Navigate to="/subscribe" replace />;
  }

  // New user (null/undefined) — show OnboardingFlow fullscreen
  return <OnboardingFlow />;
};

// Protects all non-dashboard routes
const ProtectedRoute = ({ element }) => {
  const { isAuthenticated, authChecked, user } = useAuth();

  if (!authChecked) return null;

  if (!isAuthenticated) {
    base44.auth.redirectToLogin('/');
    return null;
  }

  if (user?.email === 'bendcwilliamson@me.com') return element;

  const status = user?.subscription_status;

  const checkoutPending = localStorage.getItem('ascentgen_checkout_pending');
  if (checkoutPending) {
    const age = Date.now() - parseInt(checkoutPending, 10);
    if (age < 120000) return element;
    localStorage.removeItem('ascentgen_checkout_pending');
  }

  if (status === 'trial' || status === 'active') return element;

  return <Navigate to="/subscribe" replace />;
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, authChecked } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'success') {
      localStorage.setItem('ascentgen_checkout_pending', Date.now().toString());
      window.history.replaceState({}, '', '/');
    }
  }, []);

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: '#080910' }}>
        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    if (authError.type === 'auth_required') return <Landing />;
  }

  if (isAuthenticated && authChecked) {
    return (
      <Routes>
        <Route path="/subscribe" element={<Subscribe />} />
        <Route element={<Layout />}>
          <Route path="/"         element={<DashboardGate />} />
          <Route path="/records"  element={<ProtectedRoute element={<Records />}  />} />
          <Route path="/log"      element={<ProtectedRoute element={<Records />}  />} />
          <Route path="/history"  element={<ProtectedRoute element={<Records />}  />} />
          <Route path="/about"    element={<ProtectedRoute element={<About />}    />} />
          <Route path="/trends"   element={<ProtectedRoute element={<Trends />}   />} />
          <Route path="/settings" element={<ProtectedRoute element={<Settings />} />} />
          <Route path="/admin"    element={<ProtectedRoute element={<Admin />}    />} />
        </Route>
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms"   element={<Terms />}   />
        <Route path="/flame-demo" element={<FlameVisualizationDemo />} />
        <Route path="*"        element={<PageNotFound />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="*" element={<RedirectToLogin />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;