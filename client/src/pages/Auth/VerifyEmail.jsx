import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { authAPI } from '../../api';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    authAPI.verifyEmail(token)
      .then(() => { setStatus('success'); setMessage('Email verified successfully!'); })
      .catch((err) => { setStatus('error'); setMessage(err.response?.data?.message || 'Verification failed'); });
  }, [token]);

  return (
    <AuthLayout title="Email Verification">
      {status === 'loading' && <LoadingSpinner />}
      {status === 'success' && (
        <div className="text-center space-y-4">
          <CheckCircle size={48} className="text-green-400 mx-auto" />
          <p className="text-text-secondary">{message}</p>
          <Link to="/login"><Button className="w-full">Go to Login</Button></Link>
        </div>
      )}
      {status === 'error' && (
        <div className="text-center space-y-4">
          <XCircle size={48} className="text-red-400 mx-auto" />
          <p className="text-text-secondary">{message}</p>
          <Link to="/login"><Button className="w-full">Go to Login</Button></Link>
        </div>
      )}
    </AuthLayout>
  );
}
