import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { Badge, Bars, Btn, Card, Chip, StockBadge, Table } from '../../components/ui';
import { CUSTOMERS, PRODUCTS } from '../../data';
import { useApp } from '../../store';
import { aed, lowStock, totals } from '../../utils';
import {
  exportZohoEndOfDaySummaryCsv,
  exportZohoExpensesCsv,
  exportZohoInvoicesCsv,
} from '../../utils/zohoExport';

const TABS = [
  'Sales by van',
  'Sales by salesperson',
  'End-of-day van reconciliation',
  'Sales by product/variant',
  'Sales by customer',
  'Low-stock report',
] as const;

export function Reports() {
  const { vans, orders, expenses, getVanTotalCashCollected, getVanTotalExpenses, getVanCashInHand } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);

  const body = {
    'Sales by van': <Bars rows={vans.map((v) => [v.name, v.sales])} format={aed} />,
    'Sales by salesperson': <Bars rows={vans.map((v) => [v.rep, v.sales])} format={aed} />,
    'End-of-day van reconciliation': (
      <Table
        head={['Van', 'Route', 'Salesperson', 'Cash Collected', 'Credit Sales', 'Gross Sales', 'Expenses Paid', 'Net Cash in Hand', 'Settlement Status']}
        rows={vans.map((v) => {
          const vanOrders = orders.filter((o) => o.van === v.id);
          const cash = vanOrders.filter((o) => o.method === 'Cash').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
          const credit = vanOrders.filter((o) => o.method === 'Credit').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
          const total = v.sales;
          const exp = getVanTotalExpenses(v.id);
          const inHand = getVanCashInHand(v.id);

          return {
            cells: [
              <b>{v.name}</b>,
              v.route,
              v.rep,
              <span style={{ color: 'var(--tx)', fontWeight: 600 }}>+{aed(cash || getVanTotalCashCollected(v.id))}</span>,
              <span style={{ color: '#b45309' }}>{aed(credit)}</span>,
              <b>{aed(total)}</b>,
              <span style={{ color: 'var(--dn)', fontWeight: 600 }}>−{aed(exp)}</span>,
              <b style={{ color: inHand > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(inHand)}</b>,
              inHand > 0 ? <Badge kind="warn">Handover Due</Badge> : <Badge kind="ok">Settled</Badge>,
            ],
          };
        })}
      />
    ),
    'Sales by product/variant': <Bars rows={[['Basmati 5kg', 3960], ['Sunflower Oil 1L', 2880], ['Cinnamon 250g', 2412], ['Atta 5kg', 2100], ['Turmeric 1kg', 1850]]} format={aed} />,
    'Sales by customer': <Bars rows={CUSTOMERS.slice(0, 5).map((c, i) => [c.name.split(' ')[0], [5200, 3800, 7600, 2100, 1500][i]])} format={aed} />,
    'Low-stock report': <Table head={['Product', 'Variant', 'Qty']} rows={lowStock().map((r) => ({ cells: [r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />] }))} />,
  }[tab];

  return (
    <AdminShell
      title="Reports & Analytics"
      subtitle="Fleet performance, cash reconciliations & Zoho CSV exports"
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn small onClick={() => exportZohoEndOfDaySummaryCsv(vans, orders, expenses)}>
            <Download size={14} /> Export Zoho Summary (CSV)
          </Btn>
          <Btn small onClick={() => exportZohoInvoicesCsv(orders, CUSTOMERS, PRODUCTS)}>
            <FileSpreadsheet size={14} /> Invoices (CSV)
          </Btn>
          <Btn small onClick={() => exportZohoExpensesCsv(expenses)}>
            <FileSpreadsheet size={14} /> Expenses (CSV)
          </Btn>
        </div>
      }
    >
      <div style={{ marginBottom: 14 }}>{TABS.map((t) => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{t}</Chip>)}</div>
      <Card><h2>{tab}</h2>{body}</Card>
    </AdminShell>
  );
}
