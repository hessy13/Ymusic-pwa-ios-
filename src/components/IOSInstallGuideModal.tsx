import React, { useState } from 'react';
import {
  Share,
  PlusSquare,
  Smartphone,
  CheckCircle2,
  Copy,
  Check,
  X,
  Volume2,
  WifiOff,
  BatteryCharging,
  Sparkles,
  ExternalLink,
  QrCode,
} from 'lucide-react';

interface IOSInstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IOSInstallGuideModal: React.FC<IOSInstallGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showQR, setShowQR] = useState(false);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div
        className="relative w-full max-w-lg bg-[#14141E] border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl text-white my-auto flex flex-col max-h-[85vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ios-install-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF2D55] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF2D55]/30">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="ios-install-title" className="text-lg font-bold tracking-tight">
                Install YMusic on iPhone
              </h2>
              <p className="text-xs text-white/60">Official iOS Safari Web App Setup</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close installation guide"
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-4 pr-1 text-sm custom-scrollbar">
          {/* Quick Explanation Banner */}
          <div className="bg-gradient-to-r from-[#FF2D55]/15 to-[#FF6B00]/15 border border-[#FF2D55]/30 rounded-2xl p-3.5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#FF2D55] shrink-0 mt-0.5" />
            <div className="text-xs text-white/90 leading-relaxed">
              <span className="font-semibold text-white">Why install as iOS Web App?</span> You get true full-screen playback without browser bars, background audio with iPhone screen locked, and offline caching saving up to 90% cellular data!
            </div>
          </div>

          {/* Interactive Steps Progression */}
          <div className="flex items-center justify-between px-1">
            {[1, 2, 3, 4].map((step) => (
              <button
                key={step}
                onClick={() => setActiveStep(step)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeStep === step
                    ? 'bg-[#FF2D55] text-white shadow-md shadow-[#FF2D55]/30'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <span>Step {step}</span>
              </button>
            ))}
          </div>

          {/* Step Detail Card */}
          <div className="bg-[#1A1A28] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
            {activeStep === 1 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#FF2D55] font-semibold text-sm">
                  <span className="w-6 h-6 rounded-full bg-[#FF2D55]/20 flex items-center justify-center text-xs">
                    1
                  </span>
                  Open in Safari on your iPhone
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Make sure you are browsing in <strong>Apple Safari</strong>. Apple iOS only permits home-screen installation with background audio support from Safari (not Chrome or Firefox iOS).
                </p>
                <div className="p-3 bg-white/5 rounded-xl flex items-center justify-between text-xs">
                  <span className="truncate text-white/80 max-w-[240px] sm:max-w-[300px]">
                    {currentUrl}
                  </span>
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1 text-[#FF2D55] hover:text-[#ff4e70] font-medium shrink-0 ml-2"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#FF2D55] font-semibold text-sm">
                  <span className="w-6 h-6 rounded-full bg-[#FF2D55]/20 flex items-center justify-center text-xs">
                    2
                  </span>
                  Tap the Safari Share Button
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Look at the bottom toolbar in Safari (or top right on iPad). Tap the square icon with an upward-pointing arrow:
                </p>
                <div className="flex items-center justify-center py-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 px-4 py-2 bg-white/10 rounded-xl border border-white/20">
                    <Share className="w-6 h-6 text-[#0A84FF]" />
                    <span className="text-xs font-medium text-white/90">Share Button</span>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#FF2D55] font-semibold text-sm">
                  <span className="w-6 h-6 rounded-full bg-[#FF2D55]/20 flex items-center justify-center text-xs">
                    3
                  </span>
                  Tap "Add to Home Screen"
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Scroll down the share sheet options and select <strong>Add to Home Screen</strong>:
                </p>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                    <PlusSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Add to Home Screen</div>
                    <div className="text-[11px] text-white/50">Appears with YMusic custom icon</div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 4 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Tap "Add" & Launch from Home Screen
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  Tap <strong>Add</strong> in the top-right corner. The YMusic icon is added to your iPhone home screen. Tap it to launch in dedicated standalone native app mode!
                </p>
                <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px]">
                  <div className="p-2.5 bg-white/5 rounded-xl">
                    <Volume2 className="w-4 h-4 mx-auto mb-1 text-[#FF2D55]" />
                    <span className="text-white/80 font-medium">Background Play</span>
                  </div>
                  <div className="p-2.5 bg-white/5 rounded-xl">
                    <BatteryCharging className="w-4 h-4 mx-auto mb-1 text-amber-400" />
                    <span className="text-white/80 font-medium">Saves Battery</span>
                  </div>
                  <div className="p-2.5 bg-white/5 rounded-xl">
                    <WifiOff className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
                    <span className="text-white/80 font-medium">Offline Cache</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step navigation buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <button
                disabled={activeStep === 1}
                onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
                className="text-xs text-white/60 hover:text-white disabled:opacity-30 disabled:pointer-events-none px-2 py-1"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (activeStep < 4) {
                    setActiveStep((prev) => prev + 1);
                  } else {
                    onClose();
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-xs font-semibold text-white shadow-md shadow-[#FF2D55]/30 hover:opacity-95 transition"
              >
                {activeStep === 4 ? 'Got It!' : 'Next Step'}
              </button>
            </div>
          </div>

          {/* Quick QR toggle for desktop users wishing to install on iPhone */}
          <div className="border-t border-white/10 pt-3">
            <button
              onClick={() => setShowQR(!showQR)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition text-xs"
            >
              <div className="flex items-center gap-2 text-white/80 font-medium">
                <QrCode className="w-4 h-4 text-[#FF2D55]" />
                <span>On a Computer? Scan QR code to open on your iPhone</span>
              </div>
              <span className="text-white/50">{showQR ? 'Hide' : 'Show'}</span>
            </button>

            {showQR && (
              <div className="mt-3 p-4 bg-white rounded-2xl flex flex-col items-center justify-center space-y-2">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                    currentUrl
                  )}`}
                  alt="QR code to open YMusic on iPhone"
                  className="w-36 h-36 rounded-lg"
                />
                <p className="text-[11px] text-gray-800 text-center font-medium">
                  Point iPhone Camera here, tap the yellow Safari banner, then follow Step 2!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-white/40">YMusic iOS Engine v2.0</span>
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
