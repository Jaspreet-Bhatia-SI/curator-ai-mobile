import React, { useRef, useState } from 'react';
import { FolderPlus, CheckCircle2, Loader2, Music } from 'lucide-react';
import { useMusic } from '../context/MusicContext';

export default function LocalAudioImporter() {
  const fileInputRef = useRef(null);
  const { importLocalAudioFiles } = useMusic();
  const [isImporting, setIsImporting] = useState(false);
  const [importedCount, setImportedCount] = useState(null);

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsImporting(true);
    setImportedCount(null);

    try {
      const added = await importLocalAudioFiles(files);
      setImportedCount(added.length);
      setTimeout(() => setImportedCount(null), 3500);
    } catch (err) {
      console.error('Failed to import local files:', err);
      alert('Could not import audio files. Please try again.');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        multiple 
        accept="audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg" 
        className="hidden" 
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="w-full p-4 rounded-2xl bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-[#121826] border border-purple-500/20 hover:border-purple-500/40 flex items-center justify-between active:scale-[0.99] transition-all shadow-md group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
            {isImporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <FolderPlus className="w-5 h-5" />}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Import Device Music</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                Any Site / WhatsApp
              </span>
            </span>
            <span className="text-xs text-slate-400 mt-0.5">
              Scan & play audio files downloaded from Google or shared by friends
            </span>
          </div>
        </div>

        <div className="shrink-0 pl-2">
          {importedCount !== null ? (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>+{importedCount} Added</span>
            </span>
          ) : (
            <span className="text-xs font-semibold text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-xl border border-purple-500/20">
              Browse Files
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
