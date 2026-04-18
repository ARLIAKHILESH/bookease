import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import api from '../../services/api';

export default function Confirmation() {
  const { bookingId } = useParams();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking-confirm', bookingId],
    queryFn: () => api.get(`/bookings/${bookingId}`).then(r => r.data),
  });

  if (isLoading) return (
    <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
      <div className="skeleton w-16 h-16 rounded-full mx-auto" />
      <div className="skeleton h-5 w-1/2 mx-auto" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl">
        ✅
      </div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Booking confirmed!</h1>
      <p className="text-gray-500 text-sm mb-8">
        A confirmation has been sent to your email.
      </p>

      {booking && (
        <div className="card text-left mb-6 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Booking ID</span>
            <span className="font-mono text-xs text-gray-700">{booking.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Service</span>
            <span className="font-medium text-gray-800">{booking.service?.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Date & time</span>
            <span className="font-medium text-gray-800">
              {booking.slot ? format(new Date(booking.slot.startTime), 'PPp') : '—'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Amount paid</span>
            <span className="font-medium text-primary-600">₹{booking.totalAmount + 20}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="text-primary-800 font-medium bg-primary-50 px-2 py-0.5 rounded-full text-xs">
              Confirmed
            </span>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link to="/my-bookings" className="btn-secondary flex-1 text-center py-2.5 text-sm">
          View my bookings
        </Link>
        <Link to="/" className="btn-primary flex-1 text-center py-2.5 text-sm">
          Back to home
        </Link>
      </div>
    </div>
  );
}
