import React from 'react';
import { Track } from '../types/music';
import { AudioVisualizer } from './AudioVisualizer';
import { Play, Pause, SkipForward, Disc3 } from 'lucide-react';

interface MiniPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onExpand: () => void;
  progressPercent: number;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  track,
  isPlaying,
  onTogglePlay,
  onNext,
  onExpand,
  progressPercent,
}) => {
  if (!track) return null;

  return (
    <div className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-40 animate-slide-up">
      <div
        onClick={onExpand}
        className="group relative cursor-pointer overflow-hidden rounded-2xl bg-[#181824]/95 backdrop-blur-xl border border-white/10 shadow-2xl p-2.5 sm:p-3 flex items-center justify-between gap-3 transition-transform active:scale-[0.99] hover:border-white/20"
      >
        {/* Scrubber thin progress bar at top of mini player */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>

        {/* Track Artwork and Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-white/5 shrink-0 shadow-md">
            {track.artwork ? (
              <img
                src={track.artworkSmall || track.artwork}
                alt={track.title}
                className={`w-full h-full object-cover transition-transform ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FF2D55] to-[#FF6B00]">
                <Disc3 className="w-6 h-6 text-white" />
              </div>
            )}
            {track.source === 'youtube' && (
              <span className="absolute bottom-1 right-1 px-1 py-0.2 bg-red-600 rounded text-[8px] font-bold text-white">
                YT
              </span>
            )}
          </div>

          <div className="min-w-0 pr-1">
            <h4 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-[#FF2D55] transition">
              {track.title}
            </h4>
            <p className="text-[11px] text-white/60 truncate">
              {track.artist}
            </p>
          </div>
        </div>

        {/* Visualizer & Controls */}
        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          <div className="hidden xs:block">
            <AudioVisualizer isPlaying={isPlaying} barCount={8} height={20} />
          </div>

          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-black" />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" />
            )}
          </button>

          <button
            onClick={onNext}
            aria-label="Skip to next track"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition active:scale-95"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
