import "./RankingComponents.css";

export function getAuraInfo(aura) {
  if (aura >= 2500) return { label: "Divina", icon: "🌌", className: "aura-divine" };
  if (aura >= 1000) return { label: "Lendária", icon: "🔥", className: "aura-legendary" };
  if (aura >= 500) return { label: "Épica", icon: "💜", className: "aura-epic" };
  if (aura >= 250) return { label: "Azul", icon: "💙", className: "aura-blue" };
  if (aura >= 100) return { label: "Verde", icon: "💚", className: "aura-green" };

  return { label: "Inicial", icon: "✨", className: "aura-basic" };
}

export default function AuraBadge({ aura }) {
  const auraInfo = getAuraInfo(aura);

  return (
    <span className={`aura-badge ${auraInfo.className}`}>
      {auraInfo.icon} Aura {auraInfo.label}
    </span>
  );
}