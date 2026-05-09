import { useState } from 'react';
import { authStore } from '../store';
import { BottomNav } from './Dashboard';

export default function ReferPage() {
  const user = authStore.getUser();
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(user?.referralCode || 'REFXXXXXX');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShare() {
    const text = `Join Paid AI Surveys Kenya and earn real money! Use my referral code: ${user?.referralCode}. Sign up here: https://paid-ai-surveys.vercel.app/register`;
    if (navigator.share) {
      navigator.share({ title: 'Paid AI Surveys Kenya', text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Referral link copied!');
    }
  }

  return (
    <div>
      <div className="refer-page-header">
        <h1>Referral Program 🤝</h1>
        <p>Share your code and earn <strong>50 KSh</strong> for each activated referral</p>
      </div>
      <div className="page-content" style={{ paddingTop: 0 }}>
        {/* Code Card */}
        <div className="refer-code-card">
          <div className="refer-code-label">
            <span className="refer-code-title">Your Referral Code</span>
            <button className="btn-share-icon" onClick={handleShare}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
          </div>
          <div className="refer-code-box">{user?.referralCode || 'REFXXXXXX'}</div>
          <div className="refer-code-actions">
            <button className="btn-copy" onClick={handleCopy}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
              </svg>
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
            <button className="btn-share-blue" onClick={handleShare}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
              Share
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="refer-stats">
          <div className="refer-stat-card">
            <div className="refer-stat-label">Total Referrals</div>
            <div className="refer-stat-value">{user?.referrals?.length || 0}</div>
          </div>
          <div className="refer-stat-card">
            <div className="refer-stat-label">Activated Referrals</div>
            <div className="refer-stat-value">{user?.referrals?.filter(r => r.activated)?.length || 0}</div>
          </div>
          <div className="refer-stat-card">
            <div className="refer-stat-label">Earnings</div>
            <div className="refer-stat-value money">0 KSh</div>
          </div>
          <div className="refer-stat-card">
            <div className="refer-stat-label">Success Rate</div>
            <div className="refer-stat-value percentage">0%</div>
          </div>
        </div>

        {/* Referrals List */}
        <div className="refer-list-card">
          <div className="refer-list-header">
            Your Referrals 👥
          </div>
          <div className="empty-state">
            <div className="empty-state-icon">🤝</div>
            <div className="empty-state-text">No referrals yet</div>
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: 6 }}>Share your referral code to start earning!</p>
          </div>
        </div>
      </div>
      <BottomNav active="refer" />
    </div>
  );
}
