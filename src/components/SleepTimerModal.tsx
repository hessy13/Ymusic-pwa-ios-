import React from 'react';
import { Moon, X, Check, Timer } from 'lucide-react';

interface SleepTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTimerMinutes: number | null;
  remainingSeconds: number | null;
  onSetTimer: (minutes: number | null) => void;
}

const TIMER_OPTIONS = [
  { label: 'Off', minutes: null },
  { label: '15 Minutes', minutes: 15 },
  { label: '30 Minutes', minutes: 30 },
  { label: '45 Minutes', minutes: 45 },
  { label: '1 Hour', minutes: 60 },
  { label: 'End of Current Track', minutes: -1 },
];

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  isOpen,
  onClose,
  activeTimerMinutes,
  remainingSeconds,
  onSetTimer,
}) => {
  if (!isOpen) return null;

  const formatRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className="relative w-full max-w-sm bg-[#14141F] border border-white/10 rounded-3xl p-5 shadow-2xl text-white max-h-[85vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sleep-timer-title"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 id="sleep-timer-title" className="text-base font-bold">
                Sleep Timer
              </h2>
              <p className="text-xs text-white/60">
                {remainingSeconds !== null
                  ? `Stops in ${formatRemaining(remainingSeconds)}`
                  : 'Fades audio when you fall asleep'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Sleep Timer"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-2 pr-1 custom-scrollbar">
          {TIMER_OPTIONS.map((opt, idx) => {
            const isSelected = activeTimerMinutes === opt.minutes;
            return (
              <button
                key={idx}
                onClick={() => {
                  onSetTimer(opt.minutes);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition text-xs font-medium ${
                  isSelected
                    ? 'bg-indigo-500/20 border-indigo-500/50 text-white'
                    : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Timer className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-white/40'}`} />
                  <span>{opt.label}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
              </button>
            );
          })}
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
