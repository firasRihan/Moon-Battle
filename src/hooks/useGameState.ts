import { useState, useCallback, useRef } from 'react';
import type { CellData, GameScreen, Difficulty } from '@/types/game';
import { LEVELS } from '@/data/levels';

const STORAGE_KEY = 'woofdoku_progress';
const MAX_LIVES = 3;

interface SavedProgress {
  currentLevel: number;
  maxLevelReached: number;
}

function loadProgress(): SavedProgress {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }
  return { currentLevel: 1, maxLevelReached: 1 };
}

function saveProgress(progress: SavedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

function getDifficultyForLevel(levelId: number): Difficulty {
  // Cycle: Easy (1), Medium (2), Hard (3), Easy (4), Medium (5), Hard (6), ...
  const cycle = (levelId - 1) % 3;
  if (cycle === 0) return 'Easy';
  if (cycle === 1) return 'Medium';
  return 'Hard';
}

function createGrid(levelId: number): CellData[][] {
  const levelIndex = ((levelId - 1) % LEVELS.length);
  const level = LEVELS[levelIndex];
  const grid: CellData[][] = [];
  
  for (let r = 0; r < level.gridSize; r++) {
    const row: CellData[] = [];
    for (let c = 0; c < level.gridSize; c++) {
      row.push({
        row: r,
        col: c,
        region: level.regions[r][c],
        state: 'empty',
        isWrongGuess: false,
      });
    }
    grid.push(row);
  }
  
  return grid;
}

function isSolutionCell(levelId: number, row: number, col: number): boolean {
  const levelIndex = ((levelId - 1) % LEVELS.length);
  const level = LEVELS[levelIndex];
  return level.solution.some(([r, c]) => r === row && c === col);
}

export function useGameState() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [maxLevelReached, setMaxLevelReached] = useState(1);
  const [lives, setLives] = useState(MAX_LIVES);
  const [grid, setGrid] = useState<CellData[][]>([]);
  const [regionsCompleted, setRegionsCompleted] = useState<number[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [shakeHeart, setShakeHeart] = useState(false);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCountRef = useRef(0);

  const getCurrentDifficulty = useCallback((): Difficulty => {
    return getDifficultyForLevel(currentLevel);
  }, [currentLevel]);

  const getCurrentGridSize = useCallback((): number => {
    const levelIndex = ((currentLevel - 1) % LEVELS.length);
    return LEVELS[levelIndex].gridSize;
  }, [currentLevel]);

  const startGame = useCallback(() => {
    const progress = loadProgress();
    setCurrentLevel(progress.currentLevel);
    setMaxLevelReached(progress.maxLevelReached);
    setLives(MAX_LIVES);
    setRegionsCompleted([]);
    setGrid(createGrid(progress.currentLevel));
    setScreen('playing');
  }, []);

  const startLevel = useCallback((levelId: number) => {
    setCurrentLevel(levelId);
    setLives(MAX_LIVES);
    setRegionsCompleted([]);
    setGrid(createGrid(levelId));
    setScreen('playing');
    setIsTransitioning(false);
  }, []);

  const goToMenu = useCallback(() => {
    setScreen('menu');
  }, []);

  const showHowToPlay = useCallback(() => {
    setScreen('howToPlay');
  }, []);

  const hideHowToPlay = useCallback(() => {
    setScreen('menu');
  }, []);

  const checkWinCondition = useCallback((_newGrid: CellData[][], newCompleted: number[]): boolean => {
    const levelIndex = ((currentLevel - 1) % LEVELS.length);
    const level = LEVELS[levelIndex];
    const totalRegions = new Set(level.regions.flat()).size;
    return newCompleted.length === totalRegions;
  }, [currentLevel]);

  const autoFillXAroundDog = useCallback((newGrid: CellData[][], row: number, col: number): CellData[][] => {
    const gridSize = newGrid.length;
    const updated = newGrid.map(r => r.map(c => ({ ...c })));
    
    // Fill X in all 8 surrounding cells
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
          if (updated[nr][nc].state === 'empty') {
            updated[nr][nc].state = 'x';
          }
        }
      }
    }
    
    return updated;
  }, []);

  const autoFillXInRegion = useCallback((newGrid: CellData[][], regionId: number): CellData[][] => {
    const updated = newGrid.map(r => r.map(c => ({ ...c })));
    
    for (let r = 0; r < updated.length; r++) {
      for (let c = 0; c < updated[r].length; c++) {
        if (updated[r][c].region === regionId && updated[r][c].state === 'empty') {
          updated[r][c].state = 'x';
        }
      }
    }
    
    return updated;
  }, []);

  const handleSingleClick = useCallback((row: number, col: number) => {
    if (screen !== 'playing' || isTransitioning) return;
    
    const cell = grid[row]?.[col];
    if (!cell || cell.state === 'dog') return;

    if (cell.state === 'empty') {
      const newGrid = grid.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].state = 'x';
      setGrid(newGrid);
    } else if (cell.state === 'x') {
      const newGrid = grid.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].state = 'empty';
      setGrid(newGrid);
    }
  }, [grid, screen, isTransitioning]);

  const handleDoubleClick = useCallback((row: number, col: number) => {
    if (screen !== 'playing' || isTransitioning) return;
    
    const cell = grid[row]?.[col];
    if (!cell || cell.state === 'dog') return;

    const isCorrect = isSolutionCell(currentLevel, row, col);

    if (isCorrect) {
      // Place the dog
      const newGrid = grid.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].state = 'dog';
      newGrid[row][col].isWrongGuess = false;

      // Auto-fill X around the dog (all 8 neighbors)
      let updated = autoFillXAroundDog(newGrid, row, col);

      // Auto-fill X in all other cells of the same region
      updated = autoFillXInRegion(updated, cell.region);

      const newCompleted = [...regionsCompleted, cell.region];
      setRegionsCompleted(newCompleted);
      setGrid(updated);

      // Check win
      if (checkWinCondition(updated, newCompleted)) {
        setIsTransitioning(true);
        const newMax = Math.max(maxLevelReached, currentLevel + 1);
        setMaxLevelReached(newMax);
        saveProgress({ currentLevel: currentLevel + 1, maxLevelReached: newMax });
        
        setTimeout(() => {
          setScreen('levelComplete');
        }, 400);
      }
    } else {
      // Wrong guess
      const newGrid = grid.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].isWrongGuess = true;
      setGrid(newGrid);

      const newLives = lives - 1;
      setLives(newLives);
      setShakeHeart(true);
      setTimeout(() => setShakeHeart(false), 500);

      // Remove the red flash after a delay
      setTimeout(() => {
        setGrid(prev => {
          const cleared = prev.map(r => r.map(c => ({ ...c })));
          cleared[row][col].isWrongGuess = false;
          return cleared;
        });
      }, 600);

      if (newLives <= 0) {
        setIsTransitioning(true);
        setTimeout(() => {
          setScreen('gameOver');
        }, 600);
      }
    }
  }, [grid, screen, isTransitioning, currentLevel, lives, regionsCompleted, maxLevelReached, checkWinCondition, autoFillXAroundDog, autoFillXInRegion]);

  const handleCellClick = useCallback((row: number, col: number) => {
    clickCountRef.current += 1;
    
    if (clickCountRef.current === 1) {
      clickTimerRef.current = setTimeout(() => {
        handleSingleClick(row, col);
        clickCountRef.current = 0;
      }, 250);
    } else if (clickCountRef.current === 2) {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
      handleDoubleClick(row, col);
      clickCountRef.current = 0;
    }
  }, [handleSingleClick, handleDoubleClick]);

  const nextLevel = useCallback(() => {
    const next = currentLevel + 1;
    startLevel(next);
  }, [currentLevel, startLevel]);

  const retryLevel = useCallback(() => {
    startLevel(currentLevel);
  }, [currentLevel, startLevel]);

  return {
    screen,
    currentLevel,
    maxLevelReached,
    lives,
    grid,
    regionsCompleted,
    isTransitioning,
    shakeHeart,
    getCurrentDifficulty,
    getCurrentGridSize,
    startGame,
    startLevel,
    goToMenu,
    showHowToPlay,
    hideHowToPlay,
    handleCellClick,
    nextLevel,
    retryLevel,
  };
}
