import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Moon,
  Orbit,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    title: 'Live Attendance & Marks',
    description:
      'Track course-wise attendance percentages and internal assessment scores in real time.',
    icon: CalendarCheck,
  },
  {
    title: 'Unified Timetable',
    description:
      'View weekly class schedules, room assignments, and faculty updates in one clean grid.',
    icon: BookOpen,
  },
  {
    title: 'Assignments & Grading',
    description:
      'Submit coursework, receive structured faculty feedback, and monitor pending deadlines.',
    icon: GraduationCap,
  },
  {
    title: 'Role-Based Access',
    description:
      'Dedicated workspaces for Students, Faculty, and Campus Admins secured with JWT.',
    icon: ShieldCheck,
  },
];

export const LandingPage: React.FC = () => {
  const { dark, toggleDark, user } = useAuth();

  const dashboardPath =
    user?.role === 'Admin'
      ? '/admin'
      : user?.role === 'Faculty'
        ? '/faculty'
        : '/student';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-sm">
              <Orbit className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">
              Campus<span className="text-[#0F766E] dark:text-teal-400">Orbit</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleDark}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="h-4 w-4 text-[#F59E0B]" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to={user ? dashboardPath : '/login'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold transition-colors shadow-sm"
            >
              {user ? 'Go to Dashboard' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300 text-xs font-semibold mb-6">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
            Built for Modern Colleges & Universities
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-3xl mx-auto leading-[1.12]">
            Your whole campus, in one orbit
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            CampusOrbit brings attendance, internal marks, timetables, assignments, and campus
            announcements together for Students, Faculty, and Administrators.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? dashboardPath : '/login'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white font-semibold shadow-sm transition-colors"
            >
              {user ? 'Open My Workspace' : 'Login to CampusOrbit'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition-colors"
            >
              Explore Features
            </a>
          </div>
        </section>

        {/* 4 Feature Cards */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-400 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <Orbit className="h-4 w-4 text-[#0F766E]" />
            CampusOrbit
          </div>
          <p>© {new Date().getFullYear()} CampusOrbit Education Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
