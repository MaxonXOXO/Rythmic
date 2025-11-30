import React, { useRef } from 'react';
import { Home, Library, PlusSquare, Heart, Music2, Radio, Upload } from 'lucide-react';
import { ViewMode, Playlist } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  playlists: Playlist[];
  onCreatePlaylist: () => void;
  onSelectPlaylist: (id: string) => void;
  selectedPlaylistId?: string;
  onUploadSong: (file: File) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  onViewChange, 
  playlists, 
  onCreatePlaylist, 
  onSelectPlaylist,
  selectedPlaylistId,
  onUploadSong
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadSong(e.target.files[0]);
    }
    // Reset value so same file can be selected again if needed
    if (e.target.value) e.target.value = '';
  };

  return (
    <div className="w-64 bg-black flex flex-col h-full text-zinc-400">
      <div className="p-6">
        <div className="flex items-center gap-2 text-white mb-8 cursor-pointer" onClick={() => onViewChange(ViewMode.HOME)}>
            <Music2 className="w-8 h-8 text-green-500" />
            <span className="text-xl font-bold tracking-tight">Gemini Vibe</span>
        </div>
        
        <nav className="space-y-4">
          <button 
            onClick={() => onViewChange(ViewMode.HOME)}
            className={`flex items-center gap-4 w-full transition-colors ${currentView === ViewMode.HOME ? 'text-white' : 'hover:text-white'}`}
          >
            <Home size={24} />
            <span className="font-semibold">Home</span>
          </button>
          
          <button 
            onClick={() => onViewChange(ViewMode.LIBRARY)}
            className={`flex items-center gap-4 w-full transition-colors ${currentView === ViewMode.LIBRARY ? 'text-white' : 'hover:text-white'}`}
          >
            <Library size={24} />
            <span className="font-semibold">Your Library</span>
          </button>
        </nav>
      </div>

      <div className="mt-2 px-6">
        <div className="space-y-4">
            <button 
                onClick={onCreatePlaylist}
                className="flex items-center gap-4 hover:text-white transition-colors w-full"
            >
                <div className="bg-zinc-300 rounded-sm p-1">
                    <PlusSquare className="text-zinc-800" size={16} fill="currentColor"/>
                </div>
                <span className="font-semibold">Create Playlist</span>
            </button>
            <button className="flex items-center gap-4 hover:text-white transition-colors">
                <div className="bg-gradient-to-br from-indigo-700 to-indigo-300 rounded-sm p-1 opacity-70">
                    <Heart className="text-white" size={16} fill="currentColor"/>
                </div>
                <span className="font-semibold">Liked Songs</span>
            </button>
            
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-4 hover:text-white transition-colors w-full"
            >
                <div className="bg-zinc-800 rounded-sm p-1 border border-zinc-700">
                    <Upload className="text-zinc-400" size={16} />
                </div>
                <span className="font-semibold">Upload Song</span>
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="audio/*"
                onChange={handleFileChange}
            />
        </div>
      </div>

      <div className="border-t border-zinc-800 mx-6 my-4"></div>

      <div className="flex-1 overflow-y-auto px-6">
        <ul className="space-y-3">
          {playlists.map(pl => (
             <li 
                key={pl.id} 
                onClick={() => onSelectPlaylist(pl.id)}
                className={`cursor-pointer truncate text-sm hover:text-white transition-colors ${currentView === ViewMode.PLAYLIST && selectedPlaylistId === pl.id ? 'text-green-500' : ''}`}
             >
                 {pl.name}
             </li>
          ))}
        </ul>
      </div>
      
      <div className="p-4 bg-zinc-900 m-2 rounded-lg">
         <button onClick={() => onViewChange(ViewMode.AI_DJ)} className="flex items-center gap-2 text-sm text-purple-400 font-bold hover:text-purple-300 w-full">
            <Radio size={16} />
            <span>Open AI DJ</span>
         </button>
      </div>
    </div>
  );
};

export default Sidebar;