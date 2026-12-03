export type Category = 'Spices' | 'Rice' | 'Oils' | 'Pulses' | 'Flours';
export type Variant = { size: string; price: number; cost: number; stock: number; barcode: string };
export type Product = {
  id: number; name: string; brand: string; category: Category; emoji: string;
  image: string; description: string; sku: string; variants: Variant[];
};
export type Customer = {
  id: number; name: string; area: string; type: string; phone: string; trn: string;
  vat: 'Registered' | 'Not registered'; balance: number; terms: string; van: number; address: string;
};
export type Van = {
  id: number;
  name: string;
  route: string;
  rep: string;
  phone?: string;
  sales: number;
  stockFactor: number;
  cashHandedOver?: number;
  traccarDeviceId?: string;
};
export type GpsStopKind = 'start' | 'stop' | 'end';
export type GpsWaypoint = {
  lat: number;
  lng: number;
  time: string;
  speedKmh: number;
  accuracyM?: number;
  address: string;
  stopKind?: GpsStopKind;
  durationMin?: number;
  /** Optional activity inferred strictly by matching order/expense timestamps (no shop GPS required) */
  invoiceNo?: string;
  expenseId?: string;
  activityNote?: string;
  gapBefore?: boolean;
};
export type GpsTrip = {
  tripNo: number;
  name: string;
  startTime: string;
  endTime: string;
  distanceKm: number;
  afterHours?: boolean;
};
export type VanDailyRoute = {
  vanId: number;
  dateKey: string;
  dateLabel: string;
  deviceId: string;
  status: 'moving' | 'stopped' | 'completed' | 'offline';
  speedKmh: number;
  batteryPct: number;
  accuracyM: number;
  lastPing: string;
  distanceKm: number;
  drivingTime: string;
  stoppedTime: string;
  currentAddress: string;
  trips: GpsTrip[];
  waypoints: GpsWaypoint[];
};
export type VanSettlement = {
  id: string;
  vanId: number;
  vanName: string;
  salesperson: string;
  amount: number;
  date: string;
  time: string;
  confirmedBy: string;
  status: 'Confirmed' | 'Pending Handover';
  paymentRef: string;
};
export type ExpenseCategory =
  | 'Fuel / Petrol'
  | 'Parking'
  | 'Salik / Toll'
  | 'Vehicle Maintenance'
  | 'Food & Refreshments'
  | string;

export type VanExpense = {
  id: string;
  vanId: number;
  vanName: string;
  salesperson: string;
  category: ExpenseCategory;
  amount: number;
  notes: string;
  receiptImage?: string;
  date: string;
  time: string;
  status: 'Recorded' | 'Approved';
};
/** [productId, variantIndex, quantity] */
export type Line = [number, number, number];
export type Order = {
  no: string; customer: number; van: number; rep: string; date: string;
  payStatus: 'Paid' | 'Unpaid'; method: string; printed: boolean; discount: number; items: Line[]; notes: string;
};
export type Transfer = { ref: string; van: number; date: string; warehouse: string; note: string; lines: Line[] };
export type RouteName =
  | 'login' | 'a-dash' | 'a-products' | 'a-product' | 'a-pedit' | 'a-customers' | 'a-customer' | 'a-cedit'
  | 'a-vans' | 'a-van' | 'a-tracking' | 'a-transfers' | 'a-orders' | 'a-invoice' | 'a-payments' | 'a-reports' | 'a-users' | 'a-audit'
  | 's-home' | 's-customers' | 's-catalogue' | 's-product' | 's-stock' | 's-cart' | 's-invoice' | 's-orders' | 's-receive';
export type Route = { name: RouteName; id?: number };
