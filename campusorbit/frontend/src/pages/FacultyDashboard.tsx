import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckSquare,
  ClipboardPlus,
  FileCheck2,
  LayoutDashboard,
  Loader2,
} from 'lucide-react';
import { apiRequest } from '../api';
import { DashboardLayout, type NavItem } from '../components/DashboardLayout';
import type { FacultyDashboardData } from '../types';

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'attendance', label: 'Mark Attendance', icon: <CheckSquare className="h-4 w-4" /> },
  { id: 'marks', label: 'Enter Marks', icon: <Award className="h-4 w-4" /> },
  { id: 'assignments', label: 'Post Assignment', icon: <ClipboardPlus className="h-4 w-4" /> },
  { id: 'submissions', label: 'Review Submissions', icon: <FileCheck2 className="h-4 w-4" /> },
];

export const FacultyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<FacultyDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Forms
  const [attCourse, setAttCourse] = useState<number>(0);
  const [attStudent, setAttStudent] = useState<number>(0);
  const [attDate, setAttDate] = useState('2026-12-30');
  const [attStatus, setAttStatus] = useState<'Present' | 'Absent' | 'Late'>('Present');

  const [markCourse, setMarkCourse] = useState<number>(0);
  const [markStudent, setMarkStudent] = useState<number>(0);
  const [markAssessment, setMarkAssessment] = useState('Internal 2');
  const [markScore, setMarkScore] = useState('42');
  const [markMax, setMarkMax] = useState('50');

  const [assignCourse, setAssignCourse] = useState<number>(0);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignDue, setAssignDue] = useState('2027-01-15');

  const [reviewState, setReviewState] = useState<
    Record<number, { status: 'Reviewed' | 'Needs Revision'; grade: string; feedback: string }>
  >({});

  const loadData = () => {
    setLoading(true);
    apiRequest<FacultyDashboardData>('/faculty/dashboard')
      .then((res) => {
        setData(res);
        if (res.courses.length > 0) {
          setAttCourse((prev) => prev || res.courses[0].id);
          setMarkCourse((prev) => prev || res.courses[0].id);
          setAssignCourse((prev) => prev || res.courses[0].id);
        }
        if (res.students.length > 0) {
          setAttStudent((prev) => prev || res.students[0].id);
          setMarkStudent((prev) => prev || res.students[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/faculty/attendance', {
        method: 'POST',
        body: JSON.stringify({
          course_id: attCourse,
          student_id: attStudent,
          date: attDate,
          status: attStatus,
        }),
      });
      setToast('Attendance recorded.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to record attendance');
    }
  };

  const handleMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    const scoreNum = Number(markScore);
    const maxNum = Number(markMax);
    if (isNaN(scoreNum) || isNaN(maxNum) || scoreNum < 0 || scoreNum > maxNum) {
      setToast('Score must be between 0 and max score.');
      return;
    }
    try {
      await apiRequest('/faculty/marks', {
        method: 'POST',
        body: JSON.stringify({
          course_id: markCourse,
          student_id: markStudent,
          assessment: markAssessment,
          score: scoreNum,
          max_score: maxNum,
        }),
      });
      setToast('Internal marks saved.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to save marks');
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (assignTitle.trim().length < 3 || assignDesc.trim().length < 5) {
      setToast('Please provide a valid title and description.');
      return;
    }
    try {
      await apiRequest('/faculty/assignments', {
        method: 'POST',
        body: JSON.stringify({
          course_id: assignCourse,
          title: assignTitle,
          description: assignDesc,
          due_date: assignDue,
        }),
      });
      setAssignTitle('');
      setAssignDesc('');
      setToast('Assignment posted.');
      loadData();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to post assignment');
    }
  };

  const handleReview = async (submissionId: number) => {
    const r = reviewState[submissionId] || {
      status: 'Reviewed' as const,
      grade: 'A',
      feedback: 'Good work',
    };
    if (!r.grade.trim()) {
      setToast('Please enter a grade.');
      return;
    }
    try {
      await apiRequest(`/faculty/submissions/${submissionId}/review`, {
        method: 'POST',
        body: JSON.stringify(r),
      });
      setToast('Submission reviewed.');
      loadData();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Review failed');
    }
  };

  const q = searchQuery.toLowerCase();

  return (
    <DashboardLayout
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      title="Faculty Workspace"
    >
      {toast && (
        <div className="mb-4 rounded-xl bg-[#0F766E]/10 border border-[#0F766E]/30 px-4 py-3 text-sm font-medium text-[#0F766E] dark:text-teal-300 flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
          <span>Loading faculty workspace...</span>
        </div>
      ) : !data ? null : (
        <div className="space-y-6">
          {/* KPIs */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Assigned Courses</p>
                <p className="mt-2 text-3xl font-extrabold text-[#0F766E] dark:text-teal-400">
                  {data.courses.length}
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Active Assignments</p>
                <p className="mt-2 text-3xl font-extrabold">{data.assignments.length}</p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Pending Reviews</p>
                <p className="mt-2 text-3xl font-extrabold text-[#F59E0B]">
                  {data.submissions.filter((s) => s.status === 'Submitted').length}
                </p>
              </div>
            </div>
          )}

          {/* Mark Attendance */}
          {(activeTab === 'overview' || activeTab === 'attendance') && (
            <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <h2 className="text-base font-bold mb-4">Mark Attendance</h2>
              <form onSubmit={handleAttendance} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <select
                  value={attCourse}
                  onChange={(e) => setAttCourse(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={attStudent}
                  onChange={(e) => setAttStudent(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.roll_or_emp_id} - {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <select
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value as 'Present' | 'Absent' | 'Late')}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold"
                >
                  Save
                </button>
              </form>
            </section>
          )}

          {/* Enter Marks */}
          {(activeTab === 'overview' || activeTab === 'marks') && (
            <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <h2 className="text-base font-bold mb-4">Enter Internal Marks</h2>
              <form onSubmit={handleMarks} className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                <select
                  value={markCourse}
                  onChange={(e) => setMarkCourse(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <select
                  value={markStudent}
                  onChange={(e) => setMarkStudent(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={markAssessment}
                  onChange={(e) => setMarkAssessment(e.target.value)}
                  placeholder="Assessment"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <input
                  type="number"
                  value={markScore}
                  onChange={(e) => setMarkScore(e.target.value)}
                  placeholder="Score"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <input
                  type="number"
                  value={markMax}
                  onChange={(e) => setMarkMax(e.target.value)}
                  placeholder="Max"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold"
                >
                  Save Marks
                </button>
              </form>
            </section>
          )}

          {/* Post Assignment */}
          {(activeTab === 'overview' || activeTab === 'assignments') && (
            <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <h2 className="text-base font-bold mb-4">Post New Assignment</h2>
              <form onSubmit={handleCreateAssignment} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={assignCourse}
                  onChange={(e) => setAssignCourse(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={assignDue}
                  onChange={(e) => setAssignDue(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="Assignment Title"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <textarea
                  value={assignDesc}
                  onChange={(e) => setAssignDesc(e.target.value)}
                  placeholder="Instructions & deliverables..."
                  rows={2}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold"
                  >
                    Publish Assignment
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Review Submissions */}
          {(activeTab === 'overview' || activeTab === 'submissions') && (
            <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <h2 className="text-base font-bold mb-4">Student Submissions</h2>
              {data.submissions.length === 0 ? (
                <p className="text-sm text-slate-500">No submissions to review yet.</p>
              ) : (
                <div className="space-y-4">
                  {data.submissions
                    .filter(
                      (s) =>
                        s.student_name.toLowerCase().includes(q) ||
                        s.assignment_title.toLowerCase().includes(q)
                    )
                    .map((s) => {
                      const current = reviewState[s.id] || {
                        status: s.status === 'Needs Revision' ? 'Needs Revision' : 'Reviewed',
                        grade: s.grade || 'A',
                        feedback: s.feedback || '',
                      };
                      return (
                        <div
                          key={s.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-[#0F766E] dark:text-teal-400">
                                {s.course_code} · {s.assignment_title}
                              </span>
                              <p className="font-bold text-sm">
                                {s.student_name} ({s.roll_or_emp_id})
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5 break-all">
                                Submission: {s.content}
                              </p>
                            </div>
                            <span className="text-xs font-semibold px-2.5 py-1 h-fit rounded-lg bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B]">
                              {s.status} {s.grade ? `(${s.grade})` : ''}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            <select
                              value={current.status}
                              onChange={(e) =>
                                setReviewState((prev) => ({
                                  ...prev,
                                  [s.id]: {
                                    ...current,
                                    status: e.target.value as 'Reviewed' | 'Needs Revision',
                                  },
                                }))
                              }
                              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                            >
                              <option value="Reviewed">Reviewed</option>
                              <option value="Needs Revision">Needs Revision</option>
                            </select>
                            <input
                              type="text"
                              value={current.grade}
                              onChange={(e) =>
                                setReviewState((prev) => ({
                                  ...prev,
                                  [s.id]: { ...current, grade: e.target.value },
                                }))
                              }
                              placeholder="Grade (e.g. A)"
                              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                            <input
                              type="text"
                              value={current.feedback}
                              onChange={(e) =>
                                setReviewState((prev) => ({
                                  ...prev,
                                  [s.id]: { ...current, feedback: e.target.value },
                                }))
                              }
                              placeholder="Feedback..."
                              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                            <button
                              onClick={() => handleReview(s.id)}
                              className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold"
                            >
                              Save Review
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};
