import React, { useState } from 'react';
import { 
  Search, Sparkles, BookOpen, Music, Download, Play, 
  Loader2, Filter, Key, CheckCircle2, ChevronRight, AlertCircle 
} from 'lucide-react';
import { processQueryWithAI } from '../services/ai';
import { searchYouTubeVideos } from '../services/youtube';
import { getStoredApiConfig } from '../services/storage';
import BatchDownloadModal from '../components/BatchDownloadModal';

export default function ExplorePage({ onOpenApiKeyModal, onSelectDownload, onPlayVideo }) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [videoList, setVideoList] = useState([]);
  const [activeChapterFilter, setActiveChapterFilter] = useState('ALL');
  const [statusNotice, setStatusNotice] = useState(null);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  const QUICK_SUGGESTIONS = [
    { label: 'Patola Song', type: 'music', query: 'Patola Guru Randhawa' },
    { label: 'Punjabi Hits', type: 'music', query: 'Latest Punjabi songs' },
    { label: 'Learn HTML', type: 'education', query: 'HTML for beginners full course' },
    { label: 'React Tutorial', type: 'education', query: 'React JS full tutorial roadmap' },
    { label: 'Lo-Fi Chill', type: 'music', query: 'Lofi hip hop beats' }
  ];

  const handleSearch = async (overrideQuery = null) => {
    const searchQuery = (overrideQuery || query).trim();
    if (!searchQuery) return;

    const { provider, geminiKey, groqKey } = getStoredApiConfig();
    const activeKey = provider === 'gemini' ? geminiKey : groqKey;
    const hasKey = Boolean(activeKey && activeKey.trim().length > 10);

    setIsSearching(true);
    setStatusNotice(null);
    setResultData(null);
    setVideoList([]);
    setActiveChapterFilter('ALL');

    // Branch 1: If API Key exists, try AI Curated Search
    if (hasKey) {
      try {
        const aiResponse = await processQueryWithAI({
          query: searchQuery,
          provider,
          apiKey: activeKey
        });

        setResultData(aiResponse);

        // Fetch videos for AI-curated items
        const resolvedVideos = [];
        const itemsToFetch = aiResponse.items?.slice(0, 8) || [];

        for (const item of itemsToFetch) {
          const videos = await searchYouTubeVideos(item.searchQuery || item.title);
          if (videos && videos.length > 0) {
            resolvedVideos.push({
              ...videos[0],
              originalItem: item,
              chapter: item.chapter || null,
              rationale: item.rationale || null
            });
          }
        }

        if (resolvedVideos.length > 0) {
          setVideoList(resolvedVideos);
          setIsSearching(false);
          return;
        }
      } catch (err) {
        console.warn('AI search error, falling back to direct search:', err.message);
        setStatusNotice(`AI key notice: ${err.message}. Showing direct search results.`);
      }
    } else {
      setStatusNotice('⚡ Direct Search Mode (Add Gemini or Groq key for AI chapter roadmaps)');
    }

    // Branch 2: Direct High-Speed YouTube Search (Always works!)
    try {
      const directVideos = await searchYouTubeVideos(searchQuery);
      const isMusic = searchQuery.toLowerCase().match(/(song|music|patola|punjabi|audio|remix|lofi|beat)/);

      setResultData({
        type: isMusic ? 'music' : 'education',
        title: `Results for: "${searchQuery}"`,
        description: `Direct curated results for ${searchQuery}`,
        chapters: []
      });

      setVideoList(directVideos);
    } catch (directErr) {
      console.error('Direct search error:', directErr);
      setStatusNotice('Network error: Unable to fetch search results. Please check your internet.');
    } finally {
      setIsSearching(false);
    }
  };

  const filteredVideos = activeChapterFilter === 'ALL' 
    ? videoList 
    : videoList.filter(v => v.chapter === activeChapterFilter);

  return (
    <div className="flex-1 flex flex-col p-4 pb-28 max-w-lg mx-auto w-full">
      {/* Top Search Header */}
      <div className="sticky top-0 z-30 pt-1 pb-3 bg-[#090d16]/95 backdrop-blur-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-md">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-white tracking-tight">Curator AI</h1>
              <p className="text-[10px] text-purple-400 font-medium">Smart Mobile Streamer</p>
            </div>
          </div>

          <button 
            onClick={onOpenApiKeyModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-purple-500/30 text-xs font-semibold text-slate-300"
          >
            <Key className="w-3.5 h-3.5 text-purple-400" />
            <span>AI Key</span>
          </button>
        </div>

        {/* Input Bar */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
          className="relative flex items-center"
        >
          <input 
            type="text"
            placeholder="Search any music or course (e.g. Patola, HTML)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#121826] border border-white/10 focus:border-purple-500 rounded-2xl pl-11 pr-24 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none shadow-lg transition-all"
          />
          <Search className="absolute left-3.5 w-5 h-5 text-slate-400" />

          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="absolute right-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-md disabled:opacity-40 active:scale-95 transition-all flex items-center gap-1.5"
          >
            {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Search</span>}
          </button>
        </form>

        {/* Quick Suggestion Pills */}
        {!resultData && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 pb-1">
            {QUICK_SUGGESTIONS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => { setQuery(s.query); handleSearch(s.query); }}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121826] border border-white/5 hover:border-purple-500/30 text-xs font-medium text-slate-300 active:scale-95 transition-all"
              >
                {s.type === 'music' ? <Music className="w-3 h-3 text-purple-400" /> : <BookOpen className="w-3 h-3 text-indigo-400" />}
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading State */}
      {isSearching && (
        <div className="flex-1 flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center animate-pulse">
            <Sparkles className="w-7 h-7 text-purple-400 animate-spin" />
          </div>
          <span className="text-sm font-bold text-white">Fetching videos & curriculum...</span>
          <span className="text-xs text-slate-400">Finding best available streams</span>
        </div>
      )}

      {/* Status Notice Banner */}
      {statusNotice && (
        <div className="mt-2 p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-purple-300 truncate">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="truncate">{statusNotice}</span>
          </div>
          <button 
            onClick={onOpenApiKeyModal}
            className="text-[11px] font-bold text-white underline shrink-0"
          >
            Settings
          </button>
        </div>
      )}

      {/* Results Section */}
      {resultData && !isSearching && (
        <div className="flex flex-col gap-4 mt-2">
          {/* Header Banner */}
          <div className="p-4 rounded-2xl bg-[#121826] border border-white/10 shadow-md flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${resultData.type === 'music' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'}`}>
                {resultData.type === 'music' ? '🎵 Music Curation' : '🎓 Educational Track'}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {videoList.length} Tracks Found
              </span>
            </div>
            <h2 className="text-base font-bold text-white">{resultData.title}</h2>
            {resultData.description && (
              <p className="text-xs text-slate-400 leading-relaxed">{resultData.description}</p>
            )}

            {/* Download All Button */}
            {filteredVideos.length > 0 && (
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                <span className="text-xs text-slate-400 font-medium">
                  {filteredVideos.length} tracks available
                </span>
                <button
                  onClick={() => setIsBatchModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-600/30 active:scale-95 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download All ({filteredVideos.length})</span>
                </button>
              </div>
            )}
          </div>

          {/* Chapter Filter Pills (Educational Content Only) */}
          {resultData.chapters && resultData.chapters.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">Curriculum Chapters</span>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  onClick={() => setActiveChapterFilter('ALL')}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeChapterFilter === 'ALL' ? 'bg-indigo-600 text-white shadow-md' : 'bg-[#121826] text-slate-400 border border-white/5'}`}
                >
                  All ({videoList.length})
                </button>
                {resultData.chapters.map((ch, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveChapterFilter(ch)}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeChapterFilter === ch ? 'bg-indigo-600 text-white shadow-md' : 'bg-[#121826] text-slate-400 border border-white/5'}`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Video Feed Cards */}
          <div className="flex flex-col gap-3 mt-1">
            {filteredVideos.map((video, idx) => (
              <div 
                key={video.id || idx}
                className="p-3 rounded-2xl bg-[#121826]/90 border border-white/5 hover:border-white/15 shadow-md flex flex-col gap-2.5 transition-all"
              >
                <div className="flex gap-3">
                  {/* Thumbnail Container */}
                  <div 
                    onClick={() => onPlayVideo(video)}
                    className="relative w-28 h-20 rounded-xl overflow-hidden shrink-0 bg-black cursor-pointer group"
                  >
                    <img 
                      src={video.thumbnail} 
                      alt={video.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-7 h-7 text-white fill-white" />
                    </div>
                    <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {video.duration || '3:30'}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      {video.chapter && (
                        <span className="text-[10px] font-bold text-indigo-400 block truncate">
                          {video.chapter}
                        </span>
                      )}
                      <h3 
                        onClick={() => onPlayVideo(video)}
                        className="text-xs font-bold text-white line-clamp-2 cursor-pointer hover:text-purple-300 transition-colors leading-snug"
                      >
                        {video.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {video.channel} • {video.views}
                      </p>
                    </div>

                    {video.rationale && (
                      <p className="text-[10px] text-purple-300 italic truncate mt-1">
                        💡 {video.rationale}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/5">
                  <button 
                    onClick={() => onPlayVideo(video)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 active:scale-95 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch</span>
                  </button>

                  <button 
                    onClick={() => onSelectDownload(video)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md active:scale-95 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Batch Download Modal */}
      <BatchDownloadModal 
        items={filteredVideos}
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        onComplete={(vaultType) => {
          // Toast or callback handled
        }}
      />
    </div>
  );
}
