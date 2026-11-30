import { useState } from 'react';
import { AdminShell } from '../../components/Shell';
import { Bars, Card, Chip, StockBadge, Table } from '../../components/ui';
import { CUSTOMERS, VANS } from '../../data';
import { aed, lowStock } from '../../utils';

const TABS = ['Sales by van', 'Sales by salesperson', 'Sales by product/variant', 'Sales by customer', 'Low-stock report'] as const;

export function Reports() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  const body = {
    'Sales by van': <Bars rows={VANS.map((v) => [v.name, v.sales])} format={aed} />,
    'Sales by salesperson': <Bars rows={VANS.map((v) => [v.rep, v.sales])} format={aed} />,
    'Sales by product/variant': <Bars rows={[['Basmati 5kg', 3960], ['Sunflower Oil 1L', 2880], ['Cinnamon 250g', 2412], ['Atta 5kg', 2100], ['Turmeric 1kg', 1850]]} format={aed} />,
    'Sales by customer': <Bars rows={CUSTOMERS.slice(0, 5).map((c, i) => [c.name.split(' ')[0], [5200, 3800, 7600, 2100, 1500][i]])} format={aed} />,
    'Low-stock report': <Table head={['Product', 'Variant', 'Qty']} rows={lowStock().map((r) => ({ cells: [r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />] }))} />,
  }[tab];
  return (
    <AdminShell title="Reports" subtitle="Dummy figures for demonstration">
      <div>{TABS.map((t) => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{t}</Chip>)}</div>
      <Card><h2>{tab}</h2>{body}</Card>
    </AdminShell>
  );
}
