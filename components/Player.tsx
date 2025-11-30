import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Mic2 } from 'lucide-react';
import { Song } from '../types';

interface PlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onTimeUpdate: (currentTime: number) => void;
  duration: number;
  currentTime: number;
  audioRef: React.RefObject<HTMLAudioElement>;
  toggleVisualizer: () => void;
  showVisualizer: boolean;
}

const formatTime = (seconds: number) => {
  if (!seconds) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Player: React.FC<PlayerProps> = ({
  currentSong,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onTimeUpdate,
  duration,
  currentTime,
  audioRef,
  toggleVisualizer,
  showVisualizer
}) => {
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume, audioRef]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
    onTimeUpdate(time);
  };

  if (!currentSong) return null;

  return (
    <div className="h-[90px] bg-zinc-900 border-t border-zinc-800 px-4 flex items-center justify-between fixed bottom-0 w-full z-50">
      
      {/* Song Info */}
      <div className="flex items-center gap-4 w-[30%] min-w-[180px]">
        <img 
            src={currentSong.coverUrl} 
            alt={currentSong.title} 
            className={`w-14 h-14 rounded shadow-lg ${isPlaying ? 'animate-pulse' : ''}`}
        />
        <div className="flex flex-col overflow-hidden">
          <span className="text-white text-sm font-medium hover:underline cursor-pointer truncate">{currentSong.title}</span>
          <span className="text-zinc-400 text-xs hover:underline cursor-pointer truncate">{currentSong.artist}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center max-w-[45%] w-full gap-2">
        <div className="flex items-center gap-6">
          <button className="text-zinc-400 hover:text-white transition-colors"><Shuffle size={16} /></button>
          <button onClick={onPrev} className="text-zinc-400 hover:text-white transition-colors"><SkipBack size={20} fill="currentColor" /></button>
          
          <button 
            onClick={onPlayPause}
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? <Pause size={20} fill="black" className="text-black" /> : <Play size={20} fill="black" className="text-black ml-1" />}
          </button>

          <button onClick={onNext} className="text-zinc-400 hover:text-white transition-colors"><SkipForward size={20} fill="currentColor" /></button>
          <button className="text-zinc-400 hover:text-white transition-colors"><Repeat size={16} /></button>
        </div>
        
        <div className="flex items-center gap-2 w-full text-xs text-zinc-400 font-mono">
          <span>{formatTime(currentTime)}</span>
          <div className="relative w-full group">
             <input 
                type="range" 
                min={0} 
                max={duration || 100} 
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:invisible group-hover:[&::-webkit-slider-thumb]:visible"
              />
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Extra */}
      <div className="flex items-center justify-end gap-3 w-[30%] min-w-[180px]">
        <button 
            onClick={toggleVisualizer} 
            className={`transition-colors flex items-center gap-2 text-xs font-bold border px-2 py-1 rounded ${showVisualizer ? 'text-green-500 border-green-500' : 'text-zinc-400 border-zinc-600 hover:text-white'}`}
        >
            <Mic2 size={16} />
            VISUALS
        </button>
        <Volume2 size={20} className="text-zinc-400" />
        <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-24 h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
        />
      </div>

    </div>
  );
};

export default Player;
