import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';

function ServiceForm({ initial, onSubmit, isPending, onClose }) {
  const [form, setForm] = useState(initial || { name: '', description: '', price: '', duration: '', categoryId: '' });
  const [images, setImages] = useState([]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/admin/categories').then(r => r.data),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    images.forEach(img => fd.append('images', img));
    onSubmit(fd);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-semibold text-gray-900">{initial ? 'Edit service' : 'Add service'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service name</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select className="input" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Select...</option>
              {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
              <input type="number" className="input" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
              <input type="number" className="input" required value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="input resize-none" rows={3} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
            <input type="file" accept="image/*" multiple onChange={e => setImages([...e.target.files])}
              className="text-sm text-gray-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isPending} className="btn-primary flex-1">
              {isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MyServices() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const { data: services, isLoading } = useQuery({
    queryKey: ['my-services'],
    queryFn: () => api.get('/services').then(r => r.data.services),
  });

  const { mutate: create, isPending: creating } = useMutation({
    mutationFn: (fd) => api.post('/services', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { toast.success('Service created'); qc.invalidateQueries(['my-services']); setShowForm(false); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const { mutate: remove } = useMutation({
    mutationFn: (id) => api.delete(`/services/${id}`),
    onSuccess: () => { toast.success('Service removed'); qc.invalidateQueries(['my-services']); },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">My services</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Add service</button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card space-y-3">
              <div className="skeleton aspect-video rounded-lg" />
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : services?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {services.map((s) => (
            <div key={s.id} className="card">
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-3">
                {s.images?.[0]
                  ? <img src={s.images[0]} alt={s.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">No image</div>
                }
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{s.name}</h3>
              <p className="text-sm text-gray-400 mb-3">{s.category?.name} · {s.duration} min · ₹{s.price}</p>
              <div className="flex gap-2">
                <button onClick={() => setEditing(s)} className="btn-secondary text-xs flex-1">Edit</button>
                <button onClick={() => remove(s.id)} className="text-xs text-red-500 border border-red-100 rounded-lg px-3 py-1.5 hover:bg-red-50">Remove</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-3xl mb-3">🛠️</p>
          <p className="text-sm">No services yet. Add your first service!</p>
        </div>
      )}

      {showForm && (
        <ServiceForm isPending={creating} onSubmit={create} onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}
