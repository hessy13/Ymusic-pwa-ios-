import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { IOSInstallGuideModal } from './IOSInstallGuideModal';
import { Download, Smartphone, Check } from 'lucide-react';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'compact' | 'full';
  onOpenIOSGuide?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'compact',
  onOpenIOSGuide,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showLocalModal, setShowLocalModal] = useState(false);

  // If already running standalone on iPhone / desktop
  if (isInstalled) {
    return (
      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium ${className}`}>
        <Check className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Installed</span>
      </div>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      if (onOpenIOSGuide) {
        onOpenIOSGuide();
      } else {
        setShowLocalModal(true);
      }
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        aria-label="Install YMusic on iPhone or personal device"
        className={`group relative flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-gradient-to-r from-[#FF2D55] to-[#FF6B00] text-white text-xs font-semibold shadow-md shadow-[#FF2D55]/25 hover:shadow-lg hover:shadow-[#FF2D55]/40 active:scale-95 transition-all duration-200 ${className}`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
        </span>
        <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
        <span>{variant === 'full' ? 'Install YMusic for iPhone' : 'Install on iPhone'}</span>
      </button>

      {/* Render local modal only if parent didn't provide a centralized handler */}
      {!onOpenIOSGuide && (
        <IOSInstallGuideModal
          isOpen={showLocalModal}
          onClose={() => setShowLocalModal(false)}
        />
      )}
    </>
  );
};
