import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store';

// Layouts
import CustomerLayout from './components/layout/CustomerLayout';
import ProviderLayout from './components/layout/ProviderLayout';
import AdminLayout from './components/layout/AdminLayout';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AuthCallback from './pages/auth/AuthCallback';

// Customer pages
import Home from './pages/customer/Home';
import Services from './pages/customer/Services';
import ServiceDetail from './pages/customer/ServiceDetail';
import Checkout from './pages/customer/Checkout';
import Confirmation from './pages/customer/Confirmation';
import MyBookings from './pages/customer/MyBookings';
import Profile from './pages/customer/Profile';

// Provider pages
import ProviderDashboard from './pages/provider/Dashboard';
import MyServices from './pages/provider/MyServices';
import SlotManager from './pages/provider/SlotManager';
import ProviderBookings from './pages/provider/Bookings';
import Earnings from './pages/provider/Earnings';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminProviders from './pages/admin/Providers';
import AdminBookings from './pages/admin/Bookings';
import AdminCategories from './pages/admin/Categories';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Customer */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route path="/checkout/:bookingId" element={
            <ProtectedRoute><Checkout /></ProtectedRoute>
          } />
          <Route path="/confirmation/:bookingId" element={
            <ProtectedRoute><Confirmation /></ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute><MyBookings /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
        </Route>

        {/* Provider */}
        <Route path="/provider" element={
          <ProtectedRoute role="PROVIDER"><ProviderLayout /></ProtectedRoute>
        }>
          <Route index element={<ProviderDashboard />} />
          <Route path="services" element={<MyServices />} />
          <Route path="slots" element={<SlotManager />} />
          <Route path="bookings" element={<ProviderBookings />} />
          <Route path="earnings" element={<Earnings />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="providers" element={<AdminProviders />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="categories" element={<AdminCategories />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
