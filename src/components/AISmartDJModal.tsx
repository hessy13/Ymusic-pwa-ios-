import React, { useState } from 'react';
import { Track, SmartDJPlaylist } from '../types/music';
import {
  Sparkles,
  Radio,
  X,
  Play,
  Flame,
  Moon,
  Zap,
  Coffee,
  Car,
  AlertCircle,
  Plus,
} from 'lucide-react';

interface AISmartDJModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTrack: Track | null;
  onPlayGeneratedTracks: (tracks: Track[], playlistName: string) => void;
}

const VIBE_CHIPS = [
  { label: 'Late Night Neon Drive', icon: Car, prompt: 'Late night highway drive through city lights with melancholic synthwave and retrowave beats' },
  { label: 'High Energy Gym PR', icon: Flame, prompt: 'High adrenaline workout hype with heavy 808 bass, trap rhythm, and gym PR motivation' },
  { label: 'Rainy Day Lo-Fi Study', icon: Coffee, prompt: 'Gentle rainy window lo-fi hip hop, warm rhodes piano, vinyl crackle, and chill beats for deep focus' },
  { label: 'Sunset Chillout & Coastal Vibe', icon: Moon, prompt: 'Warm golden hour sunset coastal drive with breezy indie pop and melodic acoustic R&B' },
  { label: 'Cyberpunk Hyper-Focus', icon: Zap, prompt: 'Futuristic electronic cyberpunk techno with driving arpeggios and high BPM focus rhythm' },
];

export const AISmartDJModal: React.FC<AISmartDJModalProps> = ({
  isOpen,
  onClose,
  currentTrack,
  onPlayGeneratedTracks,
}) => {
  const [vibePrompt, setVibePrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SmartDJPlaylist | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvingAudio, setResolvingAudio] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async (selectedPrompt?: string) => {
    const promptToSend = selectedPrompt || vibePrompt;
    if (!promptToSend.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/ai/smart-dj', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vibePrompt: promptToSend,
          targetLength: 6,
          currentTrack: currentTrack
            ? { title: currentTrack.title, artist: currentTrack.artist }
            : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to synthesize playlist with Smart DJ.');
      }
      setResult(data.playlist);
    } catch (err: any) {
      console.error('Smart DJ error:', err);
      setError(err.message || 'Error communicating with Gemini 4 Carbon.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAll = async () => {
    if (!result || !result.recommendedTracks || result.recommendedTracks.length === 0) return;

    setResolvingAudio(true);
    try {
      // Resolve audio preview streams for generated tracks via /api/search
      const resolvedTracks: Track[] = [];

      for (const item of result.recommendedTracks) {
        try {
          const searchRes = await fetch(
            `/api/search?q=${encodeURIComponent(`${item.title} ${item.artist}`)}`
          );
          const searchData = await searchRes.json();
          if (searchData.results && searchData.results.length > 0) {
            resolvedTracks.push(searchData.results[0]);
          } else {
            // Fallback track object
            resolvedTracks.push({
              id: `ai-${Math.random()}`,
              title: item.title,
              artist: item.artist,
              album: result.playlistTitle,
              artwork: '/pwa-512x512.png',
              streamUrl: '',
              duration: 180,
              genre: item.genre,
              source: 'preview',
            });
          }
        } catch {
          // ignore single track failure
        }
      }

      if (resolvedTracks.length > 0) {
        onPlayGeneratedTracks(resolvedTracks, result.playlistTitle);
        onClose();
      }
    } catch (err) {
      console.error('Error resolving tracks:', err);
    } finally {
      setResolvingAudio(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className="relative w-full max-w-xl bg-[#12121B] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl text-white max-h-[85vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="smart-dj-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF2D55] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF2D55]/30">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="smart-dj-title" className="text-lg font-bold tracking-tight">
                  AI Smart DJ
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#FF2D55]/20 text-[#FF2D55] text-[10px] font-semibold border border-[#FF2D55]/30">
                  Carbon High Thinking
                </span>
              </div>
              <p className="text-xs text-white/60">Reasoned Vibe Curation for iPhone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Smart DJ"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-4 pr-1 text-sm custom-scrollbar">
          {/* Vibe Selection Chips */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
              Select or Describe a Vibe
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VIBE_CHIPS.map((chip, idx) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setVibePrompt(chip.prompt);
                      handleGenerate(chip.prompt);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 text-xs text-white/80 transition active:scale-95"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#FF2D55]" />
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Prompt Box */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={vibePrompt}
                onChange={(e) => setVibePrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                placeholder="e.g. Walking in rainy Kyoto alleyways with neon umbrellas..."
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF2D55] transition"
              />
              <button
                disabled={loading || !vibePrompt.trim()}
                onClick={() => handleGenerate()}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-xs font-bold text-white shadow-md shadow-[#FF2D55]/30 hover:opacity-95 disabled:opacity-40 transition shrink-0"
              >
                {loading ? 'Synthesizing...' : 'Generate Mix'}
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-center">
              <div className="w-12 h-12 rounded-full border-4 border-[#FF2D55]/20 border-t-[#FF2D55] animate-spin" />
              <p className="text-xs font-medium text-white/70">
                Gemini 4 Carbon is reasoning through BPM progressions and musical transitions...
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs flex items-start gap-2.5 text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Results Display */}
          {!loading && result && (
            <div className="space-y-4 pt-2">
              {/* Mix Title & Curator Note */}
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF2D55]" />
                    {result.playlistTitle}
                  </h3>
                  <button
                    disabled={resolvingAudio}
                    onClick={handlePlayAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF2D55] hover:bg-[#ff375f] text-xs font-bold text-white shadow-md shadow-[#FF2D55]/30 transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>{resolvingAudio ? 'Loading Audio...' : 'Play Mix'}</span>
                  </button>
                </div>
                <p className="text-xs text-white/70 leading-relaxed italic">
                  "{result.curatorNote}"
                </p>
              </div>

              {/* Recommended Tracks List */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                  Curated Track Flow
                </label>
                <div className="space-y-1.5">
                  {result.recommendedTracks.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-white/30 text-[11px]">
                          0{idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">{item.title}</div>
                          <div className="text-[11px] text-white/60">
                            {item.artist} • <span className="text-white/40">{item.genre}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-[11px] text-white/50 text-right max-w-[160px] truncate hidden sm:block">
                        {item.transitionNote}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-white/40">Powered by Gemini 4 Carbon</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
