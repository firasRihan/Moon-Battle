import { Play, HelpCircle } from 'lucide-react';

interface MainMenuProps {
  maxLevel: number;
  onPlay: () => void;
  onHowToPlay: () => void;
}

export function MainMenu({ maxLevel, onPlay, onHowToPlay }: MainMenuProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4" style={{ backgroundColor: '#FFF8F0' }}>
      {/* Title */}
      <div className="flex flex-col items-center mb-10">
        <img 
          src="/assets/dog_face.png" 
          alt="Woofdoku" 
          className="w-24 h-24 mb-4 drop-shadow-lg animate-bounce-slow"
          draggable={false}
        />
        <h1 
          className="text-5xl font-bold tracking-tight mb-2"
          style={{ color: '#4E342E', fontFamily: 'Nunito, sans-serif' }}
        >
          Woofdoku
        </h1>
        <p className="text-sm font-medium" style={{ color: '#8D6E63' }}>
          A logic puzzle with dogs
        </p>
      </div>

      {/* Progress */}
      {maxLevel > 1 && (
        <div 
          className="mb-6 px-4 py-2 rounded-full text-sm font-medium"
          style={{ backgroundColor: '#F2EBE3', color: '#8D6E63' }}
        >
          Highest Level Reached: {maxLevel}
        </div>
      )}

      {/* Buttons */}
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={onPlay}
          className="flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl text-white font-semibold text-lg shadow-md transition-all duration-200 hover:shadow-lg hover:translate-y-[-2px] active:translate-y-[1px] active:shadow-sm"
          style={{ backgroundColor: '#FFB74D' }}
        >
          <Play className="w-5 h-5" fill="white" />
          Play
        </button>
        
        <button
          onClick={onHowToPlay}
          className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
          style={{ backgroundColor: '#F2EBE3', color: '#4E342E' }}
        >
          <HelpCircle className="w-5 h-5" />
          How to Play
        </button>
      </div>

      {/* Footer */}
      <p className="mt-8 text-xs" style={{ color: '#BCAAA4' }}>
        One click = X mark &bull; Double click = Place dog
      </p>
    </div>
  );
}
