import { AdminShell, ADMIN_LINKS } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Bars, Card } from '../../components/ui';
import { VANS } from '../../data';
import { useApp } from '../../store';
import { aed, lowStock } from '../../utils';

export function Dashboard() {
  const { go, orders } = useApp();
  const low = lowStock();
  const kpis: [string, string | number, string][] = [
    ['Today’s Sales', aed(18460), '▲ 12% vs yesterday'], ['Total Orders', 47, 'Across 3 vans'], ['Active Vans', '3 / 3', 'All on route'],
    ['Low-Stock Products', low.length, 'Below 10 units'], ['Customers', 128, '6 shown in demo'], ['Pending Transfers', 2, 'Awaiting receipt'],
  ];
  return (
    <AdminShell title="Dashboard" subtitle="Monday, 30 November 2026">
      <div className="g">{kpis.map(([l, v, s]) => <div className="cd kp" key={l}><span>{l}</span><b>{v}</b><span>{s}</span></div>)}</div>
      <div className="g2" style={{ marginTop: 14 }}>
        <Card><h2>Sales by van · today</h2><Bars rows={VANS.map((v) => [v.name, v.sales])} format={aed} /></Card>
        <Card>
          <h2>Low-stock alerts</h2>
          {low.slice(0, 6).map((r) => <p key={r.product.id + '-' + r.vi} style={{ margin: '8px 0' }}>{r.product.emoji} {r.product.name} {r.product.variants[r.vi].size} <Badge kind="warn">{r.qty} left</Badge></p>)}
        </Card>
      </div>
      <Card style={{ marginTop: 14 }}><h2>Recent orders</h2><OrdersTable orders={orders.slice(0, 5)} onOpen={(o) => go('a-invoice', orders.indexOf(o))} /></Card>
      <div className="g" style={{ marginTop: 14 }}>
        {ADMIN_LINKS.slice(1).map(([name, label, icon]) => <Card key={name}><div className="big" onClick={() => go(name)}><span>{icon}</span>{label}</div></Card>)}
      </div>
    </AdminShell>
  );
}
