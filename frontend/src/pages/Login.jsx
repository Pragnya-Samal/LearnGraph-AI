import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { BrainIcon, ArrowRightIcon, AlertCircleIcon, ShieldIcon, UserIcon } from '../components/Icons';

export default function Login() {
  const { user, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'student';
  const [role, setRole] = useState(initialRole);

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'admin' || paramRole === 'student') {
      setRole(paramRole);
      setError('');
    }
  }, [searchParams]);

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Redirect if already authenticated
  if (user) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  function validate() {
    if (role === 'admin') {
      if (!form.name.trim()) return 'Admin Full Name is required.';
      if (!form.username.trim()) return 'Admin Username is required.';
      if (!form.password) return 'Admin Password is required.';
    } else {
      // Student
      if (!form.name.trim()) return 'Student Name is required.';
      if (!form.email.trim()) return 'Email address is required.';
      if (!/\S+@\S+\.\S+/.test(form.email)) return 'Enter a valid email address.';
      if (!form.password) return 'Password is required.';
    }
    return null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const result = login({
      role,
      name: form.name,
      username: form.username,
      email: form.email,
      password: form.password,
    });

    if (!result.success) {
      setError(result.message);
      return;
    }

    const intendedPath = location.state?.from?.pathname;
    if (result.role === 'admin') {
      navigate(intendedPath && intendedPath.startsWith('/admin') ? intendedPath : '/admin', { replace: true });
    } else {
      navigate(intendedPath && intendedPath !== '/admin' ? intendedPath : '/dashboard', { replace: true });
    }
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  }

  function handleRoleSwitch(newRole) {
    setRole(newRole);
    setError('');
  }

  return (
    <div className="auth-page login-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="navbar-logo-icon-wrapper">
              <BrainIcon size={24} />
            </div>
            <h2>LearnGraph AI</h2>
          </div>
          <p className="auth-tagline">
            Understand what you know.<br />
            Discover what to learn next.
          </p>
          <div className="auth-visual">
            <KnowledgeGraphMini />
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
            <h1 style={{ margin: 0 }}>Welcome Back</h1>
            {role === 'admin' ? (
              <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldIcon size={12} />
                <span>Admin Portal</span>
              </span>
            ) : (
              <span className="badge badge-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <UserIcon size={12} />
                <span>Student Portal</span>
              </span>
            )}
          </div>
          <p className="auth-subtitle">
            {role === 'admin'
              ? 'Authorized access for System Administrator Pragnya Samal.'
              : 'Sign in with your student credentials to resume your learning pathway.'}
          </p>

          {/* Role Selector Tabs (Admin vs Student) */}
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--bg-surface-subtle)',
              padding: '4px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-medium)',
              marginBottom: 'var(--space-5)',
            }}
          >
            <button
              type="button"
              onClick={() => handleRoleSwitch('student')}
              style={{
                flex: 1,
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                backgroundColor: role === 'student' ? 'var(--primary)' : 'transparent',
                color: role === 'student' ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <UserIcon size={16} />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('admin')}
              style={{
                flex: 1,
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                backgroundColor: role === 'admin' ? 'var(--primary)' : 'transparent',
                color: role === 'admin' ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <ShieldIcon size={16} />
              <span>Admin</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* If Admin: Name, Username, Password */}
            {role === 'admin' ? (
              <>
                <Input
                  id="admin-name"
                  name="name"
                  type="text"
                  label="Administrator Name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Pragnya Samal"
                  autoComplete="name"
                  required
                />

                <Input
                  id="admin-username"
                  name="username"
                  type="text"
                  label="Admin Username / ID"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="pragnya.samal"
                  autoComplete="username"
                  required
                />

                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  label="Admin Password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter confidential password"
                  autoComplete="current-password"
                  required
                />
              </>
            ) : (
              /* If Student: Name, Email, Password */
              <>
                <Input
                  id="student-name"
                  name="name"
                  type="text"
                  label="Student Full Name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Student Learner"
                  autoComplete="name"
                  required
                />

                <Input
                  id="student-email"
                  name="email"
                  type="email"
                  label="Student Email Address"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@personalizedlearning.edu"
                  autoComplete="email"
                  required
                />

                <Input
                  id="student-password"
                  name="password"
                  type="password"
                  label="Password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </>
            )}

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-link">
                Forgot password?
              </a>
            </div>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: 'var(--space-4)' }}>
                <AlertCircleIcon size={18} />
                <span>{error}</span>
              </div>
            )}

            <Button variant="primary" className="btn-full" type="submit">
              <span>{role === 'admin' ? 'Sign In as Administrator 🛡️' : 'Sign In as Student 🎓'}</span>
              <ArrowRightIcon size={16} />
            </Button>
          </form>

          <p className="auth-switch">
            {role === 'admin' ? (
              <>
                Configure Admin Credentials?{' '}
                <Link to="/register?role=admin">Set Up Admin Access</Link>
              </>
            ) : (
              <>
                Don&apos;t have a student account?{' '}
                <Link to="/register?role=student">Create one</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function KnowledgeGraphMini() {
  return (
    <svg viewBox="0 0 200 160" className="knowledge-graph-mini" style={{ width: '100%', maxWidth: '220px' }}>
      <defs>
        <linearGradient id="miniGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
      </defs>
      <line x1="100" y1="30" x2="60" y2="80" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <line x1="100" y1="30" x2="140" y2="80" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <line x1="60" y1="80" x2="100" y2="130" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <line x1="140" y1="80" x2="100" y2="130" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <circle cx="100" cy="30" r="14" fill="url(#miniGrad)" />
      <circle cx="60" cy="80" r="12" fill="#6366f1" />
      <circle cx="140" cy="80" r="12" fill="#6366f1" />
      <circle cx="100" cy="130" r="12" fill="#a855f7" />
    </svg>
  );
}
