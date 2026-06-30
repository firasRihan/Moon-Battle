export type CellState = "empty" | "x" | "moon";

export interface CellData {
  row: number;
  col: number;
  region: number;
  state: CellState;
  isWrongGuess: boolean;
}

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface LevelData {
  id: number;
  gridSize: number;
  difficulty: Difficulty;
  regions: number[][]; // 2D array: regions[row][col] = regionId
  solution: [number, number][]; // list of [row, col] positions for moon crests
}

export type GameScreen =
  | "menu"
  | "playing"
  | "levelComplete"
  | "gameOver"
  | "howToPlay"
  | "finished";

export interface GameState {
  screen: GameScreen;
  currentLevel: number;
  maxLevelReached: number;
  lives: number;
  grid: CellData[][];
  regionsCompleted: number[];
  isTransitioning: boolean;
}

export const REGION_COLORS = [
  "#FFC7B2", // soft peach
  "#C9D3F7", // soft periwinkle
  "#B9E8E1", // soft mint
  "#EEF2B5", // soft lime/yellow
  "#E8C9EE", // soft lavender
  "#FFE4A8", // soft yellow
  "#BDE5FA", // soft sky blue
  "#D3EECF", // soft green
  "#DCC9BE", // soft taupe
  "#F8C0D8", // soft pink
];
