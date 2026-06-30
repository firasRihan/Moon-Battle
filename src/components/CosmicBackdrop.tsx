import { useMemo } from "react";

interface CosmicBackdropProps {
  isDarkMode: boolean;
  variant?: "menu" | "board";
}

export function CosmicBackdrop({
  isDarkMode,
  variant = "board",
}: CosmicBackdropProps) {
  const isMenuVariant = variant === "menu";

  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, index) => ({
        id: index,
        left: `${(index * 13 + 5) % 100}%`,
        top: `${(index * 17 + 7) % 100}%`,
        size: 2 + (index % 5),
        delay: `${(index % 7) * 0.35}s`,
        duration: `${3.2 + (index % 5) * 0.6}s`,
        opacity: 0.25 + (index % 4) * 0.18,
      })),
    [],
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity: isMenuVariant ? 0.98 : 1 }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: isDarkMode
            ? "radial-gradient(circle at top, rgba(125, 211, 252, 0.16), transparent 45%), linear-gradient(135deg, #060816 0%, #0f172a 100%)"
            : "radial-gradient(circle at top, rgba(255, 215, 135, 0.24), transparent 40%), linear-gradient(135deg, #fffaf3 0%, #f6e8d8 100%)",
        }}
      />

      <style>{`
        @keyframes drift {
          0% {
            transform: translate3d(0, 0, 0) scale(0.8);
            opacity: 0.1;
          }
          30% {
            transform: translate3d(16px, -18px, 0) scale(1);
            opacity: 0.95;
          }
          70% {
            transform: translate3d(36px, 14px, 0) scale(1.2);
            opacity: 0.8;
          }
          100% {
            transform: translate3d(56px, 32px, 0) scale(1.4);
            opacity: 0.05;
          }
        }
      `}</style>

      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            backgroundColor: isDarkMode
              ? "rgba(255,255,255,0.95)"
              : "rgba(120, 53, 15, 0.95)",
            boxShadow: isDarkMode
              ? "0 0 10px rgba(255,255,255,0.7)"
              : "0 0 12px rgba(146, 64, 14, 0.5)",
            animation: `drift ${particle.duration} linear infinite`,
            animationDelay: particle.delay,
            opacity: isDarkMode
              ? Math.min(0.95, particle.opacity + 0.2)
              : particle.opacity,
            willChange: "transform, opacity",
          }}
        />
      ))}
    </div>
  );
}
