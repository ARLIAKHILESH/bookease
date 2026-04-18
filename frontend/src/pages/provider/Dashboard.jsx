import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';
import StatusBadge from '../../components/shared/StatusBadge';
import { StatCardSkeleton } from '../../components/shared/Skeletons';

export default function ProviderDashboard() {
  const { user } = useAuthStore();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['provider-bookings'],
    queryFn: () => api.get('/bookings/provider').then(r => r.data),
  });

  const stats = bookings ? {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
    revenue: bookings
      .filter(b => b.payment?.status === 'PAID')
      .reduce((s, b) => s + b.totalAmount, 0),
  } : null;

  // Build last 7 days chart data
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayBookings = bookings?.filter(b =>
      format(new Date(b.createdAt), 'yyyy-MM-dd') === dateStr
    ) || [];
    return {
      day: format(date, 'EEE'),
      bookings: dayBookings.length,
      revenue: dayBookings.filter(b => b.payment?.status === 'PAID').reduce((s, b) => s + b.totalAmount, 0),
    };
  });

  const recentBookings = bookings?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Welcome back, {user?.name} 👋</h1>
        <p className="text-sm text-gray-400 mt-1">Here's what's happening today</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : [
              { label: 'Total revenue', value: `₹${stats?.revenue?.toLocaleString() || 0}`, color: 'text-primary-600' },
              { label: 'Total bookings', value: stats?.total || 0, color: 'text-gray-900' },
              { label: 'Confirmed', value: stats?.confirmed || 0, color: 'text-blue-600' },
              { label: 'Completed', value: stats?.completed || 0, color: 'text-gray-500' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card">
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <p className={`text-2xl font-semibold ${color}`}>{value}</p>
              </div>
            ))
        }
      </div>

      {/* Chart */}
      <div className="card">
        <h2 className="font-medium text-gray-900 mb-4">Last 7 days</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={24}>
            <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #f0f0f0' }}
              formatter={(v, name) => [name === 'revenue' ? `₹${v}` : v, name]}
            />
            <Bar dataKey="bookings" fill="#1D9E75" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent bookings */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-900">Recent bookings</h2>
        </div>
        {recentBookings.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Slot</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((b) => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{b.user?.name}</td>
                  <td className="px-5 py-3 text-gray-500">{b.service?.name}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">
                    {b.slot ? format(new Date(b.slot.startTime), 'MMM d, h:mm a') : '—'}
                  </td>
                  <td className="px-5 py-3 text-primary-600 font-medium">₹{b.totalAmount}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-10 text-gray-400 text-sm">No bookings yet.</div>
        )}
      </div>
    </div>
  );
}
