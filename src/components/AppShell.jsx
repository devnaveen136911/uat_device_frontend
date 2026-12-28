import DemoRibbon from './DemoRibbon.jsx';
import DemoPanel from './DemoPanel.jsx';
import OfflineOverlay from '../flows/system/OfflineOverlay.jsx';

export default function AppShell({ children }) {
  return (
    <div className="desktop-stage">
      <div className="phone-frame">
        <DemoRibbon />
        {children}
        <DemoPanel />
        <OfflineOverlay />
      </div>
    </div>
  );
}
