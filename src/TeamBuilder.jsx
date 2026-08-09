const RARITY_LABELS = {
  C: "Common",
  UC: "Uncommon",
  R: "Rare",
  UR: "Ultra-Rare",
  L: "Legendary",
};

export default function TeamBuilder({ team, removeFromTeam }) {
  const leaders = team.filter((entry) => entry.role === "leader").map((entry) => entry.skin);
  const supports = team.filter((entry) => entry.role === "support").map((entry) => entry.skin);

  const totals = leaders.reduce(
    (acc, skin) => {
      acc.hp += Number(skin.stats.hp) || 0;
      acc.attack += Number(skin.stats.attack) || 0;
      acc.defense += Number(skin.stats.defense) || 0;
      acc.speed += Number(skin.stats.speed) || 0;
      return acc;
    },
    { hp: 0, attack: 0, defense: 0, speed: 0 }
  );

  if (team.length === 0) {
    return (
      <div className="team-builder">
        <p>Your team is empty. Go to the Gallery, click a skin, then add it as a Leader or Support.</p>
      </div>
    );
  }

  return (
    <div className="team-builder">
      <h2>Your Team</h2>
      <p>Leaders: {leaders.length}/3 · Supports: {supports.length}/4</p>

      <h3>Leaders</h3>
      {leaders.length === 0 ? (
        <p>No leaders selected yet.</p>
      ) : (
        <div className="team-grid">
          {leaders.map((skin) => (
            <div key={skin.name} className={`card rarity-${skin.rarity}`}>
              <img src={`/skins/${skin.image}`} alt={skin.name} />
              <div className="card-name">{skin.name}</div>
              <div className="card-rarity">{RARITY_LABELS[skin.rarity]}</div>
              {skin.ability1 && (
                <p className="card-ability" title={skin.ability1}>
                  <strong>Ability 1:</strong> {skin.ability1}
                </p>
              )}
              {skin.ability2 && (
                <p className="card-ability" title={skin.ability2}>
                  <strong>Ability 2:</strong> {skin.ability2}
                </p>
              )}
              <div className="card-footer">
                <button className="remove-btn" onClick={() => removeFromTeam(skin.name)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3>Supports</h3>
      {supports.length === 0 ? (
        <p>No supports selected yet.</p>
      ) : (
        <div className="team-grid">
          {supports.map((skin) => (
            <div key={skin.name} className={`card rarity-${skin.rarity}`}>
              <img src={`/skins/${skin.image}`} alt={skin.name} />
              <div className="card-name">{skin.name}</div>
              <div className="card-rarity">{RARITY_LABELS[skin.rarity]}</div>
              {skin.supporter_ability && skin.supporter_ability !== "None" ? (
                <p className="card-ability" title={skin.supporter_ability}>
                  <strong>Support Ability:</strong> {skin.supporter_ability}
                </p>
              ) : (
                <p className="card-ability"> <strong>Support Ability:</strong> None</p>
              )}
              <div className="card-footer">
                <button className="remove-btn" onClick={() => removeFromTeam(skin.name)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3>Leader Totals</h3>
      <div className="stats">
        <div><span>HP</span>{totals.hp}</div>
        <div><span>Attack</span>{totals.attack}</div>
        <div><span>Defense</span>{totals.defense}</div>
        <div><span>Speed</span>{totals.speed}</div>
      </div>
    </div>
  );
}