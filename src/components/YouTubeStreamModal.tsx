import React, { useState } from 'react';
import { parseYouTubeInput } from '../utils/audioEngine';
import { Track } from '../types/music';
import {
  Youtube,
  X,
  Play,
  BatteryCharging,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface YouTubeStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayTrack: (track: Track) => void;
}

export const YouTubeStreamModal: React.FC<YouTubeStreamModalProps> = ({
  isOpen,
  onClose,
  onPlayTrack,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = parseYouTubeInput(urlInput);
    if (!parsed.isYouTube || !parsed.videoId) {
      setError(
        'Please enter a valid YouTube video URL or 11-character video ID (e.g., https://youtu.be/dQw4w9WgXcQ)'
      );
      return;
    }

    const videoId = parsed.videoId;
    const trackTitle = titleInput.trim() || `YouTube Stream (${videoId})`;

    const youtubeTrack: Track = {
      id: `yt-${videoId}`,
      title: trackTitle,
      artist: 'YouTube Audio',
      album: 'YMusic Background Stream',
      artwork: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      artworkSmall: `https://img.youtube.com/vi/${videoId}/default.jpg`,
      streamUrl: '', // Streamed via embedded background audio engine
      youtubeId: videoId,
      duration: 240,
      genre: 'YouTube Stream',
      source: 'youtube',
    };

    onPlayTrack(youtubeTrack);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className="relative w-full max-w-md bg-[#14141F] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl text-white max-h-[85vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="yt-modal-title"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/30">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="yt-modal-title" className="text-base font-bold">
                Play Any YouTube Audio
              </h2>
              <p className="text-xs text-white/60">YMusic Background Streamer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close YouTube Streamer"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto py-3 space-y-4 text-xs pr-1 custom-scrollbar">
          {/* YMusic battery benefit banner */}
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-2.5 text-white/80">
            <BatteryCharging className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              YMusic extracts and streams only the audio track, saving up to <strong>90% battery and mobile data</strong> compared to streaming full 1080p video on your iPhone.
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-white/80">YouTube URL or Video ID</label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://youtube.com/watch?v=... or youtu.be/..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF2D55] transition"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-white/80">Custom Track Title (Optional)</label>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g. My Favorite Live Acoustic Set"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF2D55] transition"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-[#FF2D55] text-white font-bold shadow-lg shadow-red-600/30 hover:opacity-95 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Stream Audio</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
