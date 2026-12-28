import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios, isVendorSlow } from './scenarios.js';

export function limitForScore(score) {
  if (score == null) return 15000;
  if (score >= 750) return 45000;
  if (score >= 700) return 35000;
  if (score >= 650) return 25000;
  return 0;
}

export function bandForScore(score) {
  if (score == null) return { label: 'No credit history', tone: 'process' };
  if (score >= 750) return { label: 'Excellent', tone: 'approved' };
  if (score >= 700) return { label: 'Good', tone: 'approved' };
  if (score >= 650) return { label: 'Fair', tone: 'pending' };
  return { label: 'Low', tone: 'rejected' };
}

export async function pullCreditScore({ monthlyIncome = '15k-25k', existingEmi = 0 } = {}) {
  const s = getScenarios();
  const slow = isVendorSlow() || Boolean(s.crifTimeoutToCibil);
  await mockDelay(slow ? 2300 : 1800, slow ? 3000 : 2500);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  const checkedAt = new Date().toISOString();

  if (s.noCreditHistory) {
    return {
      ok: true,
      data: {
        bureau: 'CRIF',
        bureauName: 'CRIF High Mark',
        fallbackUsed: false,
        score: null,
        approvedLimit: 15000,
        decision: 'NO_HISTORY',
        minDownPct: 25,
        maxTenure: 9,
        checkedAt,
        reasons: [
          'New to credit — no past loan report found',
          `Income band Rs ${monthlyIncome}, existing EMIs Rs ${Number(existingEmi || 0).toLocaleString('en-IN')}`,
          'Starter limit of Rs 15,000 offered with higher down payment (demo)',
        ],
      },
    };
  }

  if (s.creditRejected) {
    return {
      ok: true,
      data: {
        bureau: 'CRIF',
        bureauName: 'CRIF High Mark',
        fallbackUsed: false,
        score: 612,
        approvedLimit: 0,
        decision: 'REJECTED',
        checkedAt,
        reasons: [
          'Bureau score below 650 minimum threshold (demo policy)',
          'Recent delayed payments found in bureau report',
          'Customer may try again after 90 days',
        ],
      },
    };
  }

  const fallbackUsed = Boolean(s.crifTimeoutToCibil || s.vendorSlow);
  const bureau = fallbackUsed ? 'BACKUP' : 'PRIMARY';
  const bureauName = fallbackUsed ? 'Credit bureau (backup)' : 'Credit bureau';
  const score = fallbackUsed ? 758 : 742;
  const approvedLimit = limitForScore(score);
  const bandLabel = score >= 750 ? '750+' : score >= 700 ? '700–749' : '650–699';

  return {
    ok: true,
    data: {
      bureau,
      bureauName,
      fallbackUsed,
      score,
      approvedLimit,
      decision: 'APPROVED',
      minDownPct: 20,
      maxTenure: 12,
      checkedAt,
      reasons: [
        `Credit score band ${bandLabel} → limit Rs ${approvedLimit.toLocaleString('en-IN')}`,
        `Income Rs ${monthlyIncome}, existing EMIs Rs ${Number(existingEmi || 0).toLocaleString('en-IN')} → EMI capacity OK`,
        'No overdue in last 12 months',
        'Shop risk: Low',
      ],
    },
  };
}
