import { GameCell } from "./GameCell";
import type { CellData } from "@/types/game";
import type { MouseEvent } from "react";
import { useEffect, useState } from "react";

function useResponsiveCellSize(gridSize: number): number {
  const [cellSize, setCellSize] = useState(() => {
    if (gridSize <= 4) return 72;
    if (gridSize <= 6) return 58;
    return 46;
  });

  useEffect(() => {
    function recalc() {
      const baseMax = gridSize <= 4 ? 72 : gridSize <= 6 ? 58 : 46;
      // Available width: viewport minus side padding/row-label/gaps margin
      const viewportWidth = window.innerWidth;
      const reserved = 64; // page padding + row labels + breathing room
      const gapTotal = (gridSize - 1) * 4; // gap-1 ~ 4px between cells
      const available = viewportWidth - reserved - gapTotal;
      const fitSize = Math.floor(available / gridSize);

      setCellSize(Math.max(28, Math.min(baseMax, fitSize)));
    }

    recalc();
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, [gridSize]);

  return cellSize;
}

interface GameBoardProps {
  grid: CellData[][];
  onCellClick: (
    row: number,
    col: number,
    event?: MouseEvent<HTMLButtonElement>,
  ) => void;
  onCellMouseDown?: (row: number, col: number) => void;
  onCellMouseEnter?: (row: number, col: number) => void;
  onCellMouseUp?: () => void;
  onBoardMouseLeave?: () => void;
}

export function GameBoard({
  grid,
  onCellClick,
  onCellMouseDown,
  onCellMouseEnter,
  onCellMouseUp,
  onBoardMouseLeave,
}: GameBoardProps) {
  const gridSize = grid.length;
  const cellSize = useResponsiveCellSize(gridSize || 1);

  if (!grid.length) return null;

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const colLabels = Array.from({ length: gridSize }, (_, i) => i + 1);
  const rowLabels = letters.slice(0, gridSize);

  return (
    <div
      className="flex flex-col items-center"
      onMouseLeave={() => {
        onCellMouseUp?.();
        onBoardMouseLeave?.();
      }}
    >
      {/* Column labels */}
      <div className="flex items-center mb-1">
        <div className="w-6" /> {/* spacer for row labels */}
        <div className="flex gap-1">
          {colLabels.map((num) => (
            <div
              key={num}
              className="flex items-center justify-center text-xs font-medium select-none"
              style={{
                width: cellSize,
                color: "#8D6E63",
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
                color: "#8D6E63",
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
                cellSize={cellSize}
                onClick={(row, col, event) => onCellClick(row, col, event)}
                onMouseDown={onCellMouseDown}
                onMouseEnter={onCellMouseEnter}
                onMouseUp={onCellMouseUp}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
