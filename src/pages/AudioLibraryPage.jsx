import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { Music, Play, Pause, Trash2, Search, Disc, FolderDown, Share2, Sparkles } from 'lucide-react';
import LocalAudioImporter from '../components/LocalAudioImporter';

export default function AudioLibraryPage() {
  const { offlineAudio, currentTrack, isPlaying, playTrack, togglePlay, removeTrack } = useMusic();
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'DOWNLOADED', 'LOCAL'
  const [searchFilter, setSearchFilter] = useState('');

  const filteredTracks = offlineAudio.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          (track.artist && track.artist.toLowerCase().includes(searchFilter.toLowerCase()));
    if (!matchesSearch) return false;

    if (filterType === 'DOWNLOADED') return !track.isLocalImport;
    if (filterType === 'LOCAL') return track.isLocalImport;
    return true;
  });

  const downloadedCount = offlineAudio.filter(t => !t.isLocalImport).length;
  const localCount = offlineAudio.filter(t => t.isLocalImport).length;

  return (
    <div className="flex-1 flex flex-col p-4 pb-32 max-w-lg mx-auto w-full">
      {/* Page Title */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">Music & Audio Vault</h1>
          <p className="text-xs text-slate-400 font-medium">Offline playback & local device media</p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
          <Music className="w-5 h-5" />
        </div>
      </div>

      {/* Local Device Audio Scanner / Import Button */}
      <div className="mb-4">
        <LocalAudioImporter />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setFilterType('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filterType === 'ALL' ? 'bg-purple-600 text-white shadow-md' : 'bg-[#121826] text-slate-400 border border-white/5'}`}
        >
          All Songs ({offlineAudio.length})
        </button>
        <button
          onClick={() => setFilterType('DOWNLOADED')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filterType === 'DOWNLOADED' ? 'bg-purple-600 text-white shadow-md' : 'bg-[#121826] text-slate-400 border border-white/5'}`}
        >
          Curator Downloads ({downloadedCount})
        </button>
        <button
          onClick={() => setFilterType('LOCAL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filterType === 'LOCAL' ? 'bg-purple-600 text-white shadow-md' : 'bg-[#121826] text-slate-400 border border-white/5'}`}
        >
          Local Device / Shared ({localCount})
        </button>
      </div>

      {/* In-Library Search */}
      {offlineAudio.length > 0 && (
        <div className="relative mb-3">
          <input 
            type="text"
            placeholder="Search audio titles or artists..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full bg-[#121826] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      )}

      {/* Songs List */}
      {filteredTracks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#121826] border border-white/10 flex items-center justify-center text-slate-600 mb-3">
            <Music className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">No Audio Found</h3>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed mb-4">
            Download music using the Explore tab or import any song from your phone's downloads or friend shares above.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filteredTracks.map((track, idx) => {
            const isThisPlaying = currentTrack?.id === track.id && isPlaying;
            const isThisCurrent = currentTrack?.id === track.id;

            return (
              <div 
                key={track.id}
                onClick={() => playTrack(track, filteredTracks, idx)}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer active:scale-[0.99] ${isThisCurrent ? 'bg-purple-600/20 border-purple-500/50 shadow-md' : 'bg-[#121826]/90 border-white/5 hover:border-white/15'}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                  {/* Thumbnail / Art */}
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-purple-950/40 border border-white/10 flex items-center justify-center">
                    <img 
                      src={track.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'} 
                      alt={track.title}
                      className={`w-full h-full object-cover ${isThisPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`} 
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      {isThisPlaying ? (
                        <Pause className="w-5 h-5 text-white" />
                      ) : (
                        <Play className="w-5 h-5 text-white ml-0.5" />
                      )}
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex flex-col min-w-0">
                    <span className={`text-xs font-bold truncate ${isThisCurrent ? 'text-purple-300' : 'text-white'}`}>
                      {track.title}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate mt-0.5">
                      {track.artist || 'Curator AI'} • {track.duration || '3:30'}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-md ${track.isLocalImport ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'}`}>
                        {track.isLocalImport ? 'Device' : 'Downloaded'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {track.size || '4 MB'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Remove */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Remove "${track.title}" from offline vault?`)) {
                      removeTrack(track.id);
                    }
                  }}
                  className="p-2 text-slate-500 hover:text-red-400 active:scale-90 transition-transform shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
