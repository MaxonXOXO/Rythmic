import React, { useEffect, useRef, useState } from 'react';
import { VisualizerSettings, VisualizerMode } from '../types';
import { Settings, X } from 'lucide-react';

interface VisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  settings: VisualizerSettings;
  onSettingsChange: (settings: VisualizerSettings) => void;
  onClose: () => void;
  songTitle?: string;
  songArtist?: string;
}

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;

  constructor(w: number, h: number, color: string) {
    this.x = w / 2;
    this.y = h / 2;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2 + 1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.size = Math.random() * 3 + 1;
    this.color = color;
    this.life = 1.0;
  }

  update(speedMod: number) {
    this.x += this.vx * speedMod;
    this.y += this.vy * speedMod;
    this.life -= 0.01 * speedMod;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

const Visualizer: React.FC<VisualizerProps> = ({ 
  analyser, 
  isPlaying, 
  settings, 
  onSettingsChange,
  onClose,
  songTitle,
  songArtist
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Fix: Initialize useRef with 0 as it expects an argument for type number
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // Handle resize
      if (canvas.width !== canvas.parentElement?.clientWidth || canvas.height !== canvas.parentElement?.clientHeight) {
         canvas.width = canvas.parentElement?.clientWidth || 800;
         canvas.height = canvas.parentElement?.clientHeight || 600;
      }

      const width = canvas.width;
      const height = canvas.height;

      // Clear with fade effect for trails if desired, or hard clear
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      if (!analyser && !isPlaying) {
        animationRef.current = requestAnimationFrame(render);
        return;
      }

      let dataArray: Uint8Array;
      const bufferLength = analyser ? analyser.frequencyBinCount : 128;
      
      if (settings.mode === 'WAVEFORM') {
        dataArray = new Uint8Array(analyser ? analyser.fftSize : 2048);
        if (analyser) analyser.getByteTimeDomainData(dataArray);
        else dataArray.fill(128); // Silence center
      } else {
        dataArray = new Uint8Array(bufferLength);
        if (analyser) analyser.getByteFrequencyData(dataArray);
      }

      // Simulated data fallback if playing but no audio context (CORS)
      if (isPlaying && (!analyser || dataArray[0] === 0) && settings.mode !== 'WAVEFORM') {
         for(let i=0; i<bufferLength; i++) {
             dataArray[i] = Math.max(0, Math.sin(Date.now()/200 + i/10) * 100 + 50);
         }
      }

      ctx.lineWidth = 2;
      ctx.strokeStyle = settings.color;
      ctx.fillStyle = settings.color;

      if (settings.mode === 'SPECTRUM') {
        const barWidth = (width / bufferLength) * 2.5;
        let x = 0;
        
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 255;
          const barHeight = v * height * settings.sensitivity;

          // Mirror effect
          ctx.fillRect(width/2 + x, height/2 - barHeight/2, barWidth, barHeight);
          ctx.fillRect(width/2 - x, height/2 - barHeight/2, barWidth, barHeight);

          x += barWidth + 1;
        }
      } 
      else if (settings.mode === 'WAVEFORM') {
        ctx.beginPath();
        const sliceWidth = width / dataArray.length;
        let x = 0;

        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] / 128.0) * settings.sensitivity; // 128 is zero-crossing
          const y = (v * height) / 2; // Center it better
          
          // Adjust for sensitivity being a multiplier on amplitude
          const centeredY = height / 2 + (y - height/2); 

          if (i === 0) ctx.moveTo(x, centeredY);
          else ctx.lineTo(x, centeredY);

          x += sliceWidth;
        }
        ctx.lineTo(width, height / 2);
        ctx.stroke();
      } 
      else if (settings.mode === 'PARTICLES') {
        // Calculate bass intensity for particle spawn
        let bass = 0;
        const bassLimit = Math.floor(bufferLength * 0.1);
        for(let i=0; i<bassLimit; i++) bass += dataArray[i];
        bass /= bassLimit;

        // Draw central pulsing circle
        const radius = (bass / 255) * 100 * settings.sensitivity + 20;
        ctx.beginPath();
        ctx.arc(width/2, height/2, radius, 0, Math.PI * 2);
        ctx.fill();

        // Spawn particles on beat
        if (bass > 200 * (1/settings.sensitivity)) {
             for(let i=0; i<2; i++) particlesRef.current.push(new Particle(width, height, settings.color));
        }

        // Update and draw particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const p = particlesRef.current[i];
          p.update(settings.speed);
          p.draw(ctx);
          if (p.life <= 0) particlesRef.current.splice(i, 1);
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [analyser, isPlaying, settings]);

  return (
    <div className="relative w-full h-full bg-black group">
      {/* Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Overlay Info */}
      <div className="absolute top-8 left-8 z-10 pointer-events-none">
          <h2 className="text-4xl font-bold text-white drop-shadow-lg mb-2">{songTitle}</h2>
          <p className="text-2xl text-zinc-300 drop-shadow-md">{songArtist}</p>
      </div>

      {/* Controls Toggle */}
      <button 
        onClick={() => setShowControls(!showControls)}
        className="absolute bottom-8 right-8 z-20 bg-zinc-800/80 p-3 rounded-full hover:bg-zinc-700 text-white transition-all backdrop-blur-sm"
      >
         <Settings size={24} />
      </button>

      {/* Close Button */}
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 z-20 bg-zinc-800/80 p-3 rounded-full hover:bg-red-500/80 text-white transition-all backdrop-blur-sm"
      >
         <X size={24} />
      </button>

      {/* Controls Panel */}
      {showControls && (
        <div className="absolute bottom-24 right-8 z-20 bg-zinc-900/90 backdrop-blur-md p-6 rounded-xl border border-zinc-700 w-80 shadow-2xl">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <Settings size={16} /> Visualizer Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-zinc-400 uppercase font-bold mb-2 block">Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {(['SPECTRUM', 'WAVEFORM', 'PARTICLES'] as VisualizerMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => onSettingsChange({...settings, mode: m})}
                    className={`text-xs py-2 px-1 rounded font-medium transition-colors ${settings.mode === m ? 'bg-green-500 text-black' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
                  >
                    {m.charAt(0) + m.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 uppercase font-bold mb-2 block">Color</label>
              <div className="flex gap-2">
                {['#22c55e', '#a855f7', '#3b82f6', '#ef4444', '#f59e0b', '#ec4899'].map(c => (
                  <button
                    key={c}
                    onClick={() => onSettingsChange({...settings, color: c})}
                    className={`w-6 h-6 rounded-full border-2 ${settings.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input 
                  type="color" 
                  value={settings.color}
                  onChange={(e) => onSettingsChange({...settings, color: e.target.value})}
                  className="w-6 h-6 rounded overflow-hidden p-0 border-0"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 uppercase font-bold mb-1 block flex justify-between">
                <span>Sensitivity</span>
                <span>{Math.round(settings.sensitivity * 100)}%</span>
              </label>
              <input 
                type="range" min="0.5" max="3" step="0.1"
                value={settings.sensitivity}
                onChange={(e) => onSettingsChange({...settings, sensitivity: parseFloat(e.target.value)})}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 uppercase font-bold mb-1 block flex justify-between">
                <span>Speed</span>
                <span>{Math.round(settings.speed * 100)}%</span>
              </label>
              <input 
                type="range" min="0.1" max="3" step="0.1"
                value={settings.speed}
                onChange={(e) => onSettingsChange({...settings, speed: parseFloat(e.target.value)})}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Visualizer;