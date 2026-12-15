import React from 'react';
import { EQUALIZER_PRESETS } from '../utils/audioEngine';
import { EqualizerPreset } from '../types/music';
import { Sliders, X, Check, Volume2 } from 'lucide-react';

interface EqualizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPresetId: string;
  onSelectPreset: (preset: EqualizerPreset) => void;
}

export const EqualizerModal: React.FC<EqualizerModalProps> = ({
  isOpen,
  onClose,
  currentPresetId,
  onSelectPreset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className="relative w-full max-w-md bg-[#14141F] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl text-white max-h-[85vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="eq-title"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF2D55] to-[#FF6B00] flex items-center justify-center">
              <Sliders className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="eq-title" className="text-base font-bold">
                Audio Equalizer & DSP
              </h2>
              <p className="text-xs text-white/60">YMusic iOS Acoustic Tuning</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Equalizer"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-3 pr-1 custom-scrollbar">
          <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">
            Sound Profiles
          </label>
          <div className="space-y-2">
            {EQUALIZER_PRESETS.map((preset) => {
              const isSelected = preset.id === currentPresetId;
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectPreset(preset)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border transition text-xs ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#FF2D55]/20 to-[#FF6B00]/20 border-[#FF2D55]/50 text-white'
                      : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-[#FF2D55] text-white' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-white">{preset.name}</div>
                      <div className="text-[11px] text-white/50">
                        Bass: {preset.bass > 0 ? `+${preset.bass}` : preset.bass}dB • Mid: {preset.mid > 0 ? `+${preset.mid}` : preset.mid}dB • Treble: {preset.treble > 0 ? `+${preset.treble}` : preset.treble}dB
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#FF2D55]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 flex justify-end">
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
