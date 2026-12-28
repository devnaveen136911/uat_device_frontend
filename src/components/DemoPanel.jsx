import { useEffect, useState } from 'react';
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

export default function DemoPanel() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [sc, setSc] = useState(getScenarios());

  useEffect(() => subscribeScenarios(setSc), []);

  if (!isMockMode) return null;

  const activeCount = Object.values(sc).filter(Boolean).length;

  return (
    <>
      <button
        type="button"
        className={`demo-fab ${activeCount > 0 ? 'has-active' : ''}`}
        aria-label="Open demo scenario panel"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal size={13} />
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
