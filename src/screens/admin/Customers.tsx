import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { OrdersTable } from '../../components/Invoice';
import { Badge, Btn, Card, Field, SearchBar, Table } from '../../components/ui';
import { CUSTOMERS, VANS } from '../../data';
import { useCustomerSearch } from '../../hooks';
import { useApp } from '../../store';
import { aed } from '../../utils';

export function CustomerList() {
  const { go } = useApp();
  const s = useCustomerSearch();
  return (
    <AdminShell title="Customers" subtitle="Shops and accounts on your routes" actions={<Btn primary onClick={() => go('a-cedit', -1)}><Plus size={15} strokeWidth={2.2} /> New customer</Btn>}>
      <SearchBar value={s.q} onChange={s.setQ} placeholder="Search by name or area…" />
      <Card>
        <Table
          head={['Customer', 'Area / Route', 'Type', 'Phone', 'TRN', 'VAT', 'Outstanding']}
          empty="No customers found."
          rows={s.list.map((c) => ({
            onClick: () => go('a-customer', c.id),
            cells: [<b>{c.name}</b>, c.area, c.type, c.phone, c.trn, <Badge kind={c.vat === 'Registered' ? 'ok' : 'warn'}>{c.vat}</Badge>, c.balance ? aed(c.balance) : '—'],
          }))}
        />
      </Card>
    </AdminShell>
  );
}

export function CustomerProfile() {
  const { route, go, orders } = useApp();
  const c = CUSTOMERS[route.id ?? 0];
  return (
    <AdminShell title={c.name} subtitle={`${c.type} · ${c.area}`} actions={<><Btn onClick={() => go('a-cedit', c.id)}><Pencil size={14} strokeWidth={2.2} /> Edit</Btn><Btn onClick={() => go('a-customers')}><ArrowLeft size={15} strokeWidth={2.2} /> Back</Btn></>}>
      <div className="g">
        <Card><h2>Contact</h2>{c.phone}<br />{c.address}</Card>
        <Card><h2>Tax</h2>TRN: {c.trn}<br /><Badge kind={c.vat === 'Registered' ? 'ok' : 'warn'}>{c.vat}</Badge></Card>
        <Card><h2>Account</h2>Credit terms: {c.terms}<br />Outstanding: <b>{aed(c.balance)}</b></Card>
        <Card><h2>Route</h2>{VANS[c.van].name} · {c.area}<br />{VANS[c.van].rep}</Card>
      </div>
      <Card style={{ marginTop: 14 }}>
        <h2>Recent orders</h2>
        <OrdersTable orders={orders.filter((o) => o.customer === c.id)} onOpen={(o) => go('a-invoice', orders.indexOf(o))} empty="No orders yet for this customer." />
      </Card>
    </AdminShell>
  );
}

export function CustomerEdit() {
  const { route, go, toast } = useApp();
  const c = CUSTOMERS[route.id ?? -1];
  return (
    <AdminShell
      title={c ? `Edit ${c.name}` : 'New customer'} subtitle="Customer details"
      actions={<><Btn onClick={() => go('a-customers')}>Cancel</Btn><Btn primary onClick={() => { toast('Customer saved (demo)'); go('a-customers'); }}>Save customer</Btn></>}
    >
      <Card>
        <div className="fm">
          <Field label="Shop name" value={c?.name ?? ''} /><Field label="Area / route" value={c?.area ?? ''} /><Field label="Customer type" value={c?.type ?? 'Grocery'} />
          <Field label="Phone" value={c?.phone ?? ''} /><Field label="TRN" value={c?.trn ?? ''} />
          <label>VAT status<select defaultValue={c?.vat}><option>Registered</option><option>Not registered</option></select></label>
          <Field label="Credit terms" value={c?.terms ?? 'Cash'} />
          <label>Assigned van<select defaultValue={c?.van ?? 0}>{VANS.map((v, i) => <option key={v.name} value={i}>{v.name} · {v.route}</option>)}</select></label>
        </div>
        <label style={{ marginTop: 14 }}>Address<textarea rows={2} defaultValue={c?.address ?? ''} /></label>
      </Card>
    </AdminShell>
  );
}
