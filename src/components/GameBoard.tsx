import { GameCell } from './GameCell';
import type { CellData } from '@/types/game';

interface GameBoardProps {
  grid: CellData[][];
  onCellClick: (row: number, col: number) => void;
}

export function GameBoard({ grid, onCellClick }: GameBoardProps) {
  if (!grid.length) return null;
  
  const gridSize = grid.length;
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const colLabels = Array.from({ length: gridSize }, (_, i) => i + 1);
  const rowLabels = letters.slice(0, gridSize);

  return (
    <div className="flex flex-col items-center">
      {/* Column labels */}
      <div className="flex items-center mb-1">
        <div className="w-6" /> {/* spacer for row labels */}
        <div className="flex gap-1">
          {colLabels.map((num) => (
            <div
              key={num}
              className="flex items-center justify-center text-xs font-medium select-none"
              style={{
                width: gridSize <= 4 ? 72 : gridSize <= 6 ? 58 : 46,
                color: '#8D6E63',
              }}
            >
              {num}
            </div>
          ))}
        </div>
      </div>

      {/* Grid with row labels */}
      <div className="flex flex-col gap-1">
        {grid.map((row, rowIdx) => (
          <div key={rowIdx} className="flex items-center gap-1">
            {/* Row label */}
            <div
              className="flex items-center justify-center text-xs font-medium select-none pr-1"
              style={{
                width: 20,
                color: '#8D6E63',
              }}
            >
              {rowLabels[rowIdx]}
            </div>
            {/* Cells */}
            {row.map((cell) => (
              <GameCell
                key={`${cell.row}-${cell.col}`}
                cell={cell}
                gridSize={gridSize}
                onClick={onCellClick}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
