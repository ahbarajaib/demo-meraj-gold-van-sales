import { AlertTriangle, MapPin, Navigation, TrendingUp } from 'lucide-react';
import { LeafletMap } from '../../components/LeafletMap';
import { AdminShell, ADMIN_LINKS } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Bars, Btn, Card } from '../../components/ui';
import { useApp } from '../../store';
import { getVanColor, getVanRouteForDate } from '../../trackingData';
import { aed, lowStock } from '../../utils';

export function Dashboard() {
  const { go, orders, vans } = useApp();
  const low = lowStock();
  const todaySales = vans.reduce((sum, v) => sum + v.sales, 0);
  const fleetMapItems = vans.map((van) => ({
    van,
    route: getVanRouteForDate(van, '30 Nov 2026'),
    color: getVanColor(van.id),
  }));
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
      <Card style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} style={{ color: 'var(--pr)' }} /> Live Fleet Locations · Traccar GPS
            </h2>
            <p className="mu" style={{ margin: '2px 0 0', fontSize: 12 }}>
              Real-time van positions across Dubai &amp; full daily route history
            </p>
          </div>
          <Btn small onClick={() => go('a-tracking')}>
            View Full Map &amp; Yesterday’s Routes →
          </Btn>
        </div>
        <div className="g2">
          <LeafletMap
            items={fleetMapItems}
            height={260}
            showStops={false}
            fitKey={`dash-${vans.length}`}
            onSelectVan={(id) => go('a-van', id)}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {fleetMapItems.map(({ van, route, color }) => (
              <div
                key={van.id}
                onClick={() => go('a-tracking', van.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid var(--bd)',
                  background: 'var(--bg)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: color }} />
                    <b>{van.name}</b> · {van.rep}
                  </span>
                  <Badge kind={route.status === 'moving' ? 'ok' : 'warn'}>
                    {route.status === 'moving' ? `${route.speedKmh} km/h` : 'Stopped'}
                  </Badge>
                </div>
                <div className="mu" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Navigation size={11} style={{ flexShrink: 0 }} />
                  <span>{route.currentAddress}</span>
                </div>
                <div className="mu" style={{ fontSize: 11, marginTop: 3 }}>
                  {route.distanceKm.toFixed(1)} km today · {route.lastPing} · Battery {route.batteryPct}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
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
