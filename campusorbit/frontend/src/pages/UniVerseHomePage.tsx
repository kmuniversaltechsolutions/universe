import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Mic,
  Sparkles,
  ArrowRight,
  Play,
  Star,
  BookOpen,
  Clock,
  CheckCircle2,
  Rocket,
  ArrowUp,
} from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { getStoredCourses, MENTORS, TESTIMONIALS } from '../data/universeData';

const TRENDING_TAGS = ['Python', 'React', 'AI/ML', 'JavaScript', 'Full Stack', 'Node.js'];

export const UniVerseHomePage: React.FC = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/courses?q=${encodeURIComponent(query.trim())}` : '/courses');
  };

  const allCourses = getStoredCourses();
  const featuredCourses = allCourses.filter((c) => c.featured);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <UniVerseNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-serif text-5xl sm:text-6xl font-bold tracking-tight leading-[1.08]">
                <span className="text-emerald-600 block">Learn. Code.</span>
                <span className="text-blue-600 inline-flex items-center gap-2">
                  Get Placed. <span aria-hidden="true">🚀</span>
                </span>
              </h1>

              <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                Interactive courses, live AI mentorship &amp; real-world projects. Join{' '}
                <strong className="text-slate-900 font-semibold">50,000+</strong> developers
                transforming their careers.
              </p>

              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-5 text-sm text-slate-700">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>4.9/5</span>
                </div>
                <span className="text-slate-300">|</span>
                <div>
                  <strong className="text-slate-900">{allCourses.length}</strong> Courses
                </div>
                <span className="text-slate-300">|</span>
                <div>
                  <strong className="text-slate-900">{MENTORS.length}</strong> Mentors
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/login?mode=register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-950 text-white text-sm font-semibold shadow-md hover:bg-slate-800 transition-colors"
                >
                  <Rocket className="w-4 h-4 text-emerald-400" />
                  Start for Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold shadow-xs hover:bg-slate-50 transition-colors"
                >
                  <Play className="w-4 h-4 text-blue-600" />
                  Browse Courses
                </Link>
              </div>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm max-w-xl"
              >
                <div className="flex items-center gap-2.5 flex-1 pl-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search courses, skills..."
                    className="w-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Voice search"
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="AI search"
                  className="p-2 text-purple-500 hover:text-purple-600 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </form>

              {/* Trending */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400 font-medium mr-1">Trending:</span>
                {TRENDING_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/courses?q=${encodeURIComponent(tag)}`)}
                    className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-medium hover:border-emerald-400 hover:text-emerald-700 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column Illustration Card */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl bg-gradient-to-br from-slate-200/80 via-slate-100 to-indigo-100/70 p-6 sm:p-8 shadow-xl border border-white">
                <div className="grid grid-cols-2 gap-4">
                  {/* Course Card */}
                  <div className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
                    <div className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide">
                      Course by
                    </div>
                    <div className="text-sm font-bold text-slate-900">Python for Beginners</div>
                    <div className="text-xs text-slate-500">55 hours · 54 modules</div>
                  </div>

                  {/* Tech Badges */}
                  <div className="flex items-center justify-end gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center shadow-md">
                      JS
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-extrabold flex items-center justify-center shadow-md">
                      TS
                    </div>
                  </div>

                  {/* Code Window */}
                  <div className="col-span-2 bg-slate-900 text-slate-100 rounded-2xl p-4 font-mono text-xs space-y-1.5 shadow-md">
                    <div className="flex items-center gap-1.5 pb-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div>
                      <span className="text-purple-400">def</span>{' '}
                      <span className="text-sky-300">build_career</span>():
                    </div>
                    <div className="pl-4 text-emerald-300">
                      return &quot;50,000+ Placed Developers&quot;
                    </div>
                  </div>

                  {/* Progress & Certificate */}
                  <div className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-500">Your Progress</div>
                      <div className="text-xl font-extrabold text-emerald-600">38%</div>
                      <div className="text-[11px] text-slate-400">Keep it up!</div>
                    </div>
                    <div className="w-11 h-11 rounded-full border-4 border-emerald-500 border-t-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                      38%
                    </div>
                  </div>

                  <div className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-center">
                    <div className="text-xs font-bold text-slate-900">Certificate</div>
                    <div className="text-[11px] text-slate-500">of Achievement</div>
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Banner */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 py-4 text-center">
        <p className="text-xs font-bold tracking-[0.22em] text-slate-950/90 uppercase">
          TRUSTED BY LEADING STARTUPS &amp; ENTERPRISES
        </p>
      </div>

      {/* Featured Courses */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              TOP COURSES
            </div>
            <h2 className="font-serif text-4xl font-bold text-slate-900">Featured courses</h2>
            <p className="text-slate-500 text-sm sm:text-base">
              Start your journey with our most popular programs — curated by industry professionals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredCourses.map((course) => (
              <div
                key={course.id}
                className="rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                <div className="relative h-44 bg-gradient-to-br from-indigo-100 via-purple-50 to-sky-100 flex items-center justify-center">
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500 text-white text-xs font-semibold">
                    <Star className="w-3 h-3 fill-white" /> Featured
                  </span>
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
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {course.title}
                    </h3>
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
                      to="/courses"
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Stories */}
      <section className="py-16 lg:py-20 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              STUDENT STORIES
            </div>
            <h2 className="font-serif text-4xl font-bold text-slate-900">
              Real results, real people
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              From learners who&apos;ve transformed their careers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="rounded-3xl bg-white border border-slate-200/70 p-7 shadow-xs flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.quote}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-sm">
                      {item.initial}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-500">{item.role}</div>
                    </div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <UniVerseFooter />

      {/* Scroll to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        className="fixed bottom-6 right-6 w-11 h-11 rounded-xl bg-slate-900 text-white shadow-lg flex items-center justify-center hover:bg-slate-800 transition-colors"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
};
