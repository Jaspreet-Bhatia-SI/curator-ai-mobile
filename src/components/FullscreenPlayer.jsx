import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { 
  ChevronDown, ListMusic, Play, Pause, SkipBack, SkipForward, 
  RotateCcw, RotateCw, Shuffle, Repeat, Repeat1, Volume2, Gauge, Disc
} from 'lucide-react';

export default function FullscreenPlayer() {
  const { 
    currentTrack, isPlaying, togglePlay, handleNext, handlePrev, 
    currentTime, duration, seek, seekRelative, isShuffle, toggleShuffle, 
    repeatMode, cycleRepeatMode, playbackRate, changePlaybackRate, 
    isFullPlayerOpen, setIsFullPlayerOpen, queue, playTrack 
  } = useMusic();

  const [showQueue, setShowQueue] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  if (!isFullPlayerOpen || !currentTrack) return null;

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#070b12] flex flex-col justify-between p-6 overflow-hidden animate-in slide-in-from-bottom duration-300">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-600/20 rounded-full blur-[90px] pointer-events-none" />

      {/* Top Bar */}
      <div className="flex items-center justify-between relative z-10 pt-2">
        <button 
          onClick={() => setIsFullPlayerOpen(false)}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-transform"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-purple-400">Now Playing</span>
          <span className="text-xs text-slate-400 font-medium">Curator Audio Engine</span>
        </div>

        <button 
          onClick={() => setShowQueue(!showQueue)}
          className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${showQueue ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-white'}`}
        >
          <ListMusic className="w-5 h-5" />
        </button>
      </div>

      {/* Main Body: Album Art or Queue */}
      <div className="flex-1 flex flex-col items-center justify-center my-4 relative z-10 min-h-0">
        {!showQueue ? (
          <div className="w-full flex flex-col items-center">
            {/* Spinning Vinyl Record Container */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full p-2 bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex items-center justify-center">
              <div className={`w-full h-full rounded-full overflow-hidden relative shadow-inner flex items-center justify-center ${isPlaying ? 'animate-[spin_18s_linear_infinite]' : ''}`}>
                <img 
                  src={currentTrack.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=512&q=80'} 
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
                {/* Vinyl Center Hole */}
                <div className="absolute w-14 h-14 rounded-full bg-[#070b12] border-4 border-white/20 flex items-center justify-center shadow-md">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                </div>
              </div>
            </div>

            {/* Song Meta */}
            <div className="w-full text-center mt-6 px-4">
              <h2 className="text-xl font-bold text-white truncate">{currentTrack.title}</h2>
              <p className="text-sm font-medium text-purple-300 mt-1 truncate">{currentTrack.artist || 'Curator AI'}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {currentTrack.quality || 'Offline MP3'}
                </span>
                {currentTrack.isLocalImport && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Local Device
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Queue Drawer */
          <div className="w-full h-full max-h-[380px] bg-[#121826]/90 border border-white/10 rounded-2xl p-4 overflow-y-auto flex flex-col gap-2">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center justify-between">
              <span>Up Next ({queue.length})</span>
              <span className="text-xs text-purple-400 font-normal">Tap to play</span>
            </h3>
            {queue.map((t, idx) => (
              <div 
                key={t.id || idx}
                onClick={() => playTrack(t, queue, idx)}
                className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${currentTrack.id === t.id ? 'bg-purple-600/30 border border-purple-500/40 text-white' : 'hover:bg-white/5 text-slate-300'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-bold w-4 text-slate-500">{idx + 1}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold truncate">{t.title}</span>
                    <span className="text-[11px] text-slate-400 truncate">{t.artist}</span>
                  </div>
                </div>
                {currentTrack.id === t.id && (
                  <Disc className="w-4 h-4 text-purple-400 shrink-0 animate-spin" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scrubber & Controls */}
      <div className="w-full flex flex-col gap-3 relative z-10 pb-6">
        {/* Scrubber Bar */}
        <div className="flex flex-col gap-1.5 px-2">
          <input 
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center justify-between px-2 pt-2">
          {/* Shuffle */}
          <button 
            onClick={toggleShuffle}
            className={`p-2.5 rounded-full transition-colors ${isShuffle ? 'text-purple-400 bg-purple-500/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Shuffle className="w-5 h-5" />
          </button>

          {/* Previous Track */}
          <button 
            onClick={handlePrev}
            className="p-2.5 text-slate-200 active:scale-90 transition-transform"
          >
            <SkipBack className="w-6 h-6" />
          </button>

          {/* 10s Back */}
          <button 
            onClick={() => seekRelative(-10)}
            className="p-2 text-slate-400 hover:text-slate-200 active:scale-90 transition-transform"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Large Glowing Play/Pause */}
          <button 
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-[0_10px_35px_rgba(139,92,246,0.6)] active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
          </button>

          {/* 10s Forward */}
          <button 
            onClick={() => seekRelative(10)}
            className="p-2 text-slate-400 hover:text-slate-200 active:scale-90 transition-transform"
          >
            <RotateCw className="w-5 h-5" />
          </button>

          {/* Next Track */}
          <button 
            onClick={handleNext}
            className="p-2.5 text-slate-200 active:scale-90 transition-transform"
          >
            <SkipForward className="w-6 h-6" />
          </button>

          {/* Repeat */}
          <button 
            onClick={cycleRepeatMode}
            className={`p-2.5 rounded-full transition-colors ${repeatMode !== 'off' ? 'text-purple-400 bg-purple-500/20' : 'text-slate-400 hover:text-white'}`}
          >
            {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
          </button>
        </div>

        {/* Speed Pill & Auxiliary Control */}
        <div className="flex items-center justify-center gap-3 mt-3 pt-2 border-t border-white/5">
          <div className="relative">
            <button 
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <Gauge className="w-3.5 h-3.5 text-purple-400" />
              <span>{playbackRate}x Speed</span>
            </button>

            {showSpeedMenu && (
              <div className="absolute bottom-9 left-1/2 -translate-x-1/2 bg-[#161f30] border border-white/15 rounded-xl p-1.5 shadow-2xl flex gap-1 z-30">
                {[0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => { changePlaybackRate(rate); setShowSpeedMenu(false); }}
                    className={`px-2 py-1 text-xs rounded-lg font-bold ${playbackRate === rate ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
