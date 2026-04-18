import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [address, setAddress] = useState('');

  const { data: service, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: () => api.get(`/services/${id}`).then(r => r.data),
  });

  const { data: slotsData } = useQuery({
    queryKey: ['slots', id, selectedDate],
    queryFn: () => api.get(`/slots/${id}`, { params: { date: selectedDate } }).then(r => r.data),
    enabled: !!id,
  });

  const { mutate: createBooking, isPending } = useMutation({
    mutationFn: () => api.post('/bookings', {
      serviceId: id,
      slotId: selectedSlot,
      address,
    }),
    onSuccess: ({ data }) => {
      toast.success('Booking created! Proceeding to payment...');
      navigate(`/checkout/${data.id}`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Booking failed'),
  });

  const handleBook = () => {
    if (!user) return navigate('/login');
    if (!selectedSlot) return toast.error('Please select a time slot');
    createBooking();
  };

  if (isLoading) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <div className="skeleton aspect-video rounded-xl" />
          <div className="skeleton h-6 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
        </div>
        <div className="skeleton h-80 rounded-xl" />
      </div>
    </div>
  );

  if (!service) return <div className="text-center py-20 text-gray-400">Service not found.</div>;

  const avgRating = service.reviews?.length
    ? (service.reviews.reduce((a, r) => a + r.rating, 0) / service.reviews.length).toFixed(1)
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="md:col-span-2 space-y-6">
          {/* Image */}
          <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
            {service.images?.[0]
              ? <img src={service.images[0]} alt={service.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-gray-300">No image</div>
            }
          </div>

          {/* Info */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-2xl font-semibold text-gray-900">{service.name}</h1>
              <span className="text-2xl font-semibold text-primary-600 shrink-0">₹{service.price}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
              <span>📍 {service.provider?.user?.name}</span>
              <span>⏱ {service.duration} min</span>
              <span>📁 {service.category?.name}</span>
              {avgRating && <span>⭐ {avgRating} ({service.reviews.length} reviews)</span>}
            </div>
            {service.description && (
              <p className="text-gray-600 text-sm leading-relaxed">{service.description}</p>
            )}
          </div>

          {/* Reviews */}
          {service.reviews?.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-900 mb-4">Reviews</h2>
              <div className="space-y-4">
                {service.reviews.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-800 text-sm font-medium shrink-0">
                      {r.user?.name?.[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-800">{r.user?.name}</span>
                        <span className="text-xs text-yellow-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      </div>
                      {r.comment && <p className="text-sm text-gray-500">{r.comment}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Booking sidebar */}
        <div className="card h-fit sticky top-24">
          <h3 className="font-semibold text-gray-900 mb-4">Book this service</h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select date</label>
            <input
              type="date"
              className="input"
              value={selectedDate}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); }}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Available slots</label>
            {slotsData?.length ? (
              <div className="grid grid-cols-2 gap-2">
                {slotsData.map((slot) => (
                  <button
                    key={slot.id}
                    disabled={slot.isBooked}
                    onClick={() => setSelectedSlot(slot.id)}
                    className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                      slot.isBooked
                        ? 'bg-gray-50 text-gray-300 cursor-not-allowed'
                        : selectedSlot === slot.id
                          ? 'bg-primary-400 text-white'
                          : 'bg-primary-50 text-primary-800 hover:bg-primary-100'
                    }`}
                  >
                    {format(new Date(slot.startTime), 'h:mm a')}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">No slots available for this date.</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address (optional)</label>
            <textarea
              className="input resize-none"
              rows={2}
              placeholder="For home visit services..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <button
            onClick={handleBook}
            disabled={isPending || !selectedSlot}
            className="btn-primary w-full py-3"
          >
            {isPending ? 'Creating booking...' : `Book for ₹${service.price}`}
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">You'll be taken to payment next</p>
        </div>
      </div>
    </div>
  );
}
