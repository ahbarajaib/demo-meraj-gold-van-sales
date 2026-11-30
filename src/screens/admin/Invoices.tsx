import { ArrowLeft, FileSpreadsheet, Printer } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { Invoice, OrdersTable } from '../../components/Invoice';
import { Btn, Card } from '../../components/ui';
import { CUSTOMERS, PRODUCTS } from '../../data';
import { useApp } from '../../store';
import { exportZohoInvoicesCsv } from '../../utils/zohoExport';

export function InvoiceList() {
  const { go, orders } = useApp();
  return (
    <AdminShell
      title="Invoices"
      subtitle="All orders and tax invoices"
      actions={
        <Btn small onClick={() => exportZohoInvoicesCsv(orders, CUSTOMERS, PRODUCTS)}>
          <FileSpreadsheet size={14} strokeWidth={2.2} /> Export for Zoho (CSV)
        </Btn>
      }
    >
      <Card><OrdersTable orders={orders} onOpen={(o) => go('a-invoice', orders.indexOf(o))} /></Card>
    </AdminShell>
  );
}

export function InvoiceDetail() {
  const { route, go, orders, markPrinted } = useApp();
  const i = route.id ?? 0, o = orders[i];
  return (
    <AdminShell title={o.no} subtitle="Invoice detail" actions={<><Btn onClick={() => go('a-orders')}><ArrowLeft size={15} strokeWidth={2.2} /> Back</Btn><Btn primary onClick={() => { markPrinted(i); window.print(); }}><Printer size={15} strokeWidth={2.2} /> Reprint</Btn></>}>
      <Invoice order={o} />
    </AdminShell>
  );
}
