import { AlertTriangle, TrendingUp } from 'lucide-react';
import { AdminShell, ADMIN_LINKS } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Bars, Card } from '../../components/ui';
import { useApp } from '../../store';
import { aed, lowStock } from '../../utils';

export function Dashboard() {
  const { go, orders, vans } = useApp();
  const low = lowStock();
  const todaySales = vans.reduce((sum, v) => sum + v.sales, 0);
  const kpis: [string, string | number, string][] = [
    ['Today’s Sales', aed(todaySales), '+12% vs yesterday'], ['Total Orders', 47, `Across ${vans.length} vans`], ['Active Vans', `${vans.length} / ${vans.length}`, 'All on route'],
    ['Low-Stock Products', low.length, 'Below 10 units'], ['Customers', 128, '6 shown in demo'], ['Pending Transfers', 2, 'Awaiting receipt'],
  ];
  return (
    <AdminShell title="Dashboard" subtitle="Monday, 30 November 2026">
      <div className="g">
        {kpis.map(([l, v, s], idx) => (
          <div className="cd kp" key={l}>
            <span>{l}</span>
            <b>{v}</b>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {idx === 0 && <TrendingUp size={13} style={{ color: 'var(--ok)' }} />} {s}
            </span>
          </div>
        ))}
      </div>
      <div className="g2" style={{ marginTop: 14 }}>
        <Card><h2>Sales by van · today</h2><Bars rows={vans.map((v) => [v.name, v.sales])} format={aed} /></Card>
        <Card>
          <h2>Low-stock alerts</h2>
          {low.slice(0, 6).map((r) => (
            <p key={r.product.id + '-' + r.vi} style={{ margin: '8px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={15} strokeWidth={2.2} style={{ color: 'var(--wn)', flexShrink: 0 }} />
                <span>{r.product.name} {r.product.variants[r.vi].size}</span>
              </span>
              <Badge kind="warn">{r.qty} left</Badge>
            </p>
          ))}
        </Card>
      </div>
      <Card style={{ marginTop: 14 }}><h2>Recent orders</h2><OrdersTable orders={orders.slice(0, 5)} onOpen={(o) => go('a-invoice', orders.indexOf(o))} /></Card>
      <div className="g" style={{ marginTop: 14 }}>
        {ADMIN_LINKS.slice(1).map(([name, label, Icon]) => (
          <div
            key={name}
            className="cd cc"
            style={{ padding: '20px 16px', textAlign: 'center', cursor: 'pointer' }}
            onClick={() => go(name)}
          >
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}>
              <Icon size={22} strokeWidth={2} />
            </div>
            <b style={{ fontSize: 15 }}>{label}</b>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
