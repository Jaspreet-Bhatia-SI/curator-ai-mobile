import React, { useState, useEffect } from 'react';
import { Film, Play, Trash2, Search, Video, Sparkles, FolderDown } from 'lucide-react';
import { getOfflineVideoList, deleteOfflineVideo } from '../services/storage';

export default function VideoLibraryPage({ onPlayVideo }) {
  const [videoList, setVideoList] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    setIsLoading(true);
    try {
      const vids = await getOfflineVideoList();
      setVideoList(vids);
    } catch (e) {
      console.error('Failed to load offline videos:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (confirm(`Remove "${title}" from offline video vault?`)) {
      await deleteOfflineVideo(id);
      await loadVideos();
    }
  };

  const filteredVideos = videoList.filter(v => 
    v.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (v.channel && v.channel.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="flex-1 flex flex-col p-4 pb-32 max-w-lg mx-auto w-full">
      {/* Page Title */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">Video Vault</h1>
          <p className="text-xs text-slate-400 font-medium">Downloaded 720p & 1080p+ offline media</p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <Film className="w-5 h-5" />
        </div>
      </div>

      {/* In-Library Search */}
      {videoList.length > 0 && (
        <div className="relative mb-4">
          <input 
            type="text"
            placeholder="Search downloaded videos..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full bg-[#121826] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      )}

      {/* Empty State */}
      {videoList.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#121826] border border-white/10 flex items-center justify-center text-slate-600 mb-3">
            <Video className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">No Offline Videos</h3>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed mb-4">
            Search for learning roadmaps or videos in Explore and tap "Download" in 720p or 1080p quality to watch them offline anytime.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredVideos.map((video) => (
            <div 
              key={video.id}
              className="p-3 rounded-2xl bg-[#121826]/90 border border-white/5 hover:border-white/15 shadow-md flex flex-col justify-between gap-2.5 transition-all"
            >
              <div 
                onClick={() => onPlayVideo(video)}
                className="relative w-full aspect-video rounded-xl overflow-hidden bg-black cursor-pointer group"
              >
                <img 
                  src={video.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'} 
                  alt={video.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
                <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                  {video.duration || 'Full Video'}
                </span>
                <span className="absolute top-1.5 left-1.5 bg-indigo-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                  {video.quality || '720p HD'}
                </span>
              </div>

              <div className="flex flex-col min-w-0">
                <h3 
                  onClick={() => onPlayVideo(video)}
                  className="text-xs font-bold text-white line-clamp-2 cursor-pointer hover:text-indigo-300 leading-snug"
                >
                  {video.title}
                </h3>
                <span className="text-[11px] text-slate-400 truncate mt-0.5">
                  {video.channel || 'Curator AI'} • {video.size || '28 MB'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-white/5">
                <button
                  onClick={() => onPlayVideo(video)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-600/20 text-indigo-300 text-xs font-bold hover:bg-indigo-600/30 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Offline</span>
                </button>

                <button
                  onClick={() => handleDelete(video.id, video.title)}
                  className="p-1.5 text-slate-500 hover:text-red-400 active:scale-90 transition-transform"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
