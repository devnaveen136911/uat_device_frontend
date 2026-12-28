import { useState } from 'react';
import { Play, X } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import './home.css';
import './workspace.css';

const GUIDES = [
  { id: 'v1', cls: 'video-tile__thumb--1', title: 'How to create New Finance', mins: '4:10', steps: ['Tap New Finance', 'Customer mobile OTP and consent', 'PAN + Aadhaar OTP + live selfie', 'Credit check and limit', 'Pick phone and EMI scheme'] },
  { id: 'v2', cls: 'video-tile__thumb--2', title: 'Device lock setup', mins: '3:25', steps: ['Factory-new phone, connect Wi-Fi', 'Tap the welcome screen 6 times', 'Scan the lock QR from the app', 'Wait for "Enrolled", then hand over'] },
  { id: 'v3', cls: 'video-tile__thumb--3', title: 'KYC & e-Sign guide', mins: '2:50', steps: ['Customer reads the documents', 'Aadhaar OTP to e-Sign all documents', 'Check the signed copies in the file'] },
  { id: 'v4', cls: 'video-tile__thumb--1', title: 'IMEI scan & verify', mins: '1:55', steps: ['Scan the barcode on the phone box', 'Type IMEI 1 and IMEI 2 from *#06#', 'Both must match the box'] },
  { id: 'v5', cls: 'video-tile__thumb--2', title: 'Auto-debit (NACH) mandate', mins: '2:30', steps: ['UPI AutoPay, eNACH or physical NACH', 'Customer approves in their bank app', 'Wait for "Mandate active"'] },
  { id: 'v6', cls: 'video-tile__thumb--3', title: 'Payout & UTR', mins: '1:40', steps: ['TVR call with customer', 'Payout by NEFT to your bank', 'UTR shows in the file'] },
];

export default function Videos() {
  const [open, setOpen] = useState(null);
  return (
    <>
      <AppBar title="Video guides" showBack backTo="/home" showActions={false} />
      <main className="screen-scroll with-bottom-nav">
        <div className="ws-body">
          <p className="form-hint">Short guides for your shop staff. Demo: videos are placeholders.</p>
          <div className="video-list">
            {GUIDES.map((g) => (
              <button key={g.id} type="button" className="ui-card video-row" onClick={() => setOpen(g)}>
                <span className={`video-tile__thumb ${g.cls} video-row__thumb`}>
                  <span className="video-tile__play" aria-hidden="true"><Play size={14} fill="currentColor" /></span>
                </span>
                <span className="video-row__text"><b>{g.title}</b><span>{g.mins} min · {g.steps.length} steps</span></span>
              </button>
            ))}
          </div>
        </div>
      </main>
      <BottomNav />
      {open && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label={open.title}>
          <div className="dialog-panel video-sheet">
            <div className="fd-card-head">
              <h3>{open.title}</h3>
              <button type="button" className="appbar__icon-btn" aria-label="Close" onClick={() => setOpen(null)}><X size={20} /></button>
            </div>
            <div className={`video-tile__thumb ${open.cls} video-sheet__player`}>
              <span className="video-tile__play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>
              <span className="video-sheet__demo">Demo video · {open.mins}</span>
            </div>
            <ol className="video-steps">
              {open.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
