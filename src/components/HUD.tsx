import type { Difficulty } from '@/types/game';

interface HUDProps {
  level: number;
  difficulty: Difficulty;
  lives: number;
  shakeHeart: boolean;
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Easy: '#66BB6A',
  Medium: '#FFB74D',
  Hard: '#EF5350',
};

export function HUD({ level, difficulty, lives, shakeHeart }: HUDProps) {
  return (
    <div className="flex items-center justify-between w-full max-w-md px-4 py-3">
      {/* Level Info */}
      <div className="flex flex-col items-start">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8D6E63' }}>
          Level {level}
        </span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span 
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ 
              backgroundColor: DIFFICULTY_COLORS[difficulty] + '25',
              color: DIFFICULTY_COLORS[difficulty],
            }}
          >
            {difficulty}
          </span>
        </div>
      </div>

      {/* Title */}
      <h1 
        className="text-lg font-bold tracking-tight hidden sm:block"
        style={{ color: '#4E342E' }}
      >
        Woofdoku
      </h1>

      {/* Hearts */}
      <div className="flex items-center gap-1">
        {Array.from({ length: 3 }, (_, i) => (
          <img
            key={i}
            src={i < lives ? '/assets/heart_full.png' : '/assets/heart_empty.png'}
            alt={i < lives ? 'Life' : 'Lost life'}
            className={`transition-transform duration-300 ${shakeHeart && i === lives ? 'animate-shake' : ''}`}
            style={{ width: 24, height: 24 }}
            draggable={false}
          />
        ))}
      </div>
    </div>
  );
}
