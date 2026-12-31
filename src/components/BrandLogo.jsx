/** Arman logo. The shape is wide, so `size` is the room it gets in a layout, not its exact height. */
export default function BrandLogo({ size = 40, alt = 'Arman logo' }) {
  const height = Math.round(size * 0.62);
  const width = Math.round(height * 1.95);
  return (
    <span className="brand-logo" style={{ width, height }}>
      <img src="/icons/arman-logo.svg" alt={alt} width={width} height={height} />
    </span>
  );
}
