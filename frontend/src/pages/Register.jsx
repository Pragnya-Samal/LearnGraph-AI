import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { registerStudentApi } from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import { BrainIcon, ArrowRightIcon, CheckIcon, AlertCircleIcon, ShieldIcon, UserIcon } from '../components/Icons';

const INITIAL_STUDENT = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  rollNumber: '',
  branch: 'Computer Science',
  subject: 'OOPS',
};

const INITIAL_ADMIN = {
  name: 'Pragnya Samal',
  username: 'pragnya.samal',
  password: '',
  confirmPassword: '',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'student';
  const [role, setRole] = useState(initialRole);

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'admin' || paramRole === 'student') {
      setRole(paramRole);
      setErrors({});
    }
  }, [searchParams]);

  const [studentForm, setStudentForm] = useState(INITIAL_STUDENT);
  const [adminForm, setAdminForm] = useState(INITIAL_ADMIN);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (role === 'admin') {
      if (!adminForm.name.trim()) e.name = 'Admin Full Name is required.';
      else if (adminForm.name.trim().toLowerCase() !== 'pragnya samal') {
        e.name = 'Access Denied: Only Pragnya Samal is authorized as System Administrator.';
      }
      if (!adminForm.username.trim()) e.username = 'Admin Username is required.';
      if (!adminForm.password) e.password = 'Password is required.';
      else if (adminForm.password.length < 6) e.password = 'Password must be at least 6 characters.';
      if (!adminForm.confirmPassword) e.confirmPassword = 'Please confirm password.';
      else if (adminForm.password !== adminForm.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    } else {
      // Student
      if (!studentForm.name.trim()) e.name = 'Name is required.';
      if (!studentForm.email.trim()) e.email = 'Email is required.';
      else if (!/\S+@\S+\.\S+/.test(studentForm.email)) e.email = 'Enter a valid email.';
      if (!studentForm.password) e.password = 'Password is required.';
      else if (studentForm.password.length < 6) e.password = 'Password must be at least 6 characters.';
      if (!studentForm.confirmPassword) e.confirmPassword = 'Please confirm your password.';
      else if (studentForm.password !== studentForm.confirmPassword) e.confirmPassword = 'Passwords do not match.';
      if (!studentForm.rollNumber.trim()) e.rollNumber = 'Roll number is required.';
      if (!studentForm.branch.trim()) e.branch = 'Branch is required.';
      if (!studentForm.subject) e.subject = 'Primary course selection is required.';
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      setErrors({});

      if (role === 'admin') {
        const result = register({
          role: 'admin',
          name: adminForm.name.trim(),
          username: adminForm.username.trim(),
          password: adminForm.password,
        });

        if (!result.success) {
          setErrors({ general: result.message });
          return;
        }

        navigate('/admin');
        return;
      }

      // 1. Register student directly into SQLite backend database
      const backendRes = await registerStudentApi({
        name: studentForm.name.trim(),
        email: studentForm.email.trim(),
        rollNumber: studentForm.rollNumber.trim(),
        branch: studentForm.branch.trim(),
        subject: studentForm.subject,
        password: studentForm.password,
      });

      if (!backendRes.success) {
        setErrors({ general: backendRes.error || 'Registration failed.' });
        return;
      }

      // 2. Register local auth state
      const result = register({
        role: 'student',
        id: backendRes.data?.student_id || Date.now(),
        joined_on: backendRes.data?.joined_on,
        name: studentForm.name.trim(),
        email: studentForm.email.trim(),
        password: studentForm.password,
        rollNumber: backendRes.data?.roll_number || studentForm.rollNumber.trim(),
        branch: studentForm.branch.trim(),
        subject: studentForm.subject,
      });

      if (!result.success) {
        setErrors({ email: result.message });
        return;
      }

      navigate('/dashboard');
    } catch (err) {
      setErrors({ general: err.message || 'An unexpected error occurred.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStudentChange(e) {
    setStudentForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '', general: '' }));
  }

  function handleAdminChange(e) {
    setAdminForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '', general: '' }));
  }

  function handleRoleSwitch(newRole) {
    setRole(newRole);
    setErrors({});
  }

  return (
    <div className="auth-page register-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="navbar-logo-icon-wrapper">
              <BrainIcon size={24} />
            </div>
            <h2>LearnGraph AI</h2>
          </div>
          <p className="auth-tagline">
            {role === 'admin'
              ? 'Administrator Portal setup with full academic cohort oversight.'
              : 'Join learners advancing their mastery in core computer science.'}
          </p>
          <div className="auth-benefits">
            <div className="benefit-item">
              <span className="benefit-check"><CheckIcon size={16} /></span>
              <span>{role === 'admin' ? 'Real-Time Student Roster & Timestamps' : 'Adaptive Skill Assessments'}</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-check"><CheckIcon size={16} /></span>
              <span>{role === 'admin' ? 'Subject Enrollment Analytics' : 'Intelligent Topic Recommendations'}</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-check"><CheckIcon size={16} /></span>
              <span>{role === 'admin' ? 'Spaced Repetition Progression Oversight' : 'Interactive Knowledge Map'}</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-check"><CheckIcon size={16} /></span>
              <span>{role === 'admin' ? 'Exclusive Root Administrative Authority' : 'Subject Performance Tracking'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
            <h1 style={{ margin: 0 }}>Create Account</h1>
            {role === 'admin' ? (
              <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldIcon size={12} />
                <span>Admin Setup</span>
              </span>
            ) : (
              <span className="badge badge-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <UserIcon size={12} />
                <span>Student Sign Up</span>
              </span>
            )}
          </div>
          <p className="auth-subtitle">
            {role === 'admin'
              ? 'Configure master admin credentials for Pragnya Samal.'
              : 'Set up your student profile to start personalized learning.'}
          </p>

          {/* Role Switcher Tabs */}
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
              <span>Student Sign Up</span>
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
              <span>Admin Setup</span>
            </button>
          </div>

          {errors.general && (
            <div
              style={{
                padding: 'var(--space-3) var(--space-4)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid var(--status-danger)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--status-danger)',
                marginBottom: 'var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                fontSize: '0.875rem',
              }}
            >
              <AlertCircleIcon size={18} />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* If Admin: Name, Username, and Password */}
            {role === 'admin' ? (
              <>
                <Input
                  id="admin-name"
                  name="name"
                  type="text"
                  label="Administrator Name"
                  value={adminForm.name}
                  onChange={handleAdminChange}
                  placeholder="Pragnya Samal"
                  error={errors.name}
                  required
                />

                <Input
                  id="admin-username"
                  name="username"
                  type="text"
                  label="Admin Username / ID"
                  value={adminForm.username}
                  onChange={handleAdminChange}
                  placeholder="pragnya.samal"
                  error={errors.username}
                  required
                />

                <div className="form-row">
                  <Input
                    id="admin-password"
                    name="password"
                    type="password"
                    label="Admin Password"
                    value={adminForm.password}
                    onChange={handleAdminChange}
                    placeholder="Min. 6 chars"
                    error={errors.password}
                    required
                  />
                  <Input
                    id="admin-confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirm Password"
                    value={adminForm.confirmPassword}
                    onChange={handleAdminChange}
                    placeholder="Re-enter password"
                    error={errors.confirmPassword}
                    required
                  />
                </div>

                <div
                  style={{
                    padding: 'var(--space-3) var(--space-4)',
                    backgroundColor: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginBottom: 'var(--space-4)',
                  }}
                >
                  🛡️ <strong>Note:</strong> Admin privileges and portal management are exclusive to <strong>Pragnya Samal</strong>. Unauthorized registrations will be rejected.
                </div>
              </>
            ) : (
              /* If Student: Name, Email, Roll Number, Branch, Course, and Password */
              <>
                <div className="form-row">
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    label="Full Name"
                    value={studentForm.name}
                    onChange={handleStudentChange}
                    placeholder="John Doe"
                    error={errors.name}
                    required
                  />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    label="Email Address"
                    value={studentForm.email}
                    onChange={handleStudentChange}
                    placeholder="you@example.com"
                    error={errors.email}
                    required
                  />
                </div>

                <div className="form-row">
                  <Input
                    id="rollNumber"
                    name="rollNumber"
                    type="text"
                    label="Roll Number / Student ID"
                    value={studentForm.rollNumber}
                    onChange={handleStudentChange}
                    placeholder="CS202488"
                    error={errors.rollNumber}
                    required
                  />
                  <div className="form-group">
                    <label htmlFor="branch">
                      Branch / Department <span style={{ color: 'var(--status-danger)' }}>*</span>
                    </label>
                    <select
                      id="branch"
                      name="branch"
                      value={studentForm.branch}
                      onChange={handleStudentChange}
                      className="form-select"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Mechanical">Mechanical</option>
                      <option value="Civil">Civil</option>
                    </select>
                    {errors.branch && <span className="form-error">{errors.branch}</span>}
                  </div>
                </div>

                {/* Primary Course Selection */}
                <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label htmlFor="subject">
                    Primary Course / Subject to Enroll <span style={{ color: 'var(--status-danger)' }}>*</span>
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={studentForm.subject}
                    onChange={handleStudentChange}
                    className="form-select"
                    style={{ width: '100%' }}
                  >
                    <option value="OOPS">OOPS (Object-Oriented Programming Principles)</option>
                    <option value="Data Structures">Data Structures &amp; Algorithms</option>
                    <option value="Database Systems">Database Systems &amp; SQL Architecture</option>
                  </select>
                  {errors.subject && <span className="form-error">{errors.subject}</span>}
                </div>

                <div className="form-row">
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    label="Password"
                    value={studentForm.password}
                    onChange={handleStudentChange}
                    placeholder="Min. 6 chars"
                    error={errors.password}
                    required
                  />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirm Password"
                    value={studentForm.confirmPassword}
                    onChange={handleStudentChange}
                    placeholder="Re-enter"
                    error={errors.confirmPassword}
                    required
                  />
                </div>
              </>
            )}

            <Button variant="primary" className="btn-full" type="submit" disabled={isSubmitting}>
              <span>
                {isSubmitting
                  ? 'Processing...'
                  : role === 'admin'
                  ? 'Set Up & Open Admin Portal 🛡️'
                  : 'Create Student Account 🎓'}
              </span>
              <ArrowRightIcon size={16} />
            </Button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to={role === 'admin' ? '/login?role=admin' : '/login?role=student'}>
              Sign in {role === 'admin' ? 'as Admin' : 'as Student'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
