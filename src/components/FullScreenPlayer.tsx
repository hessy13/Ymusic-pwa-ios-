import React, { useState } from 'react';
import { Track, RepeatMode } from '../types/music';
import { formatTime } from '../utils/audioEngine';
import { AudioVisualizer } from './AudioVisualizer';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Shuffle,
  Repeat,
  Repeat1,
  Sparkles,
  Download,
  Check,
  Sliders,
  Moon,
  Volume2,
  Heart,
  Share2,
  BatteryCharging,
  Maximize2,
  EyeOff,
  Music2,
  BrainCircuit,
} from 'lucide-react';

interface FullScreenPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (time: number) => void;
  onSeekRelative: (offsetSeconds: number) => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: RepeatMode;
  onCycleRepeat: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenDeepAnalysis: () => void;
  onOpenEqualizer: () => void;
  onOpenSleepTimer: () => void;
  onDownloadOffline: () => void;
  isDownloaded: boolean;
  playbackSpeed: number;
  onChangeSpeed: (speed: number) => void;
  sleepTimerMinutes: number | null;
  sleepRemainingSeconds: number | null;
}

export const FullScreenPlayer: React.FC<FullScreenPlayerProps> = ({
  isOpen,
  onClose,
  track,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
  onNext,
  onPrevious,
  onSeek,
  onSeekRelative,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onCycleRepeat,
  isFavorite,
  onToggleFavorite,
  onOpenDeepAnalysis,
  onOpenEqualizer,
  onOpenSleepTimer,
  onDownloadOffline,
  isDownloaded,
  playbackSpeed,
  onChangeSpeed,
  sleepTimerMinutes,
  sleepRemainingSeconds,
}) => {
  const [screenOffMode, setScreenOffMode] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);

  if (!isOpen || !track) return null;

  // OLED Screen-Off Battery Saver Simulation (YMusic's famous feature)
  if (screenOffMode) {
    return (
      <div
        onClick={() => setScreenOffMode(false)}
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-between p-8 text-white cursor-pointer select-none"
      >
        <div className="pt-8 text-center space-y-1 opacity-40">
          <BatteryCharging className="w-6 h-6 mx-auto text-emerald-400 animate-pulse" />
          <p className="text-xs">YMusic OLED Screen-Off Mode Active</p>
          <p className="text-[10px]">Saving 90% Battery & Display Power</p>
        </div>

        <div className="text-center space-y-2 opacity-70">
          <h2 className="text-sm font-semibold">{track.title}</h2>
          <p className="text-xs text-white/60">{track.artist}</p>
          <div className="py-2">
            <AudioVisualizer isPlaying={isPlaying} barCount={12} height={20} />
          </div>
          <p className="text-[10px] text-white/40">Tap anywhere to wake display</p>
        </div>

        <div className="pb-8 text-center text-[11px] text-white/30">
          Audio continues streaming in background
        </div>
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const remainingTime = Math.max(0, duration - currentTime);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0B12] text-white flex flex-col justify-between overflow-y-auto animate-fade-in custom-scrollbar">
      {/* Background Dynamic Blur Aura */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none filter blur-3xl scale-125"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 30%, #FF2D55 0%, #FF6B00 50%, transparent 80%)`,
        }}
      />

      {/* Top Navigation Bar */}
      <div className="relative z-10 px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <button
          onClick={onClose}
          aria-label="Dismiss full screen player"
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        <div className="text-center">
          <span className="text-[10px] uppercase font-bold tracking-widest text-white/40">
            Playing From Library
          </span>
          <p className="text-xs font-semibold text-white/90 truncate max-w-[200px]">
            {track.album || 'YMusic for iOS'}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setScreenOffMode(true)}
            title="OLED Screen Off Battery Saver"
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition"
            aria-label="Enable Screen Off Battery Saver"
          >
            <EyeOff className="w-5 h-5 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Middle Center: Album Artwork or Lyrics */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-2 min-h-0">
        {!showLyrics ? (
          <div className="w-full max-w-[320px] sm:max-w-[360px] aspect-square relative rounded-3xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10 group">
            {track.artwork ? (
              <img
                src={track.artwork}
                alt={track.title}
                className="w-full h-full object-cover transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#FF2D55] via-purple-700 to-[#FF6B00] flex items-center justify-center">
                <Music2 className="w-24 h-24 text-white/80" />
              </div>
            )}

            {/* Source indicator pill */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white/90 border border-white/10">
              {track.source === 'youtube'
                ? 'YouTube Audio'
                : track.source === 'offline'
                ? 'Offline Cached'
                : 'CD Preview'}
            </div>

            {/* High-thinking analysis quick badge */}
            <button
              onClick={onOpenDeepAnalysis}
              className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-600/80 hover:bg-purple-600 backdrop-blur-md text-[10px] font-bold text-white border border-purple-400/40 shadow-lg shadow-purple-600/30 transition active:scale-95"
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>AI Deep Analysis</span>
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[340px] h-[320px] sm:h-[360px] bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-5 overflow-y-auto text-center space-y-4 custom-scrollbar">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-bold text-[#FF2D55] uppercase tracking-wider">
                Lyrics & Meaning
              </span>
              <button
                onClick={() => setShowLyrics(false)}
                className="text-xs text-white/60 hover:text-white"
              >
                Show Artwork
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-white/80 leading-relaxed font-medium">
              <p className="text-white font-bold">{track.title}</p>
              <p className="italic text-white/60">By {track.artist}</p>
              <p className="text-white/70">
                [Audio Streaming via YMusic iOS Core]
              </p>
              <p className="text-purple-300 text-xs">
                Tap the "AI Deep Analysis" button below to reveal Gemini 4 Carbon's deep lyrical breakdown and emotional interpretations!
              </p>
            </div>
          </div>
        )}

        {/* Live Audio Spectrum Visualizer */}
        <div className="mt-4">
          <AudioVisualizer isPlaying={isPlaying} barCount={20} height={24} />
        </div>
      </div>

      {/* Bottom Track Controls Section */}
      <div className="relative z-10 px-6 pb-6 pt-2 space-y-4 max-w-lg mx-auto w-full shrink-0">
        {/* Title, Artist and Actions */}
        <div className="flex items-center justify-between">
          <div className="min-w-0 pr-4">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate tracking-tight">
              {track.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/60 truncate font-medium mt-0.5">
              {track.artist}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className="p-2.5 rounded-full hover:bg-white/10 text-white transition active:scale-90"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-[#FF2D55] text-[#FF2D55]' : 'text-white/70'
                }`}
              />
            </button>

            <button
              onClick={onDownloadOffline}
              aria-label={isDownloaded ? 'Cached offline' : 'Download for offline'}
              className={`p-2.5 rounded-full hover:bg-white/10 transition active:scale-90 ${
                isDownloaded ? 'text-emerald-400' : 'text-white/70'
              }`}
            >
              {isDownloaded ? (
                <Check className="w-5 h-5" />
              ) : (
                <Download className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Scrubber Progress Bar */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#FF2D55]"
            aria-label="Seek time"
          />
          <div className="flex justify-between text-[11px] font-medium text-white/50">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(remainingTime)}</span>
          </div>
        </div>

        {/* Primary Playback Controls */}
        <div className="flex items-center justify-between px-2">
          {/* Shuffle Button */}
          <button
            onClick={onToggleShuffle}
            aria-label="Shuffle"
            className={`p-2 rounded-full transition ${
              isShuffle ? 'text-[#FF2D55]' : 'text-white/50 hover:text-white'
            }`}
          >
            <Shuffle className="w-5 h-5" />
          </button>

          {/* Skip Relative -10s */}
          <button
            onClick={() => onSeekRelative(-10)}
            aria-label="Back 10 seconds"
            className="p-2 text-white/70 hover:text-white active:scale-90 transition"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Previous Track */}
          <button
            onClick={onPrevious}
            aria-label="Previous track"
            className="p-2 text-white hover:text-white/80 active:scale-90 transition"
          >
            <SkipBack className="w-7 h-7 fill-white" />
          </button>

          {/* Play/Pause Button */}
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-16 h-16 rounded-full bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-white flex items-center justify-center shadow-xl shadow-[#FF2D55]/30 hover:scale-105 active:scale-95 transition"
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 fill-white" />
            ) : (
              <Play className="w-7 h-7 fill-white ml-1" />
            )}
          </button>

          {/* Next Track */}
          <button
            onClick={onNext}
            aria-label="Next track"
            className="p-2 text-white hover:text-white/80 active:scale-90 transition"
          >
            <SkipForward className="w-7 h-7 fill-white" />
          </button>

          {/* Skip Relative +10s */}
          <button
            onClick={() => onSeekRelative(10)}
            aria-label="Forward 10 seconds"
            className="p-2 text-white/70 hover:text-white active:scale-90 transition"
          >
            <RotateCw className="w-5 h-5" />
          </button>

          {/* Repeat Mode */}
          <button
            onClick={onCycleRepeat}
            aria-label={`Repeat mode: ${repeatMode}`}
            className={`p-2 rounded-full transition ${
              repeatMode !== 'off' ? 'text-[#FF2D55]' : 'text-white/50 hover:text-white'
            }`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-5 h-5" />
            ) : (
              <Repeat className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Feature Toolstrip (Equalizer, Sleep Timer, Lyrics, Speed) */}
        <div className="pt-2 flex items-center justify-around border-t border-white/5 text-xs">
          {/* Speed Toggle */}
          <button
            onClick={() => {
              const speeds = [0.75, 1, 1.25, 1.5];
              const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
              onChangeSpeed(speeds[nextIdx]);
            }}
            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-medium"
          >
            {playbackSpeed}x
          </button>

          {/* Equalizer */}
          <button
            onClick={onOpenEqualizer}
            className="flex items-center gap-1.5 text-white/70 hover:text-white"
          >
            <Sliders className="w-4 h-4 text-[#FF2D55]" />
            <span>EQ</span>
          </button>

          {/* Sleep Timer */}
          <button
            onClick={onOpenSleepTimer}
            className="flex items-center gap-1.5 text-white/70 hover:text-white"
          >
            <Moon className="w-4 h-4 text-indigo-400" />
            <span>
              {sleepRemainingSeconds !== null
                ? `${Math.ceil(sleepRemainingSeconds / 60)}m`
                : 'Sleep'}
            </span>
          </button>

          {/* Lyrics Toggle */}
          <button
            onClick={() => setShowLyrics(!showLyrics)}
            className={`px-2 py-1 rounded-lg font-medium transition ${
              showLyrics ? 'bg-[#FF2D55]/20 text-[#FF2D55]' : 'text-white/70 hover:text-white'
            }`}
          >
            Lyrics
          </button>

          {/* Gemini Deep Analysis */}
          <button
            onClick={onOpenDeepAnalysis}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-600/30 border border-purple-400/30 text-purple-200 hover:text-white transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>AI Mind</span>
          </button>
        </div>
      </div>
    </div>
  );
};
