// Order of the retailer onboarding screens. Step 3 and the GST/No-GST variants depend on draft.hasGst.
export const TOTAL_STEPS = 11;

export const STEPS = [
  { slug: 'mobile', n: 1, label: 'Mobile number' },
  { slug: 'details', n: 2, label: 'Email & business type' },
  { slug: 'gst', n: 3, label: 'GST details', gstOnly: true },
  { slug: 'business', n: 3, label: 'PAN & business document', noGstOnly: true },
  { slug: 'owner', n: 4, label: 'Owner KYC' },
  { slug: 'bank', n: 5, label: 'Bank account' },
  { slug: 'shop', n: 6, label: 'Shop photos & location' },
  { slug: 'review', n: 7, label: 'Check & submit' },
  { slug: 'status', n: 8, label: 'Application status' },
  { slug: 'activate', n: 9, label: 'Account activation' },
  { slug: 'agreement', n: 10, label: 'Dealer agreement' },
  { slug: 'esign', n: 10, label: 'Aadhaar e-Sign' },
  { slug: 'sign-otp', n: 10, label: 'e-Sign OTP' },
  { slug: 'done', n: 11, label: 'Agreement signed' },
];

export function stepsFor(hasGst) {
  return STEPS.filter((s) => !(s.gstOnly && hasGst === false) && !(s.noGstOnly && hasGst !== false));
}

export function indexOf(slug, hasGst) {
  return stepsFor(hasGst).findIndex((s) => s.slug === slug);
}

export function nextSlug(slug, hasGst) {
  const list = stepsFor(hasGst);
  const i = list.findIndex((s) => s.slug === slug);
  return list[Math.min(i + 1, list.length - 1)].slug;
}

/** Verified means the server answered with this GSTIN. An empty object from a new draft is not a result. */
export function isGstVerified(gst) {
  return Boolean(gst?.gstin && (gst.legalName || gst.tradeName) && String(gst.status || '').toUpperCase() === 'ACTIVE');
}

/** Shop name for the screens. It comes from the GST or business record; the retailer never types it. */
export function shopNameOf(draft) {
  return (draft.hasGst ? draft.gst?.tradeName || draft.gst?.legalName : draft.noGst?.shopName) || '';
}

/** Shop location within 200 m, or an address typed by hand (needs a field visit). */
export function isShopLocated(shop) {
  return Boolean(shop?.location) || (shop?.manualAddress === true && String(shop.address || '').trim().length >= 10);
}

const has = (v, min = 1) => String(v || '').trim().length >= min;

/** What must be true before the retailer may leave each step. */
const DONE = {
  mobile: (d) => Boolean(d.mobileVerified),
  details: (d) => has(d.email) && Boolean(d.emailVerified) && typeof d.hasGst === 'boolean',
  gst: (d) => isGstVerified(d.gst),
  business: (d) => {
    const b = d.noGst || {};
    const proofs = (b.proofs || []).filter((p) => p.type && (p.photo || p.photoId));
    return Boolean(b.pan && (b.panVerified || b.panPending)) && proofs.length >= 1;
  },
  owner: (d) => Boolean(d.owner?.verified && (d.owner.selfie || d.owner.selfiePhotoId) && d.owner.faceScore),
  bank: (d) => Boolean(d.bank?.verified),
  shop: (d) => {
    const s = d.shop || {};
    return ['board', 'front', 'inside'].every((k) => s.photos?.[k]) && isShopLocated(s) && (s.brands || []).length > 0;
  },
  review: (d) => Boolean(d.application),
};

/** First step before `slug` that is not complete, or null when the retailer may open `slug`. */
export function firstIncompleteBefore(slug, draft) {
  if (draft.application) return null; // already submitted
  for (const s of stepsFor(draft.hasGst)) {
    if (s.slug === slug) return null;
    if (DONE[s.slug] && !DONE[s.slug](draft)) return s.slug;
  }
  return null;
}

/** Where Back, Next and the jump link lead while the form is still being filled. */
export function stepNav(slug, draft) {
  if (!draft || draft.application) return {};
  const list = stepsFor(draft.hasGst);
  const i = list.findIndex((s) => s.slug === slug);
  const furthest = list.findIndex((s) => s.slug === draft.step);
  const last = list.findIndex((s) => s.slug === 'review');
  if (i < 0 || i > last) return {};
  const canOpen = (s) => s && !firstIncompleteBefore(s.slug, draft);
  const next = i < furthest && canOpen(list[i + 1]) ? list[i + 1] : null;
  // The last step reached, or the first unfinished one before it
  let j = Math.min(furthest, last);
  while (j > i + 1 && !canOpen(list[j])) j -= 1;
  return { back: list[i - 1] || null, next, jump: next && j > i + 1 ? list[j] : null };
}

export function stepMeta(slug) {
  return STEPS.find((s) => s.slug === slug);
}
