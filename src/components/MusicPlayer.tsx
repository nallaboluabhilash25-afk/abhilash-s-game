import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { TRACKS } from '../constants';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // Handle play restrictions on mount
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleEnded = () => {
    skipForward();
  };

  return (
    <footer className="col-span-full bg-surface border-t border-[#333] flex items-center px-8 gap-10 z-10 w-full h-full relative">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Track Info (Replacing Sidebar Playlist conceptually) */}
      <div className="flex items-center gap-3 w-64">
        <div className="w-10 h-10 rounded relative overflow-hidden bg-gradient-to-tr from-neon-pink to-neon-blue">
          <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover mix-blend-overlay opacity-80" />
        </div>
        <div className="flex flex-col">
          <span className="text-[14px] mb-0.5">{currentTrack.title}</span>
          <span className="text-[11px] text-text-dim uppercase tracking-wider">{currentTrack.artist}</span>
        </div>
      </div>

      {/* Player Controls */}
      <div className="flex items-center gap-6">
        <button 
          onClick={skipBackward}
          className="w-10 h-10 rounded-full border border-text-dim flex items-center justify-center cursor-pointer text-white hover:border-white transition-colors"
        >
          <SkipBack size={18} />
        </button>
        <button 
          onClick={togglePlay}
          className="w-[50px] h-[50px] rounded-full border border-neon-green flex items-center justify-center cursor-pointer text-neon-green shadow-[0_0_10px_rgba(57,255,20,0.2)] hover:bg-[rgba(57,255,20,0.1)] transition-colors"
        >
          {isPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-1" />}
        </button>
        <button 
          onClick={skipForward}
          className="w-10 h-10 rounded-full border border-text-dim flex items-center justify-center cursor-pointer text-white hover:border-white transition-colors"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Progress */}
      <div className="flex-grow flex items-center gap-4">
        <span className="text-[11px] text-text-dim w-10 text-right">
          {audioRef.current ? Math.floor(audioRef.current.currentTime / 60) + ':' + Math.floor(audioRef.current.currentTime % 60).toString().padStart(2, '0') : '0:00'}
        </span>
        <div className="h-1 bg-[#333] flex-grow rounded-sm relative">
          <div 
            className="h-full bg-neon-blue shadow-[0_0_10px_var(--color-neon-blue)] rounded-sm"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[11px] text-text-dim w-10">
          {audioRef.current && !isNaN(audioRef.current.duration) ? Math.floor(audioRef.current.duration / 60) + ':' + Math.floor(audioRef.current.duration % 60).toString().padStart(2, '0') : '0:00'}
        </span>
      </div>

      {/* Visualizer (Mock) & Mute */}
      <div className="flex items-end gap-[3px] h-[30px] ml-4 overflow-hidden relative">
        <button 
          onClick={toggleMute}
          className="absolute inset-0 z-10 opacity-0 cursor-pointer w-full h-full"
        />
        {isMuted ? (
          <div className="flex items-center h-full text-text-dim">
            <VolumeX size={20} />
          </div>
        ) : (
          <>
            {[15, 25, 10, 20, 28, 18, 22, 12].map((height, i) => (
              <div 
                key={i} 
                className={`w-1 bg-neon-green rounded-t-sm ${isPlaying ? 'animate-pulse' : 'opacity-50'}`} 
                style={{ height: `${isPlaying ? height : height * 0.3}px` }} 
              />
            ))}
          </>
        )}
      </div>

    </footer>
  );
}
