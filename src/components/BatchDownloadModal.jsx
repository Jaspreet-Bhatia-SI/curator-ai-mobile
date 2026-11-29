import React, { useState, useEffect } from 'react';
import { 
  X, Download, Music, Film, CheckCircle2, Loader2, 
  Layers, CheckSquare, Square, Sparkles 
} from 'lucide-react';
import { DOWNLOAD_QUALITIES, downloadMediaItem } from '../services/youtube';
import { saveOfflineAudio, saveOfflineVideo } from '../services/storage';
import { useMusic } from '../context/MusicContext';

export default function BatchDownloadModal({ items = [], isOpen, onClose, onComplete }) {
  const [selectedQuality, setSelectedQuality] = useState(() => localStorage.getItem('curator_default_quality') || 'audio');
  const [selectedItemIds, setSelectedItemIds] = useState(() => items.map(i => i.id || i.videoId));
  const [isDownloading, setIsDownloading] = useState(false);
  const [currentDownloadIndex, setCurrentDownloadIndex] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTrackTitle, setCurrentTrackTitle] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { loadTracks } = useMusic();

  useEffect(() => {
    if (isOpen && items && items.length > 0) {
      setSelectedItemIds(items.map(i => i.id || i.videoId));
      setSelectedQuality(localStorage.getItem('curator_default_quality') || 'audio');
    }
  }, [isOpen, items]);

  if (!isOpen || !items || items.length === 0) return null;

  const toggleSelect = (id) => {
    if (isDownloading) return;
    if (selectedItemIds.includes(id)) {
      setSelectedItemIds(selectedItemIds.filter(i => i !== id));
    } else {
      setSelectedItemIds([...selectedItemIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (isDownloading) return;
    if (selectedItemIds.length === items.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(items.map(i => i.id || i.videoId));
    }
  };

  const selectedItems = items.filter(i => selectedItemIds.includes(i.id || i.videoId));

  const handleStartBatchDownload = async () => {
    if (selectedItems.length === 0) return;

    setIsDownloading(true);
    setOverallProgress(0);
    setCurrentDownloadIndex(0);

    const total = selectedItems.length;

    try {
      for (let i = 0; i < total; i++) {
        const item = selectedItems[i];
        setCurrentDownloadIndex(i + 1);
        setCurrentTrackTitle(item.title);

        const downloaded = await downloadMediaItem(item, selectedQuality, (p) => {
          const itemProgress = (i / total) * 100 + (p / total);
          setOverallProgress(Math.min(100, Math.round(itemProgress)));
        });

        if (downloaded.type === 'audio') {
          await saveOfflineAudio(downloaded);
        } else {
          await saveOfflineVideo(downloaded);
        }
      }

      await loadTracks(); // Refresh audio state
      setIsSuccess(true);
      setOverallProgress(100);

      setTimeout(() => {
        setIsSuccess(false);
        setIsDownloading(false);
        if (onComplete) onComplete(selectedQuality === 'audio' ? 'audio' : 'video');
        onClose();
      }, 1500);
    } catch (e) {
      console.error('Batch download failed:', e);
      setIsDownloading(false);
      alert('Error during batch download: ' + (e.message || 'Partial items were saved to vault.'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121826] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Batch Download</h3>
              <p className="text-xs text-slate-400">Save {selectedItems.length} of {items.length} items offline</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            disabled={isDownloading}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-3 flex flex-col gap-4 min-h-0">
          {/* Download Type Options */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Select Download Type
            </span>

            <div className="grid grid-cols-1 gap-2">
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
          </div>

          {/* Item Checklist Header */}
          <div className="flex items-center justify-between pt-1 px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Items ({selectedItems.length}/{items.length})
            </span>
            <button
              onClick={toggleSelectAll}
              disabled={isDownloading}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              {selectedItemIds.length === items.length ? (
                <>
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Deselect All</span>
                </>
              ) : (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span>Select All</span>
                </>
              )}
            </button>
          </div>

          {/* Item List */}
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
            {items.map((item, idx) => {
              const id = item.id || item.videoId;
              const isChecked = selectedItemIds.includes(id);

              return (
                <div
                  key={id || idx}
                  onClick={() => toggleSelect(id)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${isChecked ? 'bg-[#161f30] border-purple-500/30 text-white' : 'bg-[#090d16] border-white/5 text-slate-400 opacity-60'}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <img 
                      src={item.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&q=80'}
                      alt=""
                      className="w-10 h-7 rounded-md object-cover shrink-0" 
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold truncate text-white">{item.title}</span>
                      <span className="text-[10px] text-slate-400 truncate">{item.channel || 'Curator AI'}</span>
                    </div>
                  </div>

                  <div className="shrink-0 pl-1">
                    {isChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-purple-400" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-600" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress Bar (when active) */}
        {isDownloading && (
          <div className="pt-3 border-t border-white/5 flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-300">
              <span className="flex items-center gap-1.5 truncate pr-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span className="truncate">({currentDownloadIndex}/{selectedItems.length}) {currentTrackTitle}</span>
              </span>
              <span className="shrink-0">{overallProgress}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-violet-500 rounded-full transition-all duration-200"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-white/5 shrink-0 mt-2">
          <button
            onClick={handleStartBatchDownload}
            disabled={isDownloading || selectedItems.length === 0}
            className={`w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all ${isDownloading || selectedItems.length === 0 ? 'bg-white/10 text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-500 shadow-lg shadow-purple-600/30 active:scale-95'}`}
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>All {selectedItems.length} Items Downloaded!</span>
              </>
            ) : isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Downloading {currentDownloadIndex} of {selectedItems.length}...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download All ({selectedItems.length} Items)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
