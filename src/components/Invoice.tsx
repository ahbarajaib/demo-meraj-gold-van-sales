import { CUSTOMERS, PRODUCTS, VANS } from '../data';
import type { Order } from '../types';
import { aed, totals, VAT_RATE } from '../utils';
import { Badge, Table } from './ui';

export function Invoice({ order }: { order: Order }) {
  const t = totals(order.items, order.discount);
  const c = CUSTOMERS[order.customer];
  return (
    <div className="inv">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0 }}>Al Safa Foodstuff Trading LLC</h2>
          Warehouse 14, Al Quoz Industrial Area 3, Dubai, UAE<br />TRN 100298765400003 · +971 4 339 2210<br />sales@alsafafoods.ae
        </div>
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ margin: 0 }}>TAX INVOICE</h2>
          <b>{order.no}</b><br />Date: {order.date}<br />Van: {VANS[order.van].name} · {order.rep}
        </div>
      </div>
      <hr />
      <b>Bill to:</b> {c.name}<br />{c.address}<br />TRN: {c.trn}
      <div style={{ margin: '14px 0' }}>
        <Table
          head={['Product', 'Variant', 'Qty', 'Unit price', 'Disc.', 'Taxable', `VAT ${VAT_RATE * 100}%`, 'Total']}
          rows={order.items.map(([p, v, q]) => {
            const unit = PRODUCTS[p].variants[v].price, line = unit * q, d = (line * order.discount) / 100, tx = line - d;
            return { cells: [PRODUCTS[p].name, PRODUCTS[p].variants[v].size, q, aed(unit), aed(d), aed(tx), aed(tx * VAT_RATE), aed(tx * (1 + VAT_RATE))] };
          })}
        />
      </div>
      <div style={{ marginLeft: 'auto', maxWidth: 300, lineHeight: 1.9 }}>
        Subtotal <b style={{ float: 'right' }}>{aed(t.subtotal)}</b><br />
        Discount <b style={{ float: 'right' }}>− {aed(t.discount)}</b><br />
        VAT total (5%) <b style={{ float: 'right' }}>{aed(t.vat)}</b><br />
        <span style={{ fontSize: 18 }}>Grand total <b style={{ float: 'right' }}>{aed(t.total)}</b></span>
      </div>
      <p>Payment method: <b>{order.method}</b> ({order.payStatus})<br />
        Terms: Goods once sold are not returnable. Please verify items at delivery. {order.notes}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
        <span>_____________________<br />Customer signature</span>
        <span>_____________________<br />Salesperson: {order.rep}</span>
      </div>
    </div>
  );
}

export function OrdersTable({ orders, onOpen, empty }: { orders: Order[]; onOpen: (o: Order) => void; empty?: string }) {
  return (
    <Table
      head={['Invoice', 'Customer', 'Van', 'Salesperson', 'Date', 'Total', 'Payment', 'Print']}
      empty={empty}
      rows={orders.map((o) => ({
        onClick: () => onOpen(o),
        cells: [<b>{o.no}</b>, CUSTOMERS[o.customer].name, VANS[o.van].name, o.rep, o.date, aed(totals(o.items, o.discount).total),
          <Badge kind={o.payStatus === 'Paid' ? 'ok' : 'warn'}>{o.payStatus}</Badge>,
          o.printed ? <Badge>Printed</Badge> : <Badge kind="warn">Not printed</Badge>],
      }))}
    />
  );
}
