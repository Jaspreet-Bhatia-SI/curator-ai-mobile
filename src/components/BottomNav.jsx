import React from 'react';
import { Compass, Music2, Film, Settings } from 'lucide-react';
import { useMusic } from '../context/MusicContext';

export default function BottomNav({ activeTab, onTabChange }) {
  const { offlineAudio } = useMusic();

  const tabs = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'audio', label: 'Audio', icon: Music2, badge: offlineAudio.length > 0 ? offlineAudio.length : null },
    { id: 'video', label: 'Videos', icon: Film },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-2xl border-t border-white/10 px-4 py-2 flex items-center justify-around max-w-lg mx-auto shadow-2xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 active:scale-95 ${isActive ? 'text-purple-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
              {tab.badge && (
                <span className="absolute -top-1.5 -right-2 bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-[16px] text-center shadow-sm">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] font-bold mt-1 tracking-tight ${isActive ? 'text-white' : 'text-slate-400'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
