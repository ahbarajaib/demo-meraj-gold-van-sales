import { useState } from 'react';
import { ArrowLeft, Check, MapPin, Plus, Truck, X } from 'lucide-react';
import { LeafletMap } from '../../components/LeafletMap';
import { AdminShell } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Btn, Card, Chip, StockBadge, Table } from '../../components/ui';
import { useApp } from '../../store';
import { getVanColor, getVanRouteForDate, TRACKING_DATES } from '../../trackingData';
import { aed, vanStock } from '../../utils';
import { TransferHistory } from './Transfers';

export function VanList() {
  const { go, vans, addVan } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState(`Van ${vans.length + 1}`);
  const [route, setRoute] = useState('');
  const [rep, setRep] = useState('');
  const [phone, setPhone] = useState('+971 50 ');
  const [traccarDeviceId, setTraccarDeviceId] = useState(`MG-VAN-${String(vans.length + 1).padStart(2, '0')}`);
  const [stockFactor, setStockFactor] = useState(0.8);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !route.trim() || !rep.trim()) return;

    addVan({
      name: name.trim(),
      route: route.trim(),
      rep: rep.trim(),
      phone: phone.trim() || undefined,
      traccarDeviceId: traccarDeviceId.trim() || undefined,
      sales: 0,
      stockFactor: Number(stockFactor) || 0.8,
      cashHandedOver: 0,
    });

    // Reset and hide form
    setName(`Van ${vans.length + 2}`);
    setRoute('');
    setRep('');
    setPhone('+971 50 ');
    setTraccarDeviceId(`MG-VAN-${String(vans.length + 2).padStart(2, '0')}`);
    setStockFactor(0.8);
    setShowAddForm(false);
  };

  return (
    <AdminShell
      title="Vans"
      subtitle={`Fleet overview · ${vans.length} active vans on route`}
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn onClick={() => go('a-tracking')}>
            <MapPin size={15} strokeWidth={2.2} /> Live GPS Map
          </Btn>
          <Btn primary onClick={() => setShowAddForm((s) => !s)}>
            {showAddForm ? <X size={15} strokeWidth={2.2} /> : <Plus size={15} strokeWidth={2.2} />}
            {showAddForm ? 'Cancel' : 'Add New Van'}
          </Btn>
        </div>
      }
    >
      {showAddForm && (
        <Card style={{ marginBottom: 18, border: '1px solid var(--pr)', background: 'linear-gradient(180deg, #ffffff 0%, #fffcf8 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Truck size={18} style={{ color: 'var(--pr)' }} /> Register New Delivery Van
            </h2>
            <Badge kind="warn">Fleet Addition</Badge>
          </div>
          <form onSubmit={handleCreate}>
            <div className="fm" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <label>
                Van Designation
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Van 4"
                  required
                />
              </label>
              <label>
                Assigned Territory / Route
                <input
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="e.g. Sharjah & Ajman"
                  required
                />
              </label>
              <label>
                Salesperson Name
                <input
                  value={rep}
                  onChange={(e) => setRep(e.target.value)}
                  placeholder="e.g. Tariq Mahmood"
                  required
                />
              </label>
              <label>
                Driver Phone (Mobile)
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+971 50 xxx xxxx"
                />
              </label>
              <label>
                Tracker Device ID (Traccar)
                <input
                  value={traccarDeviceId}
                  onChange={(e) => setTraccarDeviceId(e.target.value)}
                  placeholder="e.g. MG-VAN-04"
                />
              </label>
              <label>
                Stock Capacity Factor
                <select
                  value={stockFactor}
                  onChange={(e) => setStockFactor(parseFloat(e.target.value))}
                >
                  <option value={1}>1.0 (Full Standard Load)</option>
                  <option value={0.8}>0.8 (Medium Van)</option>
                  <option value={0.6}>0.6 (Compact Van)</option>
                </select>
              </label>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <Btn primary type="submit">
                <Check size={16} strokeWidth={2.2} /> Register & Assign Van
              </Btn>
              <Btn type="button" onClick={() => setShowAddForm(false)}>
                Cancel
              </Btn>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <Table
          head={['Van', 'Route', 'Salesperson', 'Contact', 'Stock Value', 'Today’s Sales', 'Low Stock', 'Status']}
          rows={vans.map((v, i) => {
            const s = vanStock(i);
            const stockVal = s.reduce((a, r) => a + r.qty * r.product.variants[r.vi].cost, 0);
            return {
              onClick: () => go('a-van', v.id),
              cells: [
                <b>{v.name}</b>,
                v.route,
                v.rep,
                <span className="mu" style={{ fontSize: 13 }}>{v.phone ?? '—'}</span>,
                aed(stockVal),
                aed(v.sales),
                s.filter((r) => r.qty <= 10).length,
                <Badge kind="ok">On route</Badge>,
              ],
            };
          })}
        />
      </Card>
    </AdminShell>
  );
}

export function VanDetail() {
  const { route, go, orders, vans } = useApp();
  const [dateKey, setDateKey] = useState<string>(TRACKING_DATES[0].key);
  const vi = route.id ?? 0;
  const v = vans.find((item) => item.id === vi) ?? vans[0] ?? {
    id: 0,
    name: `Van ${vi + 1}`,
    route: 'Route',
    rep: 'Salesperson',
    sales: 0,
    stockFactor: 1,
  };
  const stock = vanStock(vi);
  const low = stock.filter((r) => r.qty <= 10);
  const gpsRoute = getVanRouteForDate(v, dateKey);

  return (
    <AdminShell
      title={`${v.name} · ${v.route}`}
      subtitle={`Salesperson: ${v.rep}${v.phone ? ` · Phone: ${v.phone}` : ''} · Traccar ID: ${gpsRoute.deviceId}`}
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn small onClick={() => go('a-tracking', v.id)}>
            <MapPin size={14} strokeWidth={2.2} /> View Today’s Route &amp; Playback
          </Btn>
          <Btn onClick={() => go('a-vans')}>
            <ArrowLeft size={15} strokeWidth={2.2} /> Back to Fleet
          </Btn>
        </div>
      }
    >
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={17} style={{ color: 'var(--pr)' }} /> GPS Route &amp; Location · {gpsRoute.dateLabel}
            </h2>
            <p className="mu" style={{ margin: '2px 0 0', fontSize: 12 }}>
              {gpsRoute.currentAddress} · {gpsRoute.distanceKm.toFixed(1)} km · {gpsRoute.lastPing}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {TRACKING_DATES.map((d) => (
              <Chip key={d.key} on={dateKey === d.key} onClick={() => setDateKey(d.key)}>
                {d.short}
              </Chip>
            ))}
          </div>
        </div>
        <LeafletMap
          items={[{ van: v, route: gpsRoute, color: getVanColor(v.id) }]}
          height={280}
          showStops={true}
          fitKey={`van-${v.id}-${dateKey}`}
        />
      </Card>

      <div className="g2">
        <Card>
          <h2>Current van stock</h2>
          <Table
            head={['Product', 'Variant', 'Qty']}
            rows={stock.slice(0, 12).map((r) => ({
              cells: [r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />],
            }))}
          />
        </Card>
        <div>
          <Card>
            <h2>Low-stock products</h2>
            {low.length === 0 ? (
              <p className="mu">No low stock.</p>
            ) : (
              low.map((r) => (
                <p key={r.product.id + '-' + r.vi} style={{ margin: '6px 0' }}>
                  {r.product.name} {r.product.variants[r.vi].size} <Badge kind="warn">{r.qty} left</Badge>
                </p>
              ))
            )}
          </Card>
          <Card style={{ marginTop: 14 }}>
            <h2>Received stock</h2>
            <TransferHistory van={vi} compact />
          </Card>
        </div>
      </div>
      <Card style={{ marginTop: 14 }}>
        <h2>Sales history</h2>
        <OrdersTable
          orders={orders.filter((o) => o.van === vi)}
          onOpen={(o) => go('a-invoice', orders.indexOf(o))}
          empty="No sales yet."
        />
      </Card>
    </AdminShell>
  );
}
