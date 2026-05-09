import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore, usersDb } from '../store';
// import AppDownloadBanner from '../components/AppDownloadBanner';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setErrors(er => ({ ...er, [k]: '' })); };

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const user = usersDb.findByEmail(form.email);
    if (!user || user.password !== form.password) {
      setErrors({ password: 'Invalid email or password' });
      setLoading(false);
      return;
    }
    authStore.setUser(user);
    setLoading(false);
    if (!user.surveyDone) navigate('/welcome-survey');
    else navigate('/dashboard');
  }

  return (
    <div className="auth-page premium-bg">
      <div className="auth-body">
        <div className="auth-card glass-card animate-fade-in">
          <div className="auth-logo-float">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to sync your earnings & tasks</p>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="premium-label">USER EMAIL</label>
              <div className={`input-group-premium ${errors.email ? 'error' : ''}`}>
                <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/></svg></span>
                <input type="email" placeholder="name@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
              </div>
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="premium-label">PASSWORD</label>
              <div className={`input-group-premium ${errors.password ? 'error' : ''}`}>
                <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></span>
                <input type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} autoComplete="current-password" />
                <button type="button" className="input-toggle" onClick={() => setShowPwd(s => !s)}>
                  {showPwd
                    ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <p className="forgot-password">
              <span>Forgot Password?</span>
            </p>

            <button type="submit" className="btn-premium-auth" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="auth-switch-premium" style={{ marginBottom: '24px' }}>
            New here? <span className="link" onClick={() => navigate('/register')}>Create Account</span>
          </p>

          {/* <AppDownloadBanner style={{ margin: 0 }} /> */}
        </div>
      </div>
    </div>
  );
}
