import { AdminShell } from '../../components/Shell';
import { Badge, Btn, Card, Field, Table } from '../../components/ui';
import { PRODUCTS, TRANSFERS, VANS } from '../../data';
import { useApp } from '../../store';
import { vanStock } from '../../utils';

export function TransferHistory({ van, compact }: { van?: number; compact?: boolean }) {
  const list = TRANSFERS.filter((t) => van === undefined || t.van === van);
  if (list.length === 0) return <p className="mu">No stock received today.</p>;
  return (
    <>
      {list.map((t) => compact ? (
        <p key={t.ref} style={{ margin: '6px 0' }}><b>{t.ref}</b><br /><span className="mu">{t.date} · {t.lines.length} lines</span></p>
      ) : (
        <Card key={t.ref} style={{ marginBottom: 12 }}>
          <b>{t.ref}</b> <Badge>{VANS[t.van].name}</Badge> <span className="mu">{t.date} · {t.warehouse} · {t.note}</span>
          <Table head={['Variant', 'Qty received']} rows={t.lines.map(([p, v, q]) => ({ cells: [`${PRODUCTS[p].name} — ${PRODUCTS[p].variants[v].size}`, `+${q}`] }))} />
        </Card>
      ))}
    </>
  );
}

export function Transfers() {
  const { toast } = useApp();
  const draft: [number, number, number][] = [[3, 2, 24], [2, 3, 10]];
  return (
    <AdminShell title="Stock Transfers" subtitle="Warehouse → van">
      <div className="g2">
        <Card>
          <h2>Receive stock into van</h2>
          <div className="fm">
            <Field label="Transfer reference" value="TRF-2026-0189" />
            <label>Warehouse<select><option>Jebel Ali Warehouse</option><option>Al Quoz Warehouse</option></select></label>
            <label>Van<select>{VANS.map((v) => <option key={v.name}>{v.name}</option>)}</select></label>
            <Field label="Transfer date" value="2026-11-30" type="date" />
          </div>
          <label style={{ margin: '14px 0' }}>Notes<input defaultValue="Afternoon top-up" /></label>
          <Table head={['Variant', 'Qty received']} rows={draft.map(([p, v, q]) => ({ cells: [`${PRODUCTS[p].name} — ${PRODUCTS[p].variants[v].size}`, <input defaultValue={q} style={{ width: 90 }} />] }))} />
          <div style={{ marginTop: 12 }}><Btn primary onClick={() => toast('Stock received into van (demo)')}>Confirm receipt</Btn></div>
        </Card>
        <Card>
          <h2>Van 2 stock after transfer</h2>
          <Table head={['Variant', 'Qty']} rows={vanStock(1).slice(0, 7).map((r) => ({ cells: [`${r.product.name} ${r.product.variants[r.vi].size}`, r.qty] }))} />
        </Card>
      </div>
      <h2 style={{ marginTop: 20 }}>Received stock history</h2>
      <TransferHistory />
    </AdminShell>
  );
}
