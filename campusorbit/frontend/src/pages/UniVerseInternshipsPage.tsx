import React from 'react';
import { Briefcase, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';
import { INTERNSHIPS } from '../data/universeData';

export const UniVerseInternshipsPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 text-slate-900">
      <UniVerseNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mb-10">
          <div className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
            CAREER LAUNCHPAD
          </div>
          <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">
            Internship Training
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Gain real-world experience on production projects with mentor guidance and placement support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {INTERNSHIPS.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                  <Briefcase className="w-3.5 h-3.5" /> {item.stipend}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" /> {item.duration}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <Link
                  to="/login?mode=register"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                >
                  Apply Now <ArrowRight className="w-4 h-4" />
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
