import { RepeatMode, Track, EqualizerPreset } from '../types/music';

/**
 * Formats seconds into M:SS or H:MM:SS format (iOS Music player standard)
 */
export function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds) || seconds < 0) return '0:00';
  const totalSec = Math.floor(seconds);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (hrs > 0) {
    return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Parses user input for YouTube links or video IDs
 * Supports:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://music.youtube.com/watch?v=VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 * - youtube.com/shorts/VIDEO_ID
 * - Bare 11-char alphanumeric ID
 */
export function parseYouTubeInput(input: string): { isYouTube: boolean; videoId?: string; cleanQuery: string } {
  if (!input) return { isYouTube: false, cleanQuery: '' };
  const trimmed = input.trim();

  // Pattern for YouTube URLs
  const urlPattern = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = trimmed.match(urlPattern);

  if (match && match[1]) {
    return {
      isYouTube: true,
      videoId: match[1],
      cleanQuery: trimmed,
    };
  }

  // Bare video ID pattern (typically 11 characters of [a-zA-Z0-9_-])
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return {
      isYouTube: true,
      videoId: trimmed,
      cleanQuery: trimmed,
    };
  }

  return {
    isYouTube: false,
    cleanQuery: trimmed,
  };
}

/**
 * Calculates next track index with repeat and shuffle awareness
 */
export function getNextTrackIndex(
  currentIndex: number,
  totalTracks: number,
  isShuffle: boolean,
  repeatMode: RepeatMode,
  shuffledIndices: number[] = []
): number {
  if (totalTracks <= 0) return -1;
  if (repeatMode === 'one') return currentIndex;

  if (isShuffle && shuffledIndices.length === totalTracks) {
    const currentShufflePos = shuffledIndices.indexOf(currentIndex);
    if (currentShufflePos >= 0 && currentShufflePos < totalTracks - 1) {
      return shuffledIndices[currentShufflePos + 1];
    }
    // At end of shuffle queue
    if (repeatMode === 'all') {
      return shuffledIndices[0];
    }
    return -1; // Stop at end of queue
  }

  // Linear progression
  if (currentIndex < totalTracks - 1) {
    return currentIndex + 1;
  }

  if (repeatMode === 'all') {
    return 0;
  }

  return -1;
}

/**
 * Calculates previous track index
 * If current time > 3 seconds, returns same index to restart track (iOS standard behavior)
 */
export function getPreviousTrackIndex(
  currentIndex: number,
  totalTracks: number,
  currentTime: number,
  isShuffle: boolean,
  shuffledIndices: number[] = []
): { nextIndex: number; shouldRestart: boolean } {
  if (totalTracks <= 0) return { nextIndex: -1, shouldRestart: false };

  // If played for more than 3 seconds, iOS Music restarts current track
  if (currentTime > 3) {
    return { nextIndex: currentIndex, shouldRestart: true };
  }

  if (isShuffle && shuffledIndices.length === totalTracks) {
    const currentShufflePos = shuffledIndices.indexOf(currentIndex);
    if (currentShufflePos > 0) {
      return { nextIndex: shuffledIndices[currentShufflePos - 1], shouldRestart: false };
    }
    return { nextIndex: shuffledIndices[totalTracks - 1], shouldRestart: false };
  }

  if (currentIndex > 0) {
    return { nextIndex: currentIndex - 1, shouldRestart: false };
  }

  return { nextIndex: totalTracks - 1, shouldRestart: false };
}

/**
 * Fisher-Yates shuffle generator
 */
export function createShuffledIndices(length: number, currentFirstIndex: number = 0): number[] {
  if (length <= 0) return [];
  const indices = Array.from({ length }, (_, i) => i);

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  // Ensure current playing track stays first if specified
  if (currentFirstIndex >= 0 && currentFirstIndex < length) {
    const foundPos = indices.indexOf(currentFirstIndex);
    if (foundPos > 0) {
      [indices[0], indices[foundPos]] = [indices[foundPos], indices[0]];
    }
  }

  return indices;
}

/**
 * Predefined iOS Equalizer Presets
 */
export const EQUALIZER_PRESETS: EqualizerPreset[] = [
  { id: 'flat', name: 'Flat', bass: 0, mid: 0, treble: 0 },
  { id: 'bass-boost', name: 'Bass Boost (YMusic Special)', bass: 7, mid: 1, treble: -1 },
  { id: 'vocal', name: 'Vocal Clarity', bass: -2, mid: 5, treble: 3 },
  { id: 'acoustic', name: 'Acoustic & Live', bass: 3, mid: 2, treble: 4 },
  { id: 'electronic', name: 'Electronic & Club', bass: 6, mid: 0, treble: 5 },
  { id: 'lofi', name: 'Lo-Fi Chill Warmth', bass: 5, mid: -2, treble: -3 },
  { id: 'treble', name: 'Treble Booster', bass: -3, mid: 2, treble: 7 },
];

/**
 * Updates iOS MediaSession metadata and action handlers
 * Enables lock screen album art, scrubber, play/pause, prev/next controls on iPhone
 */
export function updateIosMediaSession(
  track: Track | null,
  handlers: {
    onPlay: () => void;
    onPause: () => void;
    onPrevious: () => void;
    onNext: () => void;
    onSeekTo?: (details: MediaSessionActionDetails) => void;
  }
) {
  if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

  if (!track) {
    navigator.mediaSession.metadata = null;
    return;
  }

  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    album: track.album || 'YMusic for iOS',
    artwork: [
      {
        src: track.artwork || '/pwa-192x192.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: track.artworkSmall || track.artwork || '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
    ],
  });

  try {
    navigator.mediaSession.setActionHandler('play', handlers.onPlay);
    navigator.mediaSession.setActionHandler('pause', handlers.onPause);
    navigator.mediaSession.setActionHandler('previoustrack', handlers.onPrevious);
    navigator.mediaSession.setActionHandler('nexttrack', handlers.onNext);

    if (handlers.onSeekTo) {
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        handlers.onSeekTo?.(details);
      });
    }
  } catch (e) {
    // Ignore unsupported media session actions on older Safari
  }
}
