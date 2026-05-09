import { useNavigate } from 'react-router-dom';
// import AppDownloadBanner from '../components/AppDownloadBanner';

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="landing-page premium-bg">
      <div className="landing-body">
        <div className="landing-hero animate-fade-in">
          <div className="auth-logo-float" style={{ transform: 'none', marginBottom: '32px' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="landing-title-premium">Earn Real Money<br /><span className="text-blue">with AI Surveys</span></h1>
          <p className="landing-desc-premium">
            Join the most trusted survey community in Kenya. Complete tasks and get paid instantly to your M-Pesa.
          </p>
          
          <div className="landing-cta-premium">
            <button className="btn-premium-auth" onClick={() => navigate('/register')}>
              Get Started for Free →
            </button>
            <button className="btn-outline-premium" onClick={() => navigate('/login')}>
              Already a member? Sign In
            </button>
          </div>
          
          {/* <AppDownloadBanner /> */}
          
          <div className="landing-trust">
            <div className="trust-badges">
              <span className="trust-item">🔒 Encrypted</span>
              <span className="trust-item">⚡ Instant Payouts</span>
              <span className="trust-item">⭐ 4.9/5 Rating</span>
            </div>
          </div>
        </div>
      </div>

      <div className="landing-features-grid">
        <div className="feature-card glass-card">
          <span className="feature-icon">💰</span>
          <h3>Instant M-Pesa</h3>
          <p>Earnings are sent directly to your phone as soon as you withdraw.</p>
        </div>
        <div className="feature-card glass-card">
          <span className="feature-icon">🚀</span>
          <h3>High Rewards</h3>
          <p>Earn up to 700 KSh per survey. More tasks added every hour.</p>
        </div>
        <div className="feature-card glass-card">
          <span className="feature-icon">🛡️</span>
          <h3>Secure Data</h3>
          <p>Your privacy is our priority. Your data is never shared.</p>
        </div>
      </div>
    </div>
  );
}
