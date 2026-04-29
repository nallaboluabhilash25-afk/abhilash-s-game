import { useState, useEffect, useCallback, useRef } from 'react';
import { GRID_SIZE, INITIAL_SPEED } from '../constants';
import { motion } from 'motion/react';

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  
  const directionRef = useRef(INITIAL_DIRECTION);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOnSnake = true;
    while (isOnSnake) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent screen scrolling when using arrow keys or space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(prev => !prev);
        return;
      }

      const { x, y } = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const interval = setInterval(moveSnake, speed);
    
    return () => clearInterval(interval);
  }, [direction, food, gameOver, isPaused, score, onScoreChange, generateFood]);

  // Utility to determine if a cell is snake or food
  const getCellType = (x: number, y: number) => {
    if (food.x === x && food.y === y) return 'food';
    const isHead = snake[0].x === x && snake[0].y === y;
    if (isHead) return 'snake-head';
    if (snake.some(segment => segment.x === x && segment.y === y)) return 'snake-body';
    return 'empty';
  };

  return (
    <div className="relative">
      
      {/* Game Board grid */}
      <div 
        className="grid border-4 border-neon-pink shadow-[0_0_30px_rgba(255,0,255,0.15)] bg-[rgba(0,0,0,0.8)] relative"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 20px)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 20px)`
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
          const x = index % GRID_SIZE;
          const y = Math.floor(index / GRID_SIZE);
          const type = getCellType(x, y);

          let cellClass = "";
          if (type === 'snake-head') {
            cellClass = "bg-neon-green shadow-[0_0_10px_var(--color-neon-green)] rounded-[2px] z-10";
          } else if (type === 'snake-body') {
            cellClass = "bg-neon-green opacity-60 rounded-[2px] z-10";
          } else if (type === 'food') {
            cellClass = "bg-neon-pink shadow-[0_0_15px_var(--color-neon-pink)] rounded-full z-10 animate-pulse";
          }

          return (
            <div 
              key={index}
              className={`w-[20px] h-[20px] ${cellClass}`}
            />
          );
        })}

        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <h2 className="text-4xl font-bold mb-2 text-neon-pink" style={{ textShadow: '0 0 10px var(--color-neon-pink)' }}>SYSTEM FAILURE</h2>
            <p className="text-neon-blue text-xl font-mono mb-6" style={{ textShadow: '0 0 5px var(--color-neon-blue)' }}>FINAL SCORE: {score}</p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 bg-[rgba(0,255,255,0.1)] border border-neon-blue text-neon-blue rounded hover:bg-[rgba(0,255,255,0.2)] transition-colors shadow-[0_0_15px_rgba(0,255,255,0.4)] font-mono tracking-widest cursor-pointer"
            >
              REBOOT_
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-20">
            <h2 className="text-3xl font-bold mb-2 text-neon-blue tracking-widest animate-pulse" style={{ textShadow: '0 0 10px var(--color-neon-blue)' }}>PAUSED</h2>
            <p className="text-text-dim font-mono text-sm uppercase tracking-widest">PRESS SPACE TO RESUME</p>
          </div>
        )}
      </div>

    </div>
  );
}
