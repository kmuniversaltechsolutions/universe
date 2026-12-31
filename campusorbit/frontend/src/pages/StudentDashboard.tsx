import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Award, CreditCard, Video, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import { WORKSHOPS } from '../data/universeData';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { StudentModulesSection } from '../components/StudentModulesSection';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const displayName = user?.name || 'N Vishant';
  const [stats, setStats] = useState({
    activeCourses: 0,
    certificates: 0,
    payments: 0,
    liveUpcoming: WORKSHOPS.length,
  });

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const data = await apiRequest<{
          active_courses?: number;
          certificates?: number;
          payments?: number;
          live_upcoming?: number;
        }>('/student/stats');
        if (!active) return;
        setStats({
          activeCourses: data.active_courses ?? 0,
          certificates: data.certificates ?? 0,
          payments: data.payments ?? 0,
          liveUpcoming: data.live_upcoming ?? WORKSHOPS.length,
        });
      } catch {
        // Backend endpoint optional; keep computed local data
      }
    };
    loadStats();
    const timer = setInterval(loadStats, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Welcome Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Welcome back, {displayName}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here&apos;s what&apos;s happening with your learning today.
          </p>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">{stats.activeCourses}</div>
              <div className="text-xs text-slate-500">Active Courses</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">{stats.certificates}</div>
              <div className="text-xs text-slate-500">Certificates</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">{stats.payments}</div>
              <div className="text-xs text-slate-500">Payments</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">{stats.liveUpcoming}</div>
              <div className="text-xs text-slate-500">Live / Upcoming</div>
            </div>
          </div>
        </div>

        {/* My Courses & Live Classes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">My Courses</h2>
              <Link
                to="/courses"
                className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Browse More
              </Link>
            </div>

            <div className="py-8 text-center space-y-3">
              <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
              <div className="text-sm text-slate-500">No courses enrolled yet</div>
              <Link
                to="/courses"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Browse Courses
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-purple-600" /> Live Classes
              </h2>
              <Link
                to="/workshops"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="py-8 text-center space-y-2">
              <Video className="w-9 h-9 text-slate-300 mx-auto" />
              <div className="text-sm font-medium text-slate-600">No upcoming sessions</div>
              <div className="text-xs text-slate-400">
                Your instructor will schedule live classes here.
              </div>
            </div>
          </div>
        </div>

        <StudentModulesSection />
      </main>

      <UniVerseFooter />
    </div>
  );
};
