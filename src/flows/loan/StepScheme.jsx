import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StepProgress from '../../components/StepProgress.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import PhoneArt from '../workspace/PhoneArt.jsx';
import { useLoan } from './LoanContext.jsx';
import { isMockMode } from '../../config/env.js';
import * as productService from '../../services/product.js';
import { emiFor } from '../../utils/emi.js';
import { formatRs } from '../../utils/format.js';
import { onlyDigits } from '../../utils/validators.js';

const MIN_LOAN = 5000;

export default function StepScheme() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [products, setProducts] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [productId, setProductId] = useState(file.productId || '');
  const [schemeId, setSchemeId] = useState(file.schemeId || '');
  const [downText, setDownText] = useState(file.downPayment ? String(file.downPayment) : '');

  useEffect(() => {
    let live = true;
    Promise.all([productService.listProducts(), productService.listSchemes()]).then(([pr, sr]) => {
      if (!live) return;
      if (pr.ok) {
        setProducts(pr.data);
        setProductId((prev) => prev || file.productId || pr.data[0]?.id || '');
      }
      if (sr.ok) {
        const maxTenure = Number(file.creditMaxTenure || 12);
        const allowed = sr.data.filter((s) => s.tenureMonths <= maxTenure);
        const list = allowed.length ? allowed : sr.data;
        setSchemes(list);
        setSchemeId((prev) => prev || (list.some((x) => x.id === file.schemeId) ? file.schemeId : list[0]?.id || ''));
      }
    });
    return () => {
      live = false;
    };
  }, [file.creditMaxTenure, file.productId, file.schemeId]);

  const product = products.find((p) => p.id === productId) || products[0] || null;
  const scheme = schemes.find((s) => s.id === schemeId) || schemes[0] || null;
  const approvedLimit = Number(file.approvedLimit ?? (isMockMode ? 35000 : 0));

  const bounds = useMemo(() => {
    if (!product || !scheme) return { minDown: 0, maxDown: 0, minDownPct: 20 };
    const minDownPct = Math.max(scheme.minDownPct, Number(file.creditMinDownPct || 0));
    const minDown = Math.ceil((product.price * minDownPct) / 100 / 10) * 10;
    const maxDown = Math.max(minDown, product.price - MIN_LOAN);
    return { minDown, maxDown, minDownPct };
  }, [file.creditMinDownPct, product, scheme]);

  // Auto-set down payment when phone or scheme changes
  useEffect(() => {
    if (!product || !scheme) return;
    setDownText((prev) => {
      const saved = Number(file.downPayment || 0);
      if (prev === '' && saved > 0 && product.id === file.productId && scheme.id === file.schemeId) {
        return String(saved);
      }
      return String(bounds.minDown);
    });
  }, [bounds.minDown, file.downPayment, file.productId, file.schemeId, product, scheme]);

  const downNum = Number(downText || 0);
  const price = product?.price || 0;
  const loanAmount = Math.max(0, price - downNum);
  const fee = scheme?.processingFee || 0;
  const gst = Math.round(fee * 0.18);
  const emi = scheme ? emiFor(loanAmount, scheme.interestRatePa, scheme.tenureMonths) : 0;
  const totalRepayable = scheme ? emi * scheme.tenureMonths : 0;

  let errorMsg = '';
  if (product && scheme) {
    if (downNum < bounds.minDown) errorMsg = `Minimum down payment is ${formatRs(bounds.minDown)}.`;
    else if (downNum > bounds.maxDown) errorMsg = `Maximum allowed is ${formatRs(bounds.maxDown)} (loan must be at least ${formatRs(MIN_LOAN)}).`;
    else if (loanAmount > approvedLimit) errorMsg = `Loan amount ${formatRs(loanAmount)} exceeds approved limit ${formatRs(approvedLimit)}. Increase down payment.`;
  }

  const pctValue = (pct) => {
    const raw = Math.ceil((price * pct) / 100 / 10) * 10;
    return Math.min(bounds.maxDown, Math.max(bounds.minDown, raw));
  };

  const quickChips = [
    { label: 'Min', value: bounds.minDown },
    { label: '25%', value: pctValue(25) },
    { label: '30%', value: pctValue(30) },
    { label: 'Max', value: bounds.maxDown },
  ];

  const handleNext = async () => {
    if (!product || !scheme || errorMsg) return;
    await updateFile({
      productId: product.id,
      productName: `${product.brand} ${product.model}`,
      price: product.price,
      schemeId: scheme.id,
      schemeLabel: scheme.label,
      tenureMonths: scheme.tenureMonths,
      interestRatePa: scheme.interestRatePa,
      downPayment: downNum,
      processingFee: fee,
      processingGst: gst,
      loanAmount,
      emiAmount: emi,
      totalRepayable,
      currentStep: Math.max(Number(file.currentStep || 1), 5),
    });
    navigate(`/loan/${file.fileNo}/schedule`);
  };

  return (
    <>
      <AppBar
        title="Select phone & EMI"
        showBack
        backTo={`/loan/${file.fileNo}/limit`}
        showActions={false}
        rightSlot={<span className="file-pill">{file.fileNo}</span>}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <Card className="stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="chip-verified">
                <ShieldCheck size={14} /> Limit {formatRs(approvedLimit)}
              </span>
            </div>
            <StepProgress current={5} total={15} label="Step 5 of 15" />
          </Card>

          {/* Phone Picker */}
          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Phone model</h3>

            <div className="field">
              <label className="field-label" htmlFor="loan-phone-select">Choose phone</label>
              <select
                id="loan-phone-select"
                className="input"
                value={product?.id || ''}
                onChange={(e) => {
                  const nextProd = products.find((p) => p.id === e.target.value);
                  setProductId(e.target.value);
                  if (nextProd && scheme) {
                    const pct = Math.max(scheme.minDownPct, Number(file.creditMinDownPct || 0));
                    setDownText(String(Math.ceil((nextProd.price * pct) / 100 / 10) * 10));
                  }
                }}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} {p.model} ({p.variant}) — {formatRs(p.price)}
                  </option>
                ))}
              </select>
            </div>

            {product && (
              <div className="product-picker-card">
                <PhoneArt brand={product.brand} size="sm" />
                <div className="product-picker-meta">
                  <b>{product.brand} {product.model}</b>
                  <span>{product.ram} · {product.storage} · {product.is5G ? '5G' : '4G'}</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-ink)', marginTop: 2 }}>
                    Price: {formatRs(product.price)}
                  </span>
                </div>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => navigate(`/loan/${file.fileNo}/product/${product.id}`)}
                >
                  Specs
                </button>
              </div>
            )}
          </Card>

          {/* Scheme Selection */}
          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>EMI scheme</h3>
            <div className="scheme-list">
              {schemes.map((s) => {
                const selected = s.id === scheme?.id;
                const minPct = Math.max(s.minDownPct, Number(file.creditMinDownPct || 0));
                const dwn = product ? Math.ceil((product.price * minPct) / 100 / 10) * 10 : 0;
                const ln = product ? product.price - dwn : 0;
                const estEmi = emiFor(ln, s.interestRatePa, s.tenureMonths);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`choice-card ${selected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSchemeId(s.id);
                      if (product) setDownText(String(dwn));
                    }}
                  >
                    <span className="choice-card__radio" aria-hidden="true" />
                    <span className="choice-card__text">
                      <span className="choice-card__title">{s.label}</span>
                      <span className="choice-card__sub">
                        Min {minPct}% down · Fee {formatRs(s.processingFee)} · {s.interestRatePa}% p.a.
                      </span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14, textAlign: 'right' }}>
                      {formatRs(estEmi)}
                      <span style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--color-ink-secondary)' }}>/mo</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Editable Down Payment */}
          {product && scheme && (
            <Card className="stack">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3 className="section-title" style={{ margin: 0 }}>Down payment</h3>
                <span className="appbar__badge">Auto min {bounds.minDownPct}%</span>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="dp-input">Amount paid by customer (Rs)</label>
                <input
                  id="dp-input"
                  className={`input ${errorMsg ? 'is-invalid' : ''}`}
                  type="text"
                  inputMode="numeric"
                  value={downText}
                  onChange={(e) => setDownText(onlyDigits(e.target.value, 6))}
                />
              </div>

              <input
                type="range"
                className="dp-slider"
                min={bounds.minDown}
                max={bounds.maxDown}
                step={100}
                aria-label="Down payment slider"
                value={Math.min(bounds.maxDown, Math.max(bounds.minDown, downNum || bounds.minDown))}
                onChange={(e) => setDownText(e.target.value)}
              />

              <div className="dp-bounds">
                <span>Min {formatRs(bounds.minDown)} ({bounds.minDownPct}%)</span>
                <span>Max {formatRs(bounds.maxDown)}</span>
              </div>

              <div className="chip-row">
                {quickChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className={`chip ${downNum === chip.value ? 'is-on' : ''}`}
                    onClick={() => setDownText(String(chip.value))}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {errorMsg && <Notice tone="error">{errorMsg}</Notice>}
              <p className="form-hint">Higher down payment = lower EMI. Loan amount must stay within {formatRs(approvedLimit)}.</p>
            </Card>
          )}

          {/* Live EMI Summary */}
          {product && scheme && (
            <Card className="stack">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3 className="section-title" style={{ margin: 0 }}>EMI summary</h3>
                {!errorMsg && <span className="chip-verified">Updated</span>}
              </div>

              <div className="emi-summary-rows">
                <div className="emi-summary-row">
                  <span>Phone price</span>
                  <span>{formatRs(price)}</span>
                </div>
                <div className="emi-summary-row">
                  <span>Down payment</span>
                  <span>− {formatRs(downNum)}</span>
                </div>
                <div className="emi-summary-row">
                  <span>Loan amount</span>
                  <span>{formatRs(loanAmount)}</span>
                </div>
                <div className="emi-summary-row">
                  <span>Processing fee + GST (18%)</span>
                  <span>{formatRs(fee)} + {formatRs(gst)}</span>
                </div>
                <div className="emi-summary-row">
                  <span>EMI × tenure</span>
                  <span>{formatRs(emi)} × {scheme.tenureMonths}</span>
                </div>
                <div className="emi-summary-total">
                  <span>Total repayable</span>
                  <span>{formatRs(totalRepayable)}</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>

      <StickyCta
        label={
          <>
            <span>View repayment schedule</span>
            <ArrowRight size={18} />
          </>
        }
        disabled={!product || !scheme || Boolean(errorMsg)}
        onClick={handleNext}
      />
    </>
  );
}
