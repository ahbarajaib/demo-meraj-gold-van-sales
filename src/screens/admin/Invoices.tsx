import { AdminShell } from '../../components/Shell';
import { Invoice, OrdersTable } from '../../components/Invoice';
import { Btn, Card } from '../../components/ui';
import { useApp } from '../../store';

export function InvoiceList() {
  const { go, orders } = useApp();
  return (
    <AdminShell title="Invoices" subtitle="All orders and tax invoices">
      <Card><OrdersTable orders={orders} onOpen={(o) => go('a-invoice', orders.indexOf(o))} /></Card>
    </AdminShell>
  );
}

export function InvoiceDetail() {
  const { route, go, orders, markPrinted } = useApp();
  const i = route.id ?? 0, o = orders[i];
  return (
    <AdminShell title={o.no} subtitle="Invoice detail" actions={<><Btn onClick={() => go('a-orders')}>← Back</Btn><Btn primary onClick={() => { markPrinted(i); window.print(); }}>🖨 Reprint</Btn></>}>
      <Invoice order={o} />
    </AdminShell>
  );
}
