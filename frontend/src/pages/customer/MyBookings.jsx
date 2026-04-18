import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatusBadge from '../../components/shared/StatusBadge';
import { BookingRowSkeleton } from '../../components/shared/Skeletons';

const TABS = ['All', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function MyBookings() {
  const [activeTab, setActiveTab] = useState('All');
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['my-bookings', activeTab],
    queryFn: () => api.get('/bookings/my', {
      params: activeTab !== 'All' ? { status: activeTab } : {},
    }).then(r => r.data),
  });

  const { mutate: cancel } = useMutation({
    mutationFn: (id) => api.put(`/bookings/${id}/cancel`),
    onSuccess: () => {
      toast.success('Booking cancelled');
      queryClient.invalidateQueries(['my-bookings']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to cancel'),
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">My bookings</h1>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'All' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <BookingRowSkeleton key={i} />)
          : bookings?.length
            ? bookings.map((b) => (
                <div key={b.id} className="flex gap-4 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                    {b.service?.images?.[0]
                      ? <img src={b.service.images[0]} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No img</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-medium text-gray-900 text-sm truncate">{b.service?.name}</p>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-xs text-gray-400 mb-1">
                      {b.slot ? format(new Date(b.slot.startTime), 'PPp') : '—'}
                    </p>
                    <p className="text-sm font-medium text-primary-600">₹{b.totalAmount}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    {b.status === 'PENDING' && (
                      <Link to={`/checkout/${b.id}`} className="btn-primary text-xs py-1.5 px-3">Pay now</Link>
                    )}
                    {['PENDING', 'CONFIRMED'].includes(b.status) && (
                      <button
                        onClick={() => cancel(b.id)}
                        className="text-xs text-red-500 hover:text-red-700 py-1.5 px-3 border border-red-100 rounded-lg hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                    {b.status === 'COMPLETED' && !b.review && (
                      <button className="text-xs text-primary-600 hover:underline">Leave review</button>
                    )}
                  </div>
                </div>
              ))
            : (
              <div className="text-center py-16 text-gray-400">
                <p className="text-3xl mb-3">📋</p>
                <p className="text-sm">No bookings yet.</p>
                <Link to="/services" className="text-primary-600 text-sm hover:underline mt-2 block">
                  Browse services →
                </Link>
              </div>
            )
        }
      </div>
    </div>
  );
}
