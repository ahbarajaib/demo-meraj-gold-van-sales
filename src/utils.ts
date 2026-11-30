import { MY_VAN, PRODUCTS, VANS } from './data';
import type { Line } from './types';

export const aed = (n: number) => 'AED ' + n.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const VAT_RATE = 0.05;

export function totals(items: Line[], discountPct = 0) {
  const subtotal = items.reduce((s, [p, v, q]) => s + PRODUCTS[p].variants[v].price * q, 0);
  const discount = (subtotal * discountPct) / 100;
  const taxable = subtotal - discount;
  const vat = taxable * VAT_RATE;
  return { subtotal, discount, taxable, vat, total: taxable + vat };
}

export type StockRow = { product: (typeof PRODUCTS)[number]; vi: number; qty: number };
export const vanStock = (van: number): StockRow[] =>
  PRODUCTS.flatMap((product) => product.variants.map((v, vi) => ({ product, vi, qty: Math.floor(v.stock * VANS[van].stockFactor) })));
export const lowStock = (): StockRow[] =>
  PRODUCTS.flatMap((product) => product.variants.map((v, vi) => ({ product, vi, qty: v.stock }))).filter((r) => r.qty <= 10);
export const myLow = () => vanStock(MY_VAN).filter((r) => r.qty <= 10);
