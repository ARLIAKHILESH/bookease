import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminProviders() {
  const qc = useQueryClient();

  const { data: providers, isLoading } = useQuery({
    queryKey: ['admin-providers'],
    queryFn: () => api.get('/admin/providers').then(r => r.data),
  });

  const { mutate: approve } = useMutation({
    mutationFn: (id) => api.put(`/admin/providers/${id}/approve`),
    onSuccess: () => { toast.success('Provider approved'); qc.invalidateQueries(['admin-providers']); },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-gray-900">Providers</h1>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
          </div>
        ) : providers?.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Provider</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Services</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {providers.map(p => (
                <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-800 text-xs font-medium">
                        {p.user?.name?.[0]}
                      </div>
                      <span className="font-medium text-gray-900">{p.user?.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{p.user?.email}</td>
                  <td className="px-5 py-3 text-gray-500">{p.services?.length || 0} services</td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      p.isApproved ? 'bg-primary-50 text-primary-700' : 'bg-yellow-50 text-yellow-700'
                    }`}>
                      {p.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {!p.isApproved && (
                      <button
                        onClick={() => approve(p.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-primary-200 text-primary-700 hover:bg-primary-50 transition-colors"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-gray-400 text-sm">No providers yet.</div>
        )}
      </div>
    </div>
  );
}
