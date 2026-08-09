import { useState, useMemo, useEffect } from "react";
import skins from "./skins.json";
import TeamBuilder from "./TeamBuilder.jsx";
import "./App.css";

const RARITIES = ["C", "UC", "R", "UR", "L"];
const RARITY_LABELS = {
  C: "Common",
  UC: "Uncommon",
  R: "Rare",
  UR: "Ultra-Rare",
  L: "Legendary",
};

const SORT_FIELDS = ["None", "HP", "Attack", "Defense", "Speed"];

const THEMES = [
  { id: "theme-silly", label: "Silly" },
  { id: "theme-pirate", label: "Pirate" },
  { id: "theme-scifi", label: "Sci-Fi" },
  { id: "theme-pink", label: "Pretty in Pink" },
];

const EFFECTS = [
  {
    name: "Bleeding",
    duration: "7 turns",
    details: ["-5 health", "-2 defense"],
  },
  {
    name: "Blessed",
    duration: "3 turns",
    details: ["+5 health", "+15 health", "+20 health"],
  },
  {
    name: "Burnout",
    duration: "3 turns",
    details: ["-50 speed", "-100 speed", "-300 speed"],
  },
  {
    name: "Cursed",
    duration: "2 turns",
    details: ["Take 1/3 of damage dealt as self-damage"],
  },
  {
    name: "Dizzy",
    duration: "1 turn",
    details: ["50% chance to do no damage on attack"],
  },
  {
    name: "Doomed",
    duration: "5 turns",
    details: ["-1 health", "-1 health", "-1 health", "-200 health"],
  },
  {
    name: "Frozen",
    duration: "2 turns",
    details: ["Speed becomes 50"],
  },
  {
    name: "Ice Burn",
    duration: "3 turns",
    details: ["-10 health", "-30 speed", "-10 health", "-45 speed", "-5 health", "-100 speed"],
  },
  {
    name: "Lucky",
    duration: "1 turn",
    details: ["Crit chance ×2"],
  },
  {
    name: "On Fire",
    duration: "5 turns",
    details: ["-10 health"],
  },
  {
    name: "Paralyzed",
    duration: "1 turn",
    details: ["-7 health per turn", "Cannot attack"],
  },
  {
    name: "Poisoned",
    duration: "5 turns",
    details: ["-5 health", "-15 health", "-25 health", "-15 health", "-5 health"],
  },
  {
    name: "Purified",
    duration: "2 turns",
    details: ["Immune to other effects"],
  },
  {
    name: "Slow",
    duration: "1 turn",
    details: ["Speed becomes 1"],
  },
  {
    name: "Stinky",
    duration: "2 turns",
    details: ["-5 defense", "-20 speed", "-5 defense", "-20 speed", "+5 attack"],
  },
  {
    name: "Strengthened",
    duration: "1 turn",
    details: ["Defense becomes 50"],
  },
  {
    name: "Stunned",
    duration: "1 turn",
    details: ["Cannot attack"],
  },
  {
    name: "Tired",
    duration: "1 turn",
    details: ["Cannot attack", "Cannot attack for the rest of the current turn"],
  },
  {
    name: "Weak",
    duration: "1 turn",
    details: ["Cannot block"],
  },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState("All");
  const [sortField, setSortField] = useState("None");
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "theme-silly";
    try {
      return window.localStorage.getItem("linguineTheme") || "theme-silly";
    } catch {
      return "theme-silly";
    }
  });
  const [themeCooldown, setThemeCooldown] = useState(false);
  const [selected, setSelected] = useState(null);
  const [teams, setTeams] = useState(() => {
    if (typeof window === "undefined") return [{ name: "Team 1", entries: [] }];
    try {
      const stored = window.localStorage.getItem("linguineTeams");
      return stored ? JSON.parse(stored) : [{ name: "Team 1", entries: [] }];
    } catch {
      return [{ name: "Team 1", entries: [] }];
    }
  });
  const [activeTeamIndex, setActiveTeamIndex] = useState(() => {
    if (typeof window === "undefined") return 0;
    try {
      const stored = window.localStorage.getItem("linguineActiveTeamIndex");
      return stored ? Number(stored) : 0;
    } catch {
      return 0;
    }
  });
  const [tab, setTab] = useState("gallery"); // "gallery" or "team"

  const currentTeam = teams[activeTeamIndex] || teams[0];

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("linguineTeams", JSON.stringify(teams));
      window.localStorage.setItem("linguineActiveTeamIndex", String(activeTeamIndex));
    } catch {
      // ignore storage errors
    }
  }, [teams, activeTeamIndex]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("linguineTheme", theme);
      document.body.classList.remove("theme-silly", "theme-pirate", "theme-scifi", "theme-pink");
      document.body.classList.add(theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (!themeCooldown) return;
    const timer = setTimeout(() => setThemeCooldown(false), 5000);
    return () => clearTimeout(timer);
  }, [themeCooldown]);

  const filtered = useMemo(() => {
    const filteredSkins = skins.filter((s) => {
      const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
      const matchesRarity = rarity === "All" || s.rarity === rarity;
      return matchesSearch && matchesRarity;
    });

    if (sortField === "None") {
      return filteredSkins;
    }

    const sortKey = sortField.toLowerCase();
    return [...filteredSkins].sort((a, b) => {
      return Number(b.stats[sortKey]) - Number(a.stats[sortKey]);
    });
  }, [search, rarity, sortField]);

  function addToTeam(skin, role) {
    if (currentTeam.entries.some((entry) => entry.skin.name === skin.name)) return; // already on team

    const leaderCount = currentTeam.entries.filter((entry) => entry.role === "leader").length;
    const supportCount = currentTeam.entries.filter((entry) => entry.role === "support").length;

    if (role === "leader" && leaderCount >= 3) return;
    if (role === "support" && supportCount >= 4) return;

    setTeams(
      teams.map((team, index) =>
        index === activeTeamIndex
          ? { ...team, entries: [...team.entries, { skin, role }] }
          : team
      )
    );
  }

  function removeFromTeam(skinName) {
    setTeams(
      teams.map((team, index) =>
        index === activeTeamIndex
          ? { ...team, entries: team.entries.filter((entry) => entry.skin.name !== skinName) }
          : team
      )
    );
  }

  function renumberTeams(teamList) {
    return teamList.map((team, index) => ({
      ...team,
      name: `Team ${index + 1}`,
    }));
  }

  function addNewTeam() {
    const nextTeams = renumberTeams(teams);
    const newTeam = { name: `Team ${nextTeams.length + 1}`, entries: [] };
    setTeams([...nextTeams, newTeam]);
    setActiveTeamIndex(nextTeams.length);
  }

  function deleteCurrentTeam() {
    if (teams.length <= 1) return;
    const nextTeams = renumberTeams(teams.filter((_, index) => index !== activeTeamIndex));
    const nextActive = Math.max(0, activeTeamIndex - 1);
    setTeams(nextTeams);
    setActiveTeamIndex(nextActive);
  }

  return (
    <div className="app">
      <h1>Linguine Team Builder</h1>

      <div className="theme-switcher">
        <label htmlFor="theme-select">
          Theme {themeCooldown ? "(cooldown)" : ""}
        </label>
        <select
          id="theme-select"
          value={theme}
          onChange={(e) => {
            setTheme(e.target.value);
            setThemeCooldown(true);
          }}
          disabled={themeCooldown}
        >
          {THEMES.map((option) => (
            <option key={option.id} value={option.id}>{option.label}</option>
          ))}
        </select>
      </div>

      <div className="nav-tabs">
        <button
          className={tab === "gallery" ? "active" : ""}
          onClick={() => setTab("gallery")}
        >
          Gallery
        </button>
        <button
          className={tab === "team" ? "active" : ""}
          onClick={() => setTab("team")}
        >
          Team Builder ({currentTeam.entries.length})
        </button>
        <button
          className={tab === "effects" ? "active" : ""}
          onClick={() => setTab("effects")}
        >
          Effects
        </button>
      </div>

      {tab === "gallery" && (
        <>
          <div className="controls">
            <input
              type="text"
              placeholder="Search skins..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={rarity} onChange={(e) => setRarity(e.target.value)}>
              <option value="All">All Rarities</option>
              {RARITIES.map((r) => (
                <option key={r} value={r}>{RARITY_LABELS[r]}</option>
              ))}
            </select>
            <select value={sortField} onChange={(e) => setSortField(e.target.value)}>
              {SORT_FIELDS.map((field) => (
                <option key={field} value={field}>{field}</option>
              ))}
            </select>
          </div>

          <p className="count">{filtered.length} skins</p>

          <div className="grid">
            {filtered.map((skin) => {
              const alreadySelected = currentTeam.entries.some((entry) => entry.skin.name === skin.name);
              const leaderFull = currentTeam.entries.filter((entry) => entry.role === "leader").length >= 3;
              const supportFull = currentTeam.entries.filter((entry) => entry.role === "support").length >= 4;

              return (
                <div
                  key={skin.name}
                  className={`card rarity-${skin.rarity}`}
                  onClick={() => setSelected(skin)}
                >
                  <img src={`/skins/${skin.image}`} alt={skin.name} loading="lazy" />
                  <div className="card-name">{skin.name}</div>
                  <div className="card-rarity">{skin.rarity}</div>
                  <div className="card-footer">
                    <button
                      className="card-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToTeam(skin, "leader");
                      }}
                      disabled={alreadySelected || leaderFull}
                    >
                      Leader
                    </button>
                    <button
                      className="card-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToTeam(skin, "support");
                      }}
                      disabled={alreadySelected || supportFull}
                    >
                      Support
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "team" && (
        <div className="team-page">
          <div className="team-selector">
            {teams.map((team, index) => (
              <button
                key={team.name}
                className={index === activeTeamIndex ? "active selector-button" : "selector-button"}
                onClick={() => setActiveTeamIndex(index)}
              >
                {team.name} ({team.entries.length})
              </button>
            ))}
            <button className="add-team-btn" onClick={addNewTeam}>
              + New Team
            </button>
            {teams.length > 1 && (
              <button className="remove-btn team-delete-btn" onClick={deleteCurrentTeam}>
                Delete Team
              </button>
            )}
          </div>

          <TeamBuilder team={currentTeam.entries} removeFromTeam={removeFromTeam} />
        </div>
      )}

      {tab === "effects" && (
        <div className="effects-page">
          <h2>Effects</h2>
          <div className="effects-grid">
            {EFFECTS.map((effect) => (
              <div key={effect.name} className="effect-card">
                <h3>{effect.name}</h3>
                <p className="effect-duration">Duration: {effect.duration}</p>
                <ul>
                  {effect.details.map((detail, idx) => (
                    <li key={idx}>{detail}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>×</button>
            <img src={`/skins/${selected.image}`} alt={selected.name} />
            <h2>{selected.name}</h2>
            <p className="rarity-label">{RARITY_LABELS[selected.rarity]}</p>
            <p className="desc">{selected.description}</p>

            <div className="stats">
              <div><span>HP</span>{selected.stats.hp}</div>
              <div><span>Attack</span>{selected.stats.attack}</div>
              <div><span>Defense</span>{selected.stats.defense}</div>
              <div><span>Speed</span>{selected.stats.speed}</div>
              <div><span>Total</span>{selected.stats.total}</div>
            </div>

            <p><strong>Attack Style:</strong> {selected.attack_style}</p>
            {selected.supporter_ability && selected.supporter_ability !== "None" && (
              <p><strong>Supporter:</strong> {selected.supporter_ability}</p>
            )}
            {selected.ability1 && <p><strong>Ability 1:</strong> {selected.ability1}</p>}
            {selected.ability2 && <p><strong>Ability 2:</strong> {selected.ability2}</p>}

            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              <button
                className="add-team-btn"
                onClick={() => addToTeam(selected, "leader")}
                disabled={currentTeam.entries.some((entry) => entry.skin.name === selected.name) ||
                  currentTeam.entries.filter((entry) => entry.role === "leader").length >= 3}
              >
                {currentTeam.entries.some((entry) => entry.skin.name === selected.name)
                  ? "Already on team"
                  : currentTeam.entries.filter((entry) => entry.role === "leader").length >= 3
                  ? "Leader slots full"
                  : "Add as Leader"}
              </button>

              <button
                className="add-team-btn"
                onClick={() => addToTeam(selected, "support")}
                disabled={currentTeam.entries.some((entry) => entry.skin.name === selected.name) ||
                  currentTeam.entries.filter((entry) => entry.role === "support").length >= 4}
              >
                {currentTeam.entries.some((entry) => entry.skin.name === selected.name)
                  ? "Already on team"
                  : currentTeam.entries.filter((entry) => entry.role === "support").length >= 4
                  ? "Support slots full"
                  : "Add as Support"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}