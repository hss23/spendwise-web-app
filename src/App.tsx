import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Toaster } from './components/ui/toaster';
import { Toaster as SonnerToaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import AuthRequired from './components/auth/AuthRequired';
import Login from './pages/Login';
import Landing from './pages/Landing';
import GoogleCallback from './pages/GoogleCallback';
import GroupInvite from './pages/GroupInvite';
import CurrencySelection from './pages/CurrencySelection';
import SecuritySetup from './pages/SecuritySetup';
import Dashboard from './pages/Dashboard';
import TransactionHistory from './pages/TransactionHistory';
import RecurringExpenses from './pages/RecurringExpenses';
import ViewAllBudgets from './pages/ViewAllBudgets';
import Reports from './pages/Reports';
import SavingsGoals from './pages/SavingsGoals';
import Groups from './pages/Groups';
import GroupDetail from './pages/GroupDetail';
import Settings from './pages/Settings';
import ProfileSettings from './pages/ProfileSettings';
import CategorySettings from './pages/CategorySettings';
import DateFormatSettings from './pages/DateFormatSettings';
import ExportSettings from './pages/ExportSettings';
import NotificationsSettings from './pages/NotificationsSettings';
import CardManagement from './pages/CardManagement';
// Purchase plans disabled - see PURCHASES_ENABLED in services/SubscriptionService.ts
// import SubscriptionPlans from './pages/SubscriptionPlans';
import NotFound from './pages/NotFound';
import OfflineIndicator from './components/OfflineIndicator';
import AppShell from './components/layout/AppShell';
import './App.css';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Router wraps AuthProvider: the provider uses useNavigate to bounce
          the user to /login when the API reports an expired session. */}
      <Router>
        <AuthProvider>
          <div className="app-container">
            <OfflineIndicator />
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/auth/google/callback" element={<GoogleCallback />} />
              {/* Public by design: an invitee may not have an account yet. */}
              <Route path="/invite/groups/:token" element={<GroupInvite />} />

              {/* Onboarding routes (no auth required) */}
              <Route path="/currency-selection" element={<CurrencySelection />} />
              <Route path="/security-setup" element={<SecuritySetup />} />
              <Route path="/settings/profile" element={<ProfileSettings />} />
              
              {/* Protected app routes.
                  AppShell is a layout route: it adds the desktop sidebar and
                  centres content from `lg` up, and is inert on mobile. */}
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={
                  <AuthRequired>
                    <Dashboard />
                  </AuthRequired>
                } />
                <Route path="/transaction-history" element={
                  <AuthRequired>
                    <TransactionHistory />
                  </AuthRequired>
                } />
                <Route path="/recurring-expenses" element={
                  <AuthRequired>
                    <RecurringExpenses />
                  </AuthRequired>
                } />
                <Route path="/view-all-budgets" element={
                  <AuthRequired>
                    <ViewAllBudgets />
                  </AuthRequired>
                } />
                <Route path="/reports" element={
                  <AuthRequired>
                    <Reports />
                  </AuthRequired>
                } />
                <Route path="/savings-goals" element={
                  <AuthRequired>
                    <SavingsGoals />
                  </AuthRequired>
                } />
                <Route path="/groups" element={
                  <AuthRequired>
                    <Groups />
                  </AuthRequired>
                } />
                <Route path="/groups/:id" element={
                  <AuthRequired>
                    <GroupDetail />
                  </AuthRequired>
                } />
                <Route path="/card-management" element={
                  <AuthRequired>
                    <CardManagement />
                  </AuthRequired>
                } />
                {/* Purchase plans disabled
                <Route path="/subscription-plans" element={
                  <AuthRequired>
                    <SubscriptionPlans />
                  </AuthRequired>
                } />
                */}

                {/* Settings routes */}
                <Route path="/settings" element={
                  <AuthRequired>
                    <Settings />
                  </AuthRequired>
                } />
                <Route path="/settings/categories" element={
                  <AuthRequired>
                    <CategorySettings />
                  </AuthRequired>
                } />
                <Route path="/settings/date-format" element={
                  <AuthRequired>
                    <DateFormatSettings />
                  </AuthRequired>
                } />
                <Route path="/settings/export" element={
                  <AuthRequired>
                    <ExportSettings />
                  </AuthRequired>
                } />
                <Route path="/settings/notifications" element={
                  <AuthRequired>
                    <NotificationsSettings />
                  </AuthRequired>
                } />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            <Toaster />
            <SonnerToaster position="top-center" />
          </div>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
