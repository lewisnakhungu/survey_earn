import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore, usersDb } from '../store';

export default function PaymentModal({ onClose, taskId = null }) {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [phone, setPhone] = useState(user?.phone || '');
  const [transactionId, setTransactionId] = useState('');
  const [mpesaMessage, setMpesaMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, initiating, waiting, error

  const isUnlock = !!taskId;
  // Randomized amount for unlock between 110 and 140
  const [amount] = useState(() => isUnlock ? Math.floor(Math.random() * (140 - 110 + 1)) + 110 : 200);
  
  const title = isUnlock ? 'Unlock This Task' : 'Activate Your Account';

  async function handleManualSubmit(e) {
    e.preventDefault();
    setErrorMessage('');

    if (transactionId.length < 8) {
      setErrorMessage('Please enter a valid Transaction ID.');
      return;
    }

    if (!mpesaMessage) {
      setErrorMessage('Please paste the M-Pesa confirmation message.');
      return;
    }

    // 1. Check if Transaction ID is in the message
    if (!mpesaMessage.toUpperCase().includes(transactionId.toUpperCase())) {
      setErrorMessage('The Transaction ID entered does not match the one in the M-Pesa message.');
      return;
    }

    // 2. Extract and verify amount
    // Matches "KSh 200.00" or "KSh200" or "KSh 1,200.00"
    const amountRegex = /KSh\s*([\d,.]+)/i;
    const match = mpesaMessage.match(amountRegex);
    
    if (!match) {
      setErrorMessage('Could not find the KSh amount in your message. Please paste the full message.');
      return;
    }

    const extractedAmount = parseFloat(match[1].replace(/,/g, ''));
    if (isNaN(extractedAmount) || extractedAmount < amount) {
      setErrorMessage(`Verification failed. The amount in the message (KSh ${extractedAmount || 0}) is less than the required KSh ${amount}.`);
      return;
    }

    setLoading(true);
    setStatus('verifying');

    // Simulated verification for manual payment
    setTimeout(() => {
      completePayment();
    }, 2500);
  }

  function completePayment() {
    let updatedUser;
    if (isUnlock) {
      const unlocked = [...(user?.unlockedTasks || [])];
      if (!unlocked.includes(taskId)) unlocked.push(taskId);
      updatedUser = { ...user, unlockedTasks: unlocked };
    } else {
      updatedUser = { ...user, activated: true, balance: (user?.balance || 0) + 200 };
    }
    
    authStore.setUser(updatedUser);
    try {
      const allUsers = usersDb.getAll();
      const idx = allUsers.findIndex(u => u.email === user?.email);
      if (idx !== -1) { allUsers[idx] = updatedUser; usersDb.save(allUsers); }
    } catch(e) {}
    
    onClose();
    if (!isUnlock) navigate('/dashboard');
  }

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="payment-modal-header">
          <h2 className="payment-modal-title" style={{ marginBottom: 0 }}>{title}</h2>
          <button className="payment-close-btn" onClick={onClose} aria-label="Close modal">&times;</button>
        </div>
        
        <div style={{ padding: '20px 0', textAlign: 'center' }}>
          <div style={{ background: 'var(--blue-bg, #f0f9ff)', padding: '15px', borderRadius: '12px', marginBottom: '15px', border: '1px solid var(--blue-light, #38bdf8)' }}>
            <p style={{ fontWeight: 700, color: 'var(--blue-primary, #0ea5e9)', fontSize: '18px', marginBottom: '5px' }}>
              Manual Payment
            </p>
            <p style={{ fontSize: '13px', color: 'var(--gray-600)' }}>
              Follow these steps to {isUnlock ? 'unlock this task' : 'activate your account'}:
            </p>
          </div>

          <div style={{ textAlign: 'left', background: 'var(--gray-50)', padding: '12px 15px', borderRadius: '12px', marginBottom: '20px' }}>
            <ol style={{ paddingLeft: '20px', fontSize: '13px', color: 'var(--gray-700)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>Go to <b>Lipa na M-Pesa</b> &gt; <b>Buy Goods</b></li>
              <li>Till Number: <b style={{ fontSize: '16px', color: 'var(--blue-primary)' }}>[TILL_NUMBER_PLACEHOLDER]</b></li>
              <li>Amount: <b>KSh {amount}</b></li>
              <li>Paste the confirmation message below to verify</li>
            </ol>
          </div>

          {loading ? (
            <div className="payment-loading">
              <div className="payment-spinner" />
              <div className="payment-loading-title">Verifying Payment...</div>
              <p style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '10px' }}>Analyzing M-Pesa message</p>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="payment-form" style={{ textAlign: 'left' }}>
              <div className="payment-form-group">
                <label className="payment-label">M-Pesa Code (e.g. SFG1234567)</label>
                <input
                  type="text"
                  className="payment-input"
                  value={transactionId}
                  onChange={e => setTransactionId(e.target.value.toUpperCase())}
                  placeholder="Enter M-Pesa Code"
                  required
                />
              </div>

              <div className="payment-form-group">
                <label className="payment-label">Full M-Pesa Message</label>
                <textarea
                  className="payment-input"
                  style={{ height: '80px', resize: 'none', padding: '12px', fontSize: '12px' }}
                  value={mpesaMessage}
                  onChange={e => setMpesaMessage(e.target.value)}
                  placeholder="Paste the message from M-Pesa here..."
                  required
                />
              </div>

              {errorMessage && (
                <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '10px', borderRadius: '8px', color: '#e11d48', fontSize: '12px', marginBottom: '15px', display: 'flex', gap: '8px' }}>
                  <span>⚠️</span> {errorMessage}
                </div>
              )}

              <button type="submit" className="payment-btn" disabled={transactionId.length < 8 || !mpesaMessage}>
                Verify & {isUnlock ? 'Unlock' : 'Activate'}
              </button>
            </form>
          )}
        </div>

        <div className="payment-footer">
          {isUnlock ? 'Need help?' : 'Already activated?'} <span className="payment-link" onClick={onClose}>{isUnlock ? 'Contact Support' : 'Go to Dashboard'}</span>
        </div>
      </div>
    </div>
  );
}
