import AuraBadge, { getAuraInfo } from "./AuraBadge.jsx";
import "./RankingComponents.css";

export default function Podium({ players }) {
  return (
    <section className="podium-grid">
      {players.map((player, index) => {
        const auraInfo = getAuraInfo(player.aura);

        return (
          <article
            key={player.id}
            className={`podium-player podium-${index + 1} ${auraInfo.className}`}
          >
            <div className="podium-rank">#{index + 1}</div>

            <div className="podium-avatar">
              {player.name?.charAt(0)?.toUpperCase() || "?"}
            </div>

            <h2>{player.name}</h2>

            <AuraBadge aura={player.aura} />

            <div className="podium-score">
              <strong>{player.aura}</strong>
              <span>Aura</span>
            </div>

            <small>XP {player.xp}</small>
          </article>
        );
      })}
    </section>
  );
}