import { useEffect, useState } from 'react';
import './score-gauge.css';

const CX = 120;
const CY = 112;
const R = 86;

function polar(deg) {
  // deg: -90 (left/300) to +90 (right/900)
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: Number((CX + R * Math.cos(rad)).toFixed(2)),
    y: Number((CY + R * Math.sin(rad)).toFixed(2)),
  };
}

function scoreToDeg(score) {
  const clamped = Math.max(300, Math.min(900, Number(score) || 300));
  return ((clamped - 300) / 600) * 180 - 90;
}

function arcPath(startScore, endScore) {
  const p1 = polar(scoreToDeg(startScore));
  const p2 = polar(scoreToDeg(endScore));
  return `M ${p1.x} ${p1.y} A ${R} ${R} 0 0 1 ${p2.x} ${p2.y}`;
}

const SEGMENTS = [
  { from: 300, to: 546, color: '#D7261E' },
  { from: 554, to: 646, color: '#F59E0B' },
  { from: 654, to: 746, color: '#34D399' },
  { from: 754, to: 900, color: '#00643C' },
];

/**
 * Reusable credit score semicircle gauge.
 * mode: 'rev' (loading pull), 'settle' (animates to score with overshoot + count-up), 'empty' (NTC / no history).
 */
export default function ScoreGauge({
  score = 742,
  mode = 'settle',
  label,
  tone = 'approved',
  meta,
}) {
  const [angle, setAngle] = useState(mode === 'settle' ? -90 : 0);
  const [displayScore, setDisplayScore] = useState(mode === 'settle' ? 300 : score);

  useEffect(() => {
    if (mode !== 'settle' || score == null) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setAngle(scoreToDeg(score));
      setDisplayScore(score);
      return;
    }

    const startId = requestAnimationFrame(() => {
      setAngle(scoreToDeg(score));
    });

    const duration = 1100;
    const started = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplayScore(Math.round(300 + (score - 300) * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(startId);
      cancelAnimationFrame(rafId);
    };
  }, [mode, score]);

  const isEmpty = mode === 'empty' || (mode === 'settle' && score == null);
  const isRev = mode === 'rev';

  return (
    <div className="score-gauge">
      <svg className="score-gauge__svg" viewBox="0 0 240 132" aria-hidden="true">
        {SEGMENTS.map((seg) => (
          <path
            key={seg.from}
            d={arcPath(seg.from, seg.to)}
            fill="none"
            stroke={isEmpty ? '#D8D8DB' : seg.color}
            strokeWidth="14"
            strokeLinecap="butt"
            opacity={isRev ? 0.55 : 1}
          />
        ))}

        {!isEmpty && (
          <g
            className={`score-gauge__needle ${isRev ? 'is-revving' : ''}`}
            style={!isRev ? { transform: `rotate(${angle}deg)` } : undefined}
          >
            <line
              x1={CX}
              y1={CY}
              x2={CX}
              y2={CY - 70}
              stroke="#1A1C1D"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        )}

        <circle cx={CX} cy={CY} r="7" fill="#1A1C1D" />
        <circle cx={CX} cy={CY} r="3" fill="#FFFFFF" />

        <text x="34" y="130" textAnchor="middle" fill="#5F5E5E" fontSize="11" fontWeight="600">
          300
        </text>
        <text x="206" y="130" textAnchor="middle" fill="#5F5E5E" fontSize="11" fontWeight="600">
          900
        </text>
      </svg>

      {!isRev && (
        <div className={`score-gauge__value ${isEmpty ? 'is-muted' : ''}`}>
          {isEmpty ? 'NTC' : displayScore}
        </div>
      )}

      {label && (
        <span className={`score-gauge__pill score-gauge__pill--${tone}`}>
          <span className="score-gauge__dot" aria-hidden="true" />
          <span>{label}</span>
        </span>
      )}

      {meta && <p className="score-gauge__meta">{meta}</p>}
    </div>
  );
}
