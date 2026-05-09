import { useState } from 'react';

export default function WithdrawModal({ onClose, user }) {
  const [step, setStep] = useState('info'); // info, confirm, success, error
  const balance = user?.balance || 0;
  const referrals = user?.referralCount || 0;

  const MIN_BALANCE = 30000;
  const MIN_REFERRALS = 5;

  const canWithdraw = balance >= MIN_BALANCE && referrals >= MIN_REFERRALS;
  const balancePct = Math.min(100, (balance / MIN_BALANCE) * 100);
  const referralPct = Math.min(100, (referrals / MIN_REFERRALS) * 100);

  function handleConfirm() {
    setStep('confirm');
  }

  function handleSubmit() {
    setStep('success');
  }

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal" style={{ maxWidth: 420, padding: 0, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: 'var(--blue-primary)', padding: '20px 24px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>
              {step === 'success' ? '✅ Withdrawal Submitted' : '💸 Withdraw Earnings'}
            </h2>
            <button onClick={onClose} style={{ color: 'white', opacity: 0.8, fontSize: 20, background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
          </div>
          {step === 'info' && (
            <p style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>Via M-Pesa to {user?.phone || 'your number'}</p>
          )}
        </div>

        <div style={{ padding: '24px' }}>
          {step === 'info' && (
            <>
              {/* Balance Display */}
              <div style={{ textAlign: 'center', padding: '16px 0 20px' }}>
                <div style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available Balance</div>
                <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--blue-primary)', letterSpacing: '-0.02em' }}>{balance.toLocaleString()} <span style={{ fontSize: 20 }}>KSh</span></div>
              </div>

              {/* Requirements */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
                {/* Balance requirement */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }}>💰 Withdrawal Target</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: balance >= MIN_BALANCE ? 'var(--blue-primary)' : 'var(--gray-500)' }}>
                      {balance.toLocaleString()} / {MIN_BALANCE.toLocaleString()} KSh
                    </span>
                  </div>
                  <div style={{ height: 8, background: 'var(--gray-100)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${balancePct}%`, background: balance >= MIN_BALANCE ? 'var(--blue-primary)' : 'var(--orange)', borderRadius: 99, transition: 'width 0.3s' }} />
                  </div>
                </div>
              </div>

              {balance < MIN_BALANCE && (
                <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#9a3412', lineHeight: 1.5 }}>
                  ⚠️ You need <strong>{Math.max(0, MIN_BALANCE - balance).toLocaleString()} more KSh</strong> in balance to reach the withdrawal target.
                </div>
              )}

              {balance >= MIN_BALANCE && referrals < MIN_REFERRALS && (
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#1e40af', lineHeight: 1.5 }}>
                  🎯 <strong>Target Reached!</strong><br />
                  To process your withdrawal, you need a minimum of <strong>{MIN_REFERRALS} referrals</strong>. You currently have <strong>{referrals}</strong>.
                </div>
              )}

              <button
                className="payment-btn"
                disabled={!canWithdraw}
                onClick={handleConfirm}
                style={!canWithdraw ? { background: 'var(--gray-200)', color: 'var(--gray-500)' } : {}}
              >
                {canWithdraw ? `Withdraw ${balance.toLocaleString()} KSh →` : 'Requirements Not Met'}
              </button>

              <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--gray-400)' }}>
                Processed within 24 hours • M-Pesa only
              </div>
            </>
          )}

          {step === 'confirm' && (
            <>
              <div style={{ textAlign: 'center', padding: '8px 0 20px' }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>🏧</div>
                <h3 style={{ fontWeight: 800, fontSize: 18 }}>Confirm Withdrawal</h3>
                <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 6 }}>You are about to withdraw:</p>
                <div style={{ fontSize: 36, fontWeight: 900, color: 'var(--blue-primary)', margin: '8px 0' }}>{balance.toLocaleString()} KSh</div>
                <p style={{ color: 'var(--gray-500)', fontSize: 13 }}>to <strong>{user?.phone}</strong></p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  style={{ flex: 1, padding: 14, borderRadius: 8, background: 'var(--gray-100)', color: 'var(--gray-700)', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer' }}
                  onClick={() => setStep('info')}
                >
                  Back
                </button>
                <button className="payment-btn" style={{ flex: 2 }} onClick={handleSubmit}>
                  Confirm & Submit
                </button>
              </div>
            </>
          )}

          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
              <h3 style={{ fontWeight: 800, fontSize: 20, marginBottom: 8 }}>Request Received!</h3>
              <p style={{ color: 'var(--gray-500)', fontSize: 14, lineHeight: 1.6 }}>
                Your withdrawal of <strong style={{ color: 'var(--blue-primary)' }}>{balance.toLocaleString()} KSh</strong> has been submitted and will be sent to <strong>{user?.phone}</strong> within <strong>24 hours</strong>.
              </p>
              <div style={{ background: 'var(--blue-50)', border: '1px solid var(--blue-light)', borderRadius: 10, padding: 14, margin: '20px 0', fontSize: 13, color: 'var(--blue-dark)', textAlign: 'left', lineHeight: 1.6 }}>
                📋 <strong>Reference #</strong> WD-{Date.now().toString().slice(-8)}<br/>
                🕐 <strong>Submitted:</strong> {new Date().toLocaleString('en-KE')}<br/>
                📱 <strong>M-Pesa No:</strong> {user?.phone}
              </div>
              <button className="payment-btn" onClick={onClose}>Done</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
