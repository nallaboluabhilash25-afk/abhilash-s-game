import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div 
      className="h-screen w-screen bg-bg-black text-white font-mono overflow-hidden grid"
      style={{ gridTemplateRows: '80px 1fr 100px', gridTemplateColumns: '1fr' }}
    >
      
      {/* Header */}
      <header className="bg-surface flex items-center justify-between px-8 border-b-2 border-neon-blue shadow-[0_0_15px_rgba(0,255,255,0.2)] z-10">
        <div className="text-neon-blue text-2xl font-bold uppercase tracking-[4px]">
          CYBER_AUDIO_V1
        </div>
        
        <div className="bg-[rgba(0,255,255,0.1)] px-5 py-2.5 border border-neon-blue rounded flex items-center gap-4">
          <span className="text-text-dim text-xs uppercase tracking-widest">High Score</span>
          <span 
            className="text-2xl text-neon-pink font-bold" 
            style={{ textShadow: '0 0 10px var(--color-neon-pink)' }}
          >
            1240
          </span>
          <div className="w-px h-[30px] bg-[#444]"></div>
          <span className="text-text-dim text-xs uppercase tracking-widest">Current</span>
          <span 
            className="text-2xl text-neon-green font-bold" 
            style={{ textShadow: '0 0 10px var(--color-neon-green)' }}
          >
            {score.toString().padStart(4, '0')}
          </span>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="bg-[radial-gradient(circle_at_center,#1a1a1a_0%,#050505_100%)] flex flex-col items-center justify-center relative z-0">
        <p className="absolute top-4 text-text-dim font-mono text-sm tracking-[2px] uppercase">
          USE [W A S D] OR ARROW KEYS. [SPACE] TO PAUSE.
        </p>
        
        <SnakeGame onScoreChange={setScore} />

        <div className="absolute bottom-5 right-5 text-neon-blue text-[10px] uppercase opacity-60">
          SYSTEM_MODE: GAME_ACTIVE // AUDIO_STREAM: SYNC
        </div>
      </main>

      {/* Persistent Audio Player Footer */}
      <MusicPlayer />
      
    </div>
  );
}
