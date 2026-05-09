import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore, liveWithdrawals } from '../store';
import { BottomNav, ActivateModal } from './Dashboard';
import PaymentModal from '../components/PaymentModal';
import WithdrawModal from '../components/WithdrawModal';

export default function WalletPage() {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [showActivate, setShowActivate] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  function handleWithdraw() {
    if (!user?.activated) {
      setShowActivate(true);
    } else {
      setShowWithdraw(true);
    }
  }

  function handleActivateAccount() {
    setShowActivate(false);
    setShowPayment(true);
  }

  return (
    <div>
      <nav className="top-nav">
        <div className="top-nav-brand">
          <span style={{ fontSize: '20px' }}>💰</span>
          Your Wallet
        </div>
      </nav>
      <div className="page-content">
        {/* Balance Card */}
        <div className="wallet-balance-card" style={{ margin: '12px', borderRadius: '12px' }}>
          <div className="wallet-balance-label">Available Balance</div>
          <div className="wallet-balance-amount">{user?.balance?.toLocaleString() || 1000} KSh</div>
          <div className="wallet-stats">
            <div className="wallet-stat">
              <div className="wallet-stat-label">Pending</div>
              <div className="wallet-stat-value">{user?.pending || 0} KSh</div>
            </div>
            <div className="wallet-stat">
              <div className="wallet-stat-label">Withdraw</div>
              <div className="wallet-stat-value" style={{ fontSize: '13px' }}>M-Pesa</div>
            </div>
            <div className="wallet-stat">
              <div className="wallet-stat-label">Total Earned</div>
              <div className="wallet-stat-value">{user?.totalEarned?.toLocaleString() || 1500} KSh</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="wallet-actions">
          <button className="btn-withdraw-gray" onClick={handleWithdraw}>Withdraw</button>
          <button className="btn-earn-blue" onClick={() => navigate('/dashboard')}>Earn More</button>
        </div>

        {/* Activation Steps */}
        {!user?.activated && (
          <div className="activation-section">
            <div className="activation-section-header">
              <span className="activation-section-icon">🔒</span>
              <span className="activation-section-title">Step 1/4: Account Activation (Pending)</span>
            </div>
            <p className="activation-section-desc">Activate your account to unlock all features:</p>
            <div className="activation-list">
              <div className="activation-list-item">Pay 100 KSh activation fee via M-Pesa</div>
              <div className="activation-list-item">Unlock survey access and earning features</div>
              <div className="activation-list-item">Enable M-Pesa withdrawals</div>
              <div className="activation-list-item">Join referral program</div>
              <div className="activation-list-item">Activation fee is added to your balance</div>
            </div>
            <button className="btn-activate-now" onClick={handleActivateAccount}>🔓 Activate Account Now – 100 KSh</button>
          </div>
        )}

        {/* Recent Withdrawals */}
        <div className="recent-withdrawals-section" style={{ margin: '0 12px 16px' }}>
          <div className="recent-withdrawals-header">Recent Withdrawals</div>
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-text">No withdrawals yet</div>
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: 6 }}>Complete surveys to earn and withdraw</p>
          </div>
        </div>
      </div>
      {showActivate && <ActivateModal onClose={() => setShowActivate(false)} onActivate={handleActivateAccount} />}
      {showPayment && <PaymentModal onClose={() => setShowPayment(false)} />}
      {showWithdraw && <WithdrawModal onClose={() => setShowWithdraw(false)} user={user} />}

      <BottomNav active="wallet" />
    </div>
  );
}
