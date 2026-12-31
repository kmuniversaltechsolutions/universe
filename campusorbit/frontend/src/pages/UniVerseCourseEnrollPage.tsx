import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard } from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { getStoredCourses } from '../data/universeData';

const ENROLLED_KEY = 'universe_enrolled_courses';

export const UniVerseCourseEnrollPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const courses = getStoredCourses();
  const course = courses.find((c) => c.id === courseId) || courses[0];

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <UniVerseNavbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Course not found</h1>
          <Link to="/courses" className="text-indigo-600 font-semibold hover:underline">
            ← Back to Courses
          </Link>
        </main>
        <UniVerseFooter />
      </div>
    );
  }

  const handleEnroll = () => {
    try {
      const raw = localStorage.getItem(ENROLLED_KEY);
      const existing: string[] = raw ? JSON.parse(raw) : [];
      if (!existing.includes(course.id)) {
        localStorage.setItem(ENROLLED_KEY, JSON.stringify([...existing, course.id]));
      }
    } catch {
      // ignore storage errors
    }
    navigate(`/courses/${course.id}/learn`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-14">
        <div className="w-full max-w-md space-y-4">
          <Link
            to={`/courses/${course.id}`}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-5">
            <h1 className="text-xl font-bold text-slate-900 leading-snug">
              Enroll in {course.title}
            </h1>

            <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3.5 flex items-center justify-between">
              <span className="text-sm text-slate-600 font-medium">Course Price</span>
              <span className="text-xl font-extrabold text-indigo-600">
                ₹{course.price}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              {course.accessDays} days access included
            </p>

            <button
              type="button"
              onClick={handleEnroll}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              {course.price === 0 ? 'Enroll Free' : `Enroll Now — ₹${course.price}`}
            </button>
          </div>
        </div>
      </main>

      <UniVerseFooter />
    </div>
  );
};
