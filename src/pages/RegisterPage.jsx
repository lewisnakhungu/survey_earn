import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore, usersDb, generateReferralCode } from '../store';
// import AppDownloadBanner from '../components/AppDownloadBanner';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', referral: '' });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Invalid email format';
    if (!form.phone.match(/^07\d{8}$/)) errs.phone = 'Enter a valid Kenyan phone (07XXXXXXXX)';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (usersDb.findByEmail(form.email)) {
      setErrors({ email: 'Email already registered. Please sign in.' });
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const user = {
      name: form.name.trim(),
      email: form.email.toLowerCase(),
      phone: form.phone,
      password: form.password,
      balance: 1000,
      totalEarned: 1500,
      pending: 0,
      activated: false,
      surveyDone: false,
      referralCode: generateReferralCode(form.name),
      referralCount: 0,
      referrals: [],
      joinedAt: new Date().toISOString(),
    };

    // Process Referral
    if (form.referral) {
      try {
        const allUsers = usersDb.getAll();
        const referrer = allUsers.find(u => u.referralCode === form.referral);
        if (referrer) {
          referrer.balance = (referrer.balance || 0) + 500;
          referrer.referralCount = (referrer.referralCount || 0) + 1;
          if (!referrer.referrals) referrer.referrals = [];
          referrer.referrals.push(user.name);
          usersDb.save(allUsers);
          console.log('Referral reward applied to:', referrer.email);
        }
      } catch (err) {
        console.error('Error processing referral:', err);
      }
    }

    usersDb.add(user);
    authStore.setUser(user);
    setLoading(false);
    navigate('/welcome-survey');
  }

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <div className="auth-page premium-bg">
      <div className="auth-body">
        <div className="auth-card-wide glass-card animate-fade-in">
          <div className="auth-logo-float">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join thousands earning real money with surveys</p>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group flex-1">
                <label className="premium-label">FULL NAME</label>
                <div className={`input-group-premium ${errors.name ? 'error' : ''}`}>
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>
                  <input type="text" placeholder="John Doe" value={form.name} onChange={set('name')} autoComplete="name" />
                </div>
                {errors.name && <p className="form-error">{errors.name}</p>}
              </div>

              <div className="form-group flex-1">
                <label className="premium-label">EMAIL ADDRESS</label>
                <div className={`input-group-premium ${errors.email ? 'error' : ''}`}>
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/></svg></span>
                  <input type="email" placeholder="john@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
                </div>
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label className="premium-label">PHONE NUMBER</label>
                <div className={`input-group-premium ${errors.phone ? 'error' : ''}`}>
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18a2 2 0 012-2.18h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 6a16 16 0 006.29 6.29l.38-.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.25v2.67z"/></svg></span>
                  <input type="tel" placeholder="0712345678" value={form.phone} onChange={set('phone')} autoComplete="tel" />
                </div>
                {errors.phone && <p className="form-error">{errors.phone}</p>}
              </div>

              <div className="form-group flex-1">
                <label className="premium-label">REFERRAL CODE (OPTIONAL)</label>
                <div className="input-group-premium">
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg></span>
                  <input type="text" placeholder="REF123" value={form.referral} onChange={set('referral')} />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label className="premium-label">PASSWORD</label>
                <div className={`input-group-premium ${errors.password ? 'error' : ''}`}>
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></span>
                  <input type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} autoComplete="new-password" />
                  <button type="button" className="input-toggle" onClick={() => setShowPwd(s => !s)}>
                    {showPwd 
                      ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                </div>
                {errors.password && <p className="form-error">{errors.password}</p>}
              </div>

              <div className="form-group flex-1">
                <label className="premium-label">CONFIRM PASSWORD</label>
                <div className={`input-group-premium ${errors.confirmPassword ? 'error' : ''}`}>
                  <span className="input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></span>
                  <input type={showConfirm ? 'text' : 'password'} placeholder="••••••••" value={form.confirmPassword} onChange={set('confirmPassword')} />
                  <button type="button" className="input-toggle" onClick={() => setShowConfirm(s => !s)}>
                    {showConfirm
                      ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                </div>
                {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button type="submit" className="btn-premium-auth" disabled={loading} style={{ marginTop: '12px' }}>
              {loading ? 'Creating Account...' : 'Initialize Earn Account →'}
            </button>
          </form>

          <p className="auth-switch-premium" style={{ marginBottom: '24px' }}>
            Already have an account? <span className="link" onClick={() => navigate('/login')}>Sign In</span>
          </p>

          {/* <AppDownloadBanner style={{ margin: 0 }} /> */}
        </div>
      </div>
    </div>
  );
}
