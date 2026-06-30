import { RotateCcw, Home } from "lucide-react";

interface GameOverProps {
  level: number;
  onRetry: () => void;
  onMenu: () => void;
  onButtonSound: () => void;
}

export function GameOver({
  level,
  onRetry,
  onMenu,
  onButtonSound,
}: GameOverProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6 shadow-xl text-center"
        style={{ backgroundColor: "#FFF8F0" }}
      >
        {/* Icon */}
        <img
          src="/assets/heart_empty.png"
          alt="Game Over"
          className="w-16 h-16 mx-auto mb-3"
          draggable={false}
        />

        {/* Title */}
        <h2 className="text-2xl font-bold mb-1" style={{ color: "#4E342E" }}>
          Game Over
        </h2>
        <p className="text-sm mb-5" style={{ color: "#8D6E63" }}>
          The moon crests lost their way on Level {level}!
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              onButtonSound();
              onRetry();
            }}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
            style={{ backgroundColor: "#FFB74D" }}
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>

          <button
            onClick={() => {
              onButtonSound();
              onMenu();
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
            style={{ backgroundColor: "#F2EBE3", color: "#4E342E" }}
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
