import { X, MousePointerClick, Heart, Grid3X3, Ban } from "lucide-react";

interface HowToPlayProps {
  onClose: () => void;
  onButtonSound: () => void;
  isDarkMode: boolean;
}

export function HowToPlay({
  onClose,
  onButtonSound,
  isDarkMode,
}: HowToPlayProps) {
  const palette = isDarkMode
    ? {
        background: "#111827",
        text: "#F8FAFC",
        muted: "#94A3B8",
        accent: "#7DD3FC",
        surface: "#172033",
      }
    : {
        background: "#FFF8F0",
        text: "#4E342E",
        muted: "#8D6E63",
        accent: "#FFB74D",
        surface: "#FFF1E6",
      };
  const rules = [
    {
      icon: <Grid3X3 className="w-5 h-5" style={{ color: "#FFB74D" }} />,
      title: "One Moon Crest Per Region",
      desc: "Every colored region must contain exactly one moon crest. No more, no less.",
    },
    {
      icon: <Ban className="w-5 h-5" style={{ color: "#EF5350" }} />,
      title: "No Shared Rows or Columns",
      desc: "No two moon crests can be in the same row or the same column.",
    },
    {
      icon: <Ban className="w-5 h-5" style={{ color: "#EF5350" }} />,
      title: "No Touching (Even Diagonally)",
      desc: "Moon crests cannot be adjacent to each other, including diagonal neighbors.",
    },
    {
      icon: <Heart className="w-5 h-5" style={{ color: "#EF5350" }} />,
      title: "Protect Your Hearts",
      desc: "You have 3 hearts. A wrong guess costs one heart. Lose all 3 and it's game over!",
    },
    {
      icon: (
        <MousePointerClick className="w-5 h-5" style={{ color: "#66BB6A" }} />
      ),
      title: "Controls",
      desc: "Single click to place an X (mark as empty). Double click to place a moon crest.",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl p-6 shadow-xl"
        style={{ backgroundColor: palette.background }}
      >
        {/* Close button */}
        <button
          onClick={() => {
            onButtonSound();
            onClose();
          }}
          className="absolute top-3 right-3 p-1 rounded-full transition-colors hover:bg-black/5"
        >
          <X className="w-5 h-5" style={{ color: palette.muted }} />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-1" style={{ color: palette.text }}>
          How to Play
        </h2>
        <p className="text-sm mb-5" style={{ color: palette.muted }}>
          Moon Battle blends colored-region logic with spatial reasoning.
        </p>

        {/* Rules */}
        <div className="flex flex-col gap-4">
          {rules.map((rule, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="mt-0.5 flex-shrink-0">{rule.icon}</div>
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  {rule.title}
                </h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: palette.muted }}
                >
                  {rule.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Close button */}
        <button
          onClick={() => {
            onButtonSound();
            onClose();
          }}
          className="mt-6 w-full py-2.5 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
          style={{ backgroundColor: palette.accent }}
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
