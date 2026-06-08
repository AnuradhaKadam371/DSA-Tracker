import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { adminAPI } from '../../api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', { search, page }],
    queryFn: () => adminAPI.getUsers({ search, page, limit: 20 }).then((r) => r.data),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => adminAPI.updateRole(id, role),
    onSuccess: () => { toast.success('Role updated'); queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }); },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminAPI.updateStatus(id, isActive),
    onSuccess: () => { toast.success('Status updated'); queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteUser(id),
    onSuccess: () => { toast.success('User deleted'); queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }); },
  });

  const users = data?.data || [];
  const totalPages = Math.ceil((data?.total || 0) / 20);

  return (
    <PageWrapper title="User Management" subtitle={`${data?.total || 0} users`}>
      <div className="relative mb-6 max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search users..." className="input-field pl-10" />
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-secondary border-b border-border">
                <th className="text-left py-3 px-2">User</th>
                <th className="text-left py-3 px-2">Email</th>
                <th className="text-left py-3 px-2">Role</th>
                <th className="text-left py-3 px-2">Status</th>
                <th className="text-left py-3 px-2">Problems</th>
                <th className="text-left py-3 px-2">Streak</th>
                <th className="text-left py-3 px-2">Joined</th>
                <th className="text-left py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-border/50">
                  <td className="py-3 px-2 font-medium">{u.username}</td>
                  <td className="py-3 px-2 text-text-secondary">{u.email}</td>
                  <td className="py-3 px-2">
                    <select value={u.role} onChange={(e) => roleMutation.mutate({ id: u._id, role: e.target.value })} className="bg-secondary border border-border rounded px-2 py-1 text-xs">
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-2">{u.totalProblems}</td>
                  <td className="py-3 px-2">{u.streak?.current || 0}</td>
                  <td className="py-3 px-2 text-text-secondary">{formatDate(u.createdAt)}</td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1">
                      <button onClick={() => statusMutation.mutate({ id: u._id, isActive: !u.isActive })} className="text-xs btn-secondary px-2 py-1">
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => { if (confirm('Delete user?')) deleteMutation.mutate(u._id); }} className="text-xs text-red-400 hover:underline px-1">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-2"><ChevronLeft size={18} /></button>
          <span className="text-sm text-text-secondary">Page {page} of {totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={!data?.hasMore} className="btn-secondary p-2"><ChevronRight size={18} /></button>
        </div>
      )}
    </PageWrapper>
  );
}
