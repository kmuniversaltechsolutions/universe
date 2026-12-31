import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Search, ChevronRight } from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { getStoredCourses } from '../data/universeData';
import { DOMAIN_CATEGORIES } from './RegisterPage';

export const UniVerseCoursesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);

  const allDomainCourses = useMemo(
    () => [
      ...getStoredCourses(),
      ...DOMAIN_CATEGORIES.flatMap((cat) =>
        cat.domains.map((dom) => ({
          id: dom.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: dom.name,
          category: cat.title,
          level: 'beginner' as const,
          description: dom.tasks.join(' · '),
          price: 0,
          accessDays: 60,
        }))
      ),
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allDomainCourses;
    return allDomainCourses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [query, allDomainCourses]);

  const visibleCourses = filtered.slice(0, visibleCount);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              ALL PROGRAMS
            </div>
            <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">
              Explore Courses
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Practical, project-based courses designed for real-world careers.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter courses..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleCourses.map((course) => (
            <div
              key={course.id}
              className="rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <div className="h-44 bg-gradient-to-br from-indigo-100 via-purple-50 to-sky-100 flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-indigo-400" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                      {course.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                      {course.level}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 leading-snug">
                    {course.title}
                  </h2>
                  <p className="text-sm text-slate-500 line-clamp-2">{course.description}</p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <div className="text-lg font-extrabold text-indigo-600">₹{course.price}</div>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5" /> {course.accessDays} days access
                    </div>
                  </div>
                  <Link
                    to="/register"
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {visibleCount < filtered.length && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 6)}
              className="inline-flex items-center gap-1.5 px-7 py-3 rounded-2xl bg-slate-950 text-white text-sm font-semibold shadow-md hover:bg-slate-800 transition-colors"
            >
              Load More Courses <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      <UniVerseFooter />
    </div>
  );
};
