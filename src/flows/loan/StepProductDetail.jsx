import { Fragment, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import PhoneArt from '../workspace/PhoneArt.jsx';
import { useLoan } from './LoanContext.jsx';
import * as productService from '../../services/product.js';
import { formatRs } from '../../utils/format.js';
import { planFor } from '../../utils/emi.js';

export default function StepProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [product, setProduct] = useState(null);
  const [schemes, setSchemes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    Promise.all([productService.getProduct(id), productService.listSchemes()]).then(([pr, sr]) => {
      if (!live) return;
      if (!pr.ok) return setError(pr.message);
      setProduct(pr.data);
      if (sr.ok) setSchemes(sr.data);
    });
    return () => {
      live = false;
    };
  }, [id]);

  if (error) {
    return (
      <>
        <AppBar title="Product details" showBack backTo={`/loan/${file.fileNo}/scheme`} showActions={false} />
        <main className="screen-scroll"><div className="loan-body"><Notice tone="error">{error}</Notice></div></main>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <AppBar title="Product details" showBack backTo={`/loan/${file.fileNo}/scheme`} showActions={false} />
        <main className="screen-scroll"><div className="loan-body"><p className="form-hint">Loading phone...</p></div></main>
      </>
    );
  }

  const specs = [
    ['Brand', product.brand],
    ['Variant', product.variant],
    ['RAM', product.ram],
    ['Storage', product.storage],
    ['Camera', product.camera],
    ['Battery', product.battery],
    ['Display', product.display],
    ['Processor', product.processor],
    ['Network', product.is5G ? '5G' : '4G'],
  ].filter(([, v]) => v);

  const handleSelect = async () => {
    await updateFile({
      productId: product.id,
      productName: `${product.brand} ${product.model}`,
      price: product.price,
    });
    navigate(`/loan/${file.fileNo}/scheme`);
  };

  return (
    <>
      <AppBar
        title="Product details"
        showBack
        backTo={`/loan/${file.fileNo}/scheme`}
        showActions={false}
        rightSlot={<span className="file-pill">{file.fileNo}</span>}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <section className="ui-card pd-hero">
            <PhoneArt brand={product.brand} size="lg" />
            <div className="pd-hero__text">
              <span className="product-card__brand">{product.brand}</span>
              <h2 className="pd-model">{product.model}</h2>
              <span className="product-card__variant">{product.variant}</span>
              <div className="pd-price">
                <span className="pd-price__label">Current price</span>
                <b>{formatRs(product.price)}</b>
              </div>
            </div>
          </section>

          <section className="ui-card">
            <h3 className="section-title">Specifications</h3>
            <div className="kv">
              {specs.map(([k, v]) => (
                <Fragment key={k}>
                  <span>{k}</span>
                  <span>{v}</span>
                </Fragment>
              ))}
            </div>
          </section>

          <section className="ui-card">
            <h3 className="section-title">Available EMI plans</h3>
            <div className="scheme-table">
              <div className="scheme-row scheme-row--head">
                <span>Tenure</span>
                <span>Down payment</span>
                <span>EMI / month</span>
              </div>
              {schemes.map((s) => {
                const plan = planFor(product.price, s);
                return (
                  <div key={s.id} className="scheme-row">
                    <span><b>{s.label}</b></span>
                    <span>{formatRs(plan.down)}<small>min {s.minDownPct}%</small></span>
                    <span><b className="fd-emi">{formatRs(plan.emi)}</b><small>fee {formatRs(s.processingFee)}</small></span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <StickyCta label="Select this phone" onClick={handleSelect} />
    </>
  );
}
