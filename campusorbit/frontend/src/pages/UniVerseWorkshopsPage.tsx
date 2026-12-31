import React from 'react';
import { Calendar, Video, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { getStoredWorkshops } from '../data/universeData';

export const UniVerseWorkshopsPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mb-10">
          <div className="text-xs font-bold tracking-[0.2em] text-emerald-600 uppercase">
            LIVE SESSIONS
          </div>
          <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">
            Hands-On Workshops
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Interactive weekend bootcamps led by industry practitioners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {getStoredWorkshops().map((ws) => (
            <div
              key={ws.id}
              className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  <Video className="w-3.5 h-3.5" /> {ws.mode}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{ws.title}</h2>
                <p className="text-sm text-slate-500 leading-relaxed">{ws.description}</p>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" /> {ws.date}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                    <Users className="w-3.5 h-3.5" /> {ws.seats}
                  </span>
                </div>
                <Link
                  to="/login?mode=register"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
                >
                  Reserve Seat <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <UniVerseFooter />
    </div>
  );
};
