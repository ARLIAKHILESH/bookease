import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, addMinutes } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function SlotManager() {
  const qc = useQueryClient();
  const [selectedService, setSelectedService] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(60);

  const { data: services } = useQuery({
    queryKey: ['my-services'],
    queryFn: () => api.get('/services').then(r => r.data.services),
  });

  const { data: slots, isLoading } = useQuery({
    queryKey: ['slots', selectedService, date],
    queryFn: () => api.get(`/slots/${selectedService}`, { params: { date } }).then(r => r.data),
    enabled: !!selectedService,
  });

  const { mutate: createSlot, isPending } = useMutation({
    mutationFn: () => {
      const start = new Date(`${date}T${startTime}`);
      const end = addMinutes(start, duration);
      return api.post('/slots', {
        serviceId: selectedService,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
    },
    onSuccess: () => { toast.success('Slot added'); qc.invalidateQueries(['slots']); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const { mutate: deleteSlot } = useMutation({
    mutationFn: (id) => api.delete(`/slots/${id}`),
    onSuccess: () => { toast.success('Slot removed'); qc.invalidateQueries(['slots']); },
    onError: (err) => toast.error(err.response?.data?.message || 'Cannot delete'),
  });

  const { mutate: blockSlot } = useMutation({
    mutationFn: (id) => api.put(`/slots/${id}/block`),
    onSuccess: () => { toast.success('Slot blocked'); qc.invalidateQueries(['slots']); },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Slot manager</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Add slot form */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-900">Add new slot</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
            <select className="input" value={selectedService} onChange={e => setSelectedService(e.target.value)}>
              <option value="">Select service...</option>
              {services?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" className="input" value={date}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={e => setDate(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start time</label>
              <input type="time" className="input" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
              <select className="input" value={duration} onChange={e => setDuration(Number(e.target.value))}>
                {[30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>
          <button
            onClick={() => createSlot()}
            disabled={isPending || !selectedService}
            className="btn-primary w-full"
          >
            {isPending ? 'Adding...' : '+ Add slot'}
          </button>
        </div>

        {/* Existing slots */}
        <div className="card">
          <h2 className="font-medium text-gray-900 mb-4">
            Slots for {format(new Date(date), 'MMM d, yyyy')}
          </h2>
          {!selectedService ? (
            <p className="text-sm text-gray-400 text-center py-8">Select a service to view slots</p>
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-10 rounded-lg" />)}
            </div>
          ) : slots?.length ? (
            <div className="space-y-2">
              {slots.map((slot) => (
                <div key={slot.id} className={`flex items-center justify-between p-3 rounded-lg border ${
                  slot.isBooked ? 'border-primary-200 bg-primary-50' :
                  slot.isBlocked ? 'border-gray-200 bg-gray-50 opacity-60' :
                  'border-gray-100'
                }`}>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {format(new Date(slot.startTime), 'h:mm a')} — {format(new Date(slot.endTime), 'h:mm a')}
                    </p>
                    <p className="text-xs text-gray-400">
                      {slot.isBooked ? '🔴 Booked' : slot.isBlocked ? '⚫ Blocked' : '🟢 Available'}
                    </p>
                  </div>
                  {!slot.isBooked && (
                    <div className="flex gap-2">
                      {!slot.isBlocked && (
                        <button onClick={() => blockSlot(slot.id)} className="text-xs text-gray-500 hover:text-gray-700">Block</button>
                      )}
                      <button onClick={() => deleteSlot(slot.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No slots for this date.</p>
          )}
        </div>
      </div>
    </div>
  );
}
