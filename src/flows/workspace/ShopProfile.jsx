import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, MapPin, Phone, Store, Ticket, User } from './icons.js';
import AppBar from '../../components/AppBar.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import * as vendorService from '../../services/vendor.js';
import './workspace.css';

export default function ShopProfile() {
  const navigate = useNavigate();
  const [r, setR] = useState(null);
  const [callNote, setCallNote] = useState(false);

  useEffect(() => {
    let live = true;
    vendorService.getRetailerProfile().then((res) => live && res.ok && setR(res.data));
    return () => { live = false; };
  }, []);

  return (
    <>
      <AppBar title="Shop profile" showBack backTo="/menu" showActions={false} />
      <main className="screen-scroll">
        <div className="ws-body">
          {!r && <div className="ws-loading">Loading...</div>}
          {r && (
            <>
              <section className="ui-card stack">
                <div className="fd-card-head"><h3><Store size={18} /> {r.shopName}</h3><StatusChip label="Active" variant="approved" /></div>
                <div className="kv">
                  <span>Retailer code</span><span><b>{r.code}</b></span>
                  <span>Registration</span><span>{r.hasGst ? `GSTIN ${r.gstin}` : `PAN ${r.pan} (no GST)`}</span>
                  <span>City</span><span>{[r.city, r.state].filter(Boolean).join(', ') || '-'}</span>
                  <span>Agreement</span><span>{r.agreementSigned ? 'Signed (Aadhaar e-Sign)' : 'Pending'}</span>
                </div>
              </section>
              <section className="ui-card stack">
                <div className="fd-card-head"><h3><User size={18} /> Owner</h3></div>
                <div className="kv">
                  <span>Name</span><span>{r.ownerName}</span>
                  <span>Mobile</span><span>{r.mobileMasked}</span>
                  <span>Email</span><span>{r.email}</span>
                  <span>Aadhaar</span><span>XXXX XXXX {r.aadhaarLast4}</span>
                </div>
              </section>
              {r.bank && (
                <section className="ui-card stack">
                  <div className="fd-card-head"><h3><Landmark size={18} /> Payout bank</h3></div>
                  <div className="kv">
                    <span>Bank</span><span>{r.bank.bankName}</span>
                    <span>Account</span><span>XXXXXX{r.bank.accountLast4}</span>
                    <span>IFSC</span><span>{r.bank.ifsc}</span>
                  </div>
                </section>
              )}
              {r.rm && (
                <section className="ui-card stack">
                  <div className="fd-card-head"><h3><MapPin size={18} /> Relationship manager</h3></div>
                  <div className="kv"><span>Name</span><span>{r.rm.name}</span><span>Mobile</span><span>{r.rm.phoneDisplay}</span></div>
                  <div className="row">
                    <button type="button" className="btn-outline grow" onClick={() => setCallNote((v) => !v)}><Phone size={18} /> Call</button>
                    <button type="button" className="btn-outline grow" onClick={() => navigate('/support/new?category=Shop%20Profile')}><Ticket size={18} /> Raise ticket</button>
                  </div>
                  {callNote && <span className="demo-hint">Demo: call to {r.rm.name} is simulated.</span>}
                </section>
              )}
              <p className="form-hint">To change shop details or bank account, raise a ticket. Changes need Arman approval.</p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
