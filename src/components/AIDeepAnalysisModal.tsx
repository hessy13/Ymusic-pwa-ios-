import React, { useState, useEffect } from 'react';
import { Track, SongAnalysis } from '../types/music';
import {
  Sparkles,
  BrainCircuit,
  X,
  Disc3,
  Mic2,
  Clock,
  Compass,
  Music2,
  Layers,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface AIDeepAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track | null;
  onSelectTrack?: (track: Track) => void;
}

export const AIDeepAnalysisModal: React.FC<AIDeepAnalysisModalProps> = ({
  isOpen,
  onClose,
  track,
  onSelectTrack,
}) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<SongAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && track) {
      fetchAnalysis();
    }
  }, [isOpen, track?.id]);

  const fetchAnalysis = async () => {
    if (!track) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/deep-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: track.title,
          artist: track.artist,
          genre: track.genre,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze song with Gemini.');
      }
      setAnalysis(data.analysis);
    } catch (err: any) {
      console.error('Song analysis error:', err);
      setError(err.message || 'Error communicating with Gemini 4 Carbon.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className="relative w-full max-w-2xl bg-[#12121B] border border-white/10 rounded-3xl p-5 sm:p-7 shadow-2xl text-white max-h-[85vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deep-analysis-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-[#FF2D55] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-purple-500/25">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="deep-analysis-title" className="text-lg font-bold tracking-tight">
                  Gemini Deep Music Analysis
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-semibold border border-purple-500/30">
                  Carbon • High Thinking
                </span>
              </div>
              <p className="text-xs text-white/60">
                {track ? `${track.title} — ${track.artist}` : 'Song Insights'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close analysis"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-4 pr-1 text-sm custom-scrollbar">
          {loading && (
            <div className="py-14 flex flex-col items-center justify-center space-y-4 text-center">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin" />
                <Sparkles className="w-6 h-6 text-[#FF2D55] absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  Engaging Gemini 4 Carbon High Thinking Mode...
                </p>
                <p className="text-xs text-white/60 max-w-sm">
                  Deeply parsing harmonic movements, audio engineering layers, poetic lyrical subtext, and ideal listening atmospheres.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs space-y-3">
              <div className="flex items-start gap-2.5 text-red-400">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Analysis Request Error</div>
                  <div className="mt-1 text-red-300/90 leading-relaxed">{error}</div>
                </div>
              </div>
              <button
                onClick={fetchAnalysis}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-white font-medium transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
            </div>
          )}

          {!loading && !error && analysis && (
            <div className="space-y-5">
              {/* Executive Summary */}
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-1.5">
                <div className="text-xs font-semibold text-[#FF2D55] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Musical Essence
                </div>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {analysis.summary}
                </p>
              </div>

              {/* Mood & Atmosphere */}
              <div className="p-4 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-2xl border border-purple-500/20 space-y-1.5">
                <div className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Emotional Climate & Psychoacoustics
                </div>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {analysis.moodAndAtmosphere}
                </p>
              </div>

              {/* Musical Arrangement & Production */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-white/50">
                    <Clock className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>Tempo & Key</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {analysis.musicalArrangement?.keyAndTempo || 'N/A'}
                  </div>
                </div>

                <div className="p-3.5 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-white/50">
                    <Music2 className="w-3.5 h-3.5 text-[#FF2D55]" />
                    <span>Instrumentation</span>
                  </div>
                  <div className="text-xs font-semibold text-white line-clamp-2">
                    {analysis.musicalArrangement?.instrumentation || 'N/A'}
                  </div>
                </div>

                <div className="p-3.5 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-white/50">
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    <span>Production</span>
                  </div>
                  <div className="text-xs font-semibold text-white line-clamp-2">
                    {analysis.musicalArrangement?.productionStyle || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Lyrical Themes & Poetic Meaning */}
              {analysis.lyricalThemes && analysis.lyricalThemes.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                    <Mic2 className="w-3.5 h-3.5 text-pink-400" />
                    Lyrical Motifs & Interpretation
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analysis.lyricalThemes.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-1"
                      >
                        <div className="text-xs font-bold text-[#FF2D55]">{item.theme}</div>
                        <div className="text-xs text-white/70 leading-relaxed">
                          {item.interpretation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Curated Listening Moments */}
              {analysis.curatedListeningMoments && analysis.curatedListeningMoments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5 text-cyan-400" />
                    Ideal Listening Scenarios
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {analysis.curatedListeningMoments.map((moment, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-white/5 rounded-xl text-xs text-white/80 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0" />
                        <span>{moment}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Similar Recommendations */}
              {analysis.similarRecommendations && analysis.similarRecommendations.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                    Recommended Sonic Siblings
                  </h3>
                  <div className="space-y-2">
                    {analysis.similarRecommendations.map((rec, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white/5 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">
                            {rec.title} <span className="text-white/60 font-normal">by {rec.artist}</span>
                          </div>
                          <div className="text-[11px] text-white/60 mt-0.5">{rec.reason}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-white/40">Powered by Gemini 4 Carbon High Thinking</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
