import { Playlist, Track } from '../types/music';

const FAVORITES_KEY = 'ymusic_favorites';
const RECENT_KEY = 'ymusic_recent_played';
const PLAYLISTS_KEY = 'ymusic_playlists';
const SETTINGS_KEY = 'ymusic_settings';
const OFFLINE_TRACKS_META_KEY = 'ymusic_offline_meta';

const DB_NAME = 'ymusic_offline_db';
const STORE_NAME = 'audio_blobs';

// Open IndexedDB database for offline audio storage
function getIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// 1. Favorites
export function getFavoriteTrackIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteTrack(trackId: string): boolean {
  if (typeof window === 'undefined') return false;
  const favorites = getFavoriteTrackIds();
  const exists = favorites.includes(trackId);
  const updated = exists ? favorites.filter((id) => id !== trackId) : [trackId, ...favorites];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return !exists;
}

// 2. Play History
export function getRecentPlayed(): Track[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentPlayed(track: Track): void {
  if (typeof window === 'undefined' || !track) return;
  try {
    const recent = getRecentPlayed().filter((t) => t.id !== track.id);
    const updated = [track, ...recent].slice(0, 50); // Keep last 50 tracks
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error updating recent played:', e);
  }
}

// 3. Custom Playlists
export function getPlaylists(): Playlist[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PLAYLISTS_KEY);
    if (!raw) {
      // Seed default playlists
      const defaults: Playlist[] = [
        {
          id: 'favorites-playlist',
          title: 'Favorites',
          description: 'Your starred favorite tracks',
          isSystem: true,
          tracks: [],
          createdAt: Date.now(),
        },
        {
          id: 'lofi-late-night',
          title: 'Late Night Focus',
          description: 'Chill and ambient beats for deep concentration',
          isSystem: false,
          tracks: [],
          createdAt: Date.now(),
        },
      ];
      localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function savePlaylist(playlist: Playlist): void {
  if (typeof window === 'undefined') return;
  const list = getPlaylists();
  const index = list.findIndex((p) => p.id === playlist.id);
  if (index >= 0) {
    list[index] = playlist;
  } else {
    list.push(playlist);
  }
  localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(list));
}

export function deletePlaylist(playlistId: string): void {
  if (typeof window === 'undefined') return;
  const list = getPlaylists().filter((p) => p.id !== playlistId || p.isSystem);
  localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(list));
}

export function addTrackToPlaylist(playlistId: string, track: Track): void {
  const playlists = getPlaylists();
  const target = playlists.find((p) => p.id === playlistId);
  if (target) {
    if (!target.tracks.some((t) => t.id === track.id)) {
      target.tracks.push(track);
      savePlaylist(target);
    }
  }
}

// 4. Offline Downloads Storage (IndexedDB + Blob Cache)
export function getOfflineTracksMeta(): Track[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OFFLINE_TRACKS_META_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveTrackForOffline(track: Track): Promise<boolean> {
  if (typeof window === 'undefined' || !track.streamUrl) return false;
  try {
    const response = await fetch(track.streamUrl);
    if (!response.ok) throw new Error('Audio download failed');
    const blob = await response.blob();

    const db = await getIndexedDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(blob, track.id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    const offlineMeta = getOfflineTracksMeta().filter((t) => t.id !== track.id);
    const updatedTrack: Track = {
      ...track,
      isDownloaded: true,
      offlineBlobKey: track.id,
      source: 'offline',
    };
    offlineMeta.push(updatedTrack);
    localStorage.setItem(OFFLINE_TRACKS_META_KEY, JSON.stringify(offlineMeta));
    return true;
  } catch (err) {
    console.error('Failed to save track for offline:', err);
    return false;
  }
}

export async function getOfflineTrackBlobUrl(trackId: string): Promise<string | null> {
  try {
    const db = await getIndexedDB();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(trackId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });

    if (blob) {
      return URL.createObjectURL(blob);
    }
    return null;
  } catch (err) {
    console.error('Failed to get offline blob url:', err);
    return null;
  }
}

export async function removeOfflineTrack(trackId: string): Promise<void> {
  try {
    const db = await getIndexedDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(trackId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    const meta = getOfflineTracksMeta().filter((t) => t.id !== trackId);
    localStorage.setItem(OFFLINE_TRACKS_META_KEY, JSON.stringify(meta));
  } catch (e) {
    console.error('Error removing offline track:', e);
  }
}

// 5. Sound & App Settings
export interface AppSettings {
  equalizer: string;
  playbackSpeed: number;
  backgroundAudioMode: boolean; // low data / screen-off mode
  audioQuality: 'high' | 'saver';
}

const DEFAULT_SETTINGS: AppSettings = {
  equalizer: 'flat',
  playbackSpeed: 1,
  backgroundAudioMode: true,
  audioQuality: 'high',
};

export function getAppSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAppSettings(settings: Partial<AppSettings>): AppSettings {
  const current = getAppSettings();
  const updated = { ...current, ...settings };
  if (typeof window !== 'undefined') {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  }
  return updated;
}
