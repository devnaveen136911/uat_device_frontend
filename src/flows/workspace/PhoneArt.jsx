const BRAND_COLORS = {
  Samsung: ['#1f3c88', '#4f7be8'],
  Vivo: ['#2b5cff', '#7aa0ff'],
  Redmi: ['#e85d16', '#ffa266'],
  Realme: ['#c99a00', '#ffd84d'],
  Oppo: ['#0b7a55', '#43c79a'],
  Motorola: ['#2c2f6b', '#6f74d8'],
  OnePlus: ['#b3121b', '#ff5a62'],
};

/** Simple drawn phone (no product photos in the demo). */
export default function PhoneArt({ brand, size = 'md' }) {
  const [a, b] = BRAND_COLORS[brand] || ['#555', '#999'];
  return (
    <span className={`phone-art phone-art--${size}`} style={{ '--pa': a, '--pb': b }} aria-hidden="true">
      <span className="phone-art__cam" />
      <span className="phone-art__brand">{brand}</span>
    </span>
  );
}
