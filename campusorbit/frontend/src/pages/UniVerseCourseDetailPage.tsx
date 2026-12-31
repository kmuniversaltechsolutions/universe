import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
} from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { getStoredCourses } from '../data/universeData';

export const UniVerseCourseDetailPage: React.FC = () => {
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Courses
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-indigo-100 via-purple-100/70 to-sky-100 flex flex-col items-center justify-center gap-3 border border-slate-200/70">
              <Lock className="w-10 h-10 text-indigo-400" />
              <p className="text-sm text-slate-500 font-medium">
                Enroll to watch all videos
              </p>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {course.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold">
                  {course.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                  {course.level}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                  15 mins
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
                {course.description}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">Course Content</h2>
              <p className="text-xs text-slate-500 mt-1">
                1 video · 0 free preview · Certificate on completion
              </p>
            </div>
          </div>

          {/* Right 1/3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="text-3xl font-extrabold text-indigo-600">
              ₹{course.price}
            </div>

            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{course.accessDays} days access</span>
              </li>
              <li className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-slate-400" />
                <span>All video lessons</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Assignments &amp; quizzes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-slate-400" />
                <span>Certificate on completion</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => navigate(`/courses/${course.id}/enroll`)}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Enroll Now — Unlock All Videos
            </button>
          </div>
        </div>
      </main>

      <UniVerseFooter />
    </div>
  );
};
