import { useEffect } from "react";
import Icon from "./Icon";

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-thumb" />
    </button>
  );
}

export default function SettingsPanel({
  open,
  settings,
  onChange,
  onClose,
  onClearSeries,
  onClearCareer,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="sheet-layer">
      <div className="sheet-scrim" onClick={onClose} aria-hidden="true" />

      <aside className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <header className="sheet-head">
          <div>
            <span className="eyebrow">PREFERENCES</span>
            <h2 id="settings-title">Settings</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <Icon name="close" />
          </button>
        </header>

        <div className="sheet-body">
          <section className="settings-group">
            <h3>Appearance</h3>

            <div className="settings-row">
              <div className="settings-copy">
                <strong>Theme</strong>
                <span>Switch the arena lighting.</span>
              </div>
              <div className="segmented" role="group" aria-label="Color theme">
                <button
                  type="button"
                  aria-pressed={settings.theme === "dark"}
                  className={settings.theme === "dark" ? "is-active" : ""}
                  onClick={() => onChange({ theme: "dark" })}
                >
                  <Icon name="moon" size={14} /> Dark
                </button>
                <button
                  type="button"
                  aria-pressed={settings.theme === "light"}
                  className={settings.theme === "light" ? "is-active" : ""}
                  onClick={() => onChange({ theme: "light" })}
                >
                  <Icon name="sun" size={14} /> Light
                </button>
              </div>
            </div>

            <div className="settings-row">
              <div className="settings-copy">
                <strong>Motion</strong>
                <span>Animate marks, transitions and the board.</span>
              </div>
              <Switch
                checked={settings.motion}
                label="Interface motion"
                onChange={(value) => onChange({ motion: value })}
              />
            </div>

            <div className="settings-row">
              <div className="settings-copy">
                <strong>Celebration</strong>
                <span>Confetti when a round is won.</span>
              </div>
              <Switch
                checked={settings.confetti}
                label="Celebration confetti"
                onChange={(value) => onChange({ confetti: value })}
              />
            </div>
          </section>

          <section className="settings-group">
            <h3>Audio</h3>

            <div className="settings-row">
              <div className="settings-copy">
                <strong>Sound effects</strong>
                <span>Marks, wins and interface tones.</span>
              </div>
              <Switch
                checked={settings.sound}
                label="Sound effects"
                onChange={(value) => onChange({ sound: value })}
              />
            </div>
          </section>

          <section className="settings-group">
            <h3>Local data</h3>
            <p className="settings-note">
              TRIAD stores your scores, career record and preferences in this browser. Nothing
              leaves the device.
            </p>

            <button type="button" className="data-btn" onClick={onClearSeries}>
              <span>
                <strong>Clear saved scores</strong>
                <em>Series scores for every mode and difficulty.</em>
              </span>
              <Icon name="refresh" size={16} />
            </button>

            <button type="button" className="data-btn data-btn--danger" onClick={onClearCareer}>
              <span>
                <strong>Clear career stats</strong>
                <em>Win rate, streak history and fastest wins.</em>
              </span>
              <Icon name="close" size={16} />
            </button>
          </section>

          <section className="settings-group settings-group--about">
            <div className="about-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div>
              <strong>TRIAD · v1.0</strong>
              <span>Three lines. One victor. Built with React and Vite.</span>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
