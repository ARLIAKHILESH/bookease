import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function Profile() {
  const { user, setAuth, accessToken, refreshToken } = useAuthStore();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: () => api.put('/users/me', form),
    onSuccess: ({ data }) => {
      setAuth({ ...user, ...data }, accessToken, refreshToken);
      toast.success('Profile updated');
    },
    onError: () => toast.error('Update failed'),
  });

  const { mutate: changePassword, isPending: pwPending } = useMutation({
    mutationFn: () => api.put('/users/me/password', pwForm),
    onSuccess: () => {
      toast.success('Password changed');
      setPwForm({ currentPassword: '', newPassword: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Profile</h1>

      {/* Avatar */}
      <div className="card flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-800 text-2xl font-semibold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-400">{user?.email}</p>
          <span className="text-xs bg-primary-50 text-primary-800 px-2 py-0.5 rounded-full mt-1 inline-block">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Edit profile */}
      <div className="card space-y-4">
        <h2 className="font-medium text-gray-900">Edit profile</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
          <input className="input" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input className="input" placeholder="+91 98765 43210" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <button onClick={() => updateProfile()} disabled={isPending} className="btn-primary">
          {isPending ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      {/* Change password */}
      {user?.password !== undefined && (
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-900">Change password</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current password</label>
            <input type="password" className="input" value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
            <input type="password" className="input" value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
          <button onClick={() => changePassword()} disabled={pwPending} className="btn-primary">
            {pwPending ? 'Changing...' : 'Change password'}
          </button>
        </div>
      )}
    </div>
  );
}
