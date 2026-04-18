import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import api from '../../services/api';
import StatusBadge from '../../components/shared/StatusBadge';

export default function AdminBookings() {
  const [status, setStatus] = useState('');

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['admin-bookings', status],
    queryFn: () => api.get('/admin/bookings', { params: status ? { status } : {} }).then(r => r.data),
  });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-gray-900">All bookings</h1>

      <div className="flex gap-3">
        <select className="input w-48" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REFUNDED'].map(s => (
            <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
          ))}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
          </div>
        ) : bookings?.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Booking ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Payment</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs text-gray-400">{b.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{b.user?.name}</td>
                  <td className="px-5 py-3 text-gray-500">{b.service?.name}</td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {format(new Date(b.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td className="px-5 py-3 font-medium text-primary-600">₹{b.totalAmount}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      b.payment?.status === 'PAID' ? 'bg-primary-50 text-primary-700' :
                      b.payment?.status === 'FAILED' ? 'bg-red-50 text-red-600' :
                      'bg-yellow-50 text-yellow-700'
                    }`}>
                      {b.payment?.status || 'Unpaid'}
                    </span>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-gray-400 text-sm">No bookings found.</div>
        )}
      </div>
    </div>
  );
}
