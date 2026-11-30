import type { Category, Customer, Line, Order, Product, Transfer, Van, VanSettlement } from './types';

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
  { id: 0, name: 'Van 1', route: 'Bur Dubai', rep: 'Imran Siddiqui', phone: '+971 50 112 3341', sales: 4820, stockFactor: 1, cashHandedOver: 0 },
  { id: 1, name: 'Van 2', route: 'Deira – Karama', rep: 'Rashid Khan', phone: '+971 52 445 6672', sales: 7340, stockFactor: 0.8, cashHandedOver: 0 },
  { id: 2, name: 'Van 3', route: 'Al Quoz', rep: 'Sunil Menon', phone: '+971 55 778 9903', sales: 6300, stockFactor: 0.6, cashHandedOver: 1449 },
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
  mk('INV-2026-0012', 2, 2, '30 Nov 2026', 'Card', 'Paid', true, 0, [[0, 2, 6], [2, 1, 4], [3, 1, 3]]),
  mk('INV-2026-0011', 0, 1, '30 Nov 2026', 'Credit', 'Unpaid', true, 2, [[2, 2, 5], [4, 1, 6]]),
  mk('INV-2026-0010', 1, 1, '30 Nov 2026', 'Cash', 'Paid', true, 0, [[1, 1, 8], [7, 0, 6]]),
  mk('INV-2026-0009', 3, 0, '29 Nov 2026', 'Bank Transfer', 'Paid', false, 0, [[3, 2, 4], [6, 2, 5]]),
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
