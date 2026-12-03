import type { Category, Customer, Line, Order, Product, Transfer, Van, VanExpense, VanSettlement } from './types';

export const SAMPLE_RECEIPTS = {
  fuel: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480" fill="%23fff"><rect width="360" height="480" fill="%23ffffff" stroke="%23e2e8f0" rx="8"/><rect x="20" y="20" width="320" height="60" fill="%230b4226" rx="6"/><text x="180" y="45" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23ffffff" text-anchor="middle">ENOC SERVICE STATION</text><text x="180" y="65" font-family="sans-serif" font-size="11" fill="%23a7f3d0" text-anchor="middle">STATION 1044 · AL KHAIL RD DUBAI</text><text x="30" y="110" font-family="monospace" font-size="12" fill="%23334155">TRN: 100293848200003</text><text x="30" y="130" font-family="monospace" font-size="12" fill="%23334155">DATE: 30-NOV-2026  10:14 AM</text><text x="30" y="150" font-family="monospace" font-size="12" fill="%23334155">PUMP: 04  NOZZLE: 02  (SPECIAL 95)</text><line x1="30" y1="170" x2="330" y2="170" stroke="%23cbd5e1" stroke-dasharray="4"/><text x="30" y="200" font-family="sans-serif" font-size="13" fill="%231e293b">Special 95 (39.60 L @ 3.03)</text><text x="330" y="200" font-family="sans-serif" font-size="13" font-weight="bold" fill="%231e293b" text-anchor="end">114.29 AED</text><text x="30" y="225" font-family="sans-serif" font-size="13" fill="%2364748b">VAT 5.0%</text><text x="330" y="225" font-family="sans-serif" font-size="13" fill="%2364748b" text-anchor="end">5.71 AED</text><line x1="30" y1="245" x2="330" y2="245" stroke="%230f172a" stroke-width="2"/><text x="30" y="280" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">TOTAL CASH PAID</text><text x="330" y="280" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23059669" text-anchor="end">AED 120.00</text><rect x="30" y="320" width="300" height="70" fill="%23f8fafc" stroke="%23e2e8f0" rx="6"/><text x="40" y="345" font-family="monospace" font-size="11" fill="%23475569">VEHICLE: VAN 2 (DXB C-49120)</text><text x="40" y="365" font-family="monospace" font-size="11" fill="%23475569">DRIVER: RASHID KHAN</text><text x="180" y="440" font-family="sans-serif" font-size="12" fill="%2394a3b8" text-anchor="middle">THANK YOU FOR YOUR VISIT</text></svg>`,
  parking: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="360" height="460" viewBox="0 0 360 460" fill="%23fff"><rect width="360" height="460" fill="%23ffffff" stroke="%23e2e8f0" rx="8"/><rect x="20" y="20" width="320" height="50" fill="%230284c7" rx="6"/><text x="180" y="52" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23ffffff" text-anchor="middle">RTA DUBAI PARKING TICKET</text><text x="30" y="105" font-family="monospace" font-size="12" fill="%23334155">TICKET: PK-2026-88192</text><text x="30" y="125" font-family="monospace" font-size="12" fill="%23334155">DATE: 30-NOV-2026 11:30 AM</text><text x="30" y="145" font-family="monospace" font-size="12" fill="%23334155">ZONE: 318C (DEIRA COMMERCIAL)</text><line x1="30" y1="165" x2="330" y2="165" stroke="%23cbd5e1" stroke-dasharray="4"/><text x="30" y="195" font-family="sans-serif" font-size="13" fill="%231e293b">Commercial Parking (3 Hours)</text><text x="330" y="195" font-family="sans-serif" font-size="13" font-weight="bold" fill="%231e293b" text-anchor="end">30.00 AED</text><text x="30" y="220" font-family="sans-serif" font-size="12" fill="%2364748b">INCL. 5% VAT (1.43 AED)</text><line x1="30" y1="240" x2="330" y2="240" stroke="%230f172a" stroke-width="2"/><text x="30" y="275" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">PAID CASH</text><text x="330" y="275" font-family="sans-serif" font-size="20" font-weight="bold" fill="%230284c7" text-anchor="end">AED 30.00</text><rect x="30" y="310" width="300" height="60" fill="%23f0f9ff" stroke="%23bae6fd" rx="6"/><text x="40" y="335" font-family="monospace" font-size="11" fill="%230369a1">EXPIRY TIME: 02:30 PM</text><text x="40" y="353" font-family="monospace" font-size="11" fill="%230369a1">PLATE: DUBAI C-49120</text><text x="180" y="420" font-family="sans-serif" font-size="12" fill="%2394a3b8" text-anchor="middle">ROADS &amp; TRANSPORT AUTHORITY</text></svg>`,
  maintenance: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="360" height="460" viewBox="0 0 360 460" fill="%23fff"><rect width="360" height="460" fill="%23ffffff" stroke="%23e2e8f0" rx="8"/><rect x="20" y="20" width="320" height="50" fill="%23d9252c" rx="6"/><text x="180" y="52" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23ffffff" text-anchor="middle">AL QUOZ AUTO CARE &amp; WASH</text><text x="30" y="105" font-family="monospace" font-size="12" fill="%23334155">INVOICE: AQ-77319</text><text x="30" y="125" font-family="monospace" font-size="12" fill="%23334155">DATE: 29-NOV-2026 04:45 PM</text><text x="30" y="145" font-family="monospace" font-size="12" fill="%23334155">SERVICE: VAN WASH &amp; TYRE CHECK</text><line x1="30" y1="165" x2="330" y2="165" stroke="%23cbd5e1" stroke-dasharray="4"/><text x="30" y="195" font-family="sans-serif" font-size="13" fill="%231e293b">Complete Van Exterior &amp; Underbody Wash</text><text x="330" y="195" font-family="sans-serif" font-size="13" font-weight="bold" fill="%231e293b" text-anchor="end">45.00 AED</text><line x1="30" y1="230" x2="330" y2="230" stroke="%230f172a" stroke-width="2"/><text x="30" y="265" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">PAID CASH IN HAND</text><text x="330" y="265" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23d9252c" text-anchor="end">AED 45.00</text><text x="180" y="420" font-family="sans-serif" font-size="12" fill="%2394a3b8" text-anchor="middle">SERVICE COMPLETED · CLEAN BILL</text></svg>`,
};

export const INITIAL_EXPENSES: VanExpense[] = [
  {
    id: 'EXP-2026-0081',
    vanId: 1, // Van 2 (Rashid Khan)
    vanName: 'Van 2',
    salesperson: 'Rashid Khan',
    category: 'Fuel / Petrol',
    amount: 120,
    notes: 'ENOC Station 1044 · Special 95 (Full tank top-up)',
    receiptImage: SAMPLE_RECEIPTS.fuel,
    date: '30 Nov 2026',
    time: '10:15 AM',
    status: 'Recorded',
  },
  {
    id: 'EXP-2026-0082',
    vanId: 1, // Van 2 (Rashid Khan)
    vanName: 'Van 2',
    salesperson: 'Rashid Khan',
    category: 'Parking',
    amount: 30,
    notes: 'RTA Parking Zone 318C (Deira Naif Souk customer deliveries)',
    receiptImage: SAMPLE_RECEIPTS.parking,
    date: '30 Nov 2026',
    time: '11:30 AM',
    status: 'Recorded',
  },
  {
    id: 'EXP-2026-0080',
    vanId: 0, // Van 1 (Imran Siddiqui)
    vanName: 'Van 1',
    salesperson: 'Imran Siddiqui',
    category: 'Fuel / Petrol',
    amount: 95,
    notes: 'Emarat Petrol Station · Bur Dubai delivery route',
    receiptImage: SAMPLE_RECEIPTS.fuel,
    date: '30 Nov 2026',
    time: '09:00 AM',
    status: 'Approved',
  },
  {
    id: 'EXP-2026-0079',
    vanId: 2, // Van 3 (Sunil Menon)
    vanName: 'Van 3',
    salesperson: 'Sunil Menon',
    category: 'Vehicle Maintenance',
    amount: 45,
    notes: 'Van wash & tyre pressure check before morning dispatch',
    receiptImage: SAMPLE_RECEIPTS.maintenance,
    date: '30 Nov 2026',
    time: '08:15 AM',
    status: 'Approved',
  },
];

export const CATEGORIES = ['All', 'Spices', 'Rice', 'Oils', 'Pulses', 'Flours'] as const;
export const CATEGORY_COLORS: Record<Category, [string, string]> = {
  Spices: ['#dca168', '#9a5b25'], Rice: ['#f3e6bd', '#c9a85c'], Oils: ['#f7d95f', '#d9a21b'],
  Pulses: ['#eba67f', '#b9572c'], Flours: ['#f0e8d8', '#c8b48f'],
};

/** Photos are hot-linked from Wikimedia Commons (free licences, see README). */
const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=640`;

type Raw = [string, string, Category, string, string, string, string, [string, number, number, number][]];
const RAW: Raw[] = [
  ['Cinnamon Powder', 'Meraj Gold', 'Spices', '🌿', 'Finely ground Ceylon cinnamon for baking, curries and beverages.', 'SP-CIN',
    'Ground Cinnamon Powder and a Cinnamon Stick.jpg', [['50g', 4.5, 2.9, 120], ['100g', 8, 5.2, 96], ['250g', 18, 12, 64], ['500g', 34, 23, 8], ['1kg', 62, 44, 22]]],
  ['Turmeric Powder', 'Meraj Gold', 'Spices', '🟡', 'Bright, aromatic turmeric from Erode, 100% pure and additive-free.', 'SP-TUR',
    'Turmeric-powder.jpg', [['100g', 5, 3.2, 140], ['250g', 11, 7.5, 70], ['500g', 20, 14, 6], ['1kg', 37, 26, 30]]],
  ['Basmati Rice', 'Royal Dubai Grain', 'Rice', '🍚', 'Extra-long aged 1121 basmati: fragrant, fluffy and non-sticky.', 'RC-BAS',
    'Basmati Rice India, raw.jpg', [['1kg', 9.5, 7.2, 200], ['5kg', 44, 35, 80], ['10kg', 84, 68, 40], ['20kg', 162, 132, 12]]],
  ['Sunflower Oil', 'Golden Harvest', 'Oils', '🌻', 'Refined sunflower oil with a light taste, ideal for everyday frying.', 'OL-SUN',
    'Bottle 1 liter Sunflower refined oil.jpg', [['500ml', 6.5, 4.8, 150], ['1L', 12, 9.4, 90], ['5L', 54, 44, 9]]],
  ['Red Lentils (Masoor Dal)', 'Royal Dubai Grain', 'Pulses', '🫘', 'Split red lentils: quick-cooking and rich in protein.', 'PL-RED',
    '3 types of lentil.jpg', [['1kg', 7.5, 5.6, 110], ['5kg', 34, 27, 45]]],
  ['Chickpeas (Kabuli)', 'Royal Dubai Grain', 'Pulses', '🫛', 'Large, creamy Kabuli chickpeas, graded and cleaned.', 'PL-CHK',
    'Ordinary chickpeas in a ceramic bowl.jpg', [['1kg', 8.5, 6.3, 95], ['5kg', 39, 31, 10]]],
  ['Whole Wheat Atta', 'Mill House', 'Flours', '🌾', 'Stone-ground whole wheat flour for soft rotis and parathas.', 'FL-ATT',
    'Whole wheat grain flour being scooped.jpg', [['1kg', 4.5, 3.4, 160], ['5kg', 20, 15.5, 70], ['10kg', 38, 30, 5]]],
  ['Cumin Seeds', 'Meraj Gold', 'Spices', '🌱', 'Whole cumin seeds with a warm, earthy aroma.', 'SP-CUM',
    'Cumin seed whole.JPG', [['100g', 6, 4, 85], ['250g', 14, 9.5, 50], ['1kg', 48, 35, 18]]],
];

export const PRODUCTS: Product[] = RAW.map((r, id) => ({
  id, name: r[0], brand: r[1], category: r[2], emoji: r[3], description: r[4], sku: r[5], image: commons(r[6]),
  variants: r[7].map((v, i) => ({ size: v[0], price: v[1], cost: v[2], stock: v[3], barcode: `629100${1000 + id * 10 + i}` })),
}));

export const CUSTOMERS: Customer[] = [
  { id: 0, name: 'Al Noor Supermarket', area: 'Deira', type: 'Supermarket', phone: '+971 4 223 4410', trn: '100345678900003', vat: 'Registered', balance: 3450, terms: '30 days', van: 1, address: 'Al Rigga Rd, Deira, Dubai' },
  { id: 1, name: 'Bin Dhaher Grocery', area: 'Karama', type: 'Grocery', phone: '+971 4 337 9921', trn: '100456123400003', vat: 'Registered', balance: 0, terms: 'Cash', van: 1, address: 'Shop 4, Karama Market, Dubai' },
  { id: 2, name: 'Gulf Fresh Hypermarket', area: 'Al Quoz', type: 'Hypermarket', phone: '+971 4 347 5560', trn: '100782345600003', vat: 'Registered', balance: 12800, terms: '45 days', van: 2, address: 'Al Quoz Industrial Area 1, Dubai' },
  { id: 3, name: 'Zahrat Al Sham Restaurant', area: 'Bur Dubai', type: 'Restaurant', phone: '+971 4 352 1188', trn: '100912300500003', vat: 'Registered', balance: 860, terms: '15 days', van: 0, address: 'Meena Bazaar, Bur Dubai' },
  { id: 4, name: 'Madina Kitchen Catering', area: 'Al Quoz', type: 'Caterer', phone: '+971 50 612 3345', trn: '—', vat: 'Not registered', balance: 0, terms: 'Cash', van: 2, address: 'Al Quoz 3, Dubai' },
  { id: 5, name: 'Spice Route Trading', area: 'Deira', type: 'Wholesaler', phone: '+971 4 225 7742', trn: '100233344400003', vat: 'Registered', balance: 5240, terms: '30 days', van: 1, address: 'Naif Souk, Deira, Dubai' },
];

export const VANS: Van[] = [
  { id: 0, name: 'Van 1', route: 'Bur Dubai', rep: 'Imran Siddiqui', phone: '+971 50 112 3341', sales: 4820, stockFactor: 1, cashHandedOver: 0, traccarDeviceId: 'MG-VAN-01' },
  { id: 1, name: 'Van 2', route: 'Deira – Karama', rep: 'Rashid Khan', phone: '+971 52 445 6672', sales: 7340, stockFactor: 0.8, cashHandedOver: 0, traccarDeviceId: 'MG-VAN-02' },
  { id: 2, name: 'Van 3', route: 'Al Quoz', rep: 'Sunil Menon', phone: '+971 55 778 9903', sales: 6300, stockFactor: 0.6, cashHandedOver: 1449, traccarDeviceId: 'MG-VAN-03' },
];
export const MY_VAN = 1; // the logged-in salesperson drives Van 2

export const INITIAL_SETTLEMENTS: VanSettlement[] = [
  {
    id: 'STL-2026-0041',
    vanId: 2,
    vanName: 'Van 3',
    salesperson: 'Sunil Menon',
    amount: 1449,
    date: '30 Nov 2026',
    time: '12:30 PM',
    confirmedBy: 'Fatima Al Mansoori',
    status: 'Confirmed',
    paymentRef: 'BNK-DEP-9941',
  },
  {
    id: 'STL-2026-0040',
    vanId: 0,
    vanName: 'Van 1',
    salesperson: 'Imran Siddiqui',
    amount: 860,
    date: '29 Nov 2026',
    time: '05:15 PM',
    confirmedBy: 'Fatima Al Mansoori',
    status: 'Confirmed',
    paymentRef: 'BNK-DEP-9940',
  },
];

const mk = (no: string, customer: number, van: number, date: string, method: string, payStatus: 'Paid' | 'Unpaid', printed: boolean, discount: number, items: Line[]): Order =>
  ({ no, customer, van, rep: VANS[van].rep, date, method, payStatus, printed, discount, items, notes: 'Goods received in good condition.' });

export const INITIAL_ORDERS: Order[] = [
  mk('INV-2026-0015', 2, 2, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[2, 2, 10], [3, 2, 10]]),
  mk('INV-2026-0014', 4, 1, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[2, 3, 8], [3, 2, 10]]),
  mk('INV-2026-0013', 3, 0, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[2, 2, 10], [3, 2, 8]]),
  mk('INV-2026-0012', 2, 2, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[0, 2, 6], [2, 1, 4], [3, 1, 3]]),
  mk('INV-2026-0011', 0, 1, '30 Nov 2026', 'Credit', 'Unpaid', true, 2, [[2, 2, 5], [4, 1, 6]]),
  mk('INV-2026-0010', 1, 1, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[1, 1, 8], [7, 0, 6]]),
  mk('INV-2026-0009', 3, 0, '29 Nov 2026', 'Cash', 'Paid', false, 0, [[3, 2, 4], [6, 2, 5]]),
  mk('INV-2026-0008', 5, 1, '29 Nov 2026', 'Credit', 'Unpaid', true, 5, [[0, 4, 3], [1, 3, 4], [5, 1, 6]]),
  mk('INV-2026-0007', 4, 2, '28 Nov 2026', 'Cash', 'Paid', true, 0, [[2, 0, 12]]),
];

export const TRANSFERS: Transfer[] = [
  { ref: 'TRF-2026-0188', van: 1, date: '30 Nov 2026', warehouse: 'Jebel Ali Warehouse', note: 'Morning load', lines: [[0, 2, 24], [2, 1, 30], [3, 1, 36]] },
  { ref: 'TRF-2026-0187', van: 0, date: '30 Nov 2026', warehouse: 'Jebel Ali Warehouse', note: 'Top-up', lines: [[1, 1, 20], [4, 0, 40]] },
  { ref: 'TRF-2026-0185', van: 2, date: '28 Nov 2026', warehouse: 'Al Quoz Warehouse', note: 'Weekly stock', lines: [[2, 2, 20], [6, 1, 30]] },
];

export const AUDIT: string[][] = [
  ['Admin', 'Updated price of Cinnamon Powder 250g', 'Variant', 'AED 17.00 → AED 18.00', '30 Nov 2026, 09:12'],
  ['Rashid Khan', 'Created invoice INV-2026-0012', 'Invoice', 'Gulf Fresh Hypermarket · AED 1,246.35', '30 Nov 2026, 11:48'],
  ['Admin', 'Received 50 units of Basmati Rice 5kg into Van 2', 'Stock transfer', 'TRF-2026-0188', '30 Nov 2026, 07:55'],
  ['Admin', 'Added customer Madina Kitchen Catering', 'Customer', 'Route: Al Quoz', '29 Nov 2026, 16:20'],
  ['Imran Siddiqui', 'Printed invoice INV-2026-0010', 'Invoice', 'Reprint count: 1', '29 Nov 2026, 14:02'],
  ['Admin', 'Set Turmeric Powder 500g to Active', 'Variant', 'Draft → Active', '28 Nov 2026, 10:30'],
];
