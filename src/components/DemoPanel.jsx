import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { isMockMode } from '../config/env.js';
import {
  getScenarios,
  resetScenarios,
  SCENARIO_META,
  setScenario,
  subscribeScenarios,
} from '../adapters/mock/scenarios.js';
import { resetDemoData } from '../adapters/mock/store.js';
import './demo-panel.css';

const DRAG_THRESHOLD_PX = 5;

export default function DemoPanel() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [sc, setSc] = useState(getScenarios());
  const [pos, setPos] = useState(null);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const fabRef = useRef(null);

  useEffect(() => subscribeScenarios(setSc), []);

  if (!isMockMode) return null;

  const activeCount = Object.values(sc).filter(Boolean).length;

  const getBounds = () => {
    const el = fabRef.current;
    const frame = el?.closest('.phone-frame');
    if (frame) return frame.getBoundingClientRect();
    return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = fabRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const bounds = getBounds();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left - bounds.left,
      originTop: rect.top - bounds.top,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
    suppressClickRef.current = false;
    el.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    d.moved = true;
    setDragging(true);
    const bounds = getBounds();
    const pad = 6;
    const maxLeft = Math.max(pad, bounds.width - d.width - pad);
    const maxTop = Math.max(pad, bounds.height - d.height - pad);
    const left = Math.min(maxLeft, Math.max(pad, d.originLeft + dx));
    const top = Math.min(maxTop, Math.max(pad, d.originTop + dy));
    setPos({ left, top });
  };

  const handlePointerEnd = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (d.moved) suppressClickRef.current = true;
    dragRef.current = null;
    setDragging(false);
    fabRef.current?.releasePointerCapture?.(e.pointerId);
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setOpen(true);
  };

  const fabStyle = pos ? { left: `${pos.left}px`, top: `${pos.top}px`, right: 'auto', bottom: 'auto' } : undefined;

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className={`demo-fab ${activeCount > 0 ? 'has-active' : ''} ${dragging ? 'is-dragging' : ''}`}
        style={fabStyle}
        aria-label="Open demo scenario panel"
        title="Tap for demo scenarios, drag to move"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleClick}
      >
        <SlidersHorizontal size={12} />
        <span>Demo{activeCount > 0 ? ` (${activeCount})` : ''}</span>
        {activeCount > 0 && <span className="demo-fab__dot" aria-hidden="true" />}
      </button>

      {open && (
        <div
          className="demo-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Demo scenarios"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="demo-sheet">
            <div className="demo-sheet__head">
              <h2>Demo scenarios</h2>
              <button type="button" className="appbar__icon-btn" aria-label="Close" onClick={() => setOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="demo-sheet__body">
              <div className="stack" style={{ gap: 8 }}>
                {SCENARIO_META.map((item) => (
                  <label key={item.key} className={`demo-sc-row ${sc[item.key] ? 'is-on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(sc[item.key])}
                      onChange={(e) => setScenario(item.key, e.target.checked)}
                    />
                    <div>
                      <b>{item.label}</b>
                      <span>{item.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="demo-links-grid">
                <button type="button" className="demo-link-pill" onClick={() => { setOpen(false); navigate('/maintenance'); }}>
                  Maintenance
                </button>
                <button type="button" className="demo-link-pill" onClick={() => { setOpen(false); navigate('/update'); }}>
                  Update req.
                </button>
                <button type="button" className="demo-link-pill" onClick={() => { setOpen(false); navigate('/busy'); }}>
                  Service busy
                </button>
                <button type="button" className="demo-link-pill" onClick={() => { setOpen(false); navigate('/offline'); }}>
                  Offline
                </button>
                <button type="button" className="demo-link-pill" onClick={() => { setOpen(false); navigate('/demo/system'); }}>
                  All system UI
                </button>
                <button type="button" className="demo-link-pill" onClick={() => resetScenarios()}>
                  Clear flags
                </button>
              </div>

              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  resetScenarios();
                  resetDemoData();
                  setOpen(false);
                  window.location.assign('/');
                }}
              >
                <RotateCcw size={16} />
                <span>Reset demo data</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
