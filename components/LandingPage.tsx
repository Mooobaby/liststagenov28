import React, { useState } from 'react';
import { Sparkles, Layers, Sofa, DollarSign, Camera, Eraser, ArrowRight, Check, Zap, LayoutTemplate, BookOpen, ChevronDown, CheckCircle2, BadgeCheck } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { AppConfig } from '../services/configService';
import { JobMode } from '../types';

interface LandingPageProps {
  config: AppConfig;
  isBasicOrPro: boolean;
  remainingFree: number;
  onImagesSelected: (files: File[], mode: JobMode) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ config, isBasicOrPro, remainingFree, onImagesSelected }) => {
  const [activeAccordion, setActiveAccordion] = useState<number | null>(null);

  const handleUpload = (files: File[]) => {
    onImagesSelected(files, 'DECLUTTER');
  };

  const faqs = [
      { q: "How does Virtual Vacancy work?", a: "ListStage uses advanced AI generative fill technology to identify items like furniture, boxes, and clutter. It then synthesizes the background (walls, floors, baseboards) to fill in the space where the object was, effectively 'vacating' the room digitally." },
      { q: "Is the staging photorealistic?", a: "Yes. We use state-of-the-art diffusion models trained on millions of high-end interior design photos. The lighting, shadows, and perspective are calculated to match your original photo perfectly." },
      { q: "Can I use these photos on the MLS?", a: "Absolutely. Virtual staging is widely accepted on the MLS. We recommend labeling them as 'Virtually Staged' to maintain transparency with potential buyers." },
      { q: "What is the turnaround time?", a: "Seconds. Traditional virtual staging takes 24-48 hours. ListStage generates results in about 30 seconds per image." }
  ];

  return (
    <div className="w-full animate-in fade-in duration-700 overflow-x-hidden font-sans text-slate-900">
        
        {/* HERO SECTION - The "Hook" */}
        <header className="relative pt-20 pb-32 px-6 max-w-7xl mx-auto text-center z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest mb-8 shadow-xl shadow-indigo-500/20 hover:scale-105 transition-transform cursor-default">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>The New Standard in PropTech</span>
            </div>
            
            <h1 className="text-5xl md:text-8xl font-display font-black text-slate-900 mb-8 tracking-tighter leading-[0.9]">
                Sell the dream. <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-blue-500 to-green-500 animate-text-shimmer bg-[length:200%_auto]">Delete the mess.</span>
            </h1>
            
            <p className="text-slate-500 max-w-2xl mx-auto text-xl md:text-2xl leading-relaxed mb-12 font-medium">
                The only AI suite that combines <span className="text-slate-900 font-semibold underline decoration-indigo-200 decoration-2 underline-offset-4">Virtual Vacancy</span>, <span className="text-slate-900 font-semibold underline decoration-indigo-200 decoration-2 underline-offset-4">Luxury Staging</span>, and <span className="text-slate-900 font-semibold underline decoration-indigo-200 decoration-2 underline-offset-4">Marketing Automation</span> into one lightning-fast workflow.
            </p>

            {/* UPLOAD INTERFACE (The App) */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-900/10 border border-white/50 p-8 relative overflow-hidden max-w-4xl mx-auto ring-1 ring-slate-900/5">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 pb-8 border-b border-slate-100 gap-6">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900 font-bold font-display text-xl">1</div>
                        <div className="text-left">
                            <h3 className="font-bold text-slate-900">Upload Photos</h3>
                            <p className="text-xs text-slate-500">JPG, PNG, WEBP supported</p>
                        </div>
                     </div>
                     <ArrowRight className="w-6 h-6 text-slate-300 hidden md:block" />
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold font-display text-xl">2</div>
                        <div className="text-left">
                            <h3 className="font-bold text-slate-900">AI Processing</h3>
                            <p className="text-xs text-slate-500">Auto-Detect & Clean</p>
                        </div>
                     </div>
                     <ArrowRight className="w-6 h-6 text-slate-300 hidden md:block" />
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 font-bold font-display text-xl">3</div>
                        <div className="text-left">
                            <h3 className="font-bold text-slate-900">Download</h3>
                            <p className="text-xs text-slate-500">MLS-Ready Assets</p>
                        </div>
                     </div>
                </div>

                <div className="relative z-10">
                    <ImageUpload onImagesSelected={handleUpload} allowMultiple={isBasicOrPro} />
                </div>
                
                {!isBasicOrPro && (
                    <div className="flex justify-center mt-6">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                             {remainingFree} Trial Credits Available Today
                        </span>
                    </div>
                )}
            </div>
        </header>

        {/* BENTO GRID - Features */}
        <section className="py-24 bg-slate-50 border-y border-slate-200">
            <div className="max-w-7xl mx-auto px-6">
                <div className="mb-16">
                    <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">The Complete Listing Stack</h2>
                    <p className="text-slate-500 text-lg max-w-2xl">Stop juggling three different apps. ListStage handles the entire lifecycle of your listing photos.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 grid-rows-2 gap-6 h-auto md:h-[800px]">
                    
                    {/* Feature 1: Vacancy (Large Vertical) */}
                    <div className="md:row-span-2 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                            <Eraser className="w-7 h-7 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">Virtual Vacancy™</h3>
                        <p className="text-slate-500 leading-relaxed mb-8">
                            Our proprietary algorithm identifies tenant belongings—furniture, boxes, clutter—and surgically removes them, reconstructing the walls and floors behind.
                        </p>
                        <div className="flex-grow bg-slate-100 rounded-2xl overflow-hidden relative">
                             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80')] bg-cover bg-center transition-opacity duration-1000 group-hover:opacity-0"></div>
                             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1594806655648-9b88219c6237?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-0 transition-opacity duration-1000 group-hover:opacity-100"></div>
                             <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-1 text-xs font-bold rounded-lg shadow-sm">Hover to Vacate</div>
                        </div>
                    </div>

                    {/* Feature 2: Staging (Wide Horizontal) */}
                    <div className="md:col-span-2 bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group">
                        <div className="flex-1 relative z-10">
                            <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/30">
                                <Sofa className="w-7 h-7 text-indigo-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">1-Click Staging</h3>
                            <p className="text-slate-400 leading-relaxed">
                                Don't just empty the room. Sell the lifestyle. Choose from 8+ curated interior design styles including Modern, Scandinavian, and Luxury.
                            </p>
                        </div>
                        <div className="flex-1 w-full h-64 bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-700">
                             <img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                        </div>
                    </div>

                    {/* Feature 3: Marketing (Small) */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col group hover:shadow-lg transition-all">
                        <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center mb-6">
                            <LayoutTemplate className="w-7 h-7 text-violet-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Marketing Overlays</h3>
                        <p className="text-slate-500 text-sm leading-relaxed mb-auto">
                            Auto-generate branded images with agent details, pricing, and logos.
                        </p>
                        <div className="mt-6 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-violet-500 w-3/4 animate-pulse"></div>
                        </div>
                    </div>

                    {/* Feature 4: Copywriting (Small) */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col group hover:shadow-lg transition-all">
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
                            <BookOpen className="w-7 h-7 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">AI Copywriting</h3>
                        <p className="text-slate-500 text-sm leading-relaxed mb-auto">
                            It sees the photo. It writes the MLS description. Done.
                        </p>
                         <div className="mt-6 space-y-2">
                             <div className="h-2 bg-slate-100 rounded w-full"></div>
                             <div className="h-2 bg-slate-100 rounded w-2/3"></div>
                        </div>
                    </div>

                </div>
            </div>
        </section>

        {/* SEO CONTENT BLOCK (Semantic HTML) */}
        <article className="py-24 max-w-4xl mx-auto px-6">
            <header className="mb-12">
                <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Why Top Agents Switch to AI Virtual Staging</h2>
                <div className="w-20 h-1 bg-indigo-600 rounded-full"></div>
            </header>
            
            <div className="prose prose-lg prose-slate max-w-none">
                <p className="text-slate-600 leading-relaxed mb-8">
                    In the competitive world of real estate, speed and visual appeal are everything. <strong>Virtual staging</strong> has revolutionized property marketing, but traditional methods are slow and expensive. ListStage introduces a new paradigm: <span className="text-indigo-600 font-semibold">Instant AI Virtual Vacancy</span>.
                </p>

                <div className="grid md:grid-cols-2 gap-12 mb-12">
                    <section>
                        <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                            The "Virtual Vacancy" Advantage
                        </h3>
                        <p className="text-slate-500 text-sm">
                            Listing an occupied home? Tenant clutter kills deals. Our <strong>AI Decluttering tool</strong> removes mess without making the home look sterile. It respects the original lighting and geometry of the room, creating a blank canvas that invites buyers to imagine their own lives in the space.
                        </p>
                    </section>
                    <section>
                        <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                            Hyper-Realistic Furniture
                        </h3>
                        <p className="text-slate-500 text-sm">
                            Bad virtual staging looks like a cartoon. ListStage uses advanced generative models to render furniture that casts real shadows and reflects ambient light. Whether you choose <em>Mid-Century Modern</em> or <em>Farmhouse Chic</em>, the result is indistinguishable from physical staging.
                        </p>
                    </section>
                </div>

                <p className="text-slate-600 leading-relaxed">
                    By integrating <strong>photo editing, virtual staging, and listing copywriting</strong> into one platform, ListStage saves agents an average of $400 and 48 hours per listing. It is the essential tool for modern high-velocity brokerages.
                </p>
            </div>
        </article>

        {/* FAQ SECTION (Rich Snippets) */}
        <section className="py-24 bg-white border-t border-slate-100">
            <div className="max-w-3xl mx-auto px-6">
                <h2 className="text-3xl font-display font-bold text-slate-900 text-center mb-12">Frequently Asked Questions</h2>
                <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300">
                            <button 
                                onClick={() => setActiveAccordion(activeAccordion === idx ? null : idx)}
                                className="w-full flex items-center justify-between p-6 bg-white hover:bg-slate-50 transition-colors text-left"
                            >
                                <span className="font-bold text-slate-900">{faq.q}</span>
                                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${activeAccordion === idx ? 'rotate-180' : ''}`} />
                            </button>
                            <div className={`px-6 bg-slate-50 overflow-hidden transition-all duration-300 ${activeAccordion === idx ? 'max-h-48 py-6' : 'max-h-0 py-0'}`}>
                                <p className="text-slate-600 text-sm leading-relaxed">{faq.a}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-32 bg-slate-900 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="relative z-10 max-w-4xl mx-auto px-6">
                <h2 className="text-4xl md:text-6xl font-display font-black mb-8 tracking-tight">Ready to upgrade your workflow?</h2>
                <button 
                    onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
                    className="bg-white text-slate-900 px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]"
                >
                    Start for Free
                </button>
                <p className="mt-6 text-slate-400 text-sm font-medium">No credit card required • 15 free credits included</p>
            </div>
        </section>

    </div>
  );
};