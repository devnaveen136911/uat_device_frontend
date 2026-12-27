const VARIANT_MAP = {
  pending: 'pending',
  process: 'process',
  approved: 'approved',
  rejected: 'rejected',
  cancelled: 'cancelled',
};

export default function StatusChip({ label, variant = 'pending' }) {
  const tone = VARIANT_MAP[variant] || 'pending';
  return <span className={`status-chip status-chip--${tone}`}>{label}</span>;
}
