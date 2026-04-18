import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', search, role],
    queryFn: () => api.get('/admin/users', { params: { search, role } }).then(r => r.data),
  });

  const { mutate: toggleBan } = useMutation({
    mutationFn: (id) => api.put(`/admin/users/${id}/ban`),
    onSuccess: () => { toast.success('User status updated'); qc.invalidateQueries(['admin-users']); },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-gray-900">Users</h1>

      <div className="flex gap-3">
        <input className="input max-w-xs" placeholder="Search by name or email..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input w-40" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="PROVIDER">Provider</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
          </div>
        ) : users?.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-400 text-left">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-5 py-3 text-gray-500">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700' :
                      u.role === 'PROVIDER' ? 'bg-blue-50 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      u.isBanned ? 'bg-red-50 text-red-600' : 'bg-primary-50 text-primary-700'
                    }`}>{u.isBanned ? 'Banned' : 'Active'}</span>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => toggleBan(u.id)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        u.isBanned
                          ? 'border-primary-200 text-primary-700 hover:bg-primary-50'
                          : 'border-red-100 text-red-500 hover:bg-red-50'
                      }`}
                    >
                      {u.isBanned ? 'Unban' : 'Ban'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-gray-400 text-sm">No users found.</div>
        )}
      </div>
    </div>
  );
}
