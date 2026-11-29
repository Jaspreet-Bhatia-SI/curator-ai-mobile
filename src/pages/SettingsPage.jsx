import React, { useState } from 'react';
import { Key, ShieldCheck, Sparkles, HardDrive, Trash2, Smartphone, CheckCircle2 } from 'lucide-react';
import { getStoredApiConfig } from '../services/storage';
import { useMusic } from '../context/MusicContext';

export default function SettingsPage({ onOpenApiKeyModal }) {
  const { offlineAudio } = useMusic();
  const { provider, geminiKey, groqKey } = getStoredApiConfig();
  const [defaultQuality, setDefaultQuality] = useState(() => localStorage.getItem('curator_default_quality') || 'audio');

  const handleClearCache = () => {
    if (confirm('Clear all temporary cache and local data? Your downloaded media will remain safe.')) {
      localStorage.removeItem('curator_cached_queries');
      alert('App cache cleared successfully.');
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 pb-32 max-w-lg mx-auto w-full">
      {/* Page Title */}
      <div className="mb-4">
        <h1 className="text-xl font-extrabold text-white">Settings</h1>
        <p className="text-xs text-slate-400 font-medium">Curator Mobile Preferences</p>
      </div>

      {/* AI Intelligence Provider */}
      <div className="p-4 rounded-2xl bg-[#121826] border border-white/5 mb-3 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">AI Engine (BYOK)</h3>
              <p className="text-[11px] text-slate-400">Bring Your Own Key Model</p>
            </div>
          </div>

          <button 
            onClick={onOpenApiKeyModal}
            className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
          >
            Configure
          </button>
        </div>

        <div className="p-3 rounded-xl bg-[#090d16] border border-white/5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            {provider === 'gemini' ? <Sparkles className="w-4 h-4 text-purple-400" /> : <ShieldCheck className="w-4 h-4 text-indigo-400" />}
            <span className="font-semibold">{provider === 'gemini' ? 'Google Gemini 1.5' : 'Groq LLaMA 3.3'}</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            Active
          </span>
        </div>
      </div>

      {/* Download Type Preferences */}
      <div className="p-4 rounded-2xl bg-[#121826] border border-white/5 mb-3 flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Default Download Type</h3>
            <p className="text-[11px] text-slate-400">Preferred offline media format</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-1">
          {[
            { id: 'audio', label: 'Audio MP3', desc: '192kbps' },
            { id: 'video_720', label: 'Video 720p', desc: 'HD MP4' },
            { id: 'video_1080', label: 'Video 1080p', desc: 'Full HD' }
          ].map((type) => {
            const isSelected = defaultQuality === type.id;
            return (
              <button
                key={type.id}
                onClick={() => {
                  setDefaultQuality(type.id);
                  localStorage.setItem('curator_default_quality', type.id);
                }}
                className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${isSelected ? 'bg-purple-600/30 border-purple-500 text-white shadow-md' : 'bg-[#090d16] border-white/5 text-slate-400 hover:text-white'}`}
              >
                <span className="text-xs font-bold">{type.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{type.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Storage & Vault Stats */}
      <div className="p-4 rounded-2xl bg-[#121826] border border-white/5 mb-3 flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Offline Vault Storage</h3>
            <p className="text-[11px] text-slate-400">IndexedDB Device Capacity</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-1">
          <div className="p-3 rounded-xl bg-[#090d16] border border-white/5 flex flex-col">
            <span className="text-xs text-slate-400">Audio Tracks</span>
            <span className="text-lg font-bold text-white mt-0.5">{offlineAudio.length}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#090d16] border border-white/5 flex flex-col">
            <span className="text-xs text-slate-400">Cloud Sync</span>
            <span className="text-lg font-bold text-emerald-400 mt-0.5">Standalone</span>
          </div>
        </div>

        <button 
          onClick={handleClearCache}
          className="mt-1 w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5 text-slate-400" />
          <span>Clear Search Cache</span>
        </button>
      </div>

      {/* About Section */}
      <div className="p-4 rounded-2xl bg-[#121826] border border-white/5 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Curator Android APK</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Version 1.0.0 (Native Mobile Edition). Zero sign-up required. Features direct client-side AI reasoning, offline audio player with device file scanning, and multi-resolution video downloader.
        </p>
      </div>
    </div>
  );
}
