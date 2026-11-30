import { ArrowLeft } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Btn, Card, StockBadge, Table } from '../../components/ui';
import { VANS } from '../../data';
import { useApp } from '../../store';
import { aed, vanStock } from '../../utils';
import { TransferHistory } from './Transfers';

export function VanList() {
  const { go } = useApp();
  return (
    <AdminShell title="Vans" subtitle="Fleet overview">
      <Card>
        <Table
          head={['Van', 'Route', 'Salesperson', 'Stock value', 'Today’s sales', 'Low stock', 'Status']}
          rows={VANS.map((v, i) => {
            const s = vanStock(i);
            return { onClick: () => go('a-van', i), cells: [<b>{v.name}</b>, v.route, v.rep, aed(s.reduce((a, r) => a + r.qty * r.product.variants[r.vi].cost, 0)), aed(v.sales), s.filter((r) => r.qty <= 10).length, <Badge kind="ok">On route</Badge>] };
          })}
        />
      </Card>
    </AdminShell>
  );
}

export function VanDetail() {
  const { route, go, orders } = useApp();
  const vi = route.id ?? 0, v = VANS[vi], stock = vanStock(vi), low = stock.filter((r) => r.qty <= 10);
  return (
    <AdminShell title={`${v.name} · ${v.route}`} subtitle={`Salesperson: ${v.rep}`} actions={<Btn onClick={() => go('a-vans')}><ArrowLeft size={15} strokeWidth={2.2} /> Back</Btn>}>
      <div className="g2">
        <Card>
          <h2>Current van stock</h2>
          <Table head={['Product', 'Variant', 'Qty']} rows={stock.slice(0, 12).map((r) => ({ cells: [r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />] }))} />
        </Card>
        <div>
          <Card>
            <h2>Low-stock products</h2>
            {low.length === 0 ? <p className="mu">No low stock.</p> : low.map((r) => <p key={r.product.id + '-' + r.vi} style={{ margin: '6px 0' }}>{r.product.name} {r.product.variants[r.vi].size} <Badge kind="warn">{r.qty} left</Badge></p>)}
          </Card>
          <Card style={{ marginTop: 14 }}><h2>Received stock</h2><TransferHistory van={vi} compact /></Card>
        </div>
      </div>
      <Card style={{ marginTop: 14 }}>
        <h2>Sales history</h2>
        <OrdersTable orders={orders.filter((o) => o.van === vi)} onOpen={(o) => go('a-invoice', orders.indexOf(o))} empty="No sales yet." />
      </Card>
    </AdminShell>
  );
}
