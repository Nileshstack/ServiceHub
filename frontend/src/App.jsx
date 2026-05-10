import { Route, Routes, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOtp from './pages/VerifyOtp';
import CustomerDashboard from './pages/CustomerDashboard';
import VendorDashboard from './pages/VendorDashboard';
import BookingPage from './pages/Booking';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

function SignedOutOnly({ children }) {
  const { isAuthenticated, user, bootstrapping } = useAuth();
  if (bootstrapping) {
    return (
      <div className="min-h-[55vh] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Restoring checkpoints…
      </div>
    );
  }
  if (!isAuthenticated) return children;
  return <Navigate to={user.role === 'vendor' ? '/dashboard/vendor' : '/dashboard/customer'} replace />;
}

export default function App() {
  return (
    <>
      <Toaster toastOptions={{ className: 'text-sm shadow-xl px-6 py-3', duration: 3200 }} position="top-right" />

      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route
            path="/login"
            element={
              <SignedOutOnly>
                <Login />
              </SignedOutOnly>
            }
          />
          <Route
            path="/signup"
            element={
              <SignedOutOnly>
                <Signup />
              </SignedOutOnly>
            }
          />
          <Route
            path="/verify-otp"
            element={
              <SignedOutOnly>
                <VerifyOtp />
              </SignedOutOnly>
            }
          />
        </Route>

        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard/customer" element={<CustomerDashboard />} />
            <Route path="/booking/:serviceId" element={<BookingPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['vendor']} />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard/vendor" element={<VendorDashboard />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['customer', 'vendor']} />}>
          <Route element={<MainLayout />}>
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
