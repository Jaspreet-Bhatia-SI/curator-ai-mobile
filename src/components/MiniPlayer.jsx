import React from 'react';
import { useMusic } from '../context/MusicContext';
import { Play, Pause, SkipForward, Disc } from 'lucide-react';

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlay, handleNext, setIsFullPlayerOpen, currentTime, duration } = useMusic();

  if (!currentTrack) return null;

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div 
      onClick={() => setIsFullPlayerOpen(true)}
      className="fixed bottom-[68px] left-3 right-3 z-40 bg-[#161f30]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform overflow-hidden"
    >
      {/* Top micro progress line */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-white/10">
        <div 
          className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-200" 
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex items-center gap-3 min-w-0 pr-2">
        <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-sm bg-purple-950/40 flex items-center justify-center">
          {currentTrack.thumbnail ? (
            <img 
              src={currentTrack.thumbnail} 
              alt={currentTrack.title} 
              className={`w-full h-full object-cover ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}
            />
          ) : (
            <Disc className="w-6 h-6 text-purple-400" />
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <span className="text-white text-sm font-semibold truncate leading-tight">
            {currentTrack.title}
          </span>
          <span className="text-slate-400 text-xs truncate mt-0.5">
            {currentTrack.artist || 'Curator AI'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
        <button 
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        <button 
          onClick={handleNext}
          className="w-9 h-9 rounded-full text-slate-300 hover:text-white flex items-center justify-center active:scale-90 transition-transform"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
