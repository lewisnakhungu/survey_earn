import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore } from '../store';
import PaymentModal from '../components/PaymentModal';

export default function ActivationPage() {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [showPayment, setShowPayment] = useState(false);
  const firstName = user?.name?.split(' ')[0] || 'there';

  const benefits = [
    { icon: '💸', text: 'Earn KSh 600–700 per task' },
    { icon: '📱', text: 'Instant M-Pesa withdrawals' },
    { icon: '📋', text: 'Access 14+ daily surveys' }
  ];

  function handleLogout() {
    authStore.logout();
    navigate('/login');
  }

  return (
    <div className="activation-page-glass">
      
      {/* Background animated blobs for glass effect */}
      <div className="glass-blob blob-1"></div>
      <div className="glass-blob blob-2"></div>
      <div className="glass-blob blob-3"></div>
      
      <div className="glass-container">
        
        <div className="activation-top-nav">
          <button className="btn-logout-ghost" onClick={handleLogout}>
            &larr; Switch Account
          </button>
        </div>

        <div className="glass-card">
          <div className="glass-header">
            <span className="glass-badge">Final Step</span>
            <h1 className="glass-title">Activate Account</h1>
            <p className="glass-subtitle">Welcome, {firstName}! Complete your activation to unlock all tasks.</p>
          </div>

          <div className="glass-benefits">
            {benefits.map((b, i) => (
              <div key={i} className="glass-benefit-item" style={{ animationDelay: `${0.1 + i * 0.1}s` }}>
                <span className="glass-benefit-icon">{b.icon}</span>
                <span className="glass-benefit-text">{b.text}</span>
              </div>
            ))}
          </div>

          <div className="glass-fee-box">
            <div className="fee-amount">KSh 200</div>
            <div className="fee-label">One-Time Activation Fee</div>
            <div className="fee-refund-note">✅ Automatically refunded to your earning wallet</div>
          </div>

          <button className="btn-glass-activate" onClick={() => setShowPayment(true)}>
            Activate Now
          </button>
          
          <div className="glass-footer-note">
            🔒 Secure M-Pesa STK Push • Instant Activation
          </div>
        </div>

      </div>

      {showPayment && (
        <PaymentModal
          onClose={() => setShowPayment(false)}
          taskId={null}
        />
      )}
    </div>
  );
}
