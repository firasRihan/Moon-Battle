import { useGameState } from "@/hooks/useGameState";
import { MainMenu } from "@/components/MainMenu";
import { HowToPlay } from "@/components/HowToPlay";
import { GameBoard } from "@/components/GameBoard";
import { HUD } from "@/components/HUD";
import { GameOver } from "@/components/GameOver";
import { LevelComplete } from "@/components/LevelComplete";
import { Pause, Home, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { CosmicBackdrop } from "@/components/CosmicBackdrop";

function App() {
  const game = useGameState();
  const [showPause, setShowPause] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("moonbattle_theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("moonbattle_theme", isDarkMode ? "dark" : "light");
    } catch {
      // Ignore storage issues.
    }
  }, [isDarkMode]);

  const palette = isDarkMode
    ? {
        background: "#060816",
        surface: "#111827",
        surfaceAlt: "#172033",
        text: "#F8FAFC",
        muted: "#94A3B8",
        accent: "#7DD3FC",
        accentStrong: "#38BDF8",
        secondary: "#F59E0B",
        danger: "#FB7185",
        border: "rgba(255,255,255,0.08)",
      }
    : {
        background: "#FFF8F0",
        surface: "#FFF1E6",
        surfaceAlt: "#F2EBE3",
        text: "#4E342E",
        muted: "#8D6E63",
        accent: "#FFB74D",
        accentStrong: "#F59E0B",
        secondary: "#7DD3FC",
        danger: "#EF5350",
        border: "rgba(0,0,0,0.06)",
      };

  if (game.screen === "menu") {
    return (
      <MainMenu
        maxLevel={game.maxLevelReached}
        audioSettings={game.audioSettings}
        onPlay={game.startGame}
        onHowToPlay={game.showHowToPlay}
        onToggleMusic={game.toggleMusic}
        onToggleSoundEffects={game.toggleSoundEffects}
        onSetMusicVolume={game.setMusicVolume}
        onSetSoundEffectsVolume={game.setSoundEffectsVolume}
        onButtonSound={game.playButtonSound}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
      />
    );
  }

  if (game.screen === "howToPlay") {
    return (
      <>
        <MainMenu
          maxLevel={game.maxLevelReached}
          audioSettings={game.audioSettings}
          onPlay={game.startGame}
          onHowToPlay={game.showHowToPlay}
          onToggleMusic={game.toggleMusic}
          onToggleSoundEffects={game.toggleSoundEffects}
          onSetMusicVolume={game.setMusicVolume}
          onSetSoundEffectsVolume={game.setSoundEffectsVolume}
          onButtonSound={game.playButtonSound}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        />
        <HowToPlay
          onClose={game.hideHowToPlay}
          onButtonSound={game.playButtonSound}
          isDarkMode={isDarkMode}
        />
      </>
    );
  }

  // Game screens (playing, levelComplete, gameOver)
  return (
    <div
      className="relative flex min-h-screen flex-col items-center overflow-hidden"
      style={{ backgroundColor: palette.background }}
    >
      <CosmicBackdrop isDarkMode={isDarkMode} variant="board" />
      {/* HUD */}
      <HUD
        level={game.currentLevel}
        difficulty={game.getCurrentDifficulty()}
        lives={game.lives}
        shakeHeart={game.shakeHeart}
        isDarkMode={isDarkMode}
        className="mx-auto"
      />

      {/* Pause button */}
      <button
        onClick={() => {
          game.playButtonSound();
          setShowPause(true);
        }}
        className="absolute top-3 right-3 z-10 p-2 rounded-full transition-colors"
        style={{
          color: palette.muted,
          backgroundColor: isDarkMode
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.03)",
        }}
      >
        <Pause className="w-5 h-5" />
      </button>

      {/* Game Board */}
      <div className="relative z-10 flex-1 flex items-center justify-center py-4">
        <GameBoard
          grid={game.grid}
          onCellClick={game.handleCellClick}
          onCellMouseDown={game.startPainting}
          onCellMouseEnter={game.paintCell}
          onCellMouseUp={game.endPainting}
          onBoardMouseLeave={game.endPainting}
        />
      </div>

      {/* Instructions hint */}
      <div className="relative z-10 pb-4 text-center">
        <p className="text-xs" style={{ color: palette.muted }}>
          1 click = X mark &nbsp;&bull;&nbsp; 2 clicks = Place moon crest
        </p>
      </div>

      {/* Pause Menu Overlay */}
      {showPause && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 shadow-xl"
            style={{ backgroundColor: palette.surface, color: palette.text }}
          >
            <div className="mb-4 flex items-center justify-center gap-2">
              <img
                src={
                  isDarkMode
                    ? "/assets/moon_dark.svg"
                    : "/assets/moon_light.svg"
                }
                alt=""
                className="h-8 w-8"
                draggable={false}
              />
              <h2
                className="text-xl font-bold text-center"
                style={{ color: palette.text }}
              >
                Paused
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <div
                className="rounded-xl p-3 mb-1"
                style={{ backgroundColor: palette.surfaceAlt }}
              >
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em] mb-2"
                  style={{ color: "#8D6E63" }}
                >
                  Audio
                </p>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <div
                      className="flex items-center justify-between text-sm font-medium"
                      style={{ color: "#4E342E" }}
                    >
                      <span style={{ color: palette.text }}>Music</span>
                      <span style={{ color: palette.muted }}>
                        {game.audioSettings.musicEnabled
                          ? `${Math.round(game.audioSettings.musicVolume * 100)}%`
                          : "Off"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={
                        game.audioSettings.musicEnabled
                          ? game.audioSettings.musicVolume
                          : 0
                      }
                      disabled={!game.audioSettings.musicEnabled}
                      onChange={(event) => {
                        game.playButtonSound();
                        game.setMusicVolume(Number(event.target.value));
                      }}
                      className="w-full accent-[#FFB74D]"
                    />
                    <button
                      onClick={() => {
                        game.playButtonSound();
                        game.toggleMusic();
                      }}
                      className="self-start text-xs font-semibold mt-1"
                      style={{ color: "#8D6E63" }}
                    >
                      {game.audioSettings.musicEnabled ? "Mute" : "Unmute"}
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div
                      className="flex items-center justify-between text-sm font-medium"
                      style={{ color: "#4E342E" }}
                    >
                      <span style={{ color: palette.text }}>Sound Effects</span>
                      <span style={{ color: palette.muted }}>
                        {game.audioSettings.soundEffectsEnabled
                          ? `${Math.round(game.audioSettings.soundEffectsVolume * 100)}%`
                          : "Off"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={
                        game.audioSettings.soundEffectsEnabled
                          ? game.audioSettings.soundEffectsVolume
                          : 0
                      }
                      disabled={!game.audioSettings.soundEffectsEnabled}
                      onChange={(event) => {
                        game.playButtonSound();
                        game.setSoundEffectsVolume(Number(event.target.value));
                      }}
                      className="w-full accent-[#FFB74D]"
                    />
                    <button
                      onClick={() => {
                        game.playButtonSound();
                        game.toggleSoundEffects();
                      }}
                      className="self-start text-xs font-semibold mt-1"
                      style={{ color: "#8D6E63" }}
                    >
                      {game.audioSettings.soundEffectsEnabled
                        ? "Mute"
                        : "Unmute"}
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  game.playButtonSound();
                  setShowPause(false);
                }}
                className="w-full py-2.5 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#FFB74D" }}
              >
                Resume
              </button>

              <button
                onClick={() => {
                  game.playButtonSound();
                  setShowPause(false);
                  game.retryLevel();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#F2EBE3", color: "#4E342E" }}
              >
                <RotateCcw className="w-4 h-4" />
                Restart Level
              </button>

              <button
                onClick={() => {
                  game.playButtonSound();
                  setShowPause(false);
                  game.goToMenu();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#F2EBE3", color: "#4E342E" }}
              >
                <Home className="w-4 h-4" />
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {game.screen === "gameOver" && (
        <GameOver
          level={game.currentLevel}
          onRetry={game.retryLevel}
          onMenu={game.goToMenu}
          onButtonSound={game.playButtonSound}
        />
      )}

      {/* Level Complete Overlay */}
      {game.screen === "levelComplete" && (
        <LevelComplete
          level={game.currentLevel}
          difficulty={game.getCurrentDifficulty()}
          onNext={game.nextLevel}
          onButtonSound={game.playButtonSound}
        />
      )}

      {/* Finished Game Overlay */}
      {game.screen === "finished" && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 shadow-xl text-center"
            style={{ backgroundColor: palette.surface, color: palette.text }}
          >
            <div className="mb-3 flex items-center justify-center gap-2">
              <img
                src={
                  isDarkMode
                    ? "/assets/moon_dark.svg"
                    : "/assets/moon_light.svg"
                }
                alt=""
                className="h-8 w-8"
                draggable={false}
              />
              <h2
                className="text-2xl font-bold"
                style={{ color: palette.text }}
              >
                Congratulations!
              </h2>
            </div>
            <p className="mb-5 text-sm" style={{ color: "#8D6E63" }}>
              You finished all 15 levels.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => {
                  game.playButtonSound();
                  game.startLevel(1);
                }}
                className="w-full py-2.5 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#FFB74D" }}
              >
                Play Again
              </button>
              <button
                onClick={() => {
                  game.playButtonSound();
                  game.goToMenu();
                }}
                className="w-full py-2.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#F2EBE3", color: "#4E342E" }}
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
