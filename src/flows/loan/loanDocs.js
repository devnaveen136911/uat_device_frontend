import { formatRs } from '../../utils/format.js';

export const LOAN_DOCS = [
  { key: 'kfs', title: 'Key Fact Statement (KFS)', sub: 'Loan amount, APR, fee & EMI summary' },
  { key: 'sanction', title: 'Sanction Letter', sub: 'Approved terms & device details' },
  { key: 'agreement', title: 'Loan Agreement', sub: 'Customer repayment & device lock terms' },
];

export function buildDocText(docKey, file) {
  const name = file.customerName || 'Customer';
  const device = file.productName || 'Smartphone';
  const price = formatRs(file.price || 0);
  const down = formatRs(file.downPayment || 0);
  const loan = formatRs(file.loanAmount || 0);
  const emi = formatRs(file.emiAmount || 0);
  const months = file.tenureMonths || 9;
  const fee = formatRs(file.processingFee || 499);
  const gst = formatRs(file.processingGst || 90);
  const imei = file.imei1 || 'Pending';

  if (docKey === 'kfs') {
    return `NAMRA FINANCE LTD. - KEY FACT STATEMENT (DEMO)\n\nFile No: ${file.fileNo}\nBorrower: ${name}\nDevice: ${device} (IMEI: ${imei})\nPhone Price: ${price}\nDown Payment: ${down}\nLoan Amount: ${loan}\nTenure: ${months} months\nEMI: ${emi} / month\nProcessing Fee: ${fee} + GST ${gst}\nTotal Repayable: ${formatRs((file.emiAmount || 0) * months)}\n\nNote: Sample document for PWA prototype.`;
  }
  if (docKey === 'sanction') {
    return `NAMRA FINANCE LTD. - SANCTION LETTER (DEMO)\n\nDear ${name},\nWe are pleased to sanction a device finance loan for ${device} under file ${file.fileNo}.\n\nSanctioned Loan: ${loan}\nMonthly EMI: ${emi} x ${months} months\nAuto-debit due on the 21st of each month.\n\nNote: Sample document for PWA prototype.`;
  }
  return `NAMRA FINANCE LTD. - LOAN AGREEMENT (DEMO)\n\nFile No: ${file.fileNo}\nBorrower: ${name} (${file.mobileMasked})\nRetailer: Shree Sai Mobile Point (NDP-R-1045)\nDevice: ${device}\nIMEI 1: ${imei}\nLoan Amount: ${loan}\nRepayment: ${emi} x ${months} months\nDevice lock enrolment remains active until full closure.\n\nNote: Sample document for PWA prototype.`;
}

export function downloadDoc(docKey, file) {
  const text = buildDocText(docKey, file);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${file.fileNo}-${docKey}-demo.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
