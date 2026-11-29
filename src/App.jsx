import React, { useState } from 'react';
import { MusicProvider } from './context/MusicContext';
import ExplorePage from './pages/ExplorePage';
import AudioLibraryPage from './pages/AudioLibraryPage';
import VideoLibraryPage from './pages/VideoLibraryPage';
import SettingsPage from './pages/SettingsPage';
import BottomNav from './components/BottomNav';
import MiniPlayer from './components/MiniPlayer';
import FullscreenPlayer from './components/FullscreenPlayer';
import ApiKeyModal from './components/ApiKeyModal';
import DownloadModal from './components/DownloadModal';
import VideoPlayerModal from './components/VideoPlayerModal';

function MainApp() {
  const [activeTab, setActiveTab] = useState('explore');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [downloadItem, setDownloadItem] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <div className="min-h-screen bg-[#090d16] text-white flex flex-col relative select-none">
      {/* Active Tab View */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'explore' && (
          <ExplorePage 
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onSelectDownload={(item) => setDownloadItem(item)}
            onPlayVideo={(video) => setActiveVideo(video)}
          />
        )}
        {activeTab === 'audio' && <AudioLibraryPage />}
        {activeTab === 'video' && (
          <VideoLibraryPage 
            onPlayVideo={(video) => setActiveVideo(video)}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsPage 
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
          />
        )}
      </main>

      {/* Floating Mini Player (if audio is active) */}
      <MiniPlayer />

      {/* Persistent Bottom Nav Bar */}
      <BottomNav 
        activeTab={activeTab} 
        onTabChange={(tab) => setActiveTab(tab)} 
      />

      {/* Expandable Fullscreen Music Player */}
      <FullscreenPlayer />

      {/* Modals & Drawers */}
      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
      />

      <DownloadModal 
        item={downloadItem}
        isOpen={Boolean(downloadItem)}
        onClose={() => setDownloadItem(null)}
        onDownloadComplete={(item) => {
          if (item.type === 'audio') setActiveTab('audio');
          else setActiveTab('video');
        }}
      />

      <VideoPlayerModal 
        video={activeVideo}
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <MainApp />
    </MusicProvider>
  );
}
