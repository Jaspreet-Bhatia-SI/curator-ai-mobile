import React, { useState, useEffect } from 'react';
import { X, Download, Music, Film, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { DOWNLOAD_QUALITIES, downloadMediaItem } from '../services/youtube';
import { saveOfflineAudio, saveOfflineVideo } from '../services/storage';
import { useMusic } from '../context/MusicContext';

export default function DownloadModal({ item, isOpen, onClose, onDownloadComplete }) {
  const [selectedQuality, setSelectedQuality] = useState(() => localStorage.getItem('curator_default_quality') || 'audio');
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const { loadTracks } = useMusic();

  useEffect(() => {
    if (isOpen) {
      setSelectedQuality(localStorage.getItem('curator_default_quality') || 'audio');
    }
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const handleStartDownload = async () => {
    setIsDownloading(true);
    setProgress(5);

    try {
      const downloaded = await downloadMediaItem(item, selectedQuality, (p) => {
        setProgress(p);
      });

      if (downloaded.type === 'audio') {
        await saveOfflineAudio(downloaded);
        await loadTracks(); // Refresh music context
      } else {
        await saveOfflineVideo(downloaded);
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setIsDownloading(false);
        setProgress(0);
        if (onDownloadComplete) onDownloadComplete(downloaded);
        onClose();
      }, 1000);
    } catch (e) {
      console.error('Download error:', e);
      setIsDownloading(false);
      alert('Download error: ' + (e.message || 'Please check network connection.'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121826] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">Save for Offline</h3>
          </div>
          <button 
            onClick={onClose}
            disabled={isDownloading}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Media Preview Card */}
        <div className="flex items-center gap-3 p-3 mt-4 rounded-xl bg-[#090d16] border border-white/5">
          <img 
            src={item.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80'} 
            alt={item.title}
            className="w-16 h-12 rounded-lg object-cover shrink-0" 
          />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-white truncate">{item.title}</span>
            <span className="text-[11px] text-slate-400 truncate">{item.channel || item.artist || 'Curator AI'}</span>
          </div>
        </div>

        {/* Format & Quality Selection */}
        <div className="flex flex-col gap-2 mt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Select Format & Quality</span>
          
          {DOWNLOAD_QUALITIES.map((q) => {
            const isSelected = selectedQuality === q.id;
            return (
              <div
                key={q.id}
                onClick={() => !isDownloading && setSelectedQuality(q.id)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${isSelected ? 'bg-purple-600/20 border-purple-500 text-white shadow-md' : 'bg-[#090d16] border-white/5 text-slate-300 hover:border-white/15'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${q.type === 'audio' ? 'bg-purple-500/20 text-purple-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                    {q.type === 'audio' ? <Music className="w-4 h-4" /> : <Film className="w-4 h-4" />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold">{q.label}</span>
                    <span className="text-[11px] text-slate-400">{q.desc}</span>
                  </div>
                </div>

                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-purple-400 bg-purple-500' : 'border-slate-600'}`}>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        {isDownloading && (
          <div className="mt-5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-300">
              <span className="flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {progress < 100 ? 'Packaging offline stream...' : 'Saving to device vault...'}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-5">
          <button
            onClick={handleStartDownload}
            disabled={isDownloading}
            className={`w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all ${isDownloading ? 'bg-white/10 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-500 shadow-lg shadow-purple-600/30 active:scale-95'}`}
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Downloaded Successfully!</span>
              </>
            ) : isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Downloading {progress}%...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
