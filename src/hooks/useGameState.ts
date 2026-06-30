import { useEffect, useState, useCallback, useRef } from "react";
import type { CellData, GameScreen, Difficulty } from "@/types/game";
import { LEVELS } from "@/data/levels";

const STORAGE_KEY = "moonbattle_progress";
const MAX_LIVES = 3;

interface SavedProgress {
  currentLevel: number;
  maxLevelReached: number;
}

interface AudioSettings {
  musicEnabled: boolean;
  soundEffectsEnabled: boolean;
  musicVolume: number;
  soundEffectsVolume: number;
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

function clampVolume(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function loadAudioSettings(): AudioSettings {
  try {
    const saved = localStorage.getItem("moonbattle_audio_settings");
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AudioSettings>;
      return {
        musicEnabled: parsed.musicEnabled ?? true,
        soundEffectsEnabled: parsed.soundEffectsEnabled ?? true,
        musicVolume: clampVolume(parsed.musicVolume ?? 0.15),
        soundEffectsVolume: clampVolume(parsed.soundEffectsVolume ?? 1),
      };
    }
  } catch {
    // ignore
  }
  return {
    musicEnabled: true,
    soundEffectsEnabled: true,
    musicVolume: 0.2,
    soundEffectsVolume: 1,
  };
}

function saveAudioSettings(settings: AudioSettings) {
  try {
    localStorage.setItem("moonbattle_audio_settings", JSON.stringify(settings));
  } catch {
    // ignore
  }
}

function getDifficultyForLevel(levelId: number): Difficulty {
  // Cycle: Easy (1), Medium (2), Hard (3), Easy (4), Medium (5), Hard (6), ...
  const cycle = (levelId - 1) % 3;
  if (cycle === 0) return "Easy";
  if (cycle === 1) return "Medium";
  return "Hard";
}

function createGrid(levelId: number): CellData[][] {
  const levelIndex = (levelId - 1) % LEVELS.length;
  const level = LEVELS[levelIndex];
  const grid: CellData[][] = [];

  for (let r = 0; r < level.gridSize; r++) {
    const row: CellData[] = [];
    for (let c = 0; c < level.gridSize; c++) {
      row.push({
        row: r,
        col: c,
        region: level.regions[r][c],
        state: "empty",
        isWrongGuess: false,
      });
    }
    grid.push(row);
  }

  return grid;
}

function isSolutionCell(levelId: number, row: number, col: number): boolean {
  const levelIndex = (levelId - 1) % LEVELS.length;
  const level = LEVELS[levelIndex];
  return level.solution.some(([r, c]) => r === row && c === col);
}

export function useGameState() {
  const [screen, setScreen] = useState<GameScreen>(() => {
    if (typeof window === "undefined") return "menu";
    try {
      const hasVisited = localStorage.getItem("moonbattle_has_visited");
      if (!hasVisited) {
        localStorage.setItem("moonbattle_has_visited", "true");
        return "howToPlay";
      }
    } catch {
      // ignore
    }
    return "menu";
  });
  const [currentLevel, setCurrentLevel] = useState(1);
  const [maxLevelReached, setMaxLevelReached] = useState(1);
  const [lives, setLives] = useState(MAX_LIVES);
  const [grid, setGrid] = useState<CellData[][]>([]);
  const [regionsCompleted, setRegionsCompleted] = useState<number[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [shakeHeart, setShakeHeart] = useState(false);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    loadAudioSettings(),
  );
  const isPaintingRef = useRef(false);
  const paintModeRef = useRef<"mark" | "erase" | null>(null);
  const musicRef = useRef<{
    audio: HTMLAudioElement;
    volumeGain: GainNode;
  } | null>(null);
  const sfxCacheRef = useRef<Record<string, HTMLAudioElement>>({});
  const hasInteractedRef = useRef(false);
  const suppressNextClickRef = useRef(false);
  const pointerDownRef = useRef(false);
  const hasPaintMovedRef = useRef(false);
  const paintOriginRef = useRef<{ row: number; col: number } | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const getCurrentDifficulty = useCallback((): Difficulty => {
    return getDifficultyForLevel(currentLevel);
  }, [currentLevel]);

  const getCurrentGridSize = useCallback((): number => {
    const levelIndex = (currentLevel - 1) % LEVELS.length;
    return LEVELS[levelIndex].gridSize;
  }, [currentLevel]);

  const ensureAudioContextReady = useCallback(async () => {
    if (typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioCtx();
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }
  }, []);

  const playBackgroundMusic = useCallback(async () => {
    if (typeof window === "undefined" || !audioSettings.musicEnabled) return;

    if (!musicRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const volumeGain = ctx.createGain();
      const normalizedMusicVolume = clampVolume(audioSettings.musicVolume);
      volumeGain.gain.value = normalizedMusicVolume;
      volumeGain.connect(ctx.destination);

      const audio = new Audio("/assets/ambient-loop.mp3");
      audio.loop = true;
      audio.volume = 1;
      audio.preload = "auto";
      audio.currentTime = 0;

      const source = ctx.createMediaElementSource(audio);
      source.connect(volumeGain);

      musicRef.current = { audio, volumeGain };
    }

    const audio = musicRef.current.audio;
    const normalizedMusicVolume = clampVolume(audioSettings.musicVolume);
    musicRef.current.volumeGain.gain.setTargetAtTime(
      normalizedMusicVolume,
      musicRef.current.volumeGain.context.currentTime,
      0.15,
    );

    await ensureAudioContextReady();

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        // Ignore autoplay restrictions and let the next user interaction retry.
      }
    }
  }, [
    audioSettings.musicEnabled,
    audioSettings.musicVolume,
    ensureAudioContextReady,
  ]);

  const stopBackgroundMusic = useCallback(() => {
    if (!musicRef.current) return;

    const now = musicRef.current.volumeGain.context.currentTime;
    musicRef.current.volumeGain.gain.cancelScheduledValues(now);
    musicRef.current.volumeGain.gain.setTargetAtTime(0.0001, now, 0.1);
    musicRef.current.audio.pause();
    musicRef.current.audio.currentTime = 0;
    musicRef.current = null;
  }, []);

  useEffect(() => {
    if (screen === "menu" || screen === "howToPlay") {
      if (hasInteractedRef.current) {
        void playBackgroundMusic();
      }
    }
  }, [playBackgroundMusic, screen]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleInteraction = () => {
      hasInteractedRef.current = true;
      if (audioSettings.musicEnabled) {
        void playBackgroundMusic();
      }
    };

    window.addEventListener("pointerdown", handleInteraction);
    window.addEventListener("keydown", handleInteraction);

    return () => {
      window.removeEventListener("pointerdown", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
    };
  }, [audioSettings.musicEnabled, playBackgroundMusic]);

  const startGame = useCallback(() => {
    const progress = loadProgress();
    const initialLevel = Math.min(progress.currentLevel, LEVELS.length);
    setCurrentLevel(initialLevel);
    setMaxLevelReached(Math.min(progress.maxLevelReached, LEVELS.length));
    setLives(MAX_LIVES);
    setRegionsCompleted([]);
    setGrid(createGrid(initialLevel));
    setScreen("playing");
    playBackgroundMusic();
  }, [playBackgroundMusic]);

  const startLevel = useCallback(
    (levelId: number) => {
      const boundedLevel = Math.min(Math.max(levelId, 1), LEVELS.length);
      setCurrentLevel(boundedLevel);
      setLives(MAX_LIVES);
      setRegionsCompleted([]);
      setGrid(createGrid(boundedLevel));
      setScreen("playing");
      setIsTransitioning(false);
      playBackgroundMusic();
    },
    [playBackgroundMusic],
  );

  const goToMenu = useCallback(() => {
    setScreen("menu");
    playBackgroundMusic();
  }, [playBackgroundMusic]);

  const showHowToPlay = useCallback(() => {
    setScreen("howToPlay");
    playBackgroundMusic();
  }, [playBackgroundMusic]);

  const hideHowToPlay = useCallback(() => {
    setScreen("menu");
    playBackgroundMusic();
  }, [playBackgroundMusic]);

  const checkWinCondition = useCallback(
    (_newGrid: CellData[][], newCompleted: number[]): boolean => {
      const levelIndex = (currentLevel - 1) % LEVELS.length;
      const level = LEVELS[levelIndex];
      const totalRegions = new Set(level.regions.flat()).size;
      return newCompleted.length === totalRegions;
    },
    [currentLevel],
  );

  const toggleMusic = useCallback(
    (enabled?: boolean) => {
      setAudioSettings((prev) => {
        const next = { ...prev, musicEnabled: enabled ?? !prev.musicEnabled };
        saveAudioSettings(next);
        if (!next.musicEnabled) {
          stopBackgroundMusic();
        } else if (screen === "playing") {
          playBackgroundMusic();
        }
        return next;
      });
    },
    [playBackgroundMusic, screen, stopBackgroundMusic],
  );

  const toggleSoundEffects = useCallback((enabled?: boolean) => {
    setAudioSettings((prev) => {
      const next = {
        ...prev,
        soundEffectsEnabled: enabled ?? !prev.soundEffectsEnabled,
      };
      saveAudioSettings(next);
      return next;
    });
  }, []);

  const setMusicVolume = useCallback((volume: number) => {
    setAudioSettings((prev) => {
      const next = { ...prev, musicVolume: clampVolume(volume) };
      saveAudioSettings(next);
      if (musicRef.current) {
        const now = musicRef.current.volumeGain.context.currentTime;
        musicRef.current.volumeGain.gain.cancelScheduledValues(now);
        musicRef.current.volumeGain.gain.setTargetAtTime(
          next.musicVolume,
          now,
          0.1,
        );
      }
      return next;
    });
  }, []);

  const setSoundEffectsVolume = useCallback((volume: number) => {
    setAudioSettings((prev) => {
      const next = { ...prev, soundEffectsVolume: clampVolume(volume) };
      saveAudioSettings(next);
      return next;
    });
  }, []);

  const playSound = useCallback(
    (
      type:
        | "mark"
        | "moon"
        | "mistake"
        | "levelComplete"
        | "button"
        | "gameOver",
    ) => {
      if (!audioSettings.soundEffectsEnabled) return;

      try {
        const fileMap: Record<typeof type, string> = {
          mark: "/assets/mark.mp3",
          moon: "/assets/moon.mp3",
          mistake: "/assets/mistake.mp3",
          levelComplete: "/assets/levelComplete.mp3",
          button: "/assets/button.mp3",
          gameOver: "/assets/gameOver.mp3",
        };

        const src = fileMap[type];

        // Reuse a cached Audio element per sound type, but clone it
        // so overlapping plays (rapid clicks) don't cut each other off.
        if (!sfxCacheRef.current[type]) {
          sfxCacheRef.current[type] = new Audio(src);
          sfxCacheRef.current[type].preload = "auto";
        }

        const base = sfxCacheRef.current[type];
        const instance = base.cloneNode() as HTMLAudioElement;
        instance.volume = clampVolume(audioSettings.soundEffectsVolume);
        void instance.play().catch(() => {
          // Ignore autoplay restrictions.
        });
      } catch {
        // Ignore audio errors in unsupported environments.
      }
    },
    [audioSettings.soundEffectsEnabled, audioSettings.soundEffectsVolume],
  );

  const playButtonSound = useCallback(() => {
    playSound("button");
  }, [playSound]);

  const handleSingleClick = useCallback(
    (row: number, col: number) => {
      if (screen !== "playing" || isTransitioning) return;

      const cell = grid[row]?.[col];
      if (!cell || cell.state === "moon") return;

      if (cell.state === "empty") {
        const newGrid = grid.map((r) => r.map((c) => ({ ...c })));
        newGrid[row][col].state = "x";
        setGrid(newGrid);
        playSound("mark");
      } else if (cell.state === "x") {
        const newGrid = grid.map((r) => r.map((c) => ({ ...c })));
        newGrid[row][col].state = "empty";
        setGrid(newGrid);
        playSound("mark");
      }
    },
    [grid, screen, isTransitioning, playSound],
  );

  const handleDoubleClick = useCallback(
    (row: number, col: number) => {
      if (screen !== "playing" || isTransitioning) return;

      const cell = grid[row]?.[col];
      if (!cell || cell.state === "moon") return;

      const isCorrect = isSolutionCell(currentLevel, row, col);

      if (isCorrect) {
        const newGrid = grid.map((r) => r.map((c) => ({ ...c })));
        newGrid[row][col].state = "moon";
        newGrid[row][col].isWrongGuess = false;

        const newCompleted = Array.from(
          new Set([...regionsCompleted, cell.region]),
        );
        setRegionsCompleted(newCompleted);
        setGrid(newGrid);
        playSound("moon");

        if (checkWinCondition(newGrid, newCompleted)) {
          setIsTransitioning(true);

          if (currentLevel >= LEVELS.length) {
            const finalLevel = LEVELS.length;
            setMaxLevelReached(finalLevel);
            saveProgress({
              currentLevel: finalLevel,
              maxLevelReached: finalLevel,
            });
            playSound("levelComplete");
            setTimeout(() => {
              setScreen("finished");
            }, 400);
          } else {
            const newMax = Math.max(maxLevelReached, currentLevel + 1);
            setMaxLevelReached(newMax);
            saveProgress({
              currentLevel: currentLevel + 1,
              maxLevelReached: newMax,
            });

            playSound("levelComplete");
            setTimeout(() => {
              setScreen("levelComplete");
            }, 400);
          }
        }
      } else {
        // Wrong guess
        const newGrid = grid.map((r) => r.map((c) => ({ ...c })));
        newGrid[row][col].isWrongGuess = true;
        setGrid(newGrid);

        const newLives = lives - 1;
        setLives(newLives);
        setShakeHeart(true);
        playSound("mistake");
        setTimeout(() => setShakeHeart(false), 500);

        // Remove the red flash after a delay
        setTimeout(() => {
          setGrid((prev) => {
            const cleared = prev.map((r) => r.map((c) => ({ ...c })));
            cleared[row][col].isWrongGuess = false;
            return cleared;
          });
        }, 600);

        if (newLives <= 0) {
          playSound("gameOver");
          setIsTransitioning(true);
          setTimeout(() => {
            setScreen("gameOver");
          }, 600);
        }
      }
    },
    [
      grid,
      screen,
      isTransitioning,
      currentLevel,
      lives,
      regionsCompleted,
      maxLevelReached,
      checkWinCondition,
      playSound,
    ],
  );

  const markCellAsX = useCallback(
    (row: number, col: number) => {
      if (screen !== "playing" || isTransitioning) return;

      const cell = grid[row]?.[col];
      if (!cell || cell.state === "moon") return;

      setGrid((prev) => {
        const newGrid = prev.map((r) => r.map((c) => ({ ...c })));
        const nextState = cell.state === "x" ? "empty" : "x";
        newGrid[row][col].state = nextState;
        return newGrid;
      });

      playSound("mark");
    },
    [grid, screen, isTransitioning, playSound],
  );

  const startPainting = useCallback(
    (row: number, col: number) => {
      pointerDownRef.current = true;
      hasPaintMovedRef.current = false;
      isPaintingRef.current = true;
      paintOriginRef.current = { row, col };

      const cell = grid[row]?.[col];
      if (!cell || cell.state === "moon") {
        paintModeRef.current = null;
        return;
      }

      paintModeRef.current = cell.state === "x" ? "erase" : "mark";
    },
    [grid],
  );

  const paintCell = useCallback(
    (row: number, col: number) => {
      if (
        !isPaintingRef.current ||
        !pointerDownRef.current ||
        !paintModeRef.current
      ) {
        return;
      }

      const cell = grid[row]?.[col];
      if (!cell || cell.state === "moon") return;

      if (paintModeRef.current === "mark") {
        if (cell.state === "empty") {
          if (!hasPaintMovedRef.current && paintOriginRef.current) {
            const origin = paintOriginRef.current;
            if (row !== origin.row || col !== origin.col) {
              hasPaintMovedRef.current = true;
              markCellAsX(origin.row, origin.col);
            }
          }
          markCellAsX(row, col);
        }
        return;
      }

      if (paintModeRef.current === "erase" && cell.state === "x") {
        if (!hasPaintMovedRef.current && paintOriginRef.current) {
          const origin = paintOriginRef.current;
          if (row !== origin.row || col !== origin.col) {
            hasPaintMovedRef.current = true;
            markCellAsX(origin.row, origin.col);
          }
        }
        markCellAsX(row, col);
      }
    },
    [grid, markCellAsX],
  );

  const endPainting = useCallback(() => {
    if (pointerDownRef.current) {
      if (hasPaintMovedRef.current) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      }
      pointerDownRef.current = false;
      hasPaintMovedRef.current = false;
      isPaintingRef.current = false;
      paintOriginRef.current = null;
      paintModeRef.current = null;
    }
  }, []);

  const handleCellClick = useCallback(
    (row: number, col: number, event?: { detail?: number }) => {
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }

      if (event?.detail && event.detail >= 2) {
        handleDoubleClick(row, col);
        return;
      }

      handleSingleClick(row, col);
    },
    [handleSingleClick, handleDoubleClick],
  );

  const nextLevel = useCallback(() => {
    if (currentLevel >= LEVELS.length) {
      setScreen("finished");
      return;
    }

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
    audioSettings,
    toggleMusic,
    toggleSoundEffects,
    setMusicVolume,
    setSoundEffectsVolume,
    playButtonSound,
    startGame,
    startLevel,
    goToMenu,
    showHowToPlay,
    hideHowToPlay,
    handleCellClick,
    startPainting,
    paintCell,
    endPainting,
    nextLevel,
    retryLevel,
  };
}
