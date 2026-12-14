import Brand from "./Brand";
import Icon from "./Icon";

export default function TopBar({
  soundOn,
  theme,
  onHome,
  onToggleSound,
  onToggleTheme,
  onOpenSettings,
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand onClick={onHome} />

        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
            title={soundOn ? "Mute sound effects" : "Enable sound effects"}
          >
            <Icon name={soundOn ? "sound" : "mute"} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <Icon name={theme === "dark" ? "moon" : "sun"} />
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm settings-trigger"
            onClick={onOpenSettings}
          >
            <Icon name="gear" size={16} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
