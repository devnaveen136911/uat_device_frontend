// Order of the retailer onboarding screens. Step 3 and the GST/No-GST variants depend on draft.hasGst.
export const TOTAL_STEPS = 11;

export const STEPS = [
  { slug: 'mobile', n: 1, label: 'Mobile number' },
  { slug: 'details', n: 2, label: 'Email & business type' },
  { slug: 'gst', n: 3, label: 'GST details', gstOnly: true },
  { slug: 'business', n: 3, label: 'PAN & business proofs', noGstOnly: true },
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

export function stepMeta(slug) {
  return STEPS.find((s) => s.slug === slug);
}
