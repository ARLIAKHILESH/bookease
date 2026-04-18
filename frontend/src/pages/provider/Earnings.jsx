import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfMonth } from 'date-fns';
import api from '../../services/api';

export default function Earnings() {
  const { data: bookings } = useQuery({
    queryKey: ['provider-bookings-earnings'],
    queryFn: () => api.get('/bookings/provider').then(r => r.data),
  });

  const paid = bookings?.filter(b => b.payment?.status === 'PAID') || [];
  const totalRevenue = paid.reduce((s, b) => s + b.totalAmount, 0);
  const thisMonth = paid.filter(b => new Date(b.createdAt) >= startOfMonth(new Date()))
    .reduce((s, b) => s + b.totalAmount, 0);

  const chartData = Array.from({ length: 30 }).map((_, i) => {
    const date = subDays(new Date(), 29 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const revenue = paid
      .filter(b => format(new Date(b.createdAt), 'yyyy-MM-dd') === dateStr)
      .reduce((s, b) => s + b.totalAmount, 0);
    return { date: format(date, 'MMM d'), revenue };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Earnings</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">Total earnings</p>
          <p className="text-2xl font-semibold text-primary-600">₹{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">This month</p>
          <p className="text-2xl font-semibold text-gray-900">₹{thisMonth.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">Completed bookings</p>
          <p className="text-2xl font-semibold text-gray-900">{paid.length}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-medium text-gray-900 mb-4">Revenue — last 30 days</h2>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1D9E75" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#1D9E75" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
              interval={6} />
            <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
              tickFormatter={v => `₹${v}`} />
            <Tooltip formatter={v => [`₹${v}`, 'Revenue']}
              contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            <Area type="monotone" dataKey="revenue" stroke="#1D9E75" fill="url(#revGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Payout history */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 font-medium text-gray-900">Payout history</div>
        {paid.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {paid.slice(0, 20).map(b => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-500 text-xs">
                    {format(new Date(b.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td className="px-5 py-3 text-gray-700">{b.service?.name}</td>
                  <td className="px-5 py-3 text-gray-500">{b.user?.name}</td>
                  <td className="px-5 py-3 text-right font-medium text-primary-600">₹{b.totalAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-10 text-gray-400 text-sm">No earnings yet.</div>
        )}
      </div>
    </div>
  );
}
