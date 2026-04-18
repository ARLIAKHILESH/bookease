import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import api from '../../services/api';

export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    if (!accessToken) return navigate('/login');

    // Fetch user profile with the new token
    api.get('/users/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then(({ data }) => {
      setAuth(data, accessToken, refreshToken);
      if (data.role === 'PROVIDER') navigate('/provider');
      else if (data.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    }).catch(() => navigate('/login'));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Signing you in...</p>
      </div>
    </div>
  );
}
