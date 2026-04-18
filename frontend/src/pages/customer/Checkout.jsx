import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../services/api';

// Load Razorpay script dynamically
const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => api.get(`/bookings/${bookingId}`).then(r => r.data),
  });

  const { mutate: createOrder, isPending } = useMutation({
    mutationFn: () => api.post('/payments/create-order', { bookingId }),
    onSuccess: async ({ data }) => {
      const loaded = await loadRazorpay();
      if (!loaded) return toast.error('Failed to load payment gateway');

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: 'BookEase',
        description: booking?.service?.name,
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment successful!');
            navigate(`/confirmation/${bookingId}`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: {
          name: booking?.user?.name,
          email: booking?.user?.email,
        },
        theme: { color: '#1D9E75' },
        modal: {
          ondismiss: () => toast('Payment cancelled', { icon: 'ℹ️' }),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to initiate payment'),
  });

  if (isLoading) return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-4">
      <div className="skeleton h-6 w-1/2" />
      <div className="skeleton h-48 rounded-xl" />
    </div>
  );

  if (!booking) return <div className="text-center py-20 text-gray-400">Booking not found.</div>;

  const PLATFORM_FEE = 20;
  const total = booking.totalAmount + PLATFORM_FEE;

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Complete your booking</h1>

      <div className="card mb-4">
        <h2 className="font-medium text-gray-900 mb-4">Order summary</h2>
        <div className="flex gap-4 mb-4 pb-4 border-b border-gray-100">
          <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0">
            {booking.service?.images?.[0]
              ? <img src={booking.service.images[0]} alt="" className="w-full h-full object-cover" />
              : null
            }
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">{booking.service?.name}</p>
            <p className="text-xs text-gray-400 mt-1">
              {booking.slot ? format(new Date(booking.slot.startTime), 'PPp') : ''}
            </p>
            {booking.address && <p className="text-xs text-gray-400">{booking.address}</p>}
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Service fee</span><span>₹{booking.totalAmount}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Platform fee</span><span>₹{PLATFORM_FEE}</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100">
            <span>Total</span><span>₹{total}</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => createOrder()}
        disabled={isPending || booking.status !== 'PENDING'}
        className="btn-primary w-full py-3 text-base"
      >
        {isPending ? 'Loading payment...' : `Pay ₹${total} with Razorpay`}
      </button>
      <p className="text-xs text-gray-400 text-center mt-3">
        Secured by Razorpay. Your payment details are encrypted.
      </p>
    </div>
  );
}
