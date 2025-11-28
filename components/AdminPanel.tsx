
import React, { useState, useEffect } from 'react';
import { Save, RotateCcw, Lock, ArrowLeft, Settings, MessageSquare } from 'lucide-react';
import { 
  getAnalysisPrompt, 
  getStagePrompt, 
  getRefinePrompt, 
  savePrompt, 
  resetPrompts,
  getAppConfig,
  saveAppConfig,
  resetAppConfig,
  PROMPT_KEYS,
  AppConfig 
} from '../services/configService';

interface AdminPanelProps {
  onClose: () => void;
}

type Tab = 'prompts' | 'site';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('site');

  // Prompt State
  const [analysisPrompt, setAnalysisPrompt] = useState('');
  const [stagePrompt, setStagePrompt] = useState('');
  const [refinePrompt, setRefinePrompt] = useState('');

  // Site Config State
  const [config, setConfig] = useState<AppConfig>({
    appName: '',
    heroTitle: '',
    heroSubtitle: '',
    priceMonthly: '',
    dailyLimit: 15
  });

  useEffect(() => {
    if (isAuthenticated) {
      // Load Prompts
      setAnalysisPrompt(getAnalysisPrompt());
      setStagePrompt(getStagePrompt());
      setRefinePrompt(getRefinePrompt());
      
      // Load Config
      setConfig(getAppConfig());
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'clubmax') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

  const handleSave = () => {
    if (activeTab === 'prompts') {
      savePrompt(PROMPT_KEYS.ANALYSIS, analysisPrompt);
      savePrompt(PROMPT_KEYS.STAGE, stagePrompt);
      savePrompt(PROMPT_KEYS.REFINE, refinePrompt);
    } else {
      saveAppConfig(config);
    }
    
    if (confirm('Settings saved! Reload app to apply changes?')) {
        window.location.reload();
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset current section to defaults?')) {
      if (activeTab === 'prompts') {
        resetPrompts();
        setAnalysisPrompt(getAnalysisPrompt());
        setStagePrompt(getStagePrompt());
        setRefinePrompt(getRefinePrompt());
      } else {
        resetAppConfig();
        setConfig(getAppConfig());
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
          <div className="flex items-center justify-center mb-6 text-slate-800">
             <Lock className="w-8 h-8 mr-2" />
             <h2 className="text-2xl font-bold">Admin Access</h2>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
            <button 
              type="submit" 
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors"
            >
              Unlock Backend
            </button>
            <button 
              type="button" 
              onClick={onClose}
              className="w-full text-slate-500 py-2 text-sm hover:text-slate-700"
            >
              Return to App
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                 <ArrowLeft className="w-5 h-5 text-slate-600" />
              </button>
              <h1 className="text-xl font-bold text-slate-900">Admin Backend</h1>
           </div>
           <div className="flex gap-3">
             <button 
               onClick={handleReset}
               className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-sm font-bold transition-colors"
             >
               <RotateCcw className="w-4 h-4" /> Defaults
             </button>
             <button 
               onClick={handleSave}
               className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-md"
             >
               <Save className="w-4 h-4" /> Save Changes
             </button>
           </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-4 border-b border-slate-200 mb-6">
          <button 
            onClick={() => setActiveTab('site')}
            className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'site' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Settings className="w-4 h-4" /> Site Configuration
          </button>
          <button 
            onClick={() => setActiveTab('prompts')}
            className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'prompts' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <MessageSquare className="w-4 h-4" /> AI Prompts
          </button>
        </div>

        {activeTab === 'site' && (
          <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">General Identity</h3>
                <div className="grid gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">App Name</label>
                    <input 
                      type="text" 
                      value={config.appName} 
                      onChange={e => setConfig({...config, appName: e.target.value})}
                      className="w-full p-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Landing Page</h3>
                <div className="grid gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Hero Title (HTML allowed)</label>
                    <input 
                      type="text" 
                      value={config.heroTitle} 
                      onChange={e => setConfig({...config, heroTitle: e.target.value})}
                      className="w-full p-2 border border-slate-300 rounded font-mono text-sm"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Use &lt;span class="text-indigo-600"&gt;word&lt;/span&gt; for color.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Hero Subtitle</label>
                    <textarea 
                      value={config.heroSubtitle} 
                      onChange={e => setConfig({...config, heroSubtitle: e.target.value})}
                      className="w-full p-2 border border-slate-300 rounded h-20"
                    />
                  </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Business Logic</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Monthly Subscription Price ($)</label>
                    <input 
                      type="text" 
                      value={config.priceMonthly} 
                      onChange={e => setConfig({...config, priceMonthly: e.target.value})}
                      className="w-full p-2 border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Free Daily Image Limit</label>
                    <input 
                      type="number" 
                      value={config.dailyLimit} 
                      onChange={e => setConfig({...config, dailyLimit: parseInt(e.target.value) || 0})}
                      className="w-full p-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'prompts' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Analysis Prompt</h3>
              <p className="text-sm text-slate-500 mb-4">
                Used to detect room type and appliances. Must return JSON.
              </p>
              <textarea 
                value={analysisPrompt}
                onChange={(e) => setAnalysisPrompt(e.target.value)}
                className="w-full h-48 p-4 font-mono text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
              />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Stage Prompt (Main)</h3>
              <p className="text-sm text-slate-500 mb-4">
                The main instruction for cleaning and decluttering. <br/>
                <span className="font-mono bg-yellow-100 px-1 rounded">{`{{APPLIANCE_INSTRUCTION}}`}</span> will be replaced by the dynamic appliance preservation logic.
              </p>
              <textarea 
                value={stagePrompt}
                onChange={(e) => setStagePrompt(e.target.value)}
                className="w-full h-96 p-4 font-mono text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
              />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Refine Prompt (Chat)</h3>
              <p className="text-sm text-slate-500 mb-4">
                Used for follow-up edits. <br/>
                <span className="font-mono bg-yellow-100 px-1 rounded">{`{{INSTRUCTION}}`}</span> = User chat message.<br/>
                <span className="font-mono bg-yellow-100 px-1 rounded">{`{{MASK_INSTRUCTION}}`}</span> = Mask logic (if mask used).
              </p>
              <textarea 
                value={refinePrompt}
                onChange={(e) => setRefinePrompt(e.target.value)}
                className="w-full h-64 p-4 font-mono text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
