import { useState, useEffect } from 'react';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import ProgressCircle from '../components/ProgressCircle';
import {
  UsersIcon,
  ShieldIcon,
  BookOpenIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  AlertTriangleIcon,
  SearchIcon,
  FilterIcon,
  RefreshCwIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  ClockIcon,
  BarChartIcon,
  UserPlusIcon,
  TargetIcon,
  CloseIcon,
  SparklesIcon,
} from '../components/Icons';
import {
  fetchAdminSummary,
  fetchAdminStudents,
  fetchAdminStudentDetail,
  enrollStudent,
} from '../services/api';

function formatDateTime(dtStr) {
  if (!dtStr) return 'Recent';
  try {
    const d = new Date(dtStr.replace(' ', 'T'));
    if (isNaN(d.getTime())) return dtStr;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return dtStr;
  }
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncSource, setSyncSource] = useState('backend');
  const [error, setError] = useState('');

  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Student Drilldown Modal
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [studentDetail, setStudentDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Enroll Student Modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentId: '',
    name: '',
    email: '',
    subject: 'OOPS',
  });
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollError, setEnrollError] = useState('');
  const [enrollSuccess, setEnrollSuccess] = useState('');

  // Load Dashboard Data
  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      setError('');

      const [summaryRes, studentsRes] = await Promise.all([
        fetchAdminSummary(),
        fetchAdminStudents(searchQuery, subjectFilter),
      ]);

      if (summaryRes.success) {
        setSummary(summaryRes.data);
        if (summaryRes.source) setSyncSource(summaryRes.source);
      } else {
        setError(summaryRes.error || 'Failed to load admin summary.');
      }

      if (studentsRes.success) {
        setStudents(studentsRes.students || []);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading admin data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [subjectFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdminStudents(searchQuery, subjectFilter).then((res) => {
        if (res.success) {
          setStudents(res.students || []);
        }
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, subjectFilter]);

  // Handle Search Input Submission
  const handleSearchSubmit = async (e) => {
    e?.preventDefault();
    setRefreshing(true);
    const res = await fetchAdminStudents(searchQuery, subjectFilter);
    if (res.success) {
      setStudents(res.students || []);
    }
    setRefreshing(false);
  };

  // Open Student Detail Drilldown
  const handleOpenStudentDetail = async (studentId) => {
    setSelectedStudentId(studentId);
    setLoadingDetail(true);
    setStudentDetail(null);

    const res = await fetchAdminStudentDetail(studentId);
    if (res.success) {
      setStudentDetail(res.detail);
    }
    setLoadingDetail(false);
  };

  // Handle Enrollment Form Submit
  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!enrollForm.studentId || !enrollForm.subject) {
      setEnrollError('Please select or enter a valid Student ID and Subject.');
      return;
    }

    try {
      setEnrollLoading(true);
      setEnrollError('');
      setEnrollSuccess('');

      const res = await enrollStudent(enrollForm.studentId, enrollForm.subject);
      if (!res.success) {
        throw new Error(res.error || 'Enrollment failed.');
      }

      setEnrollSuccess(`Student #${enrollForm.studentId} successfully enrolled in ${enrollForm.subject}!`);
      setTimeout(() => {
        setShowEnrollModal(false);
        setEnrollSuccess('');
        setEnrollForm({ studentId: '', name: '', email: '', subject: 'OOPS' });
        loadDashboardData();
      }, 900);
    } catch (err) {
      setEnrollError(err.message || 'Unable to enroll student.');
    } finally {
      setEnrollLoading(false);
    }
  };

  // Filter students by status locally if selected
  const filteredStudents = students.filter((s) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'critical') return s.critical_fail_count > 0;
    if (statusFilter === 'ontrack') return s.overall_status === 'On Track';
    if (statusFilter === 'mastered') return s.overall_status === 'Mastered';
    if (statusFilter === 'enrolled') return s.overall_status === 'Just Enrolled';
    return true;
  });

  return (
    <div className="admin-page" style={{ padding: 'var(--space-6) 0' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
              <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldIcon size={14} />
                <span>Admin Administration</span>
              </span>
              <span className="badge badge-secondary">
                {syncSource === 'local' ? 'Cloud Browser Sync' : 'Live Database Sync'}
              </span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0.25rem 0' }}>
              Student Enrollments & Progress Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '750px', margin: 0, fontSize: '0.95rem' }}>
              Track all enrolled students across their chosen subjects (OOPS, Data Structures, Database Systems).
              Monitor individual topic mastery, spaced repetition retention, and identify learners who need reinforcement (<span style={{ color: 'var(--status-danger)' }}>scores &lt; 40%</span>).
            </p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <Button
              variant="outline"
              disabled={refreshing}
              onClick={loadDashboardData}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <RefreshCwIcon size={16} className={refreshing ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </Button>
            <Button
              variant="primary"
              onClick={() => setShowEnrollModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <UserPlusIcon size={16} />
              <span>Enroll Student</span>
            </Button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 'var(--space-6)', padding: 'var(--space-4)', backgroundColor: 'var(--status-danger-subtle)', borderRadius: 'var(--radius-md)', color: 'var(--status-danger)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <AlertCircleIcon size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* 1. TOP STAT METRIC CARDS */}
        {summary && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
            
            {/* Card 1: Total Enrolled Students */}
            <Card style={{ borderLeft: '4px solid var(--primary)' }}>
              <CardBody style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Students</span>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--primary-subtle, rgba(99, 102, 241, 0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                    <UsersIcon size={18} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1 }}>{summary.total_students}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--status-success)', marginTop: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CheckCircleIcon size={12} />
                  <span>Enrolled & Registered</span>
                </div>
              </CardBody>
            </Card>

            {/* Card 2: Total Subject Enrollments */}
            <Card style={{ borderLeft: '4px solid #3b82f6' }}>
              <CardBody style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Subject Enrollments</span>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                    <BookOpenIcon size={18} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1 }}>{summary.total_enrollments}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                  Across 3 core curricula
                </div>
              </CardBody>
            </Card>

            {/* Card 3: Platform Accuracy */}
            <Card style={{ borderLeft: '4px solid #8b5cf6' }}>
              <CardBody style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Average Accuracy</span>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                    <TargetIcon size={18} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1 }}>{summary.average_score}%</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                  Assessment mean performance
                </div>
              </CardBody>
            </Card>

            {/* Card 4: Topics Cleared */}
            <Card style={{ borderLeft: '4px solid var(--status-success)' }}>
              <CardBody style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Topics Cleared</span>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--status-success)' }}>
                    <CheckCircleIcon size={18} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1 }}>{summary.topics_cleared}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--status-success)', marginTop: 'var(--space-2)' }}>
                  Retention score &ge; 70%
                </div>
              </CardBody>
            </Card>

            {/* Card 5: Critical Failures (< 40%) */}
            <Card style={{ borderLeft: '4px solid var(--status-danger)' }}>
              <CardBody style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Needs Review (&lt;40%)</span>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--status-danger)' }}>
                    <AlertTriangleIcon size={18} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '800', lineHeight: 1, color: summary.critical_fail_count > 0 ? 'var(--status-danger)' : 'inherit' }}>
                  {summary.critical_fail_count}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--status-danger)', marginTop: 'var(--space-2)' }}>
                  Studying alternative material
                </div>
              </CardBody>
            </Card>

          </div>
        )}

        {/* 2. SUBJECT-BY-SUBJECT ENROLLMENT & COMPLETION CARDS */}
        {summary?.subjects_breakdown && (
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>
                Subject Enrollment Breakdown & Completion
              </h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Click a subject to filter student roster
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-4)' }}>
              {summary.subjects_breakdown.map((subj) => {
                const isSelected = subjectFilter.toLowerCase() === subj.name.toLowerCase();
                return (
                  <div
                    key={subj.subject_id}
                    onClick={() => setSubjectFilter(isSelected ? 'all' : subj.name)}
                    style={{
                      padding: 'var(--space-5)',
                      borderRadius: 'var(--radius-lg)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-medium)',
                      backgroundColor: isSelected ? 'var(--primary-subtle, rgba(99, 102, 241, 0.05))' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-2)' }}>
                      <div>
                        <span className="badge badge-secondary" style={{ fontSize: '0.7rem', marginBottom: '0.25rem' }}>
                          {subj.code}
                        </span>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>{subj.name}</h3>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>
                          {subj.enrolled_students}
                        </span>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Students Enrolled</div>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)', lineClamp: 2 }}>
                      {subj.description}
                    </p>

                    {/* Progress Bar */}
                    <div style={{ marginBottom: 'var(--space-2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Completion Rate</span>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{subj.completion_rate}%</span>
                      </div>
                      <div style={{ height: '6px', width: '100%', backgroundColor: 'var(--border-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${subj.completion_rate}%`,
                            backgroundColor: subj.completion_rate >= 50 ? 'var(--status-success)' : 'var(--primary)',
                            borderRadius: '999px',
                          }}
                        />
                      </div>
                    </div>

                    {/* Metrics Footer */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-subtle)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <span>Avg Score: <strong>{subj.average_score}%</strong></span>
                      <span>Cleared: <strong>{subj.cleared_topics}</strong> topics</span>
                      {subj.critical_fails > 0 && (
                        <span style={{ color: 'var(--status-danger)', fontWeight: '600' }}>
                          ⚠️ {subj.critical_fails} &lt; 40%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. STUDENT ROSTER & PROGRESS TABLE */}
        <Card style={{ marginBottom: 'var(--space-6)' }}>
          <CardHeader style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <div>
                <CardTitle>Enrolled Students & Learning Progress</CardTitle>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                  Viewing {filteredStudents.length} of {students.length} students
                  {subjectFilter !== 'all' && ` • Filtered by ${subjectFilter}`}
                </p>
              </div>

              {/* Filters and Search Bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {/* Search Form */}
                <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="Search name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        padding: '0.45rem 0.75rem 0.45rem 2rem',
                        fontSize: '0.85rem',
                        border: '1px solid var(--border-medium)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        width: '210px',
                      }}
                    />
                    <div style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                      <SearchIcon size={14} />
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" type="submit">
                    Search
                  </Button>
                </form>

                {/* Subject Filter Dropdown */}
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">All Subjects</option>
                  <option value="OOPS">OOPS</option>
                  <option value="Data Structures">Data Structures</option>
                  <option value="Database Systems">Database Systems</option>
                </select>

                {/* Status Filter Dropdown */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="ontrack">On Track</option>
                  <option value="critical">Needs Review (&lt;40%)</option>
                  <option value="mastered">Mastered</option>
                  <option value="enrolled">Just Enrolled</option>
                </select>

                {(subjectFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSubjectFilter('all');
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardBody style={{ padding: 0 }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-subtle)', borderBottom: '1px solid var(--border-medium)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Student Details</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Department</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Enrolled Course &amp; Progress</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Signup Date &amp; Time</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Topics Cleared</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Average Accuracy</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600' }}>Academic Status</th>
                    <th style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: '600', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((stud) => (
                      <tr
                        key={stud.student_id}
                        style={{
                          borderBottom: '1px solid var(--border-subtle)',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        {/* Student Name, Email & Roll Number */}
                        <td style={{ padding: 'var(--space-4)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <div
                              style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--primary-subtle, rgba(99, 102, 241, 0.1))',
                                color: 'var(--primary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '700',
                                fontSize: '0.95rem',
                                flexShrink: 0,
                              }}
                            >
                              {stud.name[0]?.toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{stud.name}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{stud.email}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                                <span className="badge badge-secondary" style={{ fontSize: '0.7rem', padding: '1px 5px' }}>
                                  Roll: {stud.roll_number || `CS2024${stud.student_id}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Branch / Department */}
                        <td style={{ padding: 'var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.825rem' }}>
                          <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                            {stud.branch || 'Computer Science'}
                          </span>
                        </td>

                        {/* Enrolled Course & Progress */}
                        <td style={{ padding: 'var(--space-4)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            {stud.enrolled_subjects?.length > 0 ? (
                              stud.enrolled_subjects.map((es) => (
                                <div
                                  key={es.subject_id}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-2)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: 'var(--radius-sm)',
                                    backgroundColor: 'var(--bg-surface-subtle)',
                                    border: '1px solid var(--border-subtle)',
                                    fontSize: '0.78rem',
                                  }}
                                >
                                  <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{es.subject_name}</span>
                                  <span style={{ color: 'var(--text-muted)' }}>•</span>
                                  <span>{es.topics_cleared}/{es.total_topics} cleared ({es.progress_percentage}%)</span>
                                  {es.has_critical_fail && (
                                    <span className="badge badge-danger" style={{ fontSize: '0.65rem', padding: '1px 4px' }}>
                                      &lt; 40%
                                    </span>
                                  )}
                                </div>
                              ))
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No courses enrolled</span>
                            )}
                          </div>
                        </td>

                        {/* Exact Signup Date & Time */}
                        <td style={{ padding: 'var(--space-4)', color: 'var(--text-primary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <ClockIcon size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                            <div>
                              <div style={{ fontWeight: '600' }}>{formatDateTime(stud.joined_on)}</div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Joined Platform</div>
                            </div>
                          </div>
                        </td>

                        {/* Topics Cleared */}
                        <td style={{ padding: 'var(--space-4)' }}>
                          <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--status-success)' }}>
                            {stud.total_topics_cleared} / 10 Cleared
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {stud.total_topics_attempted} attempted
                          </div>
                        </td>

                        {/* Average Accuracy */}
                        <td style={{ padding: 'var(--space-4)' }}>
                          <span
                            style={{
                              fontWeight: '700',
                              fontSize: '1rem',
                              color:
                                stud.average_score >= 75
                                  ? 'var(--status-success)'
                                  : stud.average_score >= 40
                                  ? 'var(--primary)'
                                  : 'var(--status-danger)',
                            }}
                          >
                            {stud.average_score}%
                          </span>
                        </td>

                        {/* Academic Status */}
                        <td style={{ padding: 'var(--space-4)' }}>
                          {stud.critical_fail_count > 0 ? (
                            <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <AlertTriangleIcon size={12} />
                              <span>Needs Review ({stud.critical_fail_count})</span>
                            </span>
                          ) : stud.overall_status === 'Mastered' ? (
                            <span className="badge badge-success">Mastered</span>
                          ) : stud.overall_status === 'On Track' ? (
                            <span className="badge badge-primary">On Track</span>
                          ) : (
                            <span className="badge badge-secondary">Just Enrolled</span>
                          )}
                        </td>

                        {/* Action: View Progress */}
                        <td style={{ padding: 'var(--space-4)', textAlign: 'right' }}>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleOpenStudentDetail(stud.student_id)}
                          >
                            <span>View Details</span>
                            <ArrowRightIcon size={14} />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-muted)' }}>
                        No students found matching your search and filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        {/* 4. RECENT ACTIVITY STREAM (Latest Assessments & Quizzes) */}
        {summary?.recent_activity && summary.recent_activity.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Student Assessment Activity &amp; Spaced Reviews</CardTitle>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {summary.recent_activity.slice(0, 8).map((act) => {
                  const isLow = act.is_critical_fail || act.score < 40.0;
                  const isPassed = act.passed;
                  return (
                    <div
                      key={act.revision_id}
                      style={{
                        padding: 'var(--space-3) var(--space-4)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-surface-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div
                          style={{
                            color: isLow ? 'var(--status-danger)' : isPassed ? 'var(--status-success)' : 'var(--status-warning)',
                          }}
                        >
                          {isLow ? <AlertCircleIcon size={20} /> : isPassed ? <CheckCircleIcon size={20} /> : <ClockIcon size={20} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                            {act.student_name} • <span style={{ color: 'var(--primary)' }}>{act.subject_name}</span> / {act.topic_name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Reviewed on {act.last_reviewed} • Next spaced review in {act.current_interval_days} day(s)
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <span
                          className={`badge ${isPassed ? 'badge-success' : isLow ? 'badge-danger' : 'badge-warning'}`}
                          style={{ fontSize: '0.8rem', fontWeight: '700' }}
                        >
                          Score: {act.score}%
                        </span>
                        {isLow && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--status-danger)', fontWeight: '600' }}>
                            Alternative Material Assigned
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        )}

      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: STUDENT PROGRESS DRILLDOWN MODAL */}
      {/* ===================================================================== */}
      {selectedStudentId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 'var(--space-4)',
          }}
          onClick={() => setSelectedStudentId(null)}
        >
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '850px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1px solid var(--border-medium)',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ padding: 'var(--space-5)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: 'var(--space-1)' }}>
                  Student Individual Learning Profile
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: '0.25rem 0' }}>
                  {studentDetail?.student?.name || 'Student Detail'}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center', marginTop: 'var(--space-2)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span><strong>Email:</strong> {studentDetail?.student?.email}</span>
                  <span>•</span>
                  <span><strong>Roll No:</strong> <span className="badge badge-secondary" style={{ fontSize: '0.75rem', padding: '1px 5px' }}>{studentDetail?.student?.roll_number || `CS2024${selectedStudentId}`}</span></span>
                  <span>•</span>
                  <span><strong>Branch:</strong> {studentDetail?.student?.branch || 'Computer Science'}</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <ClockIcon size={13} style={{ color: 'var(--primary)' }} />
                    <strong>Registered:</strong> {formatDateTime(studentDetail?.student?.joined_on)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentId(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <CloseIcon size={22} />
              </button>
            </div>

            {/* Modal Content */}
            <div style={{ padding: 'var(--space-5)' }}>
              {loadingDetail ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-muted)' }}>
                  Loading student learning details...
                </div>
              ) : studentDetail ? (
                <div>
                  {/* Summary Metric Ribbon */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
                    <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Topics Cleared</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--status-success)' }}>
                        {studentDetail.summary?.total_cleared || 0}
                      </div>
                    </div>
                    <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Average Score</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--primary)' }}>
                        {studentDetail.summary?.average_score || 0}%
                      </div>
                    </div>
                    <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Needs Review</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--status-warning)' }}>
                        {studentDetail.summary?.total_needs_review || 0}
                      </div>
                    </div>
                    <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Critical (&lt;40%)</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--status-danger)' }}>
                        {studentDetail.summary?.critical_fails || 0}
                      </div>
                    </div>
                  </div>

                  {/* Subject Details & 10-Topic Progress Lists */}
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: 'var(--space-3)' }}>
                    Chosen Subject Tracks &amp; Hierarchical Topics
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {studentDetail.subjects?.map((subj) => (
                      <div
                        key={subj.subject_id}
                        style={{
                          border: '1px solid var(--border-medium)',
                          borderRadius: 'var(--radius-md)',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Subject Banner */}
                        <div
                          style={{
                            padding: 'var(--space-3) var(--space-4)',
                            backgroundColor: 'var(--bg-surface-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <span style={{ fontWeight: '700', fontSize: '1rem' }}>{subj.subject_name}</span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 'var(--space-2)' }}>
                              ({subj.code}) • {subj.enrollment_status}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.85rem' }}>
                            Progress: <strong>{subj.topics_cleared}/{subj.total_topics} topics ({subj.progress_percentage}%)</strong>
                          </div>
                        </div>

                        {/* Topics List Table */}
                        <div style={{ padding: 'var(--space-3)' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                            <thead>
                              <tr style={{ color: 'var(--text-muted)', textAlign: 'left', borderBottom: '1px solid var(--border-subtle)' }}>
                                <th style={{ padding: '6px 8px' }}>#</th>
                                <th style={{ padding: '6px 8px' }}>Topic Name</th>
                                <th style={{ padding: '6px 8px' }}>Difficulty</th>
                                <th style={{ padding: '6px 8px' }}>Score</th>
                                <th style={{ padding: '6px 8px' }}>Status</th>
                                <th style={{ padding: '6px 8px' }}>Spaced Interval</th>
                                <th style={{ padding: '6px 8px' }}>Next Review</th>
                              </tr>
                            </thead>
                            <tbody>
                              {subj.topics?.map((top) => {
                                const isCritical = top.score !== null && top.score < 40.0;
                                const isPassed = top.score !== null && top.score >= 70.0;
                                return (
                                  <tr
                                    key={top.topic_id}
                                    style={{
                                      borderBottom: '1px solid var(--border-subtle)',
                                      backgroundColor: isCritical ? 'rgba(239, 68, 68, 0.04)' : 'transparent',
                                    }}
                                  >
                                    <td style={{ padding: '8px' }}>{top.display_order}</td>
                                    <td style={{ padding: '8px', fontWeight: '600' }}>{top.topic_name}</td>
                                    <td style={{ padding: '8px', color: 'var(--text-muted)' }}>{top.difficulty}</td>
                                    <td style={{ padding: '8px' }}>
                                      {top.score !== null ? (
                                        <strong style={{ color: isPassed ? 'var(--status-success)' : isCritical ? 'var(--status-danger)' : 'var(--status-warning)' }}>
                                          {top.score}%
                                        </strong>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)' }}>-</span>
                                      )}
                                    </td>
                                    <td style={{ padding: '8px' }}>
                                      <span
                                        className={`badge ${isPassed ? 'badge-success' : isCritical ? 'badge-danger' : top.score !== null ? 'badge-warning' : 'badge-secondary'}`}
                                        style={{ fontSize: '0.7rem' }}
                                      >
                                        {isCritical ? 'Needs Review (<40%)' : top.status}
                                      </span>
                                    </td>
                                    <td style={{ padding: '8px', color: 'var(--text-secondary)' }}>
                                      {top.current_interval_days ? `${top.current_interval_days} day(s)` : '-'}
                                    </td>
                                    <td style={{ padding: '8px', color: 'var(--text-muted)' }}>
                                      {top.next_review ? top.next_review.split(' ')[0] : '-'}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Quiz Log */}
                  {studentDetail.test_history && studentDetail.test_history.length > 0 && (
                    <div style={{ marginTop: 'var(--space-5)' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: 'var(--space-2)' }}>
                        Assessment History Log
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {studentDetail.test_history.slice(0, 5).map((th) => (
                          <div
                            key={th.revision_id}
                            style={{
                              padding: 'var(--space-2) var(--space-3)',
                              backgroundColor: 'var(--bg-surface-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.8rem',
                            }}
                          >
                            <span><strong>{th.subject_name}</strong> - {th.topic_name}</span>
                            <span>Score: <strong>{th.score}%</strong> (Review Interval: {th.current_interval_days} days)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ color: 'var(--status-danger)' }}>Could not load student information.</div>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{ padding: 'var(--space-4) var(--space-5)', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="outline" onClick={() => setSelectedStudentId(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ENROLL STUDENT MODAL */}
      {/* ===================================================================== */}
      {showEnrollModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 'var(--space-4)',
          }}
          onClick={() => setShowEnrollModal(false)}
        >
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '480px',
              width: '100%',
              border: '1px solid var(--border-medium)',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: 'var(--space-5)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <CardTitle>Enroll Student into Subject Track</CardTitle>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Assign a student to a core curriculum (OOPS, DSA, DBMS)
                </p>
              </div>
              <button
                onClick={() => setShowEnrollModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} style={{ padding: 'var(--space-5)' }}>
              {enrollError && (
                <div className="alert alert-danger" style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', backgroundColor: 'var(--status-danger-subtle)', color: 'var(--status-danger)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                  {enrollError}
                </div>
              )}
              {enrollSuccess && (
                <div className="alert alert-success" style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-success)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                  {enrollSuccess}
                </div>
              )}

              <div style={{ marginBottom: 'var(--space-4)' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: 'var(--space-1)' }}>
                  Select Student *
                </label>
                {students.length > 0 && (
                  <select
                    value={enrollForm.studentId}
                    onChange={(e) => setEnrollForm({ ...enrollForm, studentId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      fontSize: '0.9rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-medium)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    <option value="">-- Choose existing student --</option>
                    {students.map((s) => (
                      <option key={s.student_id} value={s.student_id}>
                        {s.name} ({s.roll_number || `#${s.student_id}`})
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="number"
                  placeholder="Or enter Student ID directly (e.g. 1, 2, 3...)"
                  required
                  value={enrollForm.studentId}
                  onChange={(e) => setEnrollForm({ ...enrollForm, studentId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.9rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div style={{ marginBottom: 'var(--space-5)' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: 'var(--space-1)' }}>
                  Subject to Enroll In *
                </label>
                <select
                  value={enrollForm.subject}
                  onChange={(e) => setEnrollForm({ ...enrollForm, subject: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.9rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-medium)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="OOPS">OOPS (Object-Oriented Programming)</option>
                  <option value="Data Structures">Data Structures &amp; Algorithms</option>
                  <option value="Database Systems">Database Systems (DBMS)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)' }}>
                <Button variant="outline" type="button" onClick={() => setShowEnrollModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={enrollLoading}>
                  {enrollLoading ? 'Enrolling...' : 'Confirm Enrollment'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
