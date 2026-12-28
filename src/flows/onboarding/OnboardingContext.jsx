import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as vendorService from '../../services/vendor.js';
import { indexOf, nextSlug } from './steps.js';

const Ctx = createContext(null);

export function OnboardingProvider({ children }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    vendorService.getDraft().then((res) => setDraft(res.data));
  }, []);

  const save = useCallback(async (patch) => {
    const res = await vendorService.saveDraft(patch);
    setDraft(res.data);
    return res.data;
  }, []);

  /** Save the patch, remember the furthest step reached, and go to the next screen. */
  const goNext = useCallback(
    async (current, patch = {}) => {
      const hasGst = 'hasGst' in patch ? patch.hasGst : draft?.hasGst;
      const next = nextSlug(current, hasGst);
      const furthest = draft?.step && indexOf(draft.step, hasGst) > indexOf(next, hasGst) ? draft.step : next;
      await save({ ...patch, step: furthest });
      navigate(`/register/${next}`);
    },
    [draft, navigate, save],
  );

  const reset = useCallback(async () => {
    const res = await vendorService.resetDraft();
    setDraft(res.data);
  }, []);

  return <Ctx.Provider value={{ draft, save, goNext, reset }}>{children}</Ctx.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
