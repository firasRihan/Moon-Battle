import { memo, useState, useEffect, type MouseEvent } from "react";
import type { CellData } from "@/types/game";
import { REGION_COLORS } from "@/types/game";

interface GameCellProps {
  cell: CellData;
  gridSize: number;
  cellSize?: number;
  onClick: (
    row: number,
    col: number,
    event?: MouseEvent<HTMLButtonElement>,
  ) => void;
  onMouseDown?: (row: number, col: number) => void;
  onMouseEnter?: (row: number, col: number) => void;
  onMouseUp?: () => void;
}

function GameCellComponent({
  cell,
  gridSize,
  cellSize: cellSizeProp,
  onClick,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}: GameCellProps) {
  const [popIn, setPopIn] = useState(false);
  const [crestPop, setCrestPop] = useState(false);

  const baseColor = REGION_COLORS[cell.region % REGION_COLORS.length];

  // Derive a slightly darker border color
  const darkenColor = (hex: string, amount: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, (num >> 16) - amount);
    const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
    const b = Math.max(0, (num & 0x0000ff) - amount);
    return `rgb(${r},${g},${b})`;
  };

  const borderColor = darkenColor(baseColor, 30);

  useEffect(() => {
    if (cell.state === "moon") {
      const timer = window.setTimeout(() => setCrestPop(true), 0);
      const clearTimer = window.setTimeout(() => setCrestPop(false), 400);
      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [cell.state]);

  useEffect(() => {
    if (cell.state === "x") {
      const timer = window.setTimeout(() => setPopIn(true), 0);
      const clearTimer = window.setTimeout(() => setPopIn(false), 150);
      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [cell.state]);

  const cellSize =
    cellSizeProp ?? (gridSize <= 4 ? 72 : gridSize <= 6 ? 58 : 46);

  return (
    <button
      type="button"
      onClick={(event) => onClick(cell.row, cell.col, event)}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown?.(cell.row, cell.col);
      }}
      onMouseEnter={() => onMouseEnter?.(cell.row, cell.col)}
      onMouseUp={() => onMouseUp?.()}
      className="relative flex items-center justify-center rounded-lg transition-all duration-100 select-none focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1 active:scale-95"
      style={{
        width: cellSize,
        height: cellSize,
        backgroundColor: cell.isWrongGuess ? "#EF5350" : baseColor,
        border: `2px solid ${borderColor}`,
      }}
      aria-label={`Cell ${cell.row}-${cell.col}`}
    >
      {/* X Marker */}
      {cell.state === "x" && (
        <span
          className={`text-2xl font-bold select-none transition-transform duration-150 ${popIn ? "scale-100" : "scale-90"}`}
          style={{
            color: "#8D6E63",
            fontSize: cellSize * 0.5,
          }}
        >
          {"\u2715"}
        </span>
      )}

      {/* Moon crest */}
      {cell.state === "moon" && (
        <img
          src="/assets/moon.svg"
          alt="Moon crest"
          className={`select-none transition-transform duration-400 ${crestPop ? "scale-110" : "scale-100"}`}
          style={{
            width: cellSize * 0.72,
            height: cellSize * 0.72,
          }}
          draggable={false}
        />
      )}
    </button>
  );
}

export const GameCell = memo(GameCellComponent);
