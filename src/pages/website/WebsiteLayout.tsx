import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, Cookie } from 'lucide-react';
import { LumiMascot } from '../../components/LumiMascot';
import { useLumo } from '../../context/LumoContext';

export const WebsiteLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { cookieConsent, setCookieConsent } = useLumo();
  const location = useLocation();

  const pageLabel =
    location.pathname === '/'
      ? 'Home'
      : location.pathname.replace('/', '').replace(/-/g, ' ');

  const whatsappUrl = `https://wa.me/447700900000?text=${encodeURIComponent(
    `Hi Lumo Education! I'm looking at the ${pageLabel} page and would love to ask about classes.`
  )}`;

  const navItems = [
    { label: 'Courses', to: '/courses/mental-maths' },
    { label: 'Syllabus', to: '/syllabus' },
    { label: 'How it works', to: '/#how-it-works' },
    { label: 'Pricing', to: '/#pricing' },
    { label: 'About', to: '/#reviews' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#151B3B]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-amber-900/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <LumiMascot size={36} />
            <span className="font-display font-bold text-xl tracking-tight text-[#151B3B]">
              Lumo Education
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="hover:text-[#151B3B] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/signin"
              className="text-sm font-semibold text-[#151B3B] hover:text-indigo-700 px-3 py-2"
            >
              Sign in
            </Link>
            <Link
              to="/trial"
              className="px-4 py-2.5 rounded-xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-sm shadow-sm transition"
            >
              Book a free trial
            </Link>
          </div>

          {/* Mobile Hamburger (<768px) */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-slate-300 bg-white text-[#151B3B] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-amber-900/10 bg-[#FFFDF8] px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-base font-medium text-[#151B3B]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
              <Link
                to="/signin"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-slate-300 font-semibold text-sm"
              >
                Sign in
              </Link>
              <Link
                to="/trial"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold text-sm"
              >
                Book a free trial
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#151B3B] text-indigo-100 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-indigo-200">
            <Link to="/#reviews" className="hover:text-amber-300">About</Link>
            <Link to="/courses/mental-maths" className="hover:text-amber-300">Our teachers</Link>
            <Link to="/syllabus" className="hover:text-amber-300">Safeguarding</Link>
            <Link to="/online-abacus-classes-uk" className="hover:text-amber-300">UK Abacus Campaign</Link>
            <span className="text-indigo-400">·</span>
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-amber-300">Privacy</a>
            <a href="#cookies" onClick={(e) => e.preventDefault()} className="hover:text-amber-300">Cookies</a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-amber-300">Terms</a>
            <a href="#refunds" onClick={(e) => e.preventDefault()} className="hover:text-amber-300">Refunds</a>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow transition"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </footer>

      {/* Cookie Consent Banner before analytics */}
      {cookieConsent === 'pending' && (
        <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 text-xs text-slate-700">
          <div className="flex items-start gap-2.5">
            <Cookie className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#151B3B]">Cookies & privacy</p>
              <p className="mt-1 text-slate-600">
                We keep essential session cookies for your trial booking and only run analytics if you accept.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setCookieConsent('essential')}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Essential only
                </button>
                <button
                  type="button"
                  onClick={() => setCookieConsent('accepted')}
                  className="px-3 py-1.5 rounded-lg bg-[#151B3B] text-white font-semibold hover:bg-indigo-900 cursor-pointer"
                >
                  Accept all
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
