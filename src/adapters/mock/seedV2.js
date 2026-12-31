/**
 * Seed upgrade v1 -> v2 (Phase 3, workspace). Runs on a fresh seed and on stores saved by Phase 1/2,
 * so nobody has to reset demo data. All data is fake.
 */
const MIN = 60 * 1000;
const ago = (minutes) => new Date(Date.now() - minutes * MIN).toISOString();

const PRODUCT_EXTRA = {
  'prod-1': { display: '6.5" FHD+ Super AMOLED, 90 Hz', processor: 'MediaTek Dimensity 6100+', colors: ['Blue Black', 'Light Blue'], mrp: 19499 },
  'prod-2': { display: '6.56" HD+ LCD, 90 Hz', processor: 'MediaTek Dimensity 6020', colors: ['Glitter Aqua', 'Crystal Purple'], mrp: 16999 },
  'prod-3': { display: '6.74" HD+ LCD, 90 Hz', processor: 'MediaTek Dimensity 6100+', colors: ['Startrail Black', 'Startrail Green'], mrp: 13499 },
  'prod-4': { display: '6.72" FHD+ LCD, 120 Hz', processor: 'MediaTek Dimensity 6100+', colors: ['Forest Green', 'Ice Blue'], mrp: 14999 },
  'prod-5': { display: '6.67" HD+ LCD, 120 Hz', processor: 'MediaTek Dimensity 6300', colors: ['Starry Purple', 'Sparkle Black'], mrp: 13999 },
  'prod-6': { display: '6.6" FHD+ Super AMOLED, 120 Hz', processor: 'Exynos 1380', colors: ['Moonlight Blue', 'Daybreak Blue'], mrp: 22999 },
  'prod-7': { display: '6.5" FHD+ LCD, 120 Hz', processor: 'MediaTek Dimensity 7025', colors: ['Mint Green', 'Ice Lilac'], mrp: 16999 },
  'prod-8': { display: '6.67" FHD+ AMOLED, 120 Hz', processor: 'Snapdragon 695', colors: ['Mega Blue', 'Super Silver'], mrp: 22999 },
};

// minutes ago for each seed file (created, updated)
const FILE_TIMES = {
  'NDP-4821': [95, 10],
  'NDP-4819': [300, 25],
  'NDP-4815': [1500, 60],
  'NDP-4808': [4400, 3000],
  'NDP-4803': [6000, 5800],
  'NDP-4799': [9000, 8500],
};

// Fake, Luhn-valid IMEIs for seed files that are past the IMEI step
const FILE_IMEI = {
  'NDP-4808': ['860000000000074', '860000000000082'],
  'NDP-4799': ['860000000000090', '860000000000108'],
};

const EXTRA_FILES = [
  {
    fileNo: 'NDP-4824',
    customerName: 'Pooja Rathod',
    mobileMasked: 'XXXXXX5530',
    pan: 'ABCDE5530R',
    aadhaarLast4: '8812',
    productId: 'prod-5',
    productName: 'Oppo A3x 5G',
    price: 12499,
    loanAmount: 9999,
    downPayment: 2500,
    schemeId: 'sch-9',
    currentStep: 5,
    status: 'pending',
    statusLabel: 'Select scheme',
    nextAction: 'Choose EMI scheme',
    creditScore: 748,
    approvedLimit: 35000,
    createdAt: ago(40),
    updatedAt: ago(5),
  },
  {
    fileNo: 'NDP-4795',
    customerName: 'Imran Shaikh',
    mobileMasked: 'XXXXXX2276',
    pan: 'ABCDE2276S',
    aadhaarLast4: '4420',
    productId: 'prod-2',
    productName: 'Vivo Y28 5G',
    price: 15499,
    loanAmount: 12399,
    downPayment: 3100,
    schemeId: 'sch-9',
    currentStep: 7,
    status: 'cancelled',
    statusLabel: 'Cancelled',
    nextAction: 'Customer changed mind',
    cancelReason: 'Customer cancelled before e-Sign.',
    creditScore: 712,
    approvedLimit: 35000,
    createdAt: ago(11000),
    updatedAt: ago(10900),
  },
  {
    fileNo: 'NDP-4790',
    customerName: 'Rakesh Yadav',
    mobileMasked: 'XXXXXX8841',
    pan: 'ABCDE8841Y',
    aadhaarLast4: '3390',
    productId: 'prod-3',
    productName: 'Redmi 13C 5G',
    price: 11999,
    loanAmount: 0,
    downPayment: 0,
    schemeId: 'sch-6',
    currentStep: 4,
    status: 'rejected',
    statusLabel: 'Credit rejected',
    nextAction: 'Not eligible now',
    rejectReason: 'Credit score below the Arman policy (demo).',
    creditScore: 612,
    approvedLimit: 0,
    createdAt: ago(12500),
    updatedAt: ago(12480),
  },
];

const TICKET_EXTRA = {
  'TKT-2041': {
    description: 'Customer phone does not scan the device-lock QR code. Tried 3 times on shop Wi-Fi.',
    messages: [
      { from: 'me', text: 'Customer phone does not scan the device-lock QR code. Tried 3 times on shop Wi-Fi.', minutes: 300 },
      { from: 'support', text: 'Please restart the phone, connect to Wi-Fi and open the QR scanner from the setup screen (tap 6 times on the welcome screen).', minutes: 240 },
    ],
    minutes: 300,
  },
  'TKT-2038': {
    description: 'Shop board was repainted. Please update the board photo on my profile.',
    messages: [{ from: 'me', text: 'Shop board was repainted. Please update the board photo on my profile.', minutes: 2800 }],
    minutes: 2800,
  },
  'TKT-2032': {
    description: 'Need the NEFT UTR for file NDP-4799.',
    messages: [
      { from: 'me', text: 'Need the NEFT UTR for file NDP-4799.', minutes: 7000 },
      { from: 'support', text: 'UTR DEMO202612220084, credited on 22 Dec. Closing this ticket.', minutes: 6900 },
    ],
    minutes: 7000,
  },
  'TKT-2029': {
    description: 'Customer did not get the e-Sign OTP for 5 minutes.',
    messages: [
      { from: 'me', text: 'Customer did not get the e-Sign OTP for 5 minutes.', minutes: 11500 },
      { from: 'support', text: 'There was a short delay with the OTP provider. It is working now. Please retry.', minutes: 11400 },
    ],
    minutes: 11500,
  },
};

const NOTIF_MINUTES = [55, 10, 25, 240, 3000, 5000, 8500, 6900, 14000, 14010];

function linkFor(text) {
  const file = text.match(/NDP-\d{4}/);
  if (file) return `/files/${file[0]}`;
  const tkt = text.match(/TKT-\d{4}/);
  if (tkt) return `/support/${tkt[0]}`;
  if (/price|Products/i.test(text)) return '/products';
  return null;
}

export function applySeedV2(data) {
  if (!data || data.version >= 2) return data;
  const next = { ...data, version: 2 };
  next.retailer = {
    bank: { bankName: 'State Bank of India', accountLast4: '4521', ifsc: 'SBIN0001234' },
    ...data.retailer,
  };

  next.products = (data.products || []).map((p) => ({
    type: '5G smartphone',
    priceUpdatedAt: ago(2 * 24 * 60),
    ...PRODUCT_EXTRA[p.id],
    ...p,
  }));

  const files = (data.files || []).map((f) => {
    const t = FILE_TIMES[f.fileNo];
    const imei = !f.imei1 && FILE_IMEI[f.fileNo] ? { imei1: FILE_IMEI[f.fileNo][0], imei2: FILE_IMEI[f.fileNo][1] } : {};
    return t ? { ...f, ...imei, createdAt: ago(t[0]), updatedAt: ago(t[1]) } : { createdAt: f.updatedAt, ...f, ...imei };
  });
  EXTRA_FILES.forEach((x) => {
    if (!files.some((f) => f.fileNo === x.fileNo)) files.push(x);
  });
  next.files = files.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  next.tickets = (data.tickets || []).map((t) => {
    const x = TICKET_EXTRA[t.id];
    if (!x || t.messages) return { messages: [], description: t.subject, ...t };
    return {
      ...t,
      description: x.description,
      createdAt: ago(x.minutes),
      messages: x.messages.map((m) => ({ from: m.from, text: m.text, at: ago(m.minutes) })),
    };
  });

  next.notifications = (data.notifications || []).map((n, i) => ({
    ...n,
    at: NOTIF_MINUTES[i] != null ? ago(NOTIF_MINUTES[i]) : n.at,
    link: n.link || linkFor(`${n.title} ${n.body}`),
  }));
  return next;
}
