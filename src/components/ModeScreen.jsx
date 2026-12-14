import { useMemo } from "react";
import {
  GRID_SIZES,
  MARKS,
  MODES,
  RULES,
  WIN_LENGTHS,
  gridColors,
} from "../game/constants";
import { DIFFICULTIES, getDifficulty } from "../game/difficulties";
import { loadSeries, seriesKeyFor } from "../game/storage";
import Icon from "./Icon";
import Mark from "./Mark";

const SEAT_INFO = [
  { role: "Controller 1", solo: "That's you", party: "Player 1" },
  { role: "Seat 2", solo: "AI · NOVA", party: "Player 2" },
  { role: "Seat 3", solo: "AI · NEO", party: "Player 3" },
  { role: "Seat 4", solo: "AI · ECHO", party: "Player 4" },
];

export default function ModeScreen({
  config,
  names,
  onChange,
  onNameChange,
  onStart,
  onBack,
}) {
  const profileNames = config.mode === "computer" ? names.solo : names.party;
  const difficulty = getDifficulty(config.difficulty);
  const ruleDef = RULES.find((rule) => rule.id === config.rules) ?? RULES[0];
  const isVsAi = config.mode === "computer";

  const seatMarks = MARKS.slice(0, config.players);
  const activeWinLengths = WIN_LENGTHS.filter((k) => k <= config.boardSize);

  const series = useMemo(
    () => loadSeries(seriesKeyFor(config.mode, config)),
    [config.mode, config.boardSize, config.winLength, config.rules, config.players],
  );

  const normalized = (value, fallback) => (value.trim() ? value.trim() : fallback);

  const pickSize = (size) => {
    const k = Math.min(config.winLength, size);
    onChange({ boardSize: size, winLength: k });
  };

  return (
    <div className="setup screen">
      <button type="button" className="back-link" onClick={onBack}>
        <Icon name="arrowLeft" size={15} />
        Back to arena
      </button>

      <div className="setup-head">
        <span className="pill">
          <span className="pill-dot" />
          MATCH CONFIGURATION
        </span>
        <h1>
          Select your <em>battle.</em>
        </h1>
        <p>
          Choose your rivals, reshape the grid from 3×3 to 8×8, and pick the style of
          play before the first mark lands.
        </p>
      </div>

      <div className="setup-grid">
        <div className="setup-main">
          <section className="setup-block">
            <div className="block-head">
              <span className="block-index">01</span>
              <h2>Rivals &amp; seats</h2>
              <span className="block-tag">{config.players} players</span>
            </div>

            <div className="mode-list">
              {MODES.map((item) => {
                const active = config.mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`mode-card ${active ? "is-active" : ""}`}
                    onClick={() => onChange({ mode: item.id })}
                    aria-pressed={active}
                  >
                    <span className="mode-icon">
                      <Icon name={item.id === "computer" ? "cpu" : "users"} size={22} />
                    </span>
                    <span className="mode-body">
                      <span className="mode-kicker">{item.kicker}</span>
                      <strong>{item.name}</strong>
                      <span className="mode-desc">{item.description}</span>
                    </span>
                    <span className="mode-check">
                      <Icon name="check" size={13} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="seat-row">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  className={`seat-chip ${config.players === count ? "is-active" : ""}`}
                  onClick={() => onChange({ players: count })}
                  aria-pressed={config.players === count}
                >
                  <strong>{count}</strong>
                  <span>
                    {count === 2 ? "duel" : count === 3 ? "triangle" : "four-way"}
                  </span>
                </button>
              ))}
              <p className="seat-note">
                {isVsAi
                  ? "Seat 1 is you; other seats are AI opponents."
                  : "Hot-seat every seat — starters rotate each round."}
              </p>
            </div>
          </section>

          <section className="setup-block">
            <div className="block-head">
              <span className="block-index">02</span>
              <h2>The grid</h2>
              <span className="block-tag">
                {config.boardSize}×{config.boardSize} · connect {config.winLength}
              </span>
            </div>

            <div className="size-grid" role="group" aria-label="Board size">
              {GRID_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-chip ${config.boardSize === size ? "is-active" : ""}`}
                  onClick={() => pickSize(size)}
                  aria-pressed={config.boardSize === size}
                >
                  {size}<em>×{size}</em>
                </button>
              ))}
            </div>

            <div className="k-rule">
              <span className="eyebrow">CONNECT</span>
              <div className="k-chips" role="group" aria-label="Line length to win">
                {activeWinLengths.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`k-chip ${config.winLength === k ? "is-active" : ""}`}
                    onClick={() => onChange({ winLength: k })}
                    aria-pressed={config.winLength === k}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <em>marks in a row win the round · 5 on big boards is a real war</em>
            </div>
          </section>

          <section className="setup-block">
            <div className="block-head">
              <span className="block-index">03</span>
              <h2>Style of play</h2>
              <span className="block-tag">{ruleDef.name}</span>
            </div>

            <div className="rule-cards">
              {RULES.map((rule) => {
                const active = config.rules === rule.id;
                return (
                  <button
                    key={rule.id}
                    type="button"
                    className={`rule-card ${active ? "is-active" : ""}`}
                    onClick={() => onChange({ rules: rule.id })}
                    aria-pressed={active}
                  >
                    <span className="rule-card-top">
                      <Icon name={rule.iconName} size={17} />
                      <strong>{rule.name}</strong>
                    </span>
                    <em>{rule.tagline}</em>
                    <span className="rule-card-copy">{rule.blurb}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {isVsAi ? (
            <section className="setup-block">
              <div className="block-head">
                <span className="block-index">04</span>
                <h2>AI difficulty</h2>
                <span className="block-tag">{difficulty.name}</span>
              </div>

              <div className="difficulty-grid">
                {DIFFICULTIES.map((level) => {
                  const active = config.difficulty === level.id;
                  return (
                    <button
                      key={level.id}
                      type="button"
                      className={`difficulty-card ${active ? "is-active" : ""}`}
                      onClick={() => onChange({ difficulty: level.id })}
                      aria-pressed={active}
                    >
                      <span className="difficulty-top">
                        <strong>{level.name}</strong>
                        <span className="difficulty-bars" aria-hidden="true">
                          {[1, 2, 3, 4].map((bar) => (
                            <i key={bar} className={bar <= level.bars ? "is-on" : ""} />
                          ))}
                        </span>
                      </span>
                      <em>{level.tagline}</em>
                    </button>
                  );
                })}
              </div>

              <p className="difficulty-note">
                <Icon name="spark" size={15} />
                <span>{difficulty.blurb} Works on any board size and rule set.</span>
              </p>
            </section>
          ) : null}
        </div>

        <aside className="setup-rail">
          <div className="panel match-card">
            <div className="panel-head">
              <span className="eyebrow">MATCH CARD</span>
              <span className="match-mini-tag">
                {config.boardSize}×{config.boardSize} · K{config.winLength}
              </span>
            </div>

            <div className="name-fields">
              {seatMarks.map((mark, index) => (
                <label
                  key={mark}
                  className="name-field"
                  style={gridColors(mark)}
                >
                  <span className="name-badge">
                    <Mark mark={mark} />
                  </span>
                  <span className="name-field-copy">
                    <span>{SEAT_INFO[index]?.[isVsAi ? "solo" : "party"]}</span>
                    <input
                      type="text"
                      maxLength={16}
                      value={profileNames[mark]}
                      placeholder={`Seat ${index + 1}`}
                      onChange={(event) => onNameChange(mark, event.target.value)}
                      onBlur={(event) =>
                        onNameChange(mark, normalized(event.target.value, profileNames[mark]))
                      }
                    />
                  </span>
                </label>
              ))}
            </div>

            <div className="series-preview">
              <span className="eyebrow">SERIES ON RECORD</span>
              {seatMarks.reduce((sum, mark) => sum + (series[mark] ?? 0), 0) + series.draws === 0 ? (
                <p>First meeting. No history between these exact settings.</p>
              ) : (
                <div className="series-line">
                  {seatMarks.map((mark) => (
                    <span key={mark}>
                      <em>{mark}</em> {series[mark] ?? 0}
                    </span>
                  ))}
                </div>
              )}
              <span className="series-round">
                {series.draws > 0 ? `${series.draws} draws · ` : ""}
                Round {String(series.round).padStart(2, "0")} up next
              </span>
            </div>

            <button type="button" className="btn btn-primary btn-lg match-start" onClick={onStart}>
              Start match
              <Icon name="arrowRight" />
            </button>

            <p className="match-foot">
              <Icon name="shield" size={14} />
              Scores, names and settings are saved on this device.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
