import React, { useState, useRef, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import Visualizer from './components/Visualizer';
import AIChat from './components/AIChat';
import { MOCK_SONGS, MOCK_PLAYLISTS } from './constants';
import { Song, Playlist, ViewMode, VisualizerSettings } from './types';
import { Play, Trash2, Plus, MoreHorizontal, Music, Clock } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.HOME);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | undefined>(undefined);
  
  const [library, setLibrary] = useState<Song[]>(MOCK_SONGS);
  const [playlists, setPlaylists] = useState<Playlist[]>(MOCK_PLAYLISTS);
  
  const [currentSong, setCurrentSong] = useState<Song | null>(MOCK_SONGS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [visualizerSettings, setVisualizerSettings] = useState<VisualizerSettings>({
    mode: 'SPECTRUM',
    color: '#22c55e',
    sensitivity: 1.0,
    speed: 1.0
  });

  const [showAIChat, setShowAIChat] = useState(false);
  
  // Audio Context Refs
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Initialize Audio Context for Visualization
  const initAudioContext = useCallback(() => {
    if (!audioRef.current || audioContextRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048; 
      
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (e) {
      console.warn("Audio Context init failed:", e);
    }
  }, []);

  const togglePlay = async () => {
    if (!audioRef.current) return;
    
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (!audioContextRef.current) {
        initAudioContext();
    }

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const playSong = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
  };

  // Auto-play when song changes
  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(e => console.error("Auto-play failed", e));
    }
  }, [currentSong]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNext = () => {
    if (!currentSong) return;
    // Find current context (playlist or library) to determine next song
    // For simplicity, just cycling through library for now or current playlist if visible
    const list = (currentView === ViewMode.PLAYLIST && selectedPlaylistId) 
        ? playlists.find(p => p.id === selectedPlaylistId)?.songs || library 
        : library;
    
    const idx = list.findIndex(s => s.id === currentSong.id);
    if (idx === -1) {
        // Fallback if song not in current list
        const libIdx = library.findIndex(s => s.id === currentSong.id);
        const nextIdx = (libIdx + 1) % library.length;
        playSong(library[nextIdx]);
        return;
    }
    const nextIdx = (idx + 1) % list.length;
    playSong(list[nextIdx]);
  };

  const handlePrev = () => {
    if (!currentSong) return;
    const list = (currentView === ViewMode.PLAYLIST && selectedPlaylistId) 
        ? playlists.find(p => p.id === selectedPlaylistId)?.songs || library 
        : library;

    const idx = list.findIndex(s => s.id === currentSong.id);
     if (idx === -1) {
        const libIdx = library.findIndex(s => s.id === currentSong.id);
        const prevIdx = (libIdx - 1 + library.length) % library.length;
        playSong(library[prevIdx]);
        return;
    }
    const prevIdx = (idx - 1 + list.length) % list.length;
    playSong(list[prevIdx]);
  };

  const toggleVisualizerView = () => {
      setShowVisualizer(!showVisualizer);
      if (!audioContextRef.current && (isPlaying || audioRef.current)) {
          initAudioContext();
      }
  };

  // Playlist Management
  const handleCreatePlaylist = () => {
      const name = prompt("Enter playlist name:");
      if (name) {
          const newPlaylist: Playlist = {
              id: Date.now().toString(),
              name,
              description: 'Custom playlist',
              coverUrl: 'https://picsum.photos/300/300?grayscale', // generic cover
              songs: []
          };
          setPlaylists([...playlists, newPlaylist]);
          setSelectedPlaylistId(newPlaylist.id);
          setCurrentView(ViewMode.PLAYLIST);
      }
  };

  const handleDeletePlaylist = (id: string) => {
      if (confirm("Are you sure you want to delete this playlist?")) {
          setPlaylists(playlists.filter(p => p.id !== id));
          if (selectedPlaylistId === id) {
              setCurrentView(ViewMode.HOME);
              setSelectedPlaylistId(undefined);
          }
      }
  };

  const handleAddToPlaylist = (song: Song, playlistId: string) => {
      setPlaylists(playlists.map(p => {
          if (p.id === playlistId) {
              // Check for duplicates if desired, or allow them
              if (p.songs.find(s => s.id === song.id)) return p;
              return { ...p, songs: [...p.songs, song] };
          }
          return p;
      }));
  };

  const handleRemoveFromPlaylist = (songId: string, playlistId: string) => {
       setPlaylists(playlists.map(p => {
          if (p.id === playlistId) {
              return { ...p, songs: p.songs.filter(s => s.id !== songId) };
          }
          return p;
      }));
  };

  // Song Upload
  const handleUploadSong = (file: File) => {
      const audioUrl = URL.createObjectURL(file);
      const newSong: Song = {
          id: `u-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, ""),
          artist: 'Unknown Artist',
          album: 'Uploads',
          coverUrl: 'https://picsum.photos/300/300?blur',
          audioUrl,
          duration: 0, // Duration detection requires loading metadata, tricky in sync flow, skipping for now
          genre: 'Custom'
      };
      setLibrary([...library, newSong]);
      // Optional: switch to library view
      setCurrentView(ViewMode.LIBRARY);
      alert(`Uploaded "${newSong.title}" to your library!`);
  };

  // Render Helpers
  const renderSongRow = (song: Song, index: number, playlistId?: string) => (
      <div key={song.id} className="group grid grid-cols-[16px_4fr_3fr_2fr_auto] gap-4 px-4 py-2 hover:bg-white/10 rounded-md items-center text-sm text-zinc-400 transition-colors">
          <div className="flex justify-center items-center">
              {currentSong?.id === song.id && isPlaying ? (
                 <img src="https://open.spotifycdn.com/cdn/images/equaliser-animated-green.f93a2ef4.gif" className="h-4" alt="playing"/>
              ) : (
                  <span className="group-hover:hidden">{index + 1}</span>
              )}
              <button onClick={() => playSong(song)} className="hidden group-hover:block text-white">
                  <Play size={12} fill="currentColor" />
              </button>
          </div>
          <div className="flex items-center gap-3 overflow-hidden">
              <img src={song.coverUrl} className="w-10 h-10 rounded" alt={song.title}/>
              <div className="flex flex-col truncate">
                  <span className={`font-medium truncate ${currentSong?.id === song.id ? 'text-green-500' : 'text-white'}`}>{song.title}</span>
                  <span className="text-xs truncate">{song.artist}</span>
              </div>
          </div>
          <span className="truncate hidden md:block">{song.album}</span>
          <span className="hidden md:block">
              {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
          </span>
          <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100">
             {/* Add to Playlist Dropdown (Simplified) */}
             <div className="relative group/add">
                 <button title="Add to Playlist" className="hover:text-white"><Plus size={16}/></button>
                 <div className="absolute right-0 mt-2 w-48 bg-zinc-800 rounded shadow-xl z-50 hidden group-hover/add:block p-1">
                     <div className="text-xs font-bold px-2 py-1 text-zinc-500">Add to:</div>
                     {playlists.map(p => (
                         <button 
                            key={p.id}
                            onClick={(e) => { e.stopPropagation(); handleAddToPlaylist(song, p.id); }}
                            className="w-full text-left px-2 py-1.5 hover:bg-zinc-700 text-white rounded text-xs truncate"
                         >
                            {p.name}
                         </button>
                     ))}
                 </div>
             </div>
             
             {playlistId && (
                 <button onClick={() => handleRemoveFromPlaylist(song.id, playlistId)} className="hover:text-red-500" title="Remove from playlist">
                     <Trash2 size={16}/>
                 </button>
             )}
          </div>
      </div>
  );

  const selectedPlaylist = playlists.find(p => p.id === selectedPlaylistId);

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onViewChange={(view) => {
            setCurrentView(view);
            setSelectedPlaylistId(undefined);
            if (view === ViewMode.AI_DJ) setShowAIChat(true);
            else setShowAIChat(false);
        }}
        playlists={playlists}
        onCreatePlaylist={handleCreatePlaylist}
        onSelectPlaylist={(id) => {
            setSelectedPlaylistId(id);
            setCurrentView(ViewMode.PLAYLIST);
        }}
        selectedPlaylistId={selectedPlaylistId}
        onUploadSong={handleUploadSong}
      />

      <div className="flex-1 relative flex flex-col h-full bg-zinc-900">
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto pb-[100px] bg-gradient-to-b from-zinc-800 to-black">
          
          {/* VISUALIZER OVERLAY */}
          {showVisualizer && (
            <div className="absolute inset-0 z-50 bg-black flex items-center justify-center">
                 <Visualizer 
                    analyser={analyserRef.current} 
                    isPlaying={isPlaying}
                    settings={visualizerSettings}
                    onSettingsChange={setVisualizerSettings}
                    onClose={() => setShowVisualizer(false)}
                    songTitle={currentSong?.title}
                    songArtist={currentSong?.artist}
                 />
            </div>
          )}

          {currentView === ViewMode.HOME && (
            <div className="p-8">
              <h1 className="text-3xl font-bold mb-6">Good Evening</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {playlists.map(playlist => (
                  <div 
                    key={playlist.id} 
                    onClick={() => { setSelectedPlaylistId(playlist.id); setCurrentView(ViewMode.PLAYLIST); }}
                    className="bg-zinc-800/50 hover:bg-zinc-700 transition-colors group rounded overflow-hidden flex items-center cursor-pointer"
                  >
                    <img src={playlist.coverUrl} alt={playlist.name} className="w-20 h-20 shadow-lg object-cover" />
                    <span className="font-bold px-4">{playlist.name}</span>
                    <div className="ml-auto mr-4 opacity-0 group-hover:opacity-100 transition-opacity bg-green-500 rounded-full p-3 shadow-lg">
                       <Play fill="black" className="text-black translate-x-0.5" size={20} />
                    </div>
                  </div>
                ))}
              </div>

              <h2 className="text-2xl font-bold mb-6">Made for You</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {library.slice(0, 5).map(song => (
                  <div 
                    key={song.id} 
                    onClick={() => playSong(song)}
                    className="bg-zinc-900 p-4 rounded-lg hover:bg-zinc-800 transition-colors group cursor-pointer"
                  >
                    <div className="relative mb-4">
                        <img src={song.coverUrl} alt={song.title} className="w-full aspect-square object-cover rounded shadow-lg" />
                        <div className={`absolute bottom-2 right-2 bg-green-500 rounded-full p-3 shadow-lg transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 ${currentSong?.id === song.id && isPlaying ? 'opacity-100 translate-y-0' : ''}`}>
                             {currentSong?.id === song.id && isPlaying ? <div className="w-5 h-5 bg-black rounded-sm animate-pulse"/> : <Play fill="black" className="text-black translate-x-0.5" size={20} />}
                        </div>
                    </div>
                    <h3 className="font-bold truncate text-white mb-1">{song.title}</h3>
                    <p className="text-sm text-zinc-400 truncate">{song.artist}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView === ViewMode.LIBRARY && (
            <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 bg-gradient-to-br from-purple-700 to-blue-500 rounded shadow-lg">
                        <Music className="w-8 h-8 text-white"/>
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-white">Your Library</h2>
                        <p className="text-zinc-400 text-sm">{library.length} songs</p>
                    </div>
                </div>
                
                <div className="sticky top-0 bg-[#121212] z-10 grid grid-cols-[16px_4fr_3fr_2fr_auto] gap-4 px-4 py-2 border-b border-zinc-800 text-zinc-400 text-sm uppercase font-medium mb-4">
                    <span className="text-center">#</span>
                    <span>Title</span>
                    <span className="hidden md:block">Album</span>
                    <span className="hidden md:block">Duration</span>
                    <span><Clock size={16}/></span>
                </div>

                <div className="space-y-1">
                   {library.map((song, i) => renderSongRow(song, i))}
                </div>
            </div>
          )}

          {currentView === ViewMode.PLAYLIST && selectedPlaylist && (
             <div className="flex flex-col h-full">
                {/* Playlist Header */}
                <div className="flex items-end gap-6 p-8 bg-gradient-to-b from-indigo-900/50 to-zinc-900">
                    <img src={selectedPlaylist.coverUrl} alt={selectedPlaylist.name} className="w-52 h-52 shadow-2xl rounded object-cover" />
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-bold uppercase text-white">Playlist</span>
                        <h1 className="text-6xl font-black text-white">{selectedPlaylist.name}</h1>
                        <p className="text-zinc-300 mt-2 text-sm">{selectedPlaylist.description}</p>
                        <div className="flex items-center gap-4 mt-4">
                             <button className="bg-green-500 rounded-full p-4 hover:scale-105 transition-transform" onClick={() => selectedPlaylist.songs.length > 0 && playSong(selectedPlaylist.songs[0])}>
                                 <Play fill="black" className="text-black translate-x-0.5" size={24}/>
                             </button>
                             <button onClick={() => handleDeletePlaylist(selectedPlaylist.id)} className="text-zinc-400 hover:text-white font-bold text-sm">
                                 DELETE
                             </button>
                        </div>
                    </div>
                </div>
                
                <div className="p-8 bg-black/20 flex-1">
                     {selectedPlaylist.songs.length === 0 ? (
                         <div className="text-zinc-500 text-center py-10">
                             <p>This playlist is empty.</p>
                             <p className="text-sm">Go to Library to add songs.</p>
                         </div>
                     ) : (
                        <div className="space-y-1">
                             <div className="grid grid-cols-[16px_4fr_3fr_2fr_auto] gap-4 px-4 py-2 border-b border-zinc-800 text-zinc-400 text-sm uppercase font-medium mb-4">
                                <span className="text-center">#</span>
                                <span>Title</span>
                                <span className="hidden md:block">Album</span>
                                <span className="hidden md:block">Duration</span>
                                <span><Clock size={16}/></span>
                             </div>
                             {selectedPlaylist.songs.map((song, i) => renderSongRow(song, i, selectedPlaylist.id))}
                        </div>
                     )}
                </div>
             </div>
          )}

        </main>
        
        {/* AI Chat Overlay */}
        {showAIChat && (
           <AIChat currentSong={currentSong} onClose={() => setShowAIChat(false)} />
        )}

        {/* Player Component */}
        <Player 
          currentSong={currentSong}
          isPlaying={isPlaying}
          onPlayPause={togglePlay}
          onNext={handleNext}
          onPrev={handlePrev}
          onTimeUpdate={(t) => setCurrentTime(t)}
          duration={duration}
          currentTime={currentTime}
          audioRef={audioRef}
          toggleVisualizer={toggleVisualizerView}
          showVisualizer={showVisualizer}
        />
        
        <audio 
            ref={audioRef}
            src={currentSong?.audioUrl}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleNext}
            crossOrigin="anonymous" 
        />
      </div>
    </div>
  );
};

export default App;