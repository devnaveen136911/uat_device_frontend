export default function NamraLogo({ size = 40, alt = 'Namra logo' }) {
  return (
    <span
      className="namra-logo"
      style={{ width: size, height: size }}
      aria-label={alt}
    >
      <img src="/icons/nmr-logo.jpeg" alt={alt} width={size} height={size} />
    </span>
  );
}
