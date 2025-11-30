export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  duration: number; // in seconds
  genre: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songs: Song[];
}

export enum ViewMode {
  HOME = 'HOME',
  LIBRARY = 'LIBRARY',
  AI_DJ = 'AI_DJ',
  PLAYLIST = 'PLAYLIST'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type VisualizerMode = 'SPECTRUM' | 'WAVEFORM' | 'PARTICLES';

export interface VisualizerSettings {
  mode: VisualizerMode;
  color: string;
  sensitivity: number; // 0.1 to 3.0
  speed: number; // 0.1 to 3.0
}