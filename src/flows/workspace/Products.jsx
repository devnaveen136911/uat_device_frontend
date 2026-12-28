import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SmartphoneNfc } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import * as productService from '../../services/product.js';
import { formatRs } from '../../utils/format.js';
import { planFor } from '../../utils/emi.js';
import PhoneArt from './PhoneArt.jsx';
import useUnread from './useUnread.js';
import './workspace.css';

const SORTS = [
  ['popular', 'Popular'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
];

export default function Products() {
  const navigate = useNavigate();
  const unread = useUnread();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [schemes, setSchemes] = useState([]);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('popular');
  const brand = params.get('brand') || 'All';

  useEffect(() => {
    let live = true;
    Promise.all([productService.listProducts(), productService.listSchemes()]).then(([p, s]) => {
      if (!live) return;
      if (p.ok) setProducts(p.data);
      if (s.ok) setSchemes(s.data);
    });
    return () => { live = false; };
  }, []);

  const brands = useMemo(() => ['All', ...new Set((products || []).map((p) => p.brand))], [products]);
  const longest = schemes.reduce((a, s) => (!a || s.tenureMonths > a.tenureMonths ? s : a), null);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = (products || []).filter((p) => {
      const okBrand = brand === 'All' || p.brand === brand;
      const hay = `${p.brand} ${p.model} ${p.variant} ${p.ram} ${p.storage}`.toLowerCase();
      return okBrand && (!query || hay.includes(query));
    });
    if (sort === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, q, brand, sort]);

  return (
    <>
      <AppBar title="Products" hasUnread={unread > 0} />
      <main className="screen-scroll with-bottom-nav">
        <div className="ws-body">
          <div className="input-wrap">
            <span className="input-icon-left"><Search size={18} /></span>
            <input type="search" className="input has-left-icon" placeholder="Search model, RAM or storage" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search phones" />
          </div>

          <div className="chip-row chip-row--scroll" aria-label="Filter by brand">
            {brands.map((b) => (
              <button key={b} type="button" className={`chip ${brand === b ? 'is-on' : ''}`} aria-pressed={brand === b} onClick={() => setParams(b === 'All' ? {} : { brand: b }, { replace: true })}>
                {b}
              </button>
            ))}
          </div>

          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="form-hint">{shown.length} phone{shown.length === 1 ? '' : 's'} · prices updated by Namra</span>
            <select className="input sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>

          {!products && <div className="ws-loading">Loading phones...</div>}
          {products && shown.length === 0 && (
            <div className="ws-empty">
              <SmartphoneNfc size={34} />
              <b>No phone found</b>
              <span>Try another brand or search.</span>
            </div>
          )}

          <section className="product-grid" aria-label="Phones">
            {shown.map((p) => {
              const plan = longest ? planFor(p.price, longest) : null;
              return (
                <button key={p.id} type="button" className="ui-card product-card" onClick={() => navigate(`/products/${p.id}`)}>
                  <div className="product-card__art">
                    <PhoneArt brand={p.brand} />
                    {p.is5G && <span className="badge-5g">5G</span>}
                  </div>
                  <span className="product-card__brand">{p.brand}</span>
                  <b className="product-card__model">{p.model}</b>
                  <span className="product-card__variant">{p.ram} · {p.storage}</span>
                  <span className="product-card__price">{formatRs(p.price)}</span>
                  {plan && <span className="product-card__emi">EMI from {formatRs(plan.emi)}/mo</span>}
                </button>
              );
            })}
          </section>
        </div>
      </main>
      <BottomNav />
    </>
  );
}
