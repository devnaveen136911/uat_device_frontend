import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as vendorService from '../../services/vendor.js';
import { getOnboardingToken } from '../../adapters/http/client.js';
import { isServiceMock } from '../../config/env.js';
import { indexOf, nextSlug } from './steps.js';

const Ctx = createContext(null);

const EMPTY_LOCAL_DRAFT = {
  step: 'mobile',
  mobile: '',
  mobileVerified: false,
  consent: false,
  email: '',
  emailVerified: false,
  hasGst: true,
  gst: null,
  noGst: { proofs: [] },
  owner: {},
  bank: {},
  shop: { photos: {}, location: null, brands: [] },
  application: null,
  retailerCode: null,
  mpinSet: false,
  agreementRead: false,
  agreementSigned: false,
  signedAt: null,
};

export function OnboardingProvider({ children }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);

  const reloadDraft = useCallback(async () => {
    const res = await vendorService.getDraft();
    if (res.ok && res.data) {
      setDraft(res.data);
      return res.data;
    }
    setDraft((cur) => cur || { ...EMPTY_LOCAL_DRAFT });
    return null;
  }, []);

  useEffect(() => {
    // In HTTP mode, /onboarding/draft requires a REGISTER OTP verification token.
    if (!isServiceMock('vendor') && !getOnboardingToken()) {
      setDraft({ ...EMPTY_LOCAL_DRAFT });
      return;
    }
    reloadDraft();
  }, [reloadDraft]);

  const save = useCallback(async (patch) => {
    if (!isServiceMock('vendor') && !getOnboardingToken()) {
      setDraft((cur) => ({ ...(cur || EMPTY_LOCAL_DRAFT), ...patch }));
      return { ...(draft || EMPTY_LOCAL_DRAFT), ...patch };
    }
    const res = await vendorService.saveDraft(patch);
    if (res.ok && res.data) {
      // Merge local preview fields (e.g. captured photo URLs / server-verified objects)
      setDraft((cur) => ({ ...(cur || EMPTY_LOCAL_DRAFT), ...res.data }));
      return res.data;
    }
    return draft;
  }, [draft]);

  /** Save the patch, remember the furthest step reached, and go to the next screen. */
  const goNext = useCallback(
    async (current, patch = {}) => {
      const hasGst = 'hasGst' in patch ? patch.hasGst : draft?.hasGst;
      const next = nextSlug(current, hasGst);
      const furthest = draft?.step && indexOf(draft.step, hasGst) > indexOf(next, hasGst) ? draft.step : next;
      // Always keep local patch in React state so HTTP-mode server-verified UI fields stay visible
      setDraft((cur) => ({ ...(cur || EMPTY_LOCAL_DRAFT), ...patch, step: furthest }));
      if (isServiceMock('vendor') || getOnboardingToken()) {
        const res = await vendorService.saveDraft({ ...patch, step: furthest });
        if (res.ok && res.data) {
          setDraft((cur) => ({ ...(cur || EMPTY_LOCAL_DRAFT), ...res.data, ...patch, step: furthest }));
        }
      }
      navigate(`/register/${next}`);
    },
    [draft, navigate],
  );

  const reset = useCallback(async () => {
    if (!isServiceMock('vendor') && !getOnboardingToken()) {
      setDraft({ ...EMPTY_LOCAL_DRAFT });
      return;
    }
    const res = await vendorService.resetDraft();
    if (res.ok && res.data) setDraft(res.data);
  }, []);

  return (
    <Ctx.Provider value={{ draft, setDraft, save, goNext, reset, reloadDraft }}>
      {children}
    </Ctx.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
