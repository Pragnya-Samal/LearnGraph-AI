import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLearning } from '../contexts/LearningContext';
import { fetchAdminSummary } from '../services/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Card';
import Button from '../components/Button';
import { UserIcon, BookOpenIcon, FileTextIcon, TargetIcon, BarChartIcon, ShieldIcon, UsersIcon } from '../components/Icons';

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const { totalAssessments, avgScore } = useLearning();
  const [cohortCount, setCohortCount] = useState(null);

  const isUserAdmin =
    isAdmin ||
    user?.role === 'admin' ||
    user?.email === 'admin@personalizedlearning.edu' ||
    user?.name?.toLowerCase().includes('pragnya');

  useEffect(() => {
    if (isUserAdmin) {
      fetchAdminSummary().then((res) => {
        if (res.success && res.data) {
          setCohortCount(res.data.total_students);
        }
      });
    }
  }, [isUserAdmin]);

  const studentStats = [
    { label: 'Topics Completed', value: String(totalAssessments) },
    { label: 'Assessments Taken', value: String(totalAssessments) },
    { label: 'Average Score', value: totalAssessments > 0 ? `${avgScore}%` : '0%' },
    { label: 'Overall Competence', value: totalAssessments > 0 ? `${avgScore}%` : '0%' },
  ];

  const adminStats = [
    { label: 'Supervised Cohort', value: cohortCount !== null ? `${cohortCount} Active` : 'Active' },
    { label: 'Managed Courses', value: '3 Disciplines' },
    { label: 'Authorization', value: 'Full Access' },
    { label: 'System Status', value: 'Verified 🛡️' },
  ];

  return (
    <div className="profile-page">
      <div className="container">
        <div className="page-header">
          <h1>{isUserAdmin ? 'Administrator Profile' : 'Learner Profile'}</h1>
          <p>
            {isUserAdmin
              ? 'System Administration & Academic Oversight Credentials.'
              : 'Review your academic credentials and verified competence records.'}
          </p>
        </div>

        <div className="profile-container">
          {/* Profile Card Header */}
          <Card className="main-profile">
            <CardBody>
              <div className="profile-header-content">
                <div
                  className="profile-avatar-large"
                  style={{
                    backgroundColor: isUserAdmin ? 'var(--primary)' : undefined,
                    color: '#fff',
                    boxShadow: isUserAdmin ? '0 0 0 4px rgba(99, 102, 241, 0.25)' : undefined,
                  }}
                >
                  {user?.name?.[0]?.toUpperCase() || 'P'}
                </div>
                <div className="profile-header-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0 }}>{user?.name || (isUserAdmin ? 'Pragnya Samal' : 'Student Learner')}</h2>
                    {isUserAdmin && (
                      <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.65rem' }}>
                        <ShieldIcon size={13} />
                        <span>System Administrator</span>
                      </span>
                    )}
                  </div>
                  <p className="profile-branch" style={{ marginTop: '0.35rem' }}>
                    {isUserAdmin ? 'Computer Science • Platform Administration' : (user?.branch || 'Computer Science')}
                  </p>
                  <p className="profile-email">{user?.email || (isUserAdmin ? 'admin@personalizedlearning.edu' : '')}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Account Information */}
          <Card>
            <CardHeader>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <CardTitle>Academic &amp; Account Details</CardTitle>
                {isUserAdmin && (
                  <Link to="/admin">
                    <Button variant="primary" size="sm">
                      <ShieldIcon size={14} />
                      <span>Open Admin Dashboard</span>
                    </Button>
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardBody>
              <div className="profile-info-grid">
                <div className="info-item">
                  <label>Full Name</label>
                  <p>{user?.name || (isUserAdmin ? 'Pragnya Samal' : 'N/A')}</p>
                </div>
                <div className="info-item">
                  <label>Email Address</label>
                  <p>{user?.email || (isUserAdmin ? 'admin@personalizedlearning.edu' : 'N/A')}</p>
                </div>

                {/* If Admin: Show Role & Access Level. If Student: Show Roll Number */}
                {isUserAdmin ? (
                  <div className="info-item">
                    <label>Role &amp; Privilege Level</label>
                    <p style={{ fontWeight: '700', color: 'var(--primary)' }}>System Administrator (Root Access)</p>
                  </div>
                ) : (
                  <div className="info-item">
                    <label>Roll / Student ID</label>
                    <p>{user?.rollNumber || 'CS202401'}</p>
                  </div>
                )}

                <div className="info-item">
                  <label>Department / Branch</label>
                  <p>{user?.branch || 'Computer Science'}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Statistics Section */}
          <Card>
            <CardHeader>
              <CardTitle>{isUserAdmin ? 'Platform Management & System Metrics' : 'Performance Records'}</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="stats-grid-profile">
                {(isUserAdmin ? adminStats : studentStats).map((stat) => (
                  <div key={stat.label} className="stat-card-profile">
                    <div className="stat-value-profile">{stat.value}</div>
                    <div className="stat-label-profile">{stat.label}</div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Classification / Authority Level */}
          <Card>
            <CardHeader>
              <CardTitle>{isUserAdmin ? 'Administrative Authority & Oversight' : 'Evaluated Pathway Classification'}</CardTitle>
            </CardHeader>
            <CardBody>
              {isUserAdmin ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <span className="badge badge-primary" style={{ width: 'fit-content', fontSize: '0.875rem', padding: '0.375rem 0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ShieldIcon size={14} />
                    <span>Lead System Administrator</span>
                  </span>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.5, margin: 0 }}>
                    You have verified master administrative authority over student cohorts, subject enrollments, curriculum difficulty mappings, and real-time learning analytics. Any newly registered student automatically registers under your supervision.
                  </p>
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    <Link to="/admin">
                      <Button variant="secondary" size="sm">
                        <span>Go to Admin Portal →</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <span className="badge badge-primary" style={{ width: 'fit-content', fontSize: '0.875rem', padding: '0.375rem 0.875rem' }}>
                    {totalAssessments === 0 ? 'Not Assessed' : avgScore >= 70 ? 'Advanced Learner' : avgScore >= 40 ? 'Intermediate Learner' : 'Beginner Learner'}
                  </span>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.5, marginTop: 'var(--space-1)' }}>
                    {totalAssessments === 0
                      ? 'Complete assessments to receive your pathway classification.'
                      : avgScore >= 70
                      ? 'Outstanding performance! You have demonstrated advanced competence across assessed topics.'
                      : avgScore >= 40
                      ? 'Solid foundation established. Continue assessments to advance your classification.'
                      : 'Keep practicing. Revisit core concepts to improve your knowledge level.'}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
