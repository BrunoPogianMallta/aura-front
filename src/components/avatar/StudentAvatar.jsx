import "./StudentAvatar.css";
import { avatarConfig } from "./avatarConfig";

function renderLayer(slot, asset) {
  if (!asset) return null;

  const config =
    avatarConfig[slot] || {};

  return (
    <img
      className={`avatar-layer ${slot.toLowerCase()}-layer`}
      src={asset}
      alt={slot}
      style={{
        width: config.width,
        height: config.height,
        left: config.left,
        top: config.top,
        right: config.right,
        bottom: config.bottom,
        zIndex: config.zIndex,
        opacity: config.opacity,
      }}
    />
  );
}

export default function StudentAvatar({
  equipped = {},
  size = 340,
}) {
  return (
    <div
      className="avatar-root"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {/* AURA */}
      {renderLayer(
        "AURA",
        equipped.AURA?.item?.asset
      )}

      {/* BASE */}
      {renderLayer(
        "BASE",
        "/assets/avatar/body/base.png"
      )}

      {/* BODY */}
      {renderLayer(
        "BODY",
        equipped.BODY?.item?.asset
      )}

      {/* HEAD */}
      {renderLayer(
        "HEAD",
        equipped.HEAD?.item?.asset
      )}

      {/* WEAPON */}
      {renderLayer(
        "WEAPON",
        equipped.WEAPON?.item?.asset
      )}

      {/* FRAME */}
      {renderLayer(
        "FRAME",
        equipped.FRAME?.item?.asset
      )}

      {/* PET */}
      {equipped.PET?.item?.asset && (
        <img
          className="avatar-pet"
          src={equipped.PET.item.asset}
          alt="pet"
          style={avatarConfig.PET}
        />
      )}
    </div>
  );
}