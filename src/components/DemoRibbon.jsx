import './components.css';
import { isMockMode } from '../config/env.js';

export default function DemoRibbon() {
  if (!isMockMode) return null;
  return (
    <div className="demo-ribbon" aria-label="Demo mode with sample data">
      <span className="demo-ribbon__pill">DEMO - sample data</span>
    </div>
  );
}
