import React, { useRef } from 'react';
import { X, Film, CheckCircle2 } from 'lucide-react';

export default function VideoPlayerModal({ video, isOpen, onClose }) {
  const videoRef = useRef(null);

  if (!isOpen || !video) return null;

  const localSrc = video.blob ? URL.createObjectURL(video.blob) : video.blobUrl;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between z-10 pt-2 pb-2">
        <div className="flex items-center gap-2 text-white">
          <Film className="w-5 h-5 text-indigo-400" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold truncate max-w-[240px]">{video.title}</span>
            <span className="text-xs text-slate-400">{video.channel || video.quality || (localSrc ? 'Offline Vault Video' : 'Online Stream')}</span>
          </div>
        </div>

        <button 
          onClick={() => {
            if (videoRef.current) videoRef.current.pause();
            onClose();
          }}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-95 transition-transform"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Video Viewport */}
      <div className="flex-1 flex items-center justify-center my-4 overflow-hidden rounded-2xl bg-black border border-white/10 relative">
        {localSrc ? (
          // If offline downloaded video
          <video 
            ref={videoRef}
            src={localSrc}
            controls
            autoPlay
            playsInline
            className="w-full h-full max-h-[75vh] object-contain rounded-xl"
          />
        ) : video.videoId ? (
          // If online YouTube video ID, embed responsive player
          <iframe 
            src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&playsinline=1`}
            title={video.title}
            className="w-full h-full max-h-[75vh] aspect-video border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="text-slate-400 text-sm">Media stream unavailable</div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-4 rounded-xl bg-[#121826] border border-white/5 flex items-center justify-between text-xs text-slate-300">
        <span>Duration: {video.duration || 'Full Video'}</span>
        <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
          {video.quality || 'Offline MP4'}
        </span>
      </div>
    </div>
  );
}
