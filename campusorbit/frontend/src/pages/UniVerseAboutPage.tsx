import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, TrendingUp, Briefcase, Star, ArrowRight, Mail, Cpu, Code2, Award, MapPin, Send, CheckCircle2, ExternalLink } from 'lucide-react';
import { UniVerseNavbar } from '../components/UniVerseNavbar';
import { UniVerseFooter } from '../components/UniVerseFooter';

const STATS = [
  { icon: Users, value: '50K+', label: 'Active Students', color: 'text-rose-500' },
  { icon: TrendingUp, value: '98%', label: 'Placement Rate', color: 'text-teal-500' },
  { icon: Briefcase, value: '500+', label: 'Hiring Partners', color: 'text-amber-600' },
  { icon: Star, value: '4.9★', label: 'Average Rating', color: 'text-amber-500' },
];

export const UniVerseAboutPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <UniVerseNavbar />

      <section className="py-16 lg:py-20 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Futuristic Visual */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-8 text-white shadow-2xl overflow-hidden">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium">
                    <Cpu className="w-4 h-4 text-emerald-400" /> AI Assistant
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium ml-2">
                    <Code2 className="w-4 h-4 text-sky-400" /> Live Coding
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium ml-2">
                    <Award className="w-4 h-4 text-amber-400" /> Placement Training
                  </div>

                  <div className="mt-6 rounded-2xl bg-slate-950/80 border border-teal-500/30 p-8 text-center">
                    <div className="text-4xl font-extrabold tracking-tight text-emerald-400">
                      AI POWERED
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      Personalized learning paths, real-time code feedback, and career mentorship.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
                  Your Complete Learning Ecosystem
                </span>
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                UniVerse is a learning and skill-development platform powered by KM UniTech,
                created to make quality and practical learning accessible to learners everywhere.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
                >
                  Explore Courses <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  <Mail className="w-4 h-4 text-rose-500" /> Get in Touch
                </Link>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                {STATS.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${stat.color}`} />
                        <span className="text-xl font-extrabold text-slate-900">
                          {stat.value}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience the Platform */}
      <section className="bg-[#090f1f] text-white py-16 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">Experience the Platform</h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Interactive labs, mentor-led workshops, and verified industry certifications in one place.
          </p>
        </div>
      </section>

      {/* Contact Details Section */}
      <section id="contact" className="py-16 bg-slate-50/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-6">
              <div>
                <div className="text-xs font-bold tracking-[0.2em] text-emerald-600 uppercase">
                  CONTACT US
                </div>
                <h2 className="font-serif text-3xl font-bold text-slate-900 mt-1">Get in Touch</h2>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                  Have questions about courses, workshops, or internship training? Our team is here to help.
                </p>
              </div>

              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Email</div>
                    <a href="mailto:kmunitech@gmail.com" className="hover:text-blue-600 transition-colors">
                      kmunitech@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">LinkedIn</div>
                    <a
                      href="https://www.linkedin.com/showcase/univers-kmunitech/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-600 transition-colors"
                    >
                      UniVerse on LinkedIn
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Location</div>
                    <div>Chennai, Tamil Nadu, India</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7">
              <div className="rounded-3xl bg-white border border-slate-200/80 p-8 shadow-sm">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="text-xl font-bold text-slate-900">Message Sent!</h3>
                    <p className="text-sm text-slate-500">
                      Thank you for reaching out. We&apos;ll get back to you shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="How can we help you?"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
                    >
                      <Send className="w-4 h-4" /> Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <UniVerseFooter />
    </div>
  );
};
