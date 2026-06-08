import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { authAPI } from '../../api';
import { getPasswordStrength } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [errors, setErrors] = useState({});

  const strength = getPasswordStrength(form.password);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.username || form.username.length < 3) errs.username = 'Username must be at least 3 characters';
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await authAPI.register({ username: form.username, email: form.email, password: form.password });
      setVerified(true);
      toast.success('Account created! Check your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <AuthLayout title="Verify your email" subtitle="We've sent a verification link to your inbox">
        <div className="text-center space-y-4">
          <p className="text-text-secondary">Check <strong>{form.email}</strong> and click the verification link to activate your account.</p>
          <Link to="/login"><Button className="w-full">Go to Login</Button></Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create account" subtitle="Start tracking your DSA revision journey">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Username" name="username" value={form.username} onChange={handleChange} error={errors.username} placeholder="coder123" />
        <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" />
        <div>
          <div className="relative">
            <Input label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} error={errors.password} placeholder="••••••••" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-text-secondary">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2">
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${strength.level}%`, backgroundColor: strength.color }} />
              </div>
              <p className="text-xs mt-1" style={{ color: strength.color }}>{strength.label}</p>
            </div>
          )}
        </div>
        <Input label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="••••••••" />
        <Button type="submit" loading={loading} className="w-full">Create Account</Button>
        <button type="button" disabled className="w-full btn-secondary opacity-50 cursor-not-allowed">Google — Coming Soon</button>
        <p className="text-center text-sm text-text-secondary">
          Already have an account? <Link to="/login" className="text-accent hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
