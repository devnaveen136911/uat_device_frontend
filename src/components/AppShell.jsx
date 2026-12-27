import DemoRibbon from './DemoRibbon.jsx';

export default function AppShell({ children }) {
  return (
    <div className="desktop-stage">
      <div className="phone-frame">
        <DemoRibbon />
        {children}
      </div>
    </div>
  );
}
