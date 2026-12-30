import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Heart, ExternalLink } from 'lucide-react';
import { UniVerseLogo } from './UniVerseLogo';

export const UniVerseFooter: React.FC = () => {
  return (
    <footer className="bg-[#090f1f] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <UniVerseLogo className="w-11 h-11 shadow-sm" />
              <div>
                <div className="text-lg font-extrabold text-white">
                  Uni<span className="text-blue-400">Verse</span>
                </div>
                <div className="text-[9px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  YOUR COMPLETE LEARNING ECOSYSTEM
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Empowering students with industry-ready skills through live projects,
              internships, certifications and placement support to build successful
              careers in technology.
            </p>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <a href="mailto:kmunitech@gmail.com" className="hover:text-white transition-colors">
                  kmunitech@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-sky-400" />
                <a
                  href="https://www.linkedin.com/showcase/univers-kmunitech/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  UniVerse on LinkedIn
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-400" />
                <span>Chennai, Tamil Nadu, India</span>
              </div>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.15em] text-white uppercase mb-4">
              PLATFORM
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/courses" className="hover:text-white transition-colors">Browse Courses</Link></li>
              <li><Link to="/internships" className="hover:text-white transition-colors">Internships</Link></li>
              <li><Link to="/workshops" className="hover:text-white transition-colors">Workshops</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">Certificates</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.15em] text-white uppercase mb-4">
              COMPANY
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">Courses</Link></li>
              <li><Link to="/workshops" className="hover:text-white transition-colors">Workshops</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.15em] text-white uppercase mb-4">
              SUPPORT
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/contact" className="hover:text-white transition-colors">Help Center</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Community</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>© 2026 KM Universal Tech Solutions</div>
          <div className="flex items-center gap-1.5">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> in India
          </div>
        </div>
      </div>
    </footer>
  );
};
