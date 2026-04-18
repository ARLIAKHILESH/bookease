// pages/provider/Bookings.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/shared/StatusBadge';

export function ProviderBookings() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('All');

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['provider-bookings-full'],
    queryFn: () => api.get('/bookings/provider').then(r => r.data),
  });

  const { mutate: complete } = useMutation({
    mutationFn: (id) => api.put(`/bookings/${id}/complete`),
    onSuccess: () => { toast.success('Marked as completed'); qc.invalidateQueries(['provider-bookings-full']); },
  });

  const filtered = bookings?.filter(b => filter === 'All' || b.status === filter) || [];

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-gray-900">Bookings</h1>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {['All', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filter === s ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {s === 'All' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
          </div>
        ) : filtered.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Slot</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-900">{b.user?.name}</p>
                    <p className="text-xs text-gray-400">{b.user?.phone}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{b.service?.name}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">
                    {b.slot ? format(new Date(b.slot.startTime), 'MMM d, h:mm a') : '—'}
                  </td>
                  <td className="px-5 py-3 font-medium text-primary-600">₹{b.totalAmount}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-5 py-3">
                    {b.status === 'CONFIRMED' && (
                      <button onClick={() => complete(b.id)}
                        className="text-xs btn-primary py-1 px-3">
                        Mark done
                      </button>
                    )}
                  </td>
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

export default ProviderBookings;
