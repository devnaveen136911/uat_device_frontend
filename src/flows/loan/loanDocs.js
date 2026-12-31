import { formatRs } from '../../utils/format.js';
import { isMockMode } from '../../config/env.js';

export const LOAN_DOCS = [
  { key: 'kfs', title: 'Key Fact Statement (KFS)', sub: 'Loan amount, APR, fee & EMI summary' },
  { key: 'sanction', title: 'Sanction Letter', sub: 'Approved terms & device details' },
  { key: 'agreement', title: 'Loan Agreement', sub: 'Customer repayment & device lock terms' },
];

export function buildDocText(docKey, file, retailer) {
  const name = file.customerName || 'Customer';
  const device = file.productName || 'Smartphone';
  const price = formatRs(file.price || 0);
  const down = formatRs(file.downPayment || 0);
  const loan = formatRs(file.loanAmount || 0);
  const emi = formatRs(file.emiAmount || 0);
  const months = file.tenureMonths || 9;
  const fee = file.processingFee != null ? formatRs(file.processingFee) : (isMockMode ? formatRs(499) : 'Not available');
  const gst = file.processingGst != null ? formatRs(file.processingGst) : (isMockMode ? formatRs(90) : 'Not available');
  const imei = file.imei1 || 'Pending';
  const retailerLabel = retailer?.shopName
    ? `${retailer.shopName}${retailer.code ? ` (${retailer.code})` : ''}`
    : (isMockMode ? 'Shree Sai Mobile Point (NDP-R-1045)' : 'Not available');
  const tag = isMockMode ? ' (DEMO)' : '';
  const foot = isMockMode ? '\n\nNote: Sample document for PWA prototype.' : '';

  if (docKey === 'kfs') {
    return `ARMAN FINANCIAL SERVICES LTD. - KEY FACT STATEMENT${tag}\n\nFile No: ${file.fileNo}\nBorrower: ${name}\nDevice: ${device} (IMEI: ${imei})\nPhone Price: ${price}\nDown Payment: ${down}\nLoan Amount: ${loan}\nTenure: ${months} months\nEMI: ${emi} / month\nProcessing Fee: ${fee} + GST ${gst}\nTotal Repayable: ${formatRs((file.emiAmount || 0) * months)}${foot}`;
  }
  if (docKey === 'sanction') {
    return `ARMAN FINANCIAL SERVICES LTD. - SANCTION LETTER${tag}\n\nDear ${name},\nWe are pleased to sanction a device finance loan for ${device} under file ${file.fileNo}.\n\nSanctioned Loan: ${loan}\nMonthly EMI: ${emi} x ${months} months\nAuto-debit due on the 21st of each month.${foot}`;
  }
  return `ARMAN FINANCIAL SERVICES LTD. - LOAN AGREEMENT${tag}\n\nFile No: ${file.fileNo}\nBorrower: ${name} (${file.mobileMasked})\nRetailer: ${retailerLabel}\nDevice: ${device}\nIMEI 1: ${imei}\nLoan Amount: ${loan}\nRepayment: ${emi} x ${months} months\nDevice lock enrolment remains active until full closure.${foot}`;
}

export function downloadDoc(docKey, file, retailer) {
  const text = buildDocText(docKey, file, retailer);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${file.fileNo}-${docKey}${isMockMode ? '-demo' : ''}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
