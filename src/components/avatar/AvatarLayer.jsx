export default function AvatarLayer({
  src,
  alt,
  className = "",
}) {
  if (!src) return null;

  return (
    <img
      src={src}
      alt={alt}
      className={`avatar-layer ${className}`}
    />
  );
}