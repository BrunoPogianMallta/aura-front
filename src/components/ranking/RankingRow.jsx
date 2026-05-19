import AuraBadge, { getAuraInfo } from "./AuraBadge.jsx";
import "./RankingComponents.css";

export default function RankingRow({ player, position, highlighted }) {
  const auraInfo = getAuraInfo(player.aura);

  return (
    <article
      className={`ranking-live-row ${auraInfo.className} ${
        highlighted ? "highlighted" : ""
      }`}
    >
      <span className="row-rank">#{position}</span>

      <div className="row-player">
        <div className="row-avatar">
          {player.name?.charAt(0)?.toUpperCase() || "?"}
        </div>

        <div>
          <strong>{player.name}</strong>
          <AuraBadge aura={player.aura} />
        </div>
      </div>

      <span className="row-xp">XP {player.xp}</span>

      <strong className="row-aura">{player.aura} Aura</strong>
    </article>
  );
}