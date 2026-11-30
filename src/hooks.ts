import { useMemo, useState } from 'react';
import { CUSTOMERS, PRODUCTS } from './data';

export function useProductFilter() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');
  const list = useMemo(
    () => PRODUCTS.filter((p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [q, cat],
  );
  return { q, setQ, cat, setCat, list };
}

export function useCustomerSearch() {
  const [q, setQ] = useState('');
  const list = useMemo(
    () => CUSTOMERS.filter((c) => (c.name + c.area).toLowerCase().includes(q.toLowerCase())),
    [q],
  );
  return { q, setQ, list };
}
