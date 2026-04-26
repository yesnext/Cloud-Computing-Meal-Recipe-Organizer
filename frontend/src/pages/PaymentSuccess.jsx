import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

function PaymentSuccess() {
  const [status, setStatus] = useState('Verifying your payment...');
  const navigate = useNavigate();
  const location = useLocation();
  const verified = useRef(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (verified.current) return;
      verified.current = true;

      const params = new URLSearchParams(location.search);
      const sessionId = params.get('session_id');
      const inviteId = params.get('invite_id');

      if (!sessionId || !inviteId) {
        setStatus('Invalid payment return URL.');
        setTimeout(() => navigate('/guests'), 3000);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        await axios.get(`http://localhost:5000/api/invites/checkout/success?session_id=${sessionId}&invite_id=${inviteId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setStatus('Payment successful! Your +1 has been added. Redirecting...');
        setTimeout(() => navigate('/guests'), 3000);
      } catch (err) {
        setStatus(err.response?.data?.message || 'Payment verification failed. Please contact support.');
      }
    };

    verifyPayment();
  }, [location, navigate]);

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-surface-light dark:bg-surface-dark p-12 shadow-lg">
          <h1 className="text-2xl font-semibold text-text-light dark:text-text-dark mb-4">
            Processing
          </h1>
          <p className="text-secondary-light dark:text-secondary-dark text-lg">
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccess;
