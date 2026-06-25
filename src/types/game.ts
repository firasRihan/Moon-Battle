export type CellState = "empty" | "x" | "dog";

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
  solution: [number, number][]; // list of [row, col] positions for dogs
}

export type GameScreen =
  | "menu"
  | "playing"
  | "levelComplete"
  | "gameOver"
  | "howToPlay";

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
  "#FFCCBC", // soft peach
  "#C5CAE9", // soft periwinkle
  "#B2DFDB", // soft mint
  "#F0F4C3", // soft lime/yellow
  "#E1BEE7", // soft lavender
  "#FFECB3", // soft yellow
  "#B3E5FC", // soft sky blue
  "#C8E6C9", // soft green
  "#D7CCC8", // soft taupe
  "#F8BBD0", // soft pink
];
