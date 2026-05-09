import { useNavigate, useLocation } from 'react-router-dom';
import { authStore } from '../store';

const NAV_ITEMS = [
  { key: 'home',    label: 'Home',    icon: '🏠', path: '/dashboard' },
  { key: 'tasks',   label: 'Tasks',   icon: '📋', path: '/tasks' },
  { key: 'wallet',  label: 'Wallet',  icon: '💰', path: '/wallet' },
  { key: 'refer',   label: 'Refer',   icon: '🤝', path: '/refer' },
  { key: 'profile', label: 'Profile', icon: '👤', path: '/profile' },
];

export default function Layout({ children, active }) {
  const navigate = useNavigate();
  const user = authStore.getUser();

  return (
    <div className="layout-root premium-bg-light">
      {/* ── Global Header ── */}
      <header className="layout-header glass-header">
        <div className="layout-brand" onClick={() => navigate('/dashboard')}>
          <div className="brand-logo-small">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <span className="brand-name-premium">Paid AI Survey</span>
        </div>

        <div className="layout-header-right">
          <div className="layout-header-user-premium">
            <div className="layout-avatar-premium">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <div className="layout-header-info">
              <div className="layout-header-name">{(user?.balance || 0).toLocaleString()} KSh</div>
            </div>
          </div>
        </div>
      </header>

      <div className="layout-body">
        {/* ── Sidebar (becomes bottom nav on mobile) ── */}
        <aside className="layout-sidebar">
          <nav>
            {NAV_ITEMS.map(item => (
              <button
                key={item.key}
                className={`sidebar-item ${active === item.key ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Sidebar footer quick stats on desktop */}
          <div className="sidebar-footer">
            <div className="sidebar-stat">
              <span className="sidebar-stat-label">Daily Earned</span>
              <span className="sidebar-stat-value">{(user?.dailyEarnings || 0).toLocaleString()} / 5,000 KSh</span>
            </div>
            <div className="sidebar-stat-bar">
              <div
                className="sidebar-stat-fill"
                style={{ width: `${Math.min(100, ((user?.dailyEarnings || 0) / 5000) * 100)}%` }}
              />
            </div>
            <div className="sidebar-stat" style={{ marginTop: 12 }}>
              <span className="sidebar-stat-label">Referrals</span>
              <span className="sidebar-stat-value">{user?.referralCount || 0} / 5</span>
            </div>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="layout-main">
          {children}
        </main>
      </div>
    </div>
  );
}
