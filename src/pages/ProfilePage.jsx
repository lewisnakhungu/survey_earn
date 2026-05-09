import { useNavigate } from 'react-router-dom';
import { authStore } from '../store';
import { BottomNav } from './Dashboard';

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = authStore.getUser();

  function handleLogout() {
    authStore.logout();
    navigate('/login');
  }

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const joined = user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Today';

  return (
    <div>
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        <div className="profile-name">{user?.name || 'User'}</div>
        <div className="profile-email">{user?.email}</div>
        <div className="profile-phone">{user?.phone}</div>
      </div>

      <div className="profile-body">
        {/* Daily Progress */}
        <div className="profile-progress-card">
          <div className="profile-progress-header">
            <span className="profile-progress-title">Daily Survey Progress</span>
            <span className="profile-progress-badge">Today</span>
          </div>
          <div className="profile-progress-bar">
            <div className="profile-progress-fill" style={{ width: '0%' }} />
          </div>
          <p className="profile-progress-text">Today: 0/3 surveys • 3 remaining</p>
        </div>

        {/* Account Info */}
        <div className="profile-info-section">
          <div className="profile-info-item">
            <span className="profile-info-label">Account Status</span>
            <span className="profile-info-value" style={{ color: user?.activated ? 'var(--blue-primary)' : 'var(--orange)' }}>
              {user?.activated ? '✅ Activated' : '⚠️ Pending Activation'}
            </span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Balance</span>
            <span className="profile-info-value text-blue">{user?.balance?.toLocaleString() || 1000} KSh</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Total Earned</span>
            <span className="profile-info-value text-blue">{user?.totalEarned?.toLocaleString() || 1500} KSh</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Referral Code</span>
            <span className="profile-info-value" style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}>{user?.referralCode || '—'}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Member Since</span>
            <span className="profile-info-value">{joined}</span>
          </div>
        </div>

        {/* Logout */}
        <button className="btn-logout" onClick={handleLogout}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Log Out
        </button>
      </div>

      <BottomNav active="profile" />
    </div>
  );
}
