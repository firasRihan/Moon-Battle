import { Play, HelpCircle, Moon, SunMedium } from "lucide-react";
import { CosmicBackdrop } from "./CosmicBackdrop";

interface MainMenuProps {
  maxLevel: number;
  audioSettings: {
    musicEnabled: boolean;
    soundEffectsEnabled: boolean;
    musicVolume: number;
    soundEffectsVolume: number;
  };
  onPlay: () => void;
  onHowToPlay: () => void;
  onToggleMusic: (enabled?: boolean) => void;
  onToggleSoundEffects: (enabled?: boolean) => void;
  onSetMusicVolume: (value: number) => void;
  onSetSoundEffectsVolume: (value: number) => void;
  onButtonSound: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export function MainMenu({
  maxLevel,
  audioSettings,
  onPlay,
  onHowToPlay,
  onToggleMusic,
  onToggleSoundEffects,
  onSetMusicVolume,
  onSetSoundEffectsVolume,
  onButtonSound,
  isDarkMode,
  onToggleTheme,
}: MainMenuProps) {
  const palette = isDarkMode
    ? {
        background: "#060816",
        surface: "#111827",
        surfaceAlt: "#172033",
        text: "#F8FAFC",
        muted: "#94A3B8",
        accent: "#7DD3FC",
      }
    : {
        background: "#FFF8F0",
        surface: "#FFF1E6",
        surfaceAlt: "#F2EBE3",
        text: "#4E342E",
        muted: "#8D6E63",
        accent: "#FFB74D",
      };

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4"
      style={{ backgroundColor: palette.background }}
    >
      <CosmicBackdrop isDarkMode={isDarkMode} variant="menu" />
      {/* Title */}
      <div className="relative z-10 flex flex-col items-center mb-10">
        <img
          src={"/assets/moon.svg"}
          alt="Moon Battle"
          className="mb-4 h-24 w-24 drop-shadow-lg"
          draggable={false}
        />
        <h1
          className="text-5xl font-bold tracking-tight mb-2"
          style={{ color: palette.text, fontFamily: "Nunito, sans-serif" }}
        >
          Moon Battle
        </h1>
        <p className="text-sm font-medium" style={{ color: palette.muted }}>
          A logic puzzle with moon crests
        </p>
      </div>

      {/* Progress */}
      {maxLevel > 1 && (
        <div
          className="mb-6 px-4 py-2 rounded-full text-sm font-medium"
          style={{ backgroundColor: palette.surfaceAlt, color: palette.muted }}
        >
          Highest Level Reached: {maxLevel}
        </div>
      )}

      {/* Buttons */}
      <div className="relative z-10 flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={() => {
            onButtonSound();
            onPlay();
          }}
          className="flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl text-white font-semibold text-lg shadow-md transition-all duration-200 hover:shadow-lg hover:translate-y-[-2px] active:translate-y-[1px] active:shadow-sm"
          style={{ backgroundColor: palette.accent }}
        >
          <Play className="w-5 h-5" fill="white" />
          Play
        </button>

        <button
          onClick={() => {
            onButtonSound();
            onHowToPlay();
          }}
          className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-md active:translate-y-[1px]"
          style={{ backgroundColor: palette.surfaceAlt, color: palette.text }}
        >
          <HelpCircle className="w-5 h-5" />
          How to Play
        </button>
      </div>

      <button
        onClick={() => {
          onButtonSound();
          onToggleTheme();
        }}
        className="relative z-10 mt-4 flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold"
        style={{ backgroundColor: palette.surfaceAlt, color: palette.text }}
      >
        {isDarkMode ? (
          <SunMedium className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
        {isDarkMode ? "Light Mode" : "Dark Mode"}
      </button>

      {/* Settings */}
      <div
        className="relative z-10 w-full max-w-xs mt-4 rounded-2xl p-4 shadow-sm"
        style={{ backgroundColor: palette.surface }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-[0.2em] mb-3"
          style={{ color: "#8D6E63" }}
        >
          Settings
        </p>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <div
              className="flex items-center justify-between text-sm font-medium"
              style={{ color: "#4E342E" }}
            >
              <span style={{ color: palette.text }}>Music</span>
              <span style={{ color: palette.muted }}>
                {audioSettings.musicEnabled
                  ? `${Math.round(audioSettings.musicVolume * 100)}%`
                  : "Off"}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={audioSettings.musicEnabled ? audioSettings.musicVolume : 0}
              disabled={!audioSettings.musicEnabled}
              onChange={(event) => {
                onButtonSound();
                onSetMusicVolume(Number(event.target.value));
              }}
              className="w-full accent-[#FFB74D]"
            />
            <button
              onClick={() => {
                onButtonSound();
                onToggleMusic();
              }}
              className="self-start text-xs font-semibold mt-1"
              style={{ color: "#8D6E63" }}
            >
              {audioSettings.musicEnabled ? "Mute" : "Unmute"}
            </button>
          </div>
          <div className="flex flex-col gap-1">
            <div
              className="flex items-center justify-between text-sm font-medium"
              style={{ color: "#4E342E" }}
            >
              <span style={{ color: palette.text }}>Sound Effects</span>
              <span style={{ color: palette.muted }}>
                {audioSettings.soundEffectsEnabled
                  ? `${Math.round(audioSettings.soundEffectsVolume * 100)}%`
                  : "Off"}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={
                audioSettings.soundEffectsEnabled
                  ? audioSettings.soundEffectsVolume
                  : 0
              }
              disabled={!audioSettings.soundEffectsEnabled}
              onChange={(event) => {
                onButtonSound();
                onSetSoundEffectsVolume(Number(event.target.value));
              }}
              className="w-full accent-[#FFB74D]"
            />
            <button
              onClick={() => {
                onButtonSound();
                onToggleSoundEffects();
              }}
              className="self-start text-xs font-semibold mt-1"
              style={{ color: "#8D6E63" }}
            >
              {audioSettings.soundEffectsEnabled ? "Mute" : "Unmute"}
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <p
        className="relative z-10 mt-8 text-xs"
        style={{ color: palette.muted }}
      >
        One click = X mark &bull; Double click = Place moon crest
      </p>
    </div>
  );
}
