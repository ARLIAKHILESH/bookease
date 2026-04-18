import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

export default function CustomerLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-primary-600">BookEase</Link>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/services" className="text-gray-600 hover:text-gray-900">Services</Link>
            {user ? (
              <>
                {user.role === 'PROVIDER' && (
                  <Link to="/provider" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                )}
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="text-gray-600 hover:text-gray-900">Admin</Link>
                )}
                <Link to="/my-bookings" className="text-gray-600 hover:text-gray-900">My bookings</Link>
                <div className="flex items-center gap-3">
                  <Link to="/profile">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-800 text-sm font-medium">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                  </Link>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-gray-700">Logout</button>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link to="/login" className="btn-secondary text-sm py-1.5">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        © 2025 BookEase. All rights reserved.
      </footer>
    </div>
  );
}
