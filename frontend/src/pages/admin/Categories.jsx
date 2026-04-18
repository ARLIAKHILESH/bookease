import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';

const DEFAULT_CATEGORIES = [
  { name: 'Salon', slug: 'salon', icon: '💇' },
  { name: 'Cleaning', slug: 'cleaning', icon: '🧹' },
  { name: 'Repair', slug: 'repair', icon: '🔧' },
  { name: 'Fitness', slug: 'fitness', icon: '💪' },
  { name: 'Tutoring', slug: 'tutoring', icon: '📚' },
  { name: 'Pet care', slug: 'pet-care', icon: '🐾' },
];

export default function AdminCategories() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', slug: '', icon: '' });

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api.get('/admin/categories').then(r => r.data),
  });

  const { mutate: create, isPending } = useMutation({
    mutationFn: () => api.post('/admin/categories', form),
    onSuccess: () => {
      toast.success('Category created');
      qc.invalidateQueries(['admin-categories']);
      setForm({ name: '', slug: '', icon: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const seedDefaults = async () => {
    for (const cat of DEFAULT_CATEGORIES) {
      try { await api.post('/admin/categories', cat); } catch {}
    }
    toast.success('Default categories added');
    qc.invalidateQueries(['admin-categories']);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Categories</h1>
        <button onClick={seedDefaults} className="btn-secondary text-sm">
          + Seed defaults
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Add form */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-900">Add category</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input className="input" placeholder="e.g. Salon" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
            <input className="input" placeholder="e.g. salon" value={form.slug}
              onChange={e => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icon (emoji)</label>
            <input className="input" placeholder="e.g. 💇" value={form.icon}
              onChange={e => setForm({ ...form, icon: e.target.value })} />
          </div>
          <button onClick={() => create()} disabled={isPending || !form.name || !form.slug}
            className="btn-primary w-full">
            {isPending ? 'Creating...' : 'Create category'}
          </button>
        </div>

        {/* List */}
        <div className="card">
          <h2 className="font-medium text-gray-900 mb-4">Existing categories</h2>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-10 rounded-lg" />)}
            </div>
          ) : categories?.length ? (
            <div className="space-y-2">
              {categories.map(cat => (
                <div key={cat.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-xl">{cat.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{cat.name}</p>
                    <p className="text-xs text-gray-400">/{cat.slug}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">
              No categories yet. Click "Seed defaults" to add the basics.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
