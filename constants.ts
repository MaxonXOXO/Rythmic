import { Song, Playlist } from './types';

// Using SoundHelix for reliable test audio with CORS support usually enabled or tolerated
const BASE_AUDIO_URL = "https://www.soundhelix.com/examples/mp3";

export const MOCK_SONGS: Song[] = [
  {
    id: '1',
    title: 'Neon Horizon',
    artist: 'Cyber Dreamer',
    album: 'Synthetic Dawn',
    coverUrl: 'https://picsum.photos/seed/neon/300/300',
    audioUrl: `${BASE_AUDIO_URL}/SoundHelix-Song-1.mp3`,
    duration: 372,
    genre: 'Synthwave'
  },
  {
    id: '2',
    title: 'Midnight Drive',
    artist: 'Night Owl',
    album: 'Nocturnal',
    coverUrl: 'https://picsum.photos/seed/night/300/300',
    audioUrl: `${BASE_AUDIO_URL}/SoundHelix-Song-2.mp3`,
    duration: 425,
    genre: 'Lo-Fi'
  },
  {
    id: '3',
    title: 'Electric Rain',
    artist: 'Storm Chaser',
    album: 'Atmospheres',
    coverUrl: 'https://picsum.photos/seed/rain/300/300',
    audioUrl: `${BASE_AUDIO_URL}/SoundHelix-Song-3.mp3`,
    duration: 340,
    genre: 'Ambient'
  },
  {
    id: '4',
    title: 'Solar Flare',
    artist: 'Star Dust',
    album: 'Cosmos',
    coverUrl: 'https://picsum.photos/seed/solar/300/300',
    audioUrl: `${BASE_AUDIO_URL}/SoundHelix-Song-4.mp3`,
    duration: 310,
    genre: 'Pop'
  },
  {
    id: '5',
    title: 'Deep Focus',
    artist: 'Mindful',
    album: 'Flow State',
    coverUrl: 'https://picsum.photos/seed/mind/300/300',
    audioUrl: `${BASE_AUDIO_URL}/SoundHelix-Song-5.mp3`,
    duration: 500,
    genre: 'Classical'
  }
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: 'p1',
    name: 'Chill Vibes',
    description: 'Relax and unwind with these smooth tracks.',
    coverUrl: 'https://picsum.photos/seed/chill/300/300',
    songs: [MOCK_SONGS[1], MOCK_SONGS[2], MOCK_SONGS[4]]
  },
  {
    id: 'p2',
    name: 'Energy Boost',
    description: 'Get moving with high tempo beats.',
    coverUrl: 'https://picsum.photos/seed/energy/300/300',
    songs: [MOCK_SONGS[0], MOCK_SONGS[3]]
  }
];
