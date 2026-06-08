import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Flame, BookOpen, CheckCircle, Target } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import StatCard from '../../components/ui/StatCard';
import { userAPI } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { ACCENT_COLORS } from '../../constants';
import { downloadJSON } from '../../utils/helpers';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [tab, setTab] = useState('profile');
  const { user, setUser, logout } = useAuthStore();
  const { theme, accent, layout, setTheme, setAccent, setLayout } = useThemeStore();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({ username: user?.username || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => userAPI.getProfile().then((r) => r.data.data),
  });

  const updateProfile = useMutation({
    mutationFn: (data) => userAPI.updateProfile(data),
    onSuccess: (res) => {
      setUser(res.data.data);
      toast.success('Profile updated');
    },
  });

  const updatePrefs = useMutation({
    mutationFn: (data) => userAPI.updatePreferences(data),
    onSuccess: () => toast.success('Preferences saved'),
  });

  const changePassword = useMutation({
    mutationFn: (data) => userAPI.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirm: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const handleExport = async () => {
    const { data } = await userAPI.exportData();
    downloadJSON(data.data, `dsa-tracker-export-${Date.now()}.json`);
    toast.success('Data exported');
  };

  const handleDelete = async () => {
    if (deleteConfirm !== 'DELETE') {
      toast.error('Type DELETE to confirm');
      return;
    }
    await userAPI.deleteAccount();
    logout();
    navigate('/login');
    toast.success('Account deleted');
  };

  const stats = profile?.stats;

  return (
    <PageWrapper title="Profile & Settings">
      <div className="flex gap-2 mb-6 border-b border-border">
        {['profile', 'preferences', 'account'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-all -mb-px ${
              tab === t ? 'border-accent text-accent' : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="max-w-2xl space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Flame} label="Streak" value={stats?.streak?.current || 0} suffix=" days" />
            <StatCard icon={BookOpen} label="Problems" value={stats?.totalProblems || 0} />
            <StatCard icon={CheckCircle} label="Revisions" value={stats?.totalRevisions || 0} />
            <StatCard icon={Target} label="Completion" value={stats?.completionRate || 0} suffix="%" />
          </div>

          <div className="card space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center text-2xl font-bold text-accent">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-lg">{user?.username}</p>
                <p className="text-text-secondary text-sm">{user?.email}</p>
                <p className="text-xs text-text-secondary mt-1">
                  Member since {formatDate(user?.createdAt)} · Last login {formatDate(user?.lastLogin)}
                </p>
              </div>
            </div>
            <Input label="Username" value={profileForm.username} onChange={(e) => setProfileForm({ username: e.target.value })} />
            <Button onClick={() => updateProfile.mutate(profileForm)} loading={updateProfile.isPending}>Save Profile</Button>
          </div>
        </div>
      )}

      {tab === 'preferences' && (
        <div className="max-w-2xl card space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">Theme</label>
            <div className="flex gap-2">
              {['dark', 'light', 'system'].map((t) => (
                <button
                  key={t}
                  onClick={() => { setTheme(t); updatePrefs.mutate({ theme: t, accentColor: accent }); }}
                  className={`px-4 py-2 rounded-lg border capitalize text-sm ${theme === t ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-secondary'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">Accent Color</label>
            <div className="flex gap-3">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setAccent(c.id); updatePrefs.mutate({ theme, accentColor: c.id }); }}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${accent === c.id ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c.color }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">Dashboard Layout</label>
            <div className="flex gap-2">
              {['compact', 'comfortable'].map((l) => (
                <button
                  key={l}
                  onClick={() => setLayout(l)}
                  className={`px-4 py-2 rounded-lg border capitalize text-sm ${layout === l ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-secondary'}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="max-w-2xl space-y-6">
          <div className="card space-y-4">
            <h3 className="font-semibold">Change Password</h3>
            <Input label="Current Password" type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
            <Input label="New Password" type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
            <Input label="Confirm Password" type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} />
            <Button
              onClick={() => {
                if (passwordForm.newPassword !== passwordForm.confirm) return toast.error('Passwords do not match');
                changePassword.mutate({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
              }}
              loading={changePassword.isPending}
            >
              Update Password
            </Button>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-2">Export Data</h3>
            <p className="text-sm text-text-secondary mb-4">Download all your problems and revision history as JSON.</p>
            <Button variant="secondary" onClick={handleExport}>Export My Data</Button>
          </div>

          <div className="card border border-red-500/30">
            <h3 className="font-semibold text-red-400 mb-2">Danger Zone</h3>
            <p className="text-sm text-text-secondary mb-4">Permanently delete your account and all data. Type DELETE to confirm.</p>
            <Input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="Type DELETE" />
            <Button onClick={handleDelete} className="mt-3 bg-red-600 hover:bg-red-700">Delete Account</Button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
