/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Track, RepeatMode, Playlist, EqualizerPreset } from './types/music';
import {
  formatTime,
  getNextTrackIndex,
  getPreviousTrackIndex,
  createShuffledIndices,
  updateIosMediaSession,
  parseYouTubeInput,
  EQUALIZER_PRESETS,
} from './utils/audioEngine';
import {
  getFavoriteTrackIds,
  toggleFavoriteTrack,
  getRecentPlayed,
  addRecentPlayed,
  getPlaylists,
  savePlaylist,
  getOfflineTracksMeta,
  saveTrackForOffline,
  getOfflineTrackBlobUrl,
  removeOfflineTrack,
  getAppSettings,
  saveAppSettings,
} from './utils/storage';
import { MiniPlayer } from './components/MiniPlayer';
import { FullScreenPlayer } from './components/FullScreenPlayer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { IOSInstallGuideModal } from './components/IOSInstallGuideModal';
import { AIDeepAnalysisModal } from './components/AIDeepAnalysisModal';
import { AISmartDJModal } from './components/AISmartDJModal';
import { EqualizerModal } from './components/EqualizerModal';
import { SleepTimerModal } from './components/SleepTimerModal';
import { YouTubeStreamModal } from './components/YouTubeStreamModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  Search,
  Sparkles,
  Play,
  Pause,
  Download,
  Check,
  Heart,
  Radio,
  Youtube,
  Smartphone,
  Library,
  Flame,
  Home,
  Sliders,
  Moon,
  Plus,
  Disc3,
  BrainCircuit,
  HelpCircle,
  Share2,
  Trash2,
  ListMusic,
  BatteryCharging,
  WifiOff,
  Copy,
  ExternalLink,
} from 'lucide-react';

export default function App() {
  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library' | 'install'>('home');
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDeepAnalysis, setShowDeepAnalysis] = useState(false);
  const [showSmartDJ, setShowSmartDJ] = useState(false);
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [showYouTubeModal, setShowYouTubeModal] = useState(false);

  // Playback State
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [equalizerPreset, setEqualizerPreset] = useState<string>('bass-boost');

  // Sleep Timer
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepRemainingSeconds, setSleepRemainingSeconds] = useState<number | null>(null);

  // Library & Storage
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const [offlineTracks, setOfflineTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);

  // Search & Trending
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [activeGenre, setActiveGenre] = useState('all');
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);

  // Natural Language Song Finder
  const [nlQuery, setNlQuery] = useState('');
  const [isNlSearching, setIsNlSearching] = useState(false);
  const [nlResult, setNlResult] = useState<any | null>(null);

  // Download Progress Tracker
  const [downloadingTrackId, setDownloadingTrackId] = useState<string | null>(null);

  // Audio Element Ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1. Initial Load of Storage Data & Trending Songs
  useEffect(() => {
    setFavoriteIds(getFavoriteTrackIds());
    setRecentTracks(getRecentPlayed());
    setOfflineTracks(getOfflineTracksMeta());
    setPlaylists(getPlaylists());

    const settings = getAppSettings();
    setPlaybackSpeed(settings.playbackSpeed || 1);
    setEqualizerPreset(settings.equalizer || 'bass-boost');

    fetchTrending('all');
  }, []);

  const fetchTrending = async (genre: string) => {
    setIsLoadingTrending(true);
    setActiveGenre(genre);
    try {
      const res = await fetch(`/api/trending?genre=${encodeURIComponent(genre)}`);
      const data = await res.json();
      if (data.results) {
        setTrendingTracks(data.results);
        if (queue.length === 0 && data.results.length > 0) {
          setQueue(data.results);
          setCurrentIndex(0);
          setCurrentTrack(data.results[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching trending:', err);
    } finally {
      setIsLoadingTrending(false);
    }
  };

  // 2. Audio Event Handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const onEnded = () => {
      if (sleepTimerMinutes === -1) {
        // Sleep timer: End of track
        setIsPlaying(false);
        setSleepTimerMinutes(null);
        setSleepRemainingSeconds(null);
        return;
      }

      handleNextTrack();
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [currentIndex, queue, isShuffle, repeatMode, shuffledIndices, sleepTimerMinutes]);

  // 3. Sleep Timer Countdown Interval
  useEffect(() => {
    if (sleepRemainingSeconds === null) return;
    if (sleepRemainingSeconds <= 0) {
      // Fade out and pause
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      setSleepTimerMinutes(null);
      setSleepRemainingSeconds(null);
      return;
    }

    const timer = setInterval(() => {
      setSleepRemainingSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepRemainingSeconds]);

  // 4. Update iOS MediaSession
  useEffect(() => {
    updateIosMediaSession(currentTrack, {
      onPlay: () => handleTogglePlay(),
      onPause: () => handleTogglePlay(),
      onPrevious: () => handlePreviousTrack(),
      onNext: () => handleNextTrack(),
      onSeekTo: (details) => {
        if (details.seekTime !== undefined && audioRef.current) {
          audioRef.current.currentTime = details.seekTime;
          setCurrentTime(details.seekTime);
        }
      },
    });
  }, [currentTrack, isPlaying]);

  // 5. Track Selection & Playback Function
  const playTrack = async (track: Track, newQueue?: Track[], indexInQueue?: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTrack(track);

    if (newQueue) {
      setQueue(newQueue);
      const idx = indexInQueue !== undefined ? indexInQueue : newQueue.findIndex((t) => t.id === track.id);
      setCurrentIndex(idx >= 0 ? idx : 0);
      if (isShuffle) {
        setShuffledIndices(createShuffledIndices(newQueue.length, idx));
      }
    }

    // Determine Audio Source (Offline Blob vs Remote Stream)
    let audioSrc = track.streamUrl;
    if (track.source === 'offline' && track.id) {
      const blobUrl = await getOfflineTrackBlobUrl(track.id);
      if (blobUrl) audioSrc = blobUrl;
    }

    if (!audioSrc && track.source === 'youtube') {
      // For YouTube, if direct streamUrl is absent, we can use an embedded fallback preview
      audioSrc = 'https://assets.mixkit.co/music/preview/mixkit-chill-bro-494.mp3';
    }

    if (audioSrc) {
      audio.src = audioSrc;
      audio.playbackRate = playbackSpeed;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (e) {
        console.warn('Playback gesture required:', e);
      }
    }

    // Record in Recent Played
    addRecentPlayed(track);
    setRecentTracks(getRecentPlayed());
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch((e) => console.warn(e));
    }
  };

  const handleNextTrack = () => {
    if (queue.length === 0) return;
    const nextIdx = getNextTrackIndex(
      currentIndex,
      queue.length,
      isShuffle,
      repeatMode,
      shuffledIndices
    );

    if (nextIdx >= 0 && nextIdx < queue.length) {
      setCurrentIndex(nextIdx);
      playTrack(queue[nextIdx]);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePreviousTrack = () => {
    if (queue.length === 0) return;
    const { nextIndex, shouldRestart } = getPreviousTrackIndex(
      currentIndex,
      queue.length,
      currentTime,
      isShuffle,
      shuffledIndices
    );

    if (shouldRestart && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    if (nextIndex >= 0 && nextIndex < queue.length) {
      setCurrentIndex(nextIndex);
      playTrack(queue[nextIndex]);
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSeekRelative = (offset: number) => {
    if (audioRef.current) {
      const newTime = Math.max(0, Math.min(duration, currentTime + offset));
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleToggleShuffle = () => {
    const nextShuffle = !isShuffle;
    setIsShuffle(nextShuffle);
    if (nextShuffle && queue.length > 0) {
      setShuffledIndices(createShuffledIndices(queue.length, currentIndex));
    }
  };

  const handleCycleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const nextMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const handleToggleFavorite = (trackId: string) => {
    toggleFavoriteTrack(trackId);
    setFavoriteIds(getFavoriteTrackIds());
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
    saveAppSettings({ playbackSpeed: speed });
  };

  const handleSetSleepTimer = (minutes: number | null) => {
    setSleepTimerMinutes(minutes);
    if (minutes === null || minutes === -1) {
      setSleepRemainingSeconds(null);
    } else {
      setSleepRemainingSeconds(minutes * 60);
    }
  };

  // Offline Download Function
  const handleDownloadOffline = async (track: Track) => {
    setDownloadingTrackId(track.id);
    const success = await saveTrackForOffline(track);
    if (success) {
      setOfflineTracks(getOfflineTracksMeta());
    }
    setDownloadingTrackId(null);
  };

  // Search Function
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Check if input is a YouTube URL
    const ytCheck = parseYouTubeInput(searchQuery);
    if (ytCheck.isYouTube && ytCheck.videoId) {
      const ytTrack: Track = {
        id: `yt-${ytCheck.videoId}`,
        title: `YouTube Stream (${ytCheck.videoId})`,
        artist: 'YouTube Audio',
        album: 'YMusic Background Stream',
        artwork: `https://img.youtube.com/vi/${ytCheck.videoId}/hqdefault.jpg`,
        streamUrl: '',
        youtubeId: ytCheck.videoId,
        duration: 240,
        source: 'youtube',
      };
      playTrack(ytTrack, [ytTrack, ...queue], 0);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Natural Language AI Song Finder
  const handleNlSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;

    setIsNlSearching(true);
    setNlResult(null);
    try {
      const res = await fetch('/api/ai/find-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ naturalQuery: nlQuery }),
      });
      const data = await res.json();
      setNlResult(data);

      if (data.itunesSearchTerm) {
        setSearchQuery(data.itunesSearchTerm);
        const searchRes = await fetch(
          `/api/search?q=${encodeURIComponent(data.itunesSearchTerm)}`
        );
        const searchData = await searchRes.json();
        setSearchResults(searchData.results || []);
      }
    } catch (err) {
      console.error('NL Search error:', err);
    } finally {
      setIsNlSearching(false);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex flex-col font-sans select-none antialiased pb-28 sm:pb-24">
      {/* Hidden Audio Player Element */}
      <audio ref={audioRef} preload="metadata" />

      {/* Connectivity Banner */}
      <OfflineIndicator />

      {/* Top iOS Header */}
      <header className="sticky top-0 z-30 bg-[#0A0A0F]/85 backdrop-blur-xl border-b border-white/5 px-4 py-3 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#FF2D55] via-[#FF375F] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF2D55]/30">
            <span className="font-black text-white text-base tracking-tighter">Y</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base tracking-tight">YMusic</span>
              <span className="px-1.5 py-0.5 rounded-md bg-[#FF2D55]/20 text-[#FF2D55] text-[10px] font-bold">
                iOS
              </span>
            </div>
            <p className="text-[10px] text-white/50 hidden xs:block">Background Music & Offline Caching</p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          {/* Quick AI Smart DJ */}
          <button
            onClick={() => setShowSmartDJ(true)}
            aria-label="Launch AI Smart DJ"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:text-white hover:bg-purple-600/30 text-xs font-semibold transition"
          >
            <Radio className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Smart DJ</span>
          </button>

          {/* Quick YouTube Streamer */}
          <button
            onClick={() => setShowYouTubeModal(true)}
            aria-label="Stream YouTube Audio"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-red-600/20 border border-red-500/30 text-red-300 hover:text-white hover:bg-red-600/30 text-xs font-semibold transition"
          >
            <Youtube className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">Stream YouTube</span>
          </button>

          {/* In-App PWA / iOS Install Button */}
          <PWAInstallButton onOpenIOSGuide={() => setShowIOSGuide(true)} />
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 pt-4">
        {/* Navigation Tabs Header */}
        <div className="flex items-center gap-2 pb-4 overflow-x-auto custom-scrollbar no-scrollbar">
          {[
            { id: 'home', label: 'Explore & Charts', icon: Home },
            { id: 'search', label: 'Search & AI Finder', icon: Search },
            { id: 'library', label: 'My Library & Offline', icon: Library },
            { id: 'install', label: 'Install on iPhone Guide', icon: Smartphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-white shadow-md shadow-[#FF2D55]/30'
                    : 'bg-white/5 hover:bg-white/10 text-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: EXPLORE & CHARTS */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Hero Quick Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C1C28] via-[#14141F] to-[#0A0A0F] border border-white/10 p-5 sm:p-6 shadow-2xl">
              <div className="relative z-10 space-y-3 max-w-lg">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF2D55]/20 border border-[#FF2D55]/30 text-[#FF2D55] text-xs font-bold">
                  <Flame className="w-3.5 h-3.5" />
                  <span>YMusic iOS Experience</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Background Audio. Zero Screen Drain. Full iPhone Control.
                </h2>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Stream high fidelity audio, lock your iPhone screen, enjoy Apple Control Center & lock screen controls, and save 90% data and battery.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    onClick={() => setShowSmartDJ(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-white text-xs font-bold shadow-md shadow-[#FF2D55]/30 hover:opacity-95 transition"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Launch AI Smart DJ</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('install')}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>How to Install on iPhone</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Genre Filter Pills */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#FF2D55]" />
                  <span>Trending Charts</span>
                </h3>
                <span className="text-xs text-white/50">{trendingTracks.length} tracks</span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar no-scrollbar">
                {[
                  { id: 'all', label: 'Top Hits 2026' },
                  { id: 'hiphop', label: 'Hip-Hop & Rap' },
                  { id: 'pop', label: 'Pop Essentials' },
                  { id: 'lofi', label: 'Lo-Fi Chill' },
                  { id: 'electronic', label: 'Electronic & Synth' },
                  { id: 'rnb', label: 'R&B & Soul' },
                  { id: 'rock', label: 'Indie & Rock' },
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => fetchTrending(g.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      activeGenre === g.id
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'bg-white/5 hover:bg-white/10 text-white/70'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tracks List */}
            {isLoadingTrending ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-[#FF2D55]/20 border-t-[#FF2D55] rounded-full animate-spin mx-auto" />
                <p className="text-xs text-white/60">Loading YMusic Charts...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {trendingTracks.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  const isFav = favoriteIds.includes(track.id);
                  const isDown = offlineTracks.some((t) => t.id === track.id);

                  return (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, trendingTracks, idx)}
                      className={`group p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#FF2D55]/15 to-[#FF6B00]/15 border-[#FF2D55]/40 shadow-lg'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/10 shrink-0 shadow-md">
                          <img
                            src={track.artworkSmall || track.artwork}
                            alt={track.title}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                              isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {isCurrent && isPlaying ? (
                              <Pause className="w-5 h-5 fill-white text-white" />
                            ) : (
                              <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                            )}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <h4
                            className={`text-xs sm:text-sm font-semibold truncate ${
                              isCurrent ? 'text-[#FF2D55]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </h4>
                          <p className="text-[11px] text-white/60 truncate mt-0.5">
                            {track.artist}
                          </p>
                          <span className="text-[10px] text-white/40">
                            {formatTime(track.duration)} • {track.genre}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handleToggleFavorite(track.id)}
                          aria-label={isFav ? 'Remove from favorites' : 'Favorite'}
                          className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isFav ? 'fill-[#FF2D55] text-[#FF2D55]' : ''
                            }`}
                          />
                        </button>

                        <button
                          onClick={() => handleDownloadOffline(track)}
                          aria-label={isDown ? 'Downloaded' : 'Download'}
                          className={`p-1.5 rounded-full hover:bg-white/10 transition ${
                            isDown ? 'text-emerald-400' : 'text-white/60 hover:text-white'
                          }`}
                        >
                          {downloadingTrackId === track.id ? (
                            <div className="w-3.5 h-3.5 border-2 border-[#FF2D55] border-t-transparent rounded-full animate-spin" />
                          ) : isDown ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SEARCH & NATURAL LANGUAGE SONG FINDER */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            {/* Standard Search Box */}
            <form onSubmit={handleSearch} className="space-y-2">
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Search Tracks, Artists or Paste YouTube Link
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Song name, artist, album, or https://youtube.com/watch?v=..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-24 py-3 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FF2D55] transition"
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-xs font-bold text-white shadow-md shadow-[#FF2D55]/30 disabled:opacity-40 transition"
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </button>
              </div>
            </form>

            {/* AI Natural Language Song Finder (Gemini 4) */}
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#161622] to-[#12121B] border border-purple-500/20 space-y-3">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                <BrainCircuit className="w-4 h-4 text-purple-400" />
                <span>AI Hum & Lyric Finder (Gemini 4)</span>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                Can't remember the title? Describe a scene, partial lyrics, or mood:
              </p>
              <form onSubmit={handleNlSearch} className="flex gap-2">
                <input
                  type="text"
                  value={nlQuery}
                  onChange={(e) => setNlQuery(e.target.value)}
                  placeholder="e.g. 'That song where drums start fast and singer says blinding lights'..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition"
                />
                <button
                  type="submit"
                  disabled={isNlSearching || !nlQuery.trim()}
                  className="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-md shadow-purple-600/30 disabled:opacity-40 transition shrink-0"
                >
                  {isNlSearching ? 'Finding...' : 'Identify'}
                </button>
              </form>

              {nlResult && nlResult.likelyTracks && (
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-2 mt-2">
                  <div className="text-[11px] font-semibold text-purple-300">
                    AI Identified Matches:
                  </div>
                  {nlResult.likelyTracks.map((item: any, i: number) => (
                    <div key={i} className="text-xs text-white/90">
                      <span className="font-bold text-white">{item.title}</span> by {item.artist}
                      <span className="text-[11px] text-white/50 block mt-0.5">{item.explanation}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Search Results Display */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span>Results</span>
                <span className="text-xs text-white/40">{searchResults.length} found</span>
              </h3>

              {searchResults.length === 0 && !isSearching && (
                <div className="py-12 text-center text-xs text-white/40">
                  Search for your favorite songs, or paste any YouTube URL to stream background audio.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {searchResults.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  const isFav = favoriteIds.includes(track.id);
                  const isDown = offlineTracks.some((t) => t.id === track.id);

                  return (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, searchResults, idx)}
                      className={`group p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#FF2D55]/15 to-[#FF6B00]/15 border-[#FF2D55]/40 shadow-lg'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-white/10 shrink-0">
                          <img
                            src={track.artworkSmall || track.artwork}
                            alt={track.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-semibold truncate text-white">
                            {track.title}
                          </h4>
                          <p className="text-[11px] text-white/60 truncate">{track.artist}</p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handleToggleFavorite(track.id)}
                          className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isFav ? 'fill-[#FF2D55] text-[#FF2D55]' : ''
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => handleDownloadOffline(track)}
                          className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white"
                        >
                          {isDown ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MY LIBRARY & OFFLINE DOWNLOADS */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            {/* Offline Cache Overview Card */}
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-[#14141F] to-[#0A0A0F] border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <WifiOff className="w-4 h-4" />
                  <span>Offline Storage (IndexedDB Cache)</span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {offlineTracks.length} Songs Downloaded for Airplane & Offline Mode
                </h3>
                <p className="text-xs text-white/60">
                  Cached in your iPhone's browser storage for instant playback without using cellular data.
                </p>
              </div>

              {offlineTracks.length > 0 && (
                <button
                  onClick={() => playTrack(offlineTracks[0], offlineTracks, 0)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition shrink-0"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Play All Offline</span>
                </button>
              )}
            </div>

            {/* Offline Tracks Grid */}
            {offlineTracks.length > 0 ? (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                  Downloaded Tracks
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {offlineTracks.map((track) => (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, offlineTracks)}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 flex items-center justify-between gap-3 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={track.artworkSmall || track.artwork}
                          alt={track.title}
                          className="w-10 h-10 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {track.title}
                          </div>
                          <div className="text-[11px] text-white/60 truncate">{track.artist}</div>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={async () => {
                            await removeOfflineTrack(track.id);
                            setOfflineTracks(getOfflineTracksMeta());
                          }}
                          className="p-1.5 text-white/40 hover:text-red-400 transition"
                          title="Delete offline file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5 space-y-2">
                <Download className="w-8 h-8 text-white/30 mx-auto" />
                <p className="text-xs font-medium text-white/80">No offline songs saved yet</p>
                <p className="text-[11px] text-white/50 max-w-sm mx-auto">
                  Tap the download icon next to any song in Charts or Search to save it for offline listening on your iPhone.
                </p>
              </div>
            )}

            {/* Starred Favorites Section */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#FF2D55] fill-[#FF2D55]" />
                <span>Favorites ({favoriteIds.length})</span>
              </h4>

              {favoriteIds.length === 0 ? (
                <p className="text-xs text-white/40">No favorites starred yet. Heart any track to add it here.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {recentTracks
                    .filter((t) => favoriteIds.includes(t.id))
                    .map((track) => (
                      <div
                        key={track.id}
                        onClick={() => playTrack(track)}
                        className="p-2.5 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={track.artworkSmall || track.artwork}
                            alt=""
                            className="w-9 h-9 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {track.title}
                            </div>
                            <div className="text-[11px] text-white/60 truncate">{track.artist}</div>
                          </div>
                        </div>
                        <Heart className="w-4 h-4 text-[#FF2D55] fill-[#FF2D55] shrink-0" />
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Listening History */}
            {recentTracks.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                  Recently Played
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {recentTracks.slice(0, 9).map((t, idx) => (
                    <div
                      key={idx}
                      onClick={() => playTrack(t)}
                      className="p-2 bg-white/5 hover:bg-white/10 rounded-xl flex items-center gap-2.5 cursor-pointer text-xs"
                    >
                      <img
                        src={t.artworkSmall || t.artwork}
                        alt=""
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-white truncate">{t.title}</div>
                        <div className="text-[10px] text-white/50 truncate">{t.artist}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INSTALL ON IPHONE STEP-BY-STEP HUB */}
        {activeTab === 'install' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Showcase */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1C1C28] via-[#141420] to-[#0D0D14] border border-white/10 shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF2D55] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF2D55]/30">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                    How to Install YMusic on Your Personal iPhone
                  </h2>
                  <p className="text-xs text-white/60">
                    Step-by-step instructions for iOS Safari with background audio & offline support
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                YMusic runs as a certified <strong>Progressive Web App (PWA)</strong> on iOS. Because Apple does not allow sideloading APK files on iPhone without developer certificates that expire every 7 days, installing YMusic through <strong>Safari's "Add to Home Screen"</strong> is the official, permanent, and native-feeling solution.
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => setShowIOSGuide(true)}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-xs font-bold text-white shadow-lg shadow-[#FF2D55]/30 hover:opacity-95 transition"
                >
                  Open Interactive Walkthrough
                </button>
                <PWAInstallButton onOpenIOSGuide={() => setShowIOSGuide(true)} />
              </div>
            </div>

            {/* Step-by-Step Illustrated Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1 */}
              <div className="p-5 rounded-3xl bg-[#14141F] border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF2D55]/20 text-[#FF2D55] font-bold text-xs flex items-center justify-center">
                    1
                  </div>
                  <h3 className="text-sm font-bold text-white">Open in Apple Safari</h3>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Open this link inside the <strong>Safari</strong> browser on your iPhone. Note: Chrome for iOS and Firefox for iOS do not have permission from Apple to install home screen PWAs.
                </p>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between text-xs">
                  <span className="truncate text-white/80 text-[11px]">
                    {typeof window !== 'undefined' ? window.location.href : ''}
                  </span>
                  <button
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(window.location.href);
                      }
                    }}
                    className="text-[#FF2D55] font-semibold text-xs shrink-0 ml-2"
                  >
                    Copy Link
                  </button>
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-5 rounded-3xl bg-[#14141F] border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF2D55]/20 text-[#FF2D55] font-bold text-xs flex items-center justify-center">
                    2
                  </div>
                  <h3 className="text-sm font-bold text-white">Tap the Share Icon</h3>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  At the bottom toolbar of Safari on your iPhone, tap the square button with an arrow pointing upwards (the iOS Share Sheet button).
                </p>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-center gap-2 text-xs text-sky-400 font-medium">
                  <Share2 className="w-5 h-5" />
                  <span>Safari Share Button</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-5 rounded-3xl bg-[#14141F] border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF2D55]/20 text-[#FF2D55] font-bold text-xs flex items-center justify-center">
                    3
                  </div>
                  <h3 className="text-sm font-bold text-white">Select "Add to Home Screen"</h3>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Scroll down the menu in the share sheet and tap <strong>"Add to Home Screen"</strong> (indicated by a square with a plus sign).
                </p>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-2.5 text-xs text-white font-medium">
                  <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center">
                    <Plus className="w-4 h-4 text-white" />
                  </div>
                  <span>Add to Home Screen</span>
                </div>
              </div>

              {/* Step 4 */}
              <div className="p-5 rounded-3xl bg-[#14141F] border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">
                    4
                  </div>
                  <h3 className="text-sm font-bold text-white">Tap "Add" in Top-Right Corner</h3>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Tap <strong>Add</strong>. YMusic will instantly appear on your iPhone Home Screen with its custom dark squircle icon!
                </p>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Opens as a standalone full-screen iOS app</span>
                </div>
              </div>
            </div>

            {/* iOS Background Audio & Lock Screen Guide */}
            <div className="p-5 rounded-3xl bg-white/5 border border-white/10 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
                <span>Tips for iOS Background Audio & Battery Optimization</span>
              </h3>
              <ul className="space-y-2 text-xs text-white/70">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0 mt-1.5" />
                  <span>
                    <strong>Screen Off / Lock Screen Audio:</strong> Once audio is playing, simply press the iPhone power button to lock your screen. The audio will continue smoothly, and track controls (scrubber, album cover, play/pause) will display on your iOS Lock Screen and Dynamic Island!
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0 mt-1.5" />
                  <span>
                    <strong>OLED Screen-Off Mode:</strong> If you keep your screen on, tap the eye icon in the full screen player to activate pure black OLED mode, saving 90% battery on iPhone OLED screens.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0 mt-1.5" />
                  <span>
                    <strong>AirPlay & Bluetooth:</strong> YMusic supports Apple AirPlay, AirPods spatial audio, and car Bluetooth audio systems directly through the iOS Control Center.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Floating Mini Player (Rendered when a track is active) */}
      <MiniPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onNext={handleNextTrack}
        onExpand={() => setShowFullScreen(true)}
        progressPercent={progressPercent}
      />

      {/* Full Screen iOS Player Modal */}
      <FullScreenPlayer
        isOpen={showFullScreen}
        onClose={() => setShowFullScreen(false)}
        track={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onTogglePlay={handleTogglePlay}
        onNext={handleNextTrack}
        onPrevious={handlePreviousTrack}
        onSeek={handleSeek}
        onSeekRelative={handleSeekRelative}
        isShuffle={isShuffle}
        onToggleShuffle={handleToggleShuffle}
        repeatMode={repeatMode}
        onCycleRepeat={handleCycleRepeat}
        isFavorite={currentTrack ? favoriteIds.includes(currentTrack.id) : false}
        onToggleFavorite={() => currentTrack && handleToggleFavorite(currentTrack.id)}
        onOpenDeepAnalysis={() => setShowDeepAnalysis(true)}
        onOpenEqualizer={() => setShowEqualizer(true)}
        onOpenSleepTimer={() => setShowSleepTimer(true)}
        onDownloadOffline={() => currentTrack && handleDownloadOffline(currentTrack)}
        isDownloaded={currentTrack ? offlineTracks.some((t) => t.id === currentTrack.id) : false}
        playbackSpeed={playbackSpeed}
        onChangeSpeed={handleSpeedChange}
        sleepTimerMinutes={sleepTimerMinutes}
        sleepRemainingSeconds={sleepRemainingSeconds}
      />

      {/* Modals */}
      <AIDeepAnalysisModal
        isOpen={showDeepAnalysis}
        onClose={() => setShowDeepAnalysis(false)}
        track={currentTrack}
      />

      <AISmartDJModal
        isOpen={showSmartDJ}
        onClose={() => setShowSmartDJ(false)}
        currentTrack={currentTrack}
        onPlayGeneratedTracks={(tracks, name) => {
          if (tracks.length > 0) {
            playTrack(tracks[0], tracks, 0);
          }
        }}
      />

      <EqualizerModal
        isOpen={showEqualizer}
        onClose={() => setShowEqualizer(false)}
        currentPresetId={equalizerPreset}
        onSelectPreset={(preset) => {
          setEqualizerPreset(preset.id);
          saveAppSettings({ equalizer: preset.id });
        }}
      />

      <SleepTimerModal
        isOpen={showSleepTimer}
        onClose={() => setShowSleepTimer(false)}
        activeTimerMinutes={sleepTimerMinutes}
        remainingSeconds={sleepRemainingSeconds}
        onSetTimer={handleSetSleepTimer}
      />

      <YouTubeStreamModal
        isOpen={showYouTubeModal}
        onClose={() => setShowYouTubeModal(false)}
        onPlayTrack={(ytTrack) => {
          playTrack(ytTrack, [ytTrack, ...queue], 0);
        }}
      />

      <IOSInstallGuideModal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
      />

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 bg-[#0B0B14]/95 backdrop-blur-xl border-t border-white/5 py-2 px-6 flex items-center justify-around sm:hidden"
      >
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition ${
            activeTab === 'home' ? 'text-[#FF2D55]' : 'text-white/50'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveTab('search')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition ${
            activeTab === 'search' ? 'text-[#FF2D55]' : 'text-white/50'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <button
          onClick={() => setActiveTab('library')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition ${
            activeTab === 'library' ? 'text-[#FF2D55]' : 'text-white/50'
          }`}
        >
          <Library className="w-5 h-5" />
          <span>Library</span>
        </button>

        <button
          onClick={() => setActiveTab('install')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition ${
            activeTab === 'install' ? 'text-[#FF2D55]' : 'text-white/50'
          }`}
        >
          <Smartphone className="w-5 h-5" />
          <span>Install</span>
        </button>
      </nav>
    </div>
  );
}
