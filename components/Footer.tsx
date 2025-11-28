import React from 'react';
import { Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-8">
                <div className="max-w-xs">
                    <h4 className="font-bold text-slate-900 mb-2">ListStage Studio</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        The #1 AI Virtual Staging & Vacancy platform for real estate professionals. Declutter, stage, and market properties in seconds.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-10">
                    <div>
                        <h5 className="font-bold text-slate-900 text-sm mb-3">Product</h5>
                        <ul className="space-y-2 text-xs text-slate-500">
                            <li><a href="#" className="hover:text-indigo-600">Virtual Vacancy</a></li>
                            <li><a href="#" className="hover:text-indigo-600">1-Click Staging</a></li>
                            <li><a href="#" className="hover:text-indigo-600">Magic Edit</a></li>
                            <li><a href="#" className="hover:text-indigo-600">Marketing Overlays</a></li>
                        </ul>
                    </div>
                    <div>
                        <h5 className="font-bold text-slate-900 text-sm mb-3">Support</h5>
                        <ul className="space-y-2 text-xs text-slate-500">
                            <li><a href="#" className="hover:text-indigo-600">Pricing</a></li>
                            <li><a href="#" className="hover:text-indigo-600">Enterprise</a></li>
                            <li><a href="#" className="hover:text-indigo-600">API Access</a></li>
                            <li onClick={onOpenAdmin} className="cursor-pointer hover:text-indigo-600 flex items-center gap-1"><Lock className="w-3 h-3"/> Admin</li>
                        </ul>
                    </div>
                </div>
            </div>
            <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-slate-400 text-xs">© 2024 ListStage. All rights reserved.</p>
                <div className="flex gap-6">
                    <a href="#" className="text-slate-400 hover:text-slate-900 text-xs">Terms of Service</a>
                    <a href="#" className="text-slate-400 hover:text-slate-900 text-xs">Privacy Policy</a>
                </div>
            </div>
        </div>
      </footer>
  );
};