import { useGameState } from "@/hooks/useGameState";
import { MainMenu } from "@/components/MainMenu";
import { HowToPlay } from "@/components/HowToPlay";
import { GameBoard } from "@/components/GameBoard";
import { HUD } from "@/components/HUD";
import { GameOver } from "@/components/GameOver";
import { LevelComplete } from "@/components/LevelComplete";
import { Pause, Home, RotateCcw } from "lucide-react";
import { useState } from "react";

function App() {
  const game = useGameState();
  const [showPause, setShowPause] = useState(false);

  if (game.screen === "menu") {
    return (
      <MainMenu
        maxLevel={game.maxLevelReached}
        onPlay={game.startGame}
        onHowToPlay={game.showHowToPlay}
      />
    );
  }

  if (game.screen === "howToPlay") {
    return (
      <>
        <MainMenu
          maxLevel={game.maxLevelReached}
          onPlay={game.startGame}
          onHowToPlay={game.showHowToPlay}
        />
        <HowToPlay onClose={game.hideHowToPlay} />
      </>
    );
  }

  // Game screens (playing, levelComplete, gameOver)
  return (
    <div
      className="flex flex-col items-center min-h-screen relative"
      style={{ backgroundColor: "#FFF8F0" }}
    >
      {/* HUD */}
      <HUD
        level={game.currentLevel}
        difficulty={game.getCurrentDifficulty()}
        lives={game.lives}
        shakeHeart={game.shakeHeart}
      />

      {/* Pause button */}
      <button
        onClick={() => setShowPause(true)}
        className="absolute top-3 right-3 p-2 rounded-full transition-colors hover:bg-black/5"
        style={{ color: "#8D6E63" }}
      >
        <Pause className="w-5 h-5" />
      </button>

      {/* Game Board */}
      {console.log("game.grid:", game.grid)}
      <div className="flex-1 flex items-center justify-center py-4">
        <GameBoard grid={game.grid} onCellClick={game.handleCellClick} />
      </div>

      {/* Instructions hint */}
      <div className="pb-4 text-center">
        <p className="text-xs" style={{ color: "#BCAAA4" }}>
          1 click = X mark &nbsp;&bull;&nbsp; 2 clicks = Place dog
        </p>
      </div>

      {/* Pause Menu Overlay */}
      {showPause && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="w-full max-w-xs rounded-2xl p-6 shadow-xl"
            style={{ backgroundColor: "#FFF8F0" }}
          >
            <h2
              className="text-xl font-bold text-center mb-4"
              style={{ color: "#4E342E" }}
            >
              Paused
            </h2>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => setShowPause(false)}
                className="w-full py-2.5 rounded-xl text-white font-semibold transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
                style={{ backgroundColor: "#FFB74D" }}
              >
                Resume
              </button>

              <button
                onClick={() => {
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
        />
      )}

      {/* Level Complete Overlay */}
      {game.screen === "levelComplete" && (
        <LevelComplete
          level={game.currentLevel}
          difficulty={game.getCurrentDifficulty()}
          onNext={game.nextLevel}
        />
      )}
    </div>
  );
}

export default App;
