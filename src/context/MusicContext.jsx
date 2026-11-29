import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { saveOfflineAudio, getOfflineAudioList, deleteOfflineAudio } from '../services/storage';

const MusicContext = createContext();

export function MusicProvider({ children }) {
  const [offlineAudio, setOfflineAudio] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off', 'all', 'one'
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);

  const audioRef = useRef(new Audio());

  // Load offline audio on mount
  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    try {
      const tracks = await getOfflineAudioList();
      setOfflineAudio(tracks);
    } catch (e) {
      console.error('Failed to load offline audio:', e);
    }
  };

  // Audio Event Listeners & MediaSession API
  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        handleNext();
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [repeatMode, queue, queueIndex, isShuffle]);

  // Sync MediaSession for Android notification & lockscreen controls
  useEffect(() => {
    if ('mediaSession' in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title || 'Untitled Track',
        artist: currentTrack.artist || 'Curator AI',
        album: 'Offline Vault',
        artwork: [
          { src: currentTrack.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=512&q=80', sizes: '512x512', type: 'image/jpeg' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => togglePlay());
      navigator.mediaSession.setActionHandler('previoustrack', () => handlePrev());
      navigator.mediaSession.setActionHandler('nexttrack', () => handleNext());
      navigator.mediaSession.setActionHandler('seekbackward', () => seekRelative(-10));
      navigator.mediaSession.setActionHandler('seekforward', () => seekRelative(10));
    }
  }, [currentTrack]);

  const playTrack = (track, newQueue = null, index = null) => {
    if (!track) return;
    const audio = audioRef.current;

    if (newQueue) {
      setQueue(newQueue);
      setQueueIndex(index !== null ? index : newQueue.findIndex(t => t.id === track.id));
    } else if (queue.length === 0) {
      setQueue([track]);
      setQueueIndex(0);
    }

    setCurrentTrack(track);

    // Generate fresh object URL if Blob is stored in IndexedDB
    let src = track.blob ? URL.createObjectURL(track.blob) : track.blobUrl;

    if (src) {
      audio.src = src;
      audio.playbackRate = playbackRate;
      audio.play().then(() => setIsPlaying(true)).catch((e) => console.log('Audio autoplay prevented:', e));
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!currentTrack) {
      if (offlineAudio.length > 0) playTrack(offlineAudio[0], offlineAudio, 0);
      return;
    }

    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(e => console.error(e));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;

    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setQueueIndex(randomIndex);
      playTrack(queue[randomIndex]);
      return;
    }

    if (queueIndex < queue.length - 1) {
      const nextIdx = queueIndex + 1;
      setQueueIndex(nextIdx);
      playTrack(queue[nextIdx]);
    } else if (repeatMode === 'all') {
      setQueueIndex(0);
      playTrack(queue[0]);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrev = () => {
    if (queue.length === 0) return;
    const audio = audioRef.current;

    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    if (queueIndex > 0) {
      const prevIdx = queueIndex - 1;
      setQueueIndex(prevIdx);
      playTrack(queue[prevIdx]);
    } else {
      audio.currentTime = 0;
    }
  };

  const seek = (time) => {
    const audio = audioRef.current;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const seekRelative = (offsetSeconds) => {
    const audio = audioRef.current;
    const newTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + offsetSeconds));
    seek(newTime);
  };

  const changePlaybackRate = (rate) => {
    setPlaybackRate(rate);
    audioRef.current.playbackRate = rate;
  };

  const toggleShuffle = () => setIsShuffle(!isShuffle);

  const cycleRepeatMode = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  // Import local audio from phone / Google Chrome downloads / WhatsApp / Friend shares
  const importLocalAudioFiles = async (fileList) => {
    const newlyImported = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|m4a|aac|flac|ogg)$/i)) {
        continue;
      }

      const id = `local_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`;
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
      const blobUrl = URL.createObjectURL(file);
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';

      const track = {
        id,
        title: cleanTitle,
        artist: 'Local Device / Shared',
        duration: 'Unknown',
        durationSec: 180,
        type: 'audio',
        quality: 'Local File',
        isLocalImport: true,
        blob: file,
        blobUrl: blobUrl,
        dateAdded: new Date().toLocaleDateString(),
        size: sizeMB,
        thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80'
      };

      await saveOfflineAudio(track);
      newlyImported.push(track);
    }

    await loadTracks();
    return newlyImported;
  };

  const removeTrack = async (id) => {
    if (currentTrack && currentTrack.id === id) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTrack(null);
    }
    await deleteOfflineAudio(id);
    await loadTracks();
  };

  return (
    <MusicContext.Provider value={{
      offlineAudio,
      currentTrack,
      isPlaying,
      currentTime,
      duration,
      queue,
      queueIndex,
      isShuffle,
      repeatMode,
      playbackRate,
      isFullPlayerOpen,
      setIsFullPlayerOpen,
      playTrack,
      togglePlay,
      handleNext,
      handlePrev,
      seek,
      seekRelative,
      changePlaybackRate,
      toggleShuffle,
      cycleRepeatMode,
      importLocalAudioFiles,
      removeTrack,
      loadTracks
    }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  return useContext(MusicContext);
}
