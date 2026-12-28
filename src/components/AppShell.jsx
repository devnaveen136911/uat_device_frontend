import DemoRibbon from './DemoRibbon.jsx';
import OfflineOverlay from '../flows/system/OfflineOverlay.jsx';

export default function AppShell({ children }) {
  return (
    <div className="desktop-stage">
      <div className="phone-frame">
        <DemoRibbon />
        {children}
        <OfflineOverlay />
      </div>
    </div>
  );
}
