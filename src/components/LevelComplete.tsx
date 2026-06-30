import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface LevelCompleteProps {
  level: number;
  difficulty: string;
  onNext: () => void;
  onButtonSound: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
}

export function LevelComplete({
  level,
  difficulty,
  onNext,
  onButtonSound,
}: LevelCompleteProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Generate confetti particles
    const newParticles: Particle[] = [];
    const colors = [
      "#66BB6A",
      "#FFB74D",
      "#4FC3F7",
      "#F06292",
      "#FFCCBC",
      "#C5CAE9",
    ];

    for (let i = 0; i < 50; i++) {
      newParticles.push({
        id: i,
        x: 50 + (Math.random() - 0.5) * 20,
        y: 40 + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 10 - 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 6,
        rotation: Math.random() * 360,
      });
    }

    setParticles(newParticles);

    // Auto-advance after 2.5 seconds
    const timer = setTimeout(() => {
      onNext();
    }, 1000000);

    return () => clearTimeout(timer);
  }, [onNext]);

  useEffect(() => {
    if (!particles.length) return;

    const interval = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx * 0.5,
            y: p.y + p.vy * 0.5,
            vy: p.vy + 0.3, // gravity
            rotation: p.rotation + 5,
          }))
          .filter((p) => p.y < 120),
      );
    }, 30);

    return () => clearInterval(interval);
  }, [particles.length]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
    >
      {/* Confetti */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="fixed pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            transform: `rotate(${p.rotation}deg)`,
            opacity: 0.8,
            zIndex: 60,
          }}
        />
      ))}

      <div
        className="relative flex justify-center w-full max-w-sm rounded-2xl p-6 shadow-xl text-center z-50"
        style={{ backgroundColor: "#FFF8F0" }}
      >
        <div className=" ">
          {/* Moon crest icon */}
          <div className="w-100">
            <img
              src={"/assets/moon.svg"}
              alt="Moon Battle"
              className="mb-4 h-20 w-20 drop-shadow-lg m-auto"
              draggable={false}
            />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold mb-1" style={{ color: "#66BB6A" }}>
            Puzzle Solved!
          </h2>
          <p className="text-sm mb-4" style={{ color: "#8D6E63" }}>
            Level {level} ({difficulty}) completed!
          </p>

          {/* Next button */}
          <button
            onClick={() => {
              onButtonSound();
              onNext();
            }}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
            style={{ backgroundColor: "#66BB6A" }}
          >
            Next Level
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
