// pages/admin/Dashboard.jsx
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { StatCardSkeleton } from '../../components/shared/Skeletons';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then(r => r.data),
  });

  const cards = [
    { label: 'Total revenue', value: `₹${stats?.totalRevenue?.toLocaleString() || 0}`, color: 'text-primary-600' },
    { label: 'Total users', value: stats?.totalUsers || 0, color: 'text-gray-900' },
    { label: 'Total bookings', value: stats?.totalBookings || 0, color: 'text-blue-600' },
    { label: 'Active services', value: stats?.totalServices || 0, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Admin dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : cards.map(({ label, value, color }) => (
            <div key={label} className="card">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className={`text-2xl font-semibold ${color}`}>{value}</p>
            </div>
          ))
        }
      </div>
    </div>
  );
}
