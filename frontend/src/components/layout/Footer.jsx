import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Shield, BookOpen, Clock, AlertTriangle, Download } from 'lucide-react';
import { FullDisclaimer } from '@/components/calculators/Disclaimer';
import { INSTALL_PROMPT_REQUEST_EVENT } from '@/components/InstallPrompt';

const requestInstallPrompt = () => window.dispatchEvent(new Event(INSTALL_PROMPT_REQUEST_EVENT));

export const Footer = () => {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Secure</p>
              <p className="text-xs text-slate-400">Encrypted & access-controlled</p>
            </div>
          </div>
          <Link to="/methodology" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
              <BookOpen className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors">Sourced</p>
              <p className="text-xs text-slate-400">See our data sources</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
              <Calculator className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Accurate</p>
              <p className="text-xs text-slate-400">Precise calculations</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
              <Clock className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Real-time</p>
              <p className="text-xs text-slate-400">Instant results</p>
            </div>
          </div>
        </div>

        {/* Disclaimer Section */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 mb-8">
          <FullDisclaimer />
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-navy-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500">
              <span className="text-navy-950 font-bold text-sm">A</span>
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Financial Advisory Pro
            </span>
          </div>
          <p className="text-sm text-slate-400 text-center">
            © {new Date().getFullYear()} Financial Advisory Pro. Professional Financial Calculator Suite.
          </p>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <Link to="/methodology" className="hover:text-emerald-400 transition-colors">Methodology</Link>
            <Link to="/privacy" className="hover:text-emerald-400 transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-emerald-400 transition-colors">Terms</Link>
            <Link to="/refund-policy" className="hover:text-emerald-400 transition-colors">Refunds</Link>
            <a href="mailto:support@advisorypro.co.za" className="hover:text-emerald-400 transition-colors">Support</a>
            <button
              onClick={requestInstallPrompt}
              className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors sm:hidden"
            >
              <Download className="h-3.5 w-3.5" />
              Install App
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
