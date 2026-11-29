import React, { useState } from 'react';
import { X, Key, ShieldCheck, Sparkles, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { saveApiConfig } from '../services/storage';

export default function ApiKeyModal({ isOpen, onClose, onSaved, initialProvider = 'gemini' }) {
  const [provider, setProvider] = useState(initialProvider);
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('curator_gemini_key') || '');
  const [groqKey, setGroqKey] = useState(localStorage.getItem('curator_groq_key') || '');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    saveApiConfig({
      provider,
      geminiKey,
      groqKey
    });
    if (onSaved) onSaved({ provider, geminiKey, groqKey });
    onClose();
  };

  const activeKey = provider === 'gemini' ? geminiKey : groqKey;
  const isKeyEntered = Boolean(activeKey && activeKey.trim().length > 10);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121826] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Configure AI Key</h3>
              <p className="text-xs text-slate-400">Bring Your Own Key (Free Tier)</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Provider Tabs */}
        <div className="grid grid-cols-2 gap-2 mt-5 p-1 bg-[#090d16] rounded-xl border border-white/5">
          <button
            onClick={() => setProvider('gemini')}
            className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${provider === 'gemini' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Google Gemini</span>
          </button>
          <button
            onClick={() => setProvider('groq')}
            className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${provider === 'groq' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Groq Cloud</span>
          </button>
        </div>

        {/* Key Input */}
        <div className="mt-4 flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-300">
            {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
          </label>
          <div className="relative">
            <input 
              type={showPassword ? 'text' : 'password'}
              placeholder={provider === 'gemini' ? 'AIzaSy...' : 'gsk_...'}
              value={provider === 'gemini' ? geminiKey : groqKey}
              onChange={(e) => provider === 'gemini' ? setGeminiKey(e.target.value) : setGroqKey(e.target.value)}
              className="w-full bg-[#090d16] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 pr-10 font-mono"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Free Key Helper Link */}
        <div className="mt-3.5 p-3 rounded-xl bg-purple-950/20 border border-purple-500/20 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            {provider === 'gemini' ? (
              <span>Get a free permanent key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-purple-400 underline font-semibold inline-flex items-center gap-0.5">Google AI Studio <ExternalLink className="w-3 h-3" /></a> (no credit card needed).</span>
            ) : (
              <span>Get a free lightning-fast key from <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-purple-400 underline font-semibold inline-flex items-center gap-0.5">Groq Console <ExternalLink className="w-3 h-3" /></a>.</span>
            )}
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-6">
          <button 
            onClick={handleSave}
            disabled={!isKeyEntered}
            className={`w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all ${isKeyEntered ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-500 shadow-lg shadow-purple-600/30 active:scale-95' : 'bg-white/10 text-slate-500 cursor-not-allowed'}`}
          >
            <span>Save & Start Searching</span>
          </button>
        </div>
      </div>
    </div>
  );
}
