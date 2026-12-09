import { SUBJECTS, TOPICS_BY_SUBJECT } from '../data/mockData';

const COHORT_STORAGE_KEY = 'lg_cohort_students_v1';

const SUBJECT_META = {
  'OOPS': { subject_id: 1, name: 'OOPS', code: 'CS-OOP-201', description: SUBJECTS[0].description },
  'Data Structures': { subject_id: 2, name: 'Data Structures', code: 'CS-DSA-102', description: SUBJECTS[1].description },
  'Database Systems': { subject_id: 3, name: 'Database Systems', code: 'CS-DBMS-301', description: SUBJECTS[2].description },
};

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildTopicScores(subjectName, scores = []) {
  const topics = TOPICS_BY_SUBJECT[subjectName] || [];
  return topics.map((topicName, idx) => {
    const score = idx < scores.length ? scores[idx] : null;
    const isPassed = score !== null && score >= 70.0;
    const status =
      score === null
        ? 'Not Started'
        : score >= 85.0
        ? 'Mastered'
        : isPassed
        ? 'Cleared'
        : 'Needs Review';
    const intervalDays = score === null ? null : score >= 85.0 ? 7 : isPassed ? 3 : 1;
    const nextDate = new Date();
    if (intervalDays) nextDate.setDate(nextDate.getDate() + intervalDays);

    return {
      topic_id: (SUBJECT_META[subjectName]?.subject_id || 1) * 100 + idx + 1,
      topic_name: topicName,
      display_order: idx + 1,
      difficulty: idx < 3 ? 'Beginner' : idx < 7 ? 'Intermediate' : 'Advanced',
      score,
      status,
      current_interval_days: intervalDays,
      next_review: intervalDays ? formatTimestamp(nextDate) : null,
      last_reviewed: score !== null ? '2026-12-01 10:15:00' : null,
    };
  });
}

function createInitialCohort() {
  const specs = [
    {
      student_id: 1,
      name: 'Student Learner',
      email: 'student@personalizedlearning.edu',
      roll_number: 'CS202401',
      branch: 'Computer Science',
      joined_on: '2026-11-11 09:30:00',
      enrollments: [
        { subject: 'OOPS', scores: [80, 75, 85, 70, 35] },
        { subject: 'Data Structures', scores: [70, 80, 60] },
      ],
    },
    {
      student_id: 2,
      name: 'Alex Chen',
      email: 'alex.chen@university.edu',
      roll_number: 'CS202402',
      branch: 'Information Technology',
      joined_on: '2026-11-14 11:20:00',
      enrollments: [
        { subject: 'OOPS', scores: [90, 85, 95, 80, 85, 90, 75, 80] },
        { subject: 'Data Structures', scores: [85, 90, 80, 75, 85, 90, 80] },
      ],
    },
    {
      student_id: 3,
      name: 'Priya Sharma',
      email: 'priya.sharma@techinst.edu',
      roll_number: 'CS202403',
      branch: 'Computer Science',
      joined_on: '2026-11-16 14:10:00',
      enrollments: [{ subject: 'OOPS', scores: [35] }],
    },
    {
      student_id: 4,
      name: 'David Miller',
      email: 'david.m@college.edu',
      roll_number: 'CS202404',
      branch: 'Information Technology',
      joined_on: '2026-11-17 16:45:00',
      enrollments: [{ subject: 'Database Systems', scores: [80, 85, 75, 90, 85, 70] }],
    },
    {
      student_id: 5,
      name: 'Sarah Connor',
      email: 'sarah.c@cyberdyne.edu',
      roll_number: 'CS202405',
      branch: 'Computer Science',
      joined_on: '2026-11-18 10:05:00',
      enrollments: [
        { subject: 'OOPS', scores: [75, 80, 85, 70, 75] },
        { subject: 'Database Systems', scores: [85, 90, 75, 80] },
      ],
    },
    {
      student_id: 6,
      name: 'Michael Chang',
      email: 'mchang@cs.stanford.edu',
      roll_number: 'CS202406',
      branch: 'Information Technology',
      joined_on: '2026-11-19 08:50:00',
      enrollments: [{ subject: 'Data Structures', scores: [95, 90, 85, 90, 95, 85, 90, 85, 90] }],
    },
    {
      student_id: 7,
      name: 'Emma Watson',
      email: 'emma.w@academy.edu',
      roll_number: 'CS202407',
      branch: 'Computer Science',
      joined_on: '2026-11-19 13:15:00',
      enrollments: [{ subject: 'Database Systems', scores: [70, 25] }],
    },
    {
      student_id: 8,
      name: 'Rahul Verma',
      email: 'rahul.v@polytechnic.edu',
      roll_number: 'CS202408',
      branch: 'Information Technology',
      joined_on: '2026-11-20 09:40:00',
      enrollments: [
        { subject: 'OOPS', scores: [70, 75, 80] },
        { subject: 'Data Structures', scores: [80, 75, 85, 70] },
        { subject: 'Database Systems', scores: [75, 80] },
      ],
    },
    {
      student_id: 9,
      name: 'Sophia Rodriguez',
      email: 'sophia.r@techuniv.edu',
      roll_number: 'CS202409',
      branch: 'Computer Science',
      joined_on: '2026-11-20 11:00:00',
      enrollments: [{ subject: 'Data Structures', scores: [75, 70, 80] }],
    },
    {
      student_id: 10,
      name: 'Liam Johnson',
      email: 'liam.j@college.edu',
      roll_number: 'CS202410',
      branch: 'Information Technology',
      joined_on: '2026-11-20 15:25:00',
      enrollments: [{ subject: 'Database Systems', scores: [] }],
    },
  ];

  return specs.map((s) => ({
    student_id: s.student_id,
    name: s.name,
    email: s.email,
    roll_number: s.roll_number,
    branch: s.branch,
    role: 'student',
    joined_on: s.joined_on,
    enrollments: s.enrollments.map((e) => ({
      subject_name: e.subject,
      status: 'Active',
      enrolled_on: s.joined_on,
      topics: buildTopicScores(e.subject, e.scores),
    })),
  }));
}

function getCohort() {
  try {
    const raw = localStorage.getItem(COHORT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors and seed fresh
  }
  const initial = createInitialCohort();
  saveCohort(initial);
  return initial;
}

function saveCohort(cohort) {
  try {
    localStorage.setItem(COHORT_STORAGE_KEY, JSON.stringify(cohort));
  } catch {
    // ignore quota errors
  }
}

function mergeRegisteredLocalUsers(cohort) {
  // Also merge any students created in lg_users who aren't yet in lg_cohort_students_v1
  try {
    const rawUsers = localStorage.getItem('lg_users');
    if (!rawUsers) return cohort;
    const users = JSON.parse(rawUsers);
    if (!Array.isArray(users)) return cohort;

    const existingEmails = new Set(cohort.map((c) => c.email?.toLowerCase()));
    let changed = false;
    const merged = [...cohort];

    for (const u of users) {
      if (
        !u ||
        u.role === 'admin' ||
        u.email?.toLowerCase() === 'admin@personalizedlearning.edu' ||
        u.name?.toLowerCase().includes('pragnya')
      ) {
        continue;
      }
      if (u.email && !existingEmails.has(u.email.toLowerCase())) {
        const subjectName = SUBJECT_META[u.subject] ? u.subject : 'OOPS';
        const joinedOn = u.joined_on || formatTimestamp();
        merged.unshift({
          student_id: Number(u.id) || Date.now(),
          name: u.name,
          email: u.email,
          roll_number: u.rollNumber || u.roll_number || `CS2024${merged.length + 1}`,
          branch: u.branch || 'Computer Science',
          role: 'student',
          joined_on: joinedOn,
          enrollments: [
            {
              subject_name: subjectName,
              status: 'Active',
              enrolled_on: joinedOn,
              topics: buildTopicScores(subjectName, []),
            },
          ],
        });
        existingEmails.add(u.email.toLowerCase());
        changed = true;
      }
    }

    if (changed) saveCohort(merged);
    return merged;
  } catch {
    return cohort;
  }
}

function summarizeStudent(stud) {
  const enrolledDetails = [];
  let totalCleared = 0;
  let totalAttempted = 0;
  let criticalFails = 0;
  const subjAverages = [];

  for (const enr of stud.enrollments || []) {
    const meta = SUBJECT_META[enr.subject_name] || { subject_id: 1, code: 'CS-101' };
    const topics = enr.topics || [];
    const attemptedTopics = topics.filter((t) => t.score !== null && t.score !== undefined);
    const clearedCount = attemptedTopics.filter((t) => t.score >= 70.0).length;
    const lowCount = attemptedTopics.filter((t) => t.score < 40.0).length;
    const avg = attemptedTopics.length
      ? Number((attemptedTopics.reduce((a, b) => a + b.score, 0) / attemptedTopics.length).toFixed(1))
      : 0.0;

    totalCleared += clearedCount;
    totalAttempted += attemptedTopics.length;
    criticalFails += lowCount;
    if (attemptedTopics.length > 0) subjAverages.push(avg);

    enrolledDetails.push({
      subject_id: meta.subject_id,
      subject_name: enr.subject_name,
      code: meta.code,
      status: enr.status || 'Active',
      enrolled_on: enr.enrolled_on || stud.joined_on,
      topics_cleared: clearedCount,
      total_topics: 10,
      progress_percentage: Number(((clearedCount / 10) * 100).toFixed(1)),
      average_score: avg,
      has_critical_fail: lowCount > 0,
    });
  }

  const overallAvg = subjAverages.length
    ? Number((subjAverages.reduce((a, b) => a + b, 0) / subjAverages.length).toFixed(1))
    : 0.0;

  let overallStatus = 'Just Enrolled';
  if (criticalFails > 0) overallStatus = 'Needs Review (<40%)';
  else if (totalCleared >= 10) overallStatus = 'Mastered';
  else if (totalAttempted > 0) overallStatus = 'On Track';

  return {
    student_id: stud.student_id,
    name: stud.name,
    email: stud.email,
    roll_number: stud.roll_number || `CS2024${stud.student_id}`,
    branch: stud.branch || 'Computer Science',
    role: 'student',
    joined_on: stud.joined_on,
    enrolled_subjects: enrolledDetails,
    total_enrolled_subjects: enrolledDetails.length,
    total_topics_cleared: totalCleared,
    total_topics_attempted: totalAttempted,
    critical_fail_count: criticalFails,
    average_score: overallAvg,
    last_active: stud.joined_on,
    overall_status: overallStatus,
  };
}

export function getLocalAdminStudents(search = '', subjectFilter = '') {
  const rawCohort = mergeRegisteredLocalUsers(getCohort());
  const nonAdmins = rawCohort.filter(
    (s) =>
      s.role !== 'admin' &&
      s.email?.toLowerCase() !== 'admin@personalizedlearning.edu' &&
      !s.name?.toLowerCase().includes('pragnya')
  );

  // Sort newest joined first
  const sorted = [...nonAdmins].sort((a, b) => {
    const tA = new Date((a.joined_on || '').replace(' ', 'T')).getTime() || 0;
    const tB = new Date((b.joined_on || '').replace(' ', 'T')).getTime() || 0;
    return tB - tA || Number(b.student_id) - Number(a.student_id);
  });

  const q = (search || '').trim().toLowerCase();
  const subj = (subjectFilter || '').trim().toLowerCase();

  return sorted
    .filter((s) => {
      if (q) {
        const matchSearch =
          s.name?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q) ||
          s.roll_number?.toLowerCase().includes(q);
        if (!matchSearch) return false;
      }
      if (subj && subj !== 'all') {
        const hasSubject = (s.enrollments || []).some((e) => e.subject_name.toLowerCase() === subj);
        if (!hasSubject) return false;
      }
      return true;
    })
    .map(summarizeStudent);
}

export function getLocalAdminSummary() {
  const students = getLocalAdminStudents();
  const rawCohort = mergeRegisteredLocalUsers(getCohort());

  let totalEnrollments = 0;
  let topicsCleared = 0;
  let criticalFailCount = 0;
  const allAvgScores = [];

  const subjectStats = Object.values(SUBJECT_META).map((meta) => ({
    subject_id: meta.subject_id,
    name: meta.name,
    code: meta.code,
    description: meta.description,
    enrolled_students: 0,
    cleared_topics: 0,
    critical_fails: 0,
    scores: [],
  }));

  const recentActivity = [];
  let revId = 1;

  for (const s of students) {
    totalEnrollments += s.total_enrolled_subjects;
    topicsCleared += s.total_topics_cleared;
    criticalFailCount += s.critical_fail_count;
    if (s.total_topics_attempted > 0) {
      allAvgScores.push(s.average_score);
    }

    for (const es of s.enrolled_subjects) {
      const target = subjectStats.find((st) => st.name === es.subject_name);
      if (target) {
        target.enrolled_students += 1;
        target.cleared_topics += es.topics_cleared;
        if (es.has_critical_fail) target.critical_fails += 1;
        if (es.average_score > 0) target.scores.push(es.average_score);
      }
    }
  }

  for (const rawS of rawCohort) {
    for (const enr of rawS.enrollments || []) {
      for (const top of enr.topics || []) {
        if (top.score !== null && top.score !== undefined) {
          recentActivity.push({
            revision_id: revId++,
            student_name: rawS.name,
            subject_name: enr.subject_name,
            topic_name: top.topic_name,
            score: top.score,
            current_interval_days: top.current_interval_days || 1,
            last_reviewed: top.last_reviewed || rawS.joined_on,
            is_critical_fail: top.score < 40,
            passed: top.score >= 70,
          });
        }
      }
    }
  }

  const subjectsBreakdown = subjectStats.map((st) => {
    const possible = st.enrolled_students * 10;
    const completionRate = possible > 0 ? Number(((st.cleared_topics / possible) * 100).toFixed(1)) : 0.0;
    const avgScore = st.scores.length
      ? Number((st.scores.reduce((a, b) => a + b, 0) / st.scores.length).toFixed(1))
      : 0.0;
    return {
      subject_id: st.subject_id,
      name: st.name,
      code: st.code,
      description: st.description,
      enrolled_students: st.enrolled_students,
      completion_rate: completionRate,
      average_score: avgScore,
      cleared_topics: st.cleared_topics,
      critical_fails: st.critical_fails,
    };
  });

  const avgScoreOverall = allAvgScores.length
    ? Number((allAvgScores.reduce((a, b) => a + b, 0) / allAvgScores.length).toFixed(1))
    : 0.0;

  return {
    total_students: students.length,
    total_enrollments: totalEnrollments,
    topics_cleared: topicsCleared,
    critical_fail_count: criticalFailCount,
    average_score: avgScoreOverall,
    subjects_breakdown: subjectsBreakdown,
    recent_activity: recentActivity.slice(-10).reverse(),
  };
}

export function getLocalStudentDetail(studentId) {
  const cohort = mergeRegisteredLocalUsers(getCohort());
  const stud = cohort.find((s) => String(s.student_id) === String(studentId));
  if (!stud) return null;

  let totalCleared = 0;
  let totalNeedsReview = 0;
  let criticalFails = 0;
  const allScores = [];
  const testHistory = [];
  let revId = 1;

  const subjectsData = Object.values(SUBJECT_META).map((meta) => {
    const enr = (stud.enrollments || []).find((e) => e.subject_name === meta.name);
    const topics = enr ? enr.topics : buildTopicScores(meta.name, []);
    const attempted = topics.filter((t) => t.score !== null && t.score !== undefined);
    const cleared = attempted.filter((t) => t.score >= 70).length;

    for (const t of attempted) {
      allScores.push(t.score);
      if (t.score >= 70) totalCleared += 1;
      else if (t.score < 40) {
        criticalFails += 1;
        totalNeedsReview += 1;
      } else {
        totalNeedsReview += 1;
      }

      testHistory.push({
        revision_id: revId++,
        subject_name: meta.name,
        topic_name: t.topic_name,
        score: t.score,
        current_interval_days: t.current_interval_days || 1,
        last_reviewed: t.last_reviewed || stud.joined_on,
        next_review: t.next_review,
      });
    }

    return {
      subject_id: meta.subject_id,
      subject_name: meta.name,
      code: meta.code,
      description: meta.description,
      is_enrolled: Boolean(enr),
      enrollment_status: enr ? enr.status || 'Active' : 'Not Enrolled',
      enrolled_on: enr ? enr.enrolled_on : null,
      topics_cleared: cleared,
      total_topics: topics.length,
      progress_percentage: topics.length ? Number(((cleared / topics.length) * 100).toFixed(1)) : 0.0,
      topics,
    };
  });

  const avgScore = allScores.length
    ? Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1))
    : 0.0;

  return {
    student: {
      student_id: stud.student_id,
      name: stud.name,
      email: stud.email,
      roll_number: stud.roll_number || `CS2024${stud.student_id}`,
      branch: stud.branch || 'Computer Science',
      role: 'student',
      joined_on: stud.joined_on,
    },
    summary: {
      total_cleared: totalCleared,
      total_needs_review: totalNeedsReview,
      critical_fails: criticalFails,
      average_score: avgScore,
      total_tests_taken: testHistory.length,
    },
    subjects: subjectsData,
    test_history: testHistory.reverse(),
  };
}

export function registerLocalStudent({ name, email, rollNumber, branch, subject }) {
  const cohort = mergeRegisteredLocalUsers(getCohort());
  const cleanEmail = (email || '').trim().toLowerCase();
  const exists = cohort.find((s) => s.email?.toLowerCase() === cleanEmail);
  if (exists) {
    return {
      success: false,
      error: `An account with email '${email.trim()}' already exists.`,
    };
  }

  const maxId = cohort.reduce((max, s) => Math.max(max, Number(s.student_id) || 0), 10);
  const newId = maxId + 1;
  const nowStr = formatTimestamp();
  const subjName = SUBJECT_META[subject] ? subject : 'OOPS';

  const newStudent = {
    student_id: newId,
    name: name.trim(),
    email: email.trim(),
    roll_number: (rollNumber || `CS2024${newId}`).trim(),
    branch: (branch || 'Computer Science').trim(),
    role: 'student',
    joined_on: nowStr,
    enrollments: [
      {
        subject_name: subjName,
        status: 'Active',
        enrolled_on: nowStr,
        topics: buildTopicScores(subjName, []),
      },
    ],
  };

  saveCohort([newStudent, ...cohort]);

  return {
    success: true,
    data: {
      student_id: newStudent.student_id,
      name: newStudent.name,
      email: newStudent.email,
      roll_number: newStudent.roll_number,
      branch: newStudent.branch,
      role: 'student',
      joined_on: newStudent.joined_on,
      enrolled_subject: subjName,
      enrolled_subject_code: SUBJECT_META[subjName].code,
    },
  };
}

export function enrollLocalStudent(studentId, subjectName, status = 'Active') {
  const cohort = mergeRegisteredLocalUsers(getCohort());
  const meta = SUBJECT_META[subjectName];
  if (!meta) {
    return { success: false, error: `Subject '${subjectName}' not found.` };
  }

  const nowStr = formatTimestamp();
  let target = cohort.find((s) => String(s.student_id) === String(studentId));

  if (!target) {
    target = {
      student_id: Number(studentId),
      name: `Student ${studentId}`,
      email: `student${studentId}@learning.edu`,
      roll_number: `CS2024${studentId}`,
      branch: 'Computer Science',
      role: 'student',
      joined_on: nowStr,
      enrollments: [],
    };
    cohort.unshift(target);
  }

  const existingEnroll = (target.enrollments || []).find((e) => e.subject_name === meta.name);
  if (existingEnroll) {
    existingEnroll.status = status;
  } else {
    target.enrollments = [
      ...(target.enrollments || []),
      {
        subject_name: meta.name,
        status,
        enrolled_on: nowStr,
        topics: buildTopicScores(meta.name, []),
      },
    ];
  }

  saveCohort(cohort);

  return {
    success: true,
    data: {
      success: true,
      student_id: Number(studentId),
      subject_id: meta.subject_id,
      subject_name: meta.name,
      status,
    },
  };
}
