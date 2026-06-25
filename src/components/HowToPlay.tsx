import { X, MousePointerClick, Heart, Grid3X3, Ban } from 'lucide-react';

interface HowToPlayProps {
  onClose: () => void;
}

export function HowToPlay({ onClose }: HowToPlayProps) {
  const rules = [
    {
      icon: <Grid3X3 className="w-5 h-5" style={{ color: '#FFB74D' }} />,
      title: 'One Dog Per Region',
      desc: 'Every colored region must contain exactly one dog. No more, no less.',
    },
    {
      icon: <Ban className="w-5 h-5" style={{ color: '#EF5350' }} />,
      title: 'No Shared Rows or Columns',
      desc: 'No two dogs can be in the same row or the same column.',
    },
    {
      icon: <Ban className="w-5 h-5" style={{ color: '#EF5350' }} />,
      title: 'No Touching (Even Diagonally)',
      desc: 'Dogs cannot be adjacent to each other, including diagonal neighbors.',
    },
    {
      icon: <Heart className="w-5 h-5" style={{ color: '#EF5350' }} />,
      title: 'Protect Your Hearts',
      desc: 'You have 3 hearts. A wrong guess costs one heart. Lose all 3 and it\'s game over!',
    },
    {
      icon: <MousePointerClick className="w-5 h-5" style={{ color: '#66BB6A' }} />,
      title: 'Controls',
      desc: 'Single click to place an X (mark as empty). Double click to place a dog.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div 
        className="relative w-full max-w-sm rounded-2xl p-6 shadow-xl"
        style={{ backgroundColor: '#FFF8F0' }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 rounded-full transition-colors hover:bg-black/5"
        >
          <X className="w-5 h-5" style={{ color: '#8D6E63' }} />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-1" style={{ color: '#4E342E' }}>
          How to Play
        </h2>
        <p className="text-sm mb-5" style={{ color: '#8D6E63' }}>
          Woofdoku blends colored-region logic with spatial reasoning.
        </p>

        {/* Rules */}
        <div className="flex flex-col gap-4">
          {rules.map((rule, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="mt-0.5 flex-shrink-0">{rule.icon}</div>
              <div>
                <h3 className="text-sm font-semibold" style={{ color: '#4E342E' }}>
                  {rule.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: '#8D6E63' }}>
                  {rule.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
          style={{ backgroundColor: '#FFB74D' }}
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
