import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowToast(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold shadow-xl transition-all duration-300 ${
        isOnline
          ? 'bg-emerald-600/90 text-white backdrop-blur-md'
          : 'bg-amber-600/90 text-white backdrop-blur-md'
      }`}
    >
      {isOnline ? (
        <>
          <Wifi className="w-4 h-4 text-emerald-200" />
          <span>Back Online — Restored Full Audio Streaming</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-amber-200 animate-pulse" />
          <span>Offline Mode — Playing IndexedDB Cached Music</span>
        </>
      )}
    </div>
  );
};
