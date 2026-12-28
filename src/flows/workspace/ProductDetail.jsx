import { Fragment, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import * as productService from '../../services/product.js';
import { formatRs } from '../../utils/format.js';
import { planFor } from '../../utils/emi.js';
import { formatDate } from '../../utils/time.js';
import PhoneArt from './PhoneArt.jsx';
import './workspace.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [schemes, setSchemes] = useState([]);
  const [error, setError] = useState('');
  const [color, setColor] = useState(0);

  useEffect(() => {
    let live = true;
    Promise.all([productService.getProduct(id), productService.listSchemes()]).then(([pr, sr]) => {
      if (!live) return;
      if (!pr.ok) return setError(pr.message);
      setP(pr.data);
      if (sr.ok) setSchemes(sr.data);
    });
    return () => { live = false; };
  }, [id]);

  const bar = <AppBar title="Product details" showBack backTo="/products" showActions={false} />;
  if (error) return <>{bar}<main className="screen-scroll"><div className="ws-body"><Notice tone="error">{error}</Notice></div></main></>;
  if (!p) return <>{bar}<main className="screen-scroll"><div className="ws-loading">Loading phone...</div></main></>;

  const save = p.mrp && p.mrp > p.price ? p.mrp - p.price : 0;
  const specs = [
    ['Type', p.type || 'Smartphone'],
    ['RAM', p.ram],
    ['Storage', p.storage],
    ['Camera', p.camera],
    ['Battery', p.battery],
    ['Display', p.display],
    ['Processor', p.processor],
    ['Network', p.is5G ? '5G' : '4G'],
  ].filter(([, v]) => v);

  return (
    <>
      {bar}
      <main className="screen-scroll with-sticky-cta">
        <div className="ws-body">
          <section className="ui-card pd-hero">
            <PhoneArt brand={p.brand} size="lg" />
            <div className="pd-hero__text">
              <span className="product-card__brand">{p.brand}</span>
              <h2 className="pd-model">{p.model}</h2>
              <span className="product-card__variant">{p.variant}</span>
              <div className="pd-price">
                <span className="pd-price__label">Current price</span>
                <b>{formatRs(p.price)}</b>
                {save > 0 && <span className="pd-mrp"><s>{formatRs(p.mrp)}</s> save {formatRs(save)}</span>}
              </div>
              {p.priceUpdatedAt && <span className="form-hint">Price updated {formatDate(p.priceUpdatedAt)}</span>}
            </div>
          </section>

          {p.colors?.length > 0 && (
            <section>
              <h3 className="section-title">Colour</h3>
              <div className="chip-row">
                {p.colors.map((c, i) => (
                  <button key={c} type="button" className={`chip ${color === i ? 'is-on' : ''}`} aria-pressed={color === i} onClick={() => setColor(i)}>{c}</button>
                ))}
              </div>
            </section>
          )}

          <section className="ui-card">
            <h3 className="section-title">Specifications</h3>
            <div className="kv">
              {specs.map(([k, v]) => (
                <Fragment key={k}><span>{k}</span><span>{v}</span></Fragment>
              ))}
            </div>
          </section>

          <section className="ui-card">
            <h3 className="section-title">Namra EMI schemes</h3>
            <div className="scheme-table" role="table" aria-label="EMI schemes">
              <div className="scheme-row scheme-row--head" role="row">
                <span role="columnheader">Tenure</span>
                <span role="columnheader">Down payment</span>
                <span role="columnheader">EMI / month</span>
              </div>
              {schemes.map((s) => {
                const plan = planFor(p.price, s);
                return (
                  <div key={s.id} className="scheme-row" role="row">
                    <span role="cell"><b>{s.label}</b></span>
                    <span role="cell">{formatRs(plan.down)}<small>min {s.minDownPct}%</small></span>
                    <span role="cell"><b className="fd-emi">{formatRs(plan.emi)}</b><small>fee {formatRs(s.processingFee)}</small></span>
                  </div>
                );
              })}
            </div>
            <span className="form-hint">Demo numbers at minimum down payment. Final EMI depends on the customer's approved limit.</span>
          </section>
        </div>
      </main>
      <StickyCta label="Start finance with this phone" onClick={() => navigate(`/loan/new?product=${p.id}`)} />
    </>
  );
}
