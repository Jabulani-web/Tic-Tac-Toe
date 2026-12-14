import { useCallback, useEffect, useState } from "react";
import "./App.css";
import ConfirmDialog from "./components/ConfirmDialog";
import GameScreen from "./components/GameScreen";
import LoadingScreen from "./components/LoadingScreen";
import ModeScreen from "./components/ModeScreen";
import SettingsPanel from "./components/SettingsPanel";
import TopBar from "./components/TopBar";
import WelcomeScreen from "./components/WelcomeScreen";
import { playSfx, unlockAudio } from "./game/sound";
import { EMPTY_STATS, addLeaderboardEntry, recordRound } from "./game/stats";
import { clearSavedSeries } from "./game/storage";
import { usePersistentState } from "./hooks/usePersistentState";

const DEFAULT_SETTINGS = { sound: true, theme: "dark", motion: true, confetti: true };

const DEFAULT_CONFIG = {
  mode: "computer",
  difficulty: "medium",
  boardSize: 3,
  winLength: 3,
  rules: "classic",
  players: 2,
};

const DEFAULT_NAMES = {
  solo: { X: "You", O: "NOVA", T: "NEO", S: "ECHO" },
  party: { X: "Player One", O: "Player Two", T: "Player Three", S: "Player Four" },
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState("welcome"); // welcome | setup | game
  const [settings, setSettings] = usePersistentState("triad:settings:v1", DEFAULT_SETTINGS);
  const [names, setNames] = usePersistentState("triad:names:v2", DEFAULT_NAMES);
  const [stats, setStats] = usePersistentState("triad:stats:v1", EMPTY_STATS);
  const [leaderboard, setLeaderboard] = usePersistentState("triad:leaderboard:v1", []);

  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [matchId, setMatchId] = useState(0);
  const [dataVersion, setDataVersion] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const finishLoading = useCallback(() => setLoading(false), []);

  // Apply theme + motion to the root element so CSS tokens switch globally.
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme === "light" ? "light" : "dark";
    document.documentElement.dataset.motion = settings.motion ? "on" : "off";
  }, [settings.theme, settings.motion]);

  // WebAudio needs a real user gesture before it can play.
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [phase, matchId]);

  useEffect(() => {
    const locked = settingsOpen || Boolean(confirm);
    document.body.classList.toggle("no-scroll", locked);
    return () => document.body.classList.remove("no-scroll");
  }, [settingsOpen, confirm]);

  const activeNames =
    (config.mode === "computer" ? names.solo : names.party) ?? DEFAULT_NAMES.solo;

  const toggleSound = useCallback(() => {
    const next = !settings.sound;
    setSettings((prev) => ({ ...prev, sound: next }));
    playSfx("click", next);
  }, [setSettings, settings.sound]);

  const toggleTheme = useCallback(() => {
    const next = settings.theme === "dark" ? "light" : "dark";
    setSettings((prev) => ({ ...prev, theme: next }));
    playSfx("open", settings.sound);
  }, [setSettings, settings.sound, settings.theme]);

  const goHome = useCallback(() => {
    playSfx("click", settings.sound);
    setPhase("welcome");
  }, [settings.sound]);

  const startSetup = useCallback(() => {
    playSfx("open", settings.sound);
    setPhase("setup");
  }, [settings.sound]);

  const startMatch = useCallback(() => {
    playSfx("shuffle", settings.sound);
    setMatchId((id) => id + 1);
    setPhase("game");
  }, [settings.sound]);

  const handleRoundComplete = useCallback(
    ({ winner, moves, duration, difficulty, name, grid }) => {
      setStats((prev) => recordRound(prev, { winner, moves }));

      if (winner === "X") {
        setLeaderboard((prev) =>
          addLeaderboardEntry(prev, {
            id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
            name,
            difficulty,
            grid,
            moves,
            duration,
            at: Date.now(),
          }),
        );
      }
    },
    [setLeaderboard, setStats],
  );

  const askClearSeries = useCallback(() => {
    setConfirm({
      title: "Clear saved scores?",
      message:
        "Every saved series — scores, round counters and per-mode standings — will be deleted from this browser. Career stats are untouched.",
      confirmLabel: "Clear scores",
      tone: "danger",
      action: () => {
        clearSavedSeries();
        setDataVersion((version) => version + 1);
      },
    });
  }, []);

  const askClearCareer = useCallback(() => {
    setConfirm({
      title: "Clear career stats?",
      message:
        "Your win rate, streak history and local leaderboard of fastest wins will be erased. This cannot be undone.",
      confirmLabel: "Clear career",
      tone: "danger",
      action: () => {
        setStats(EMPTY_STATS);
        setLeaderboard([]);
      },
    });
  }, [setLeaderboard, setStats]);

  if (loading) {
    return <LoadingScreen onDone={finishLoading} reduceMotion={!settings.motion} />;
  }

  const gameKey = `${config.mode}:${config.difficulty}:${matchId}:${dataVersion}`;

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        <span className="backdrop-orb backdrop-orb--one" />
        <span className="backdrop-orb backdrop-orb--two" />
        <span className="backdrop-grid" />
        <span className="backdrop-scan" />
      </div>

      <TopBar
        soundOn={settings.sound}
        theme={settings.theme}
        onHome={goHome}
        onToggleSound={toggleSound}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="app-main">
        {phase === "welcome" ? (
          <WelcomeScreen
            stats={stats}
            leaderboard={leaderboard}
            playerName={names.solo?.X ?? "You"}
            onStart={startSetup}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : phase === "setup" ? (
          <ModeScreen
            config={config}
            names={names}
            onChange={(patch) =>
              setConfig((prev) => {
                const next = { ...prev, ...patch };
                // Keep the connection length inside the chosen board.
                next.boardSize = Math.min(Math.max(Number(next.boardSize) || 3, 3), 8);
                next.winLength = Math.min(Math.max(Number(next.winLength) || 3, 3), next.boardSize, 5);
                next.players = Math.min(Math.max(Number(next.players) || 2, 2), 4);
                return next;
              })
            }
            onNameChange={(mark, value) => {
              const profile = config.mode === "computer" ? "solo" : "party";
              setNames((prev) => ({
                ...prev,
                [profile]: { ...prev[profile], [mark]: value },
              }));
            }}
            onStart={startMatch}
            onBack={goHome}
          />
        ) : (
          <GameScreen
            key={gameKey}
            config={config}
            names={activeNames}
            settings={settings}
            stats={stats}
            blocked={settingsOpen || Boolean(confirm)}
            onExit={startSetup}
            onOpenSettings={() => setSettingsOpen(true)}
            onRoundComplete={handleRoundComplete}
          />
        )}
      </main>

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        onChange={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onClose={() => setSettingsOpen(false)}
        onClearSeries={askClearSeries}
        onClearCareer={askClearCareer}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        tone={confirm?.tone}
        onConfirm={() => {
          confirm?.action?.();
          setConfirm(null);
          playSfx("click", settings.sound);
        }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
