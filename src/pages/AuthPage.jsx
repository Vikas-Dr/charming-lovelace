import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loadingSim, setLoadingSim] = useState(false);
  const navigate = useNavigate();

  const handleSimulateSubmit = (e) => {
    e.preventDefault();
    setLoadingSim(true);
    // Simulate API check delay
    setTimeout(() => {
      setLoadingSim(false);
      // Navigate to homepage after simulated success
      navigate('/');
    }, 1500);
  };

  const handleGoogleSimulate = () => {
    setLoadingSim(true);
    setTimeout(() => {
      setLoadingSim(false);
      navigate('/');
    }, 1200);
  };

  return (
    <div className="auth-page">
      {/* Background blurs */}
      <div className="auth-page__glow auth-page__glow--1" aria-hidden="true" />
      <div className="auth-page__glow auth-page__glow--2" aria-hidden="true" />

      <div className="container auth-page__container">
        <div className="auth-page__grid">
          {/* Left panel: Value props & features list */}
          <section className="auth-page__benefits-panel" aria-labelledby="benefits-heading">
            <div className="benefits-panel__badge">⚡ UNLOCK PREMIUM FEATURES</div>
            <h2 id="benefits-heading" className="benefits-panel__title">
              Take Control of Your <span className="gradient-text">VTU Grades</span>
            </h2>
            <p className="benefits-panel__subtitle">
              Sign in to enable automatic result tracking, cloud synchronization, and enhanced dashboard views.
            </p>

            <div className="benefits-panel__list">
              <div className="benefits-item">
                <span className="benefits-item__icon">☁️</span>
                <div className="benefits-item__content">
                  <h4 className="benefits-item__title">Instant Cloud Synchronization</h4>
                  <p className="benefits-item__text">
                    Access your search history and pinned profiles from any laptop, mobile, or tablet device.
                  </p>
                </div>
              </div>

              <div className="benefits-item">
                <span className="benefits-item__icon">📊</span>
                <div className="benefits-item__content">
                  <h4 className="benefits-item__title">Extended Student Comparison</h4>
                  <p className="benefits-item__text">
                    Pin and track up to 10 student cards simultaneously on the comparison dashboard.
                  </p>
                </div>
              </div>

              <div className="benefits-item">
                <span className="benefits-item__icon">🔔</span>
                <div className="benefits-item__content">
                  <h4 className="benefits-item__title">Automated Release Notifications</h4>
                  <p className="benefits-item__text">
                    Get an instant email ping the second VTU publishes fresh results for your exam cycle.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Right panel: Glassmorphic interactive auth form */}
          <section className="auth-page__form-panel" aria-label="Sign in or register">
            <div className="auth-card card">
              {/* Form Tab Switcher */}
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signin'}
                  className={`auth-tab ${activeTab === 'signin' ? 'auth-tab--active' : ''}`}
                  onClick={() => setActiveTab('signin')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signup'}
                  className={`auth-tab ${activeTab === 'signup' ? 'auth-tab--active' : ''}`}
                  onClick={() => setActiveTab('signup')}
                >
                  Register
                </button>
              </div>

              {/* Form Headings */}
              <div className="auth-card__heading">
                <h3 className="auth-card__title">
                  {activeTab === 'signin' ? 'Welcome back' : 'Create an account'}
                </h3>
                <p className="auth-card__subtitle">
                  {activeTab === 'signin' 
                    ? 'Enter your credentials to access your saved results history.' 
                    : 'Get started with a free account to track your academic progress.'}
                </p>
              </div>

              {/* Form Submission */}
              <form onSubmit={handleSimulateSubmit} className="auth-form" noValidate>
                {activeTab === 'signup' && (
                  <div className="auth-form__field">
                    <label htmlFor="auth-name" className="auth-form__label">Full Name</label>
                    <input
                      id="auth-name"
                      type="text"
                      className="input"
                      placeholder="e.g. Rahul Kumar"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="auth-form__field">
                  <label htmlFor="auth-email" className="auth-form__label">Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    className="input"
                    placeholder="name@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form__field">
                  <div className="auth-form__label-row">
                    <label htmlFor="auth-pass" className="auth-form__label">Password</label>
                    {activeTab === 'signin' && (
                      <a href="#forgot" className="auth-form__forgot">Forgot?</a>
                    )}
                  </div>
                  <input
                    id="auth-pass"
                    type="password"
                    className="input"
                    placeholder="Min. 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary auth-form__submit"
                  disabled={loadingSim}
                >
                  {loadingSim ? (
                    <>
                      <span className="spinner" style={{ width: '1.2rem', height: '1.2rem', borderWidth: '2px' }} />
                      Authenticating...
                    </>
                  ) : (
                    activeTab === 'signin' ? 'Sign In' : 'Create Account'
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="auth-card__divider">
                <span>or continue with</span>
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                className="btn auth-card__google-btn"
                onClick={handleGoogleSimulate}
                disabled={loadingSim}
              >
                <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-5.84-4.53z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                Continue with Google
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
