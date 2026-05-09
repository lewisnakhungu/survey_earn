import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authStore, surveys, liveWithdrawals } from '../store';
import PaymentModal from '../components/PaymentModal';
import WithdrawModal from '../components/WithdrawModal';

function BottomNav({ active }) {
  const navigate = useNavigate();
  const items = [
    { key: 'home', label: 'Home', icon: '🏠', path: '/dashboard' },
    { key: 'wallet', label: 'Wallet', icon: '💰', path: '/wallet' },
    { key: 'refer', label: 'Refer', icon: '🤝', path: '/refer' },
    { key: 'profile', label: 'Profile', icon: '👤', path: '/profile' },
  ];
  return (
    <nav className="bottom-nav">
      {items.map(item => (
        <button
          key={item.key}
          className={`bottom-nav-item ${active === item.key ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

function ActivateModal({ onClose, onActivate }) {
  return (
    <div className="action-modal-overlay">
      <div className="action-modal">
        <div className="action-modal-header">
          <span>Action Required</span>
          <button className="action-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="action-modal-body">
          <div className="action-modal-icon">🔒</div>
          <div className="action-modal-title">Activate Account First</div>
          <div className="action-modal-desc">
            Unlock your account to get full access to all tasks.<br/>
            It's a quick one-time step!
          </div>
          <div className="action-modal-footer">
            <button className="btn-modal-close" onClick={onClose}>Close</button>
            <button className="btn-modal-action" onClick={onActivate}>Activate Account Now</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ isTasksOnly }) {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [showActivate, setShowActivate] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'User';

  // Calculate survey cycle
  const cycleStart = new Date(user?.cycleStartDate || new Date());
  const today = new Date();
  const diffDays = Math.floor((today - cycleStart) / (1000 * 60 * 60 * 24));
  
  const isExhausted = diffDays >= 15 && diffDays < 25; // 15 days active, then 10 days cooldown
  const daysUntilRefill = isExhausted ? 25 - diffDays : 0;
  
  const dailyEarnings = user?.dailyEarnings || 0;
  const isCapReached = dailyEarnings >= 5000;

  function handleWithdraw() {
    if (!user?.activated) {
      setShowActivate(true);
    } else {
      setShowWithdraw(true);
    }
  }

  const handleActivateAccount = () => {
    setShowActivate(false);
    setShowPayment(true);
  };

  const [activeTaskId, setActiveTaskId] = useState(null);

  function handleStartSurvey(s) {
    if (!user?.activated) {
      setShowActivate(true);
      return;
    }
    if (isExhausted) {
      alert(`Tasks exhausted! New surveys will be available in ${daysUntilRefill} days.`);
      return;
    }
    if (isCapReached) {
      alert('Daily earning cap of 1,000 KSh reached. Please come back tomorrow!');
      return;
    }
    
    // Check if task is unlocked
    const isUnlocked = user?.unlockedTasks?.includes(s.id);
    if (s.locked && !isUnlocked) {
      setActiveTaskId(s.id);
      setShowPayment(true);
      return;
    }
    
    navigate(`/survey/${s.id}`);
  }

  return (
    <>
    <div className="page-content">
      {!isTasksOnly && (
        <>
          {/* Activation Banner */}
          {!user?.activated && (
            <div className="activation-banner" onClick={() => { setActiveTaskId(null); setShowPayment(true); }}>
              <span className="activation-banner-icon">🔒</span>
              <div className="activation-banner-text">
                <div className="activation-banner-title">Activate Account to Start</div>
                <div className="activation-banner-sub">Unlock all surveys & begin earning →</div>
              </div>
              <span className="activation-banner-arrow">→</span>
            </div>
          )}

          {/* Greeting */}
          <div className="greeting-card">
            <span className="greeting-emoji">{isExhausted ? '🛑' : '👋'}</span>
            <div className="greeting-text">
              <h2>{greeting}, {firstName}!</h2>
              <p>
                {isExhausted 
                  ? `Cycle Tasks Exhausted. Next refill in ${daysUntilRefill} days.` 
                  : isCapReached 
                    ? 'Daily cap reached (5,000 KSh). New tasks tomorrow!'
                    : user?.activated ? 'Ready to earn? Surveys are waiting!' : 'Activate your account to unlock all surveys'}
              </p>
            </div>
          </div>

          {/* Balance Card */}
          <div className="balance-card">
            <div className="balance-label">💰 Available Balance</div>
            <div className="balance-amount">{user?.balance?.toLocaleString() || 1000} KSh</div>
            <div className="balance-actions">
              <button className="btn-balance-withdraw" onClick={handleWithdraw}>Withdraw</button>
              <button className="btn-balance-earn" onClick={() => navigate('/wallet')}>Earn More</button>
            </div>
          </div>




          {/* Live Feed */}
          <div style={{ margin: '0 12px 12px' }}>
            <div className="live-feed">
              <div className="live-dot" />
              <span className="live-label">LIVE Recent Withdrawals</span>
              <span className="live-badge">Instant</span>
            </div>
            {liveWithdrawals.slice(0, 2).map((w, i) => (
              <div className="withdrawal-item" key={i}>
                <div className="withdrawal-info">
                  <span className="withdrawal-check">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <div className="withdrawal-details">
                    <div className="withdrawal-amount">{w.amount.toLocaleString()} KSh → {w.phone}</div>
                    <div className="withdrawal-time">{w.time}</div>
                    <div className="withdrawal-msg">{w.message}</div>
                  </div>
                </div>
                <span className="withdrawal-badge">Paid</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Available Surveys Grouped by Category */}
      {Object.entries(surveys.reduce((acc, s) => {
        if (!acc[s.category]) acc[s.category] = [];
        acc[s.category].push(s);
        return acc;
      }, {})).map(([cat, catSurveys]) => (
        <div key={cat} className="survey-section">
          <div className="section-header">
            <span className="section-title">{cat} Tasks</span>
            <span className="section-count">{catSurveys.length} Available</span>
          </div>
          <div className="survey-grid">
            {catSurveys.map(s => {
              const isUnlocked = user?.unlockedTasks?.includes(s.id) || !s.locked;
              const isLockedByAccount = s.locked && !user?.activated;
              const isCompleted = user?.completedTasks?.includes(s.id);
              
              return (
                <div 
                  className={`survey-card-grid ${isCompleted ? 'completed' : ''}`} 
                  key={s.id} 
                  onClick={() => !isCompleted && handleStartSurvey(s)}
                >
                  <div className={`survey-icon-wrap ${isCompleted ? 'completed' : (isLockedByAccount || (!isUnlocked && user?.activated) || isExhausted || (isCapReached && isUnlocked)) ? 'locked' : ''}`}>
                    {isCompleted ? '✅' : s.icon}
                  </div>
                  <div className="survey-info">
                    <div className="survey-name-grid">
                      {s.title}
                      {s.compulsory && <span className="compulsory-badge">Compulsory</span>}
                    </div>
                    <div className="survey-meta-grid">
                      {isCompleted ? (
                        <div className="survey-completed-badge">Completed ✓</div>
                      ) : (
                        <>
                          <span>⏱ {s.time}</span>
                          <span>{s.subCategory}</span>
                        </>
                      )}
                    </div>
                    <div className="survey-bottom-grid">
                      <span className="survey-reward-grid">+{s.reward} KSh</span>
                      {isCompleted ? (
                        <span className="survey-start-grid" style={{ color: 'var(--brand-blue)' }}>Done</span>
                      ) : !user?.activated && s.locked ? (
                        <span className="survey-lock-grid">🔒 Locked</span>
                      ) : !isUnlocked ? (
                        <span className="survey-unlock-badge">Unlock</span>
                      ) : isExhausted ? (
                        <span className="survey-lock-grid">🚫 N/A</span>
                      ) : isCapReached ? (
                        <span className="survey-lock-grid">⌛ Cap</span>
                      ) : (
                        <span className="survey-start-grid">Start →</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>

      {showActivate && <ActivateModal onClose={() => setShowActivate(false)} onActivate={handleActivateAccount} />}
      {showPayment && <PaymentModal onClose={() => { setShowPayment(false); setActiveTaskId(null); }} taskId={activeTaskId} />}
      {showWithdraw && <WithdrawModal onClose={() => setShowWithdraw(false)} user={user} />}
    </>
  );
}

export { BottomNav, ActivateModal };
