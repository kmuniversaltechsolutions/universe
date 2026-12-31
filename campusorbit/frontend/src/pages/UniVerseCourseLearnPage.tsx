import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  PlayCircle,
} from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { getStoredCourses } from '../data/universeData';

const YOUTUBE_EMBED_URL =
  'https://www.youtube.com/embed/PfMyfAhNs7s?si=Q0Cx-cnmR6IQ5hHr';

export const UniVerseCourseLearnPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const courses = getStoredCourses();
  const course = courses.find((c) => c.id === courseId) || courses[0];

  const [moduleOpen, setModuleOpen] = useState(true);
  const [completed, setCompleted] = useState(false);

  const lessonTitle = 'what is programming language in Tamil by Harini';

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
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div className="space-y-1">
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to courses
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {course.title}
            </h1>
            <p className="text-xs text-slate-500">
              15 mins · {completed ? '100' : '0'}% complete
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-semibold">
            Enrolled
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Sidebar */}
          <aside className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 pb-3 border-b border-slate-100">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Course Details</span>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Weekly lectures</span>
              <span className="text-slate-400">{completed ? '1/1' : '0/1'}</span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setModuleOpen((o) => !o)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-indigo-50 text-indigo-900 text-xs font-semibold cursor-pointer"
              >
                <span>Week 1: Module 1</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    moduleOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moduleOpen && (
                <div className="space-y-1.5 pl-1">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase px-2">
                    LESSON 1
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-sky-50 border border-sky-100 text-sky-900">
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayCircle className="w-4 h-4 text-sky-600 shrink-0" />
                      <span className="text-xs font-medium truncate">
                        {lessonTitle}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">15m</span>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Video & Lesson Area */}
          <div className="lg:col-span-3 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Lecture 1: {lessonTitle}
                </h2>
                <div className="mt-2 border-b border-slate-200">
                  <span className="inline-block pb-2 text-xs font-semibold text-indigo-600 border-b-2 border-indigo-600">
                    Video
                  </span>
                </div>
              </div>

              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950">
                <iframe
                  className="w-full h-full"
                  src={YOUTUBE_EMBED_URL}
                  title={lessonTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {lessonTitle}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                    <Clock className="w-3.5 h-3.5" /> 15 minutes
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCompleted((c) => !c)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    completed
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {completed ? 'Completed' : 'Mark complete'}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Course certificate
                    </div>
                    <p className="text-xs text-slate-500">
                      Finish every lesson to unlock your verified certificate.
                    </p>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400">
                  {completed ? '1' : '0'} of 1 lessons completed.
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
