export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  artworkSmall?: string;
  streamUrl: string;
  duration: number; // in seconds
  genre?: string;
  releaseDate?: string;
  source: 'preview' | 'youtube' | 'stream' | 'offline';
  youtubeId?: string;
  isDownloaded?: boolean;
  offlineBlobKey?: string;
  addedAt?: number;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface EqualizerPreset {
  id: string;
  name: string;
  bass: number; // dB -10 to +10
  mid: number;
  treble: number;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  artwork?: string;
  tracks: Track[];
  createdAt: number;
  isSystem?: boolean;
}

export interface SongAnalysis {
  summary: string;
  moodAndAtmosphere: string;
  musicalArrangement: {
    keyAndTempo: string;
    instrumentation: string;
    productionStyle: string;
  };
  lyricalThemes: Array<{
    theme: string;
    interpretation: string;
  }>;
  curatedListeningMoments: string[];
  similarRecommendations: Array<{
    title: string;
    artist: string;
    reason: string;
  }>;
}

export interface SmartDJPlaylist {
  playlistTitle: string;
  curatorNote: string;
  recommendedTracks: Array<{
    title: string;
    artist: string;
    genre: string;
    transitionNote: string;
  }>;
}
