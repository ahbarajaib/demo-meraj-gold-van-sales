import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowLeft,
  Boxes,
  CheckCircle2,
  LogOut,
  Plus,
  PlusCircle,
  Printer,
  Receipt,
  ShoppingBag,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import { Invoice, OrdersTable } from '../components/Invoice';
import { SalesShell } from '../components/Shell';
import { Badge, Btn, Card, Chip, ProductFilters, ProductImage, SearchBar, Stepper, StockBadge, Table } from '../components/ui';
import { CUSTOMERS, MY_VAN, PRODUCTS } from '../data';
import { useCustomerSearch, useProductFilter } from '../hooks';
import { useApp } from '../store';
import type { Line } from '../types';
import { aed, myLow, totals, vanStock } from '../utils';
import { TransferHistory } from './admin/Transfers';

export function SalesHome() {
  const { go, setCart, setCustomerId, getVanCashInHand, getVanTotalCashCollected, requestCashHandover } = useApp();
  const low = myLow();
  const cashInHand = getVanCashInHand(MY_VAN);
  const totalCash = getVanTotalCashCollected(MY_VAN);

  const tiles: [LucideIcon, string, () => void][] = [
    [PlusCircle, 'Start New Order', () => { setCustomerId(null); setCart([]); go('s-customers'); }],
    [Store, 'Customers', () => go('s-customers')],
    [Boxes, 'Van Stock', () => go('s-stock')],
    [ShoppingBag, 'Product Catalogue', () => go('s-catalogue')],
    [Receipt, 'Orders / Invoices', () => go('s-orders')],
    [ArrowDownToLine, 'Receive Stock', () => go('s-receive')],
  ];
  return (
    <SalesShell title="Van Sales Home">
      {low.length > 0 && (
        <Card style={{ background: 'var(--wb)', color: 'var(--wn)', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            <span>
              <b>{low.length} items running low:</b> {low.slice(0, 3).map((r) => `${r.product.name} ${r.product.variants[r.vi].size}`).join(', ')}
            </span>
          </div>
        </Card>
      )}

      {/* Salesperson Daily Cash Drawer & Admin Handover Widget */}
      <Card style={{ marginBottom: 16, border: cashInHand > 0 ? '1px solid #fed7aa' : '1px solid var(--bd)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: cashInHand > 0 ? 'var(--pl)' : 'var(--ob)',
                color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Wallet size={22} strokeWidth={2} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <b style={{ fontSize: 16 }}>Van Cash Drawer</b>
                {cashInHand > 0 ? <Badge kind="warn">Handover Due</Badge> : <Badge kind="ok">Settled</Badge>}
              </div>
              <p className="mu" style={{ margin: '2px 0 0', fontSize: 13 }}>
                Physical cash collected from customers today · Van 2 (Rashid Khan)
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="mu" style={{ fontSize: 12, display: 'block' }}>Cash in Hand</span>
            <b style={{ fontSize: 22, color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(cashInHand)}</b>
          </div>
        </div>

        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--bd)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span className="mu" style={{ fontSize: 13 }}>
            Total cash collected today: <b>{aed(totalCash)}</b>
          </span>
          {cashInHand > 0 ? (
            <Btn primary small onClick={() => requestCashHandover(MY_VAN)}>
              <ArrowDownLeft size={15} strokeWidth={2.2} /> Hand Over Cash to Admin
            </Btn>
          ) : (
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ok)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={15} /> All cash handed over to Admin (AED 0.00 in drawer)
            </span>
          )}
        </div>
      </Card>

      <div className="g">
        {tiles.map(([Icon, label, onClick]) => (
          <Card key={label}>
            <div className="big" onClick={onClick}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Icon size={24} strokeWidth={2} />
              </div>
              {label}
            </div>
          </Card>
        ))}
      </div>
      <p style={{ textAlign: 'center' }}>
        <a className="mu" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => go('login')}>
          <LogOut size={14} strokeWidth={2} /> Switch role
        </a>
      </p>
    </SalesShell>
  );
}

export function SalesCustomers() {
  const { go, setCustomerId } = useApp();
  const s = useCustomerSearch();
  return (
    <SalesShell title="Select customer">
      <SearchBar value={s.q} onChange={s.setQ} placeholder="Search customers…" />
      {s.list.length === 0 ? <p className="mu">No customers found.</p> : (
        <div className="g3">
          {s.list.map((c) => (
            <div
              key={c.id}
              className="cd cc"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 18px',
                minHeight: 120,
              }}
              onClick={() => { setCustomerId(c.id); go('s-catalogue'); }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Store size={18} strokeWidth={2} />
                  </div>
                  <b style={{ fontSize: 16, lineHeight: 1.3 }}>{c.name}</b>
                </div>
                <p className="mu" style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 400 }}>{c.area} · {c.type}</p>
              </div>
              <div>
                {c.balance ? <Badge kind="warn">Outstanding {aed(c.balance)}</Badge> : <Badge kind="ok">No balance</Badge>}
              </div>
            </div>
          ))}
        </div>
      )}
    </SalesShell>
  );
}

export function SalesCatalogue() {
  const { go } = useApp();
  const f = useProductFilter();
  return (
    <SalesShell title="Product Catalogue">
      <ProductFilters {...f} />
      {f.list.length === 0 ? <p className="mu">No products found.</p> : (
        <div className="g3">
          {f.list.map((p) => (
            <div key={p.id} className="cd pc" onClick={() => go('s-product', p.id)}>
              <ProductImage product={p} size={84} />
              <div className="t">
                <b>{p.name}</b><p className="mu">{p.brand} · {p.variants.length} sizes</p>
                <b style={{ color: 'var(--pr)' }}>from {aed(Math.min(...p.variants.map((v) => v.price)))}</b>
              </div>
            </div>
          ))}
        </div>
      )}
    </SalesShell>
  );
}

export function SalesProduct() {
  const { route, go, cart, setCart, toast } = useApp();
  const p = PRODUCTS[route.id ?? 0];
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const v = p.variants[sel];
  const stock = vanStock(MY_VAN).find((r) => r.product.id === p.id && r.vi === sel)!.qty;
  const add = () => {
    const next = cart.map((l) => [...l] as Line);
    const hit = next.find((l) => l[0] === p.id && l[1] === sel);
    if (hit) hit[2] += qty; else next.push([p.id, sel, qty]);
    setCart(next);
    toast(`Added: ${p.name} — ${v.size}`);
    go('s-catalogue');
  };
  return (
    <SalesShell title={p.name} actions={<Btn onClick={() => go('s-catalogue')}><ArrowLeft size={15} strokeWidth={2.2} /> Catalogue</Btn>}>
      <div className="g2">
        <Card><ProductImage product={p} size={170} /><p>{p.description}</p></Card>
        <Card>
          <h2>Choose variant</h2>
          {p.variants.map((x, i) => {
            const q = vanStock(MY_VAN).find((r) => r.product.id === p.id && r.vi === i)!.qty;
            return (
              <Chip large key={x.size} on={sel === i} onClick={() => { setSel(i); setQty(1); }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {x.size}
                  {q <= 10 && <AlertCircle size={13} strokeWidth={2.5} style={{ color: 'var(--wn)' }} />}
                </span>
              </Chip>
            );
          })}
          <p style={{ fontSize: 21, margin: '12px 0 2px' }}><b>{p.name} — {v.size}</b></p>
          <b style={{ fontSize: 26, color: 'var(--pr)' }}>{aed(v.price)}</b>
          <p><StockBadge qty={stock} /> <span className="mu">on Van 2 · excl. 5% VAT</span></p>
          <Stepper value={qty} max={Math.max(stock, 1)} onChange={setQty} />
          <div style={{ marginTop: 16 }}><Btn primary full onClick={add}>Add to cart · {aed(v.price * qty)}</Btn></div>
        </Card>
      </div>
    </SalesShell>
  );
}

const METHODS = ['Cash', 'Card', 'Bank Transfer', 'Credit'];

export function SalesCart() {
  const { go, cart, setCart, customerId, setCustomerId, placeOrder, toast } = useApp();
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const t = totals(cart, discount);
  const setQty = (i: number, q: number) => setCart(cart.map((l, j) => (j === i ? ([l[0], l[1], q] as Line) : l)));
  const confirm = () => { if (customerId === null) return toast('Please select a customer first'); placeOrder({ method, discount, notes }); };

  if (cart.length === 0) {
    return (
      <SalesShell title="Cart & Order">
        <Card style={{ textAlign: 'center', padding: 40 }}><h2>Your cart is empty</h2><p className="mu">Browse the catalogue to add products.</p><Btn primary onClick={() => go('s-catalogue')}>Open catalogue</Btn></Card>
      </SalesShell>
    );
  }
  return (
    <SalesShell title="Cart & Order">
      <div className="g2">
        <div>
          {cart.map(([pi, vi, q], i) => {
            const p = PRODUCTS[pi], v = p.variants[vi];
            return (
              <Card key={pi + '-' + vi} style={{ marginBottom: 10 }}>
                <div className="hs">
                  <div style={{ width: 70 }}><ProductImage product={p} size={34} /></div>
                  <div style={{ flex: 1, minWidth: 150 }}><b>{p.name} — {v.size}</b><br /><span className="mu">{aed(v.price)} each</span></div>
                  <Stepper value={q} max={Math.max(v.stock, 1)} onChange={(n) => setQty(i, n)} />
                  <b style={{ minWidth: 90, textAlign: 'right' }}>{aed(v.price * q)}</b>
                  <Btn small onClick={() => setCart(cart.filter((_, j) => j !== i))}><X size={15} strokeWidth={2.2} /></Btn>
                </div>
              </Card>
            );
          })}
        </div>
        <Card>
          <label>Customer
            <select value={customerId ?? ''} onChange={(e) => setCustomerId(e.target.value === '' ? null : Number(e.target.value))}>
              <option value="">Select customer…</option>
              {CUSTOMERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <p className="mu" style={{ margin: '12px 0 4px' }}>Discount</p>
          {[0, 2, 5, 10].map((d) => <Chip key={d} on={discount === d} onClick={() => setDiscount(d)}>{d}%</Chip>)}
          <p className="mu" style={{ margin: '6px 0 4px' }}>Payment method</p>
          {METHODS.map((m) => <Chip key={m} on={method === m} onClick={() => setMethod(m)}>{m}</Chip>)}
          <label>Order notes<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          <p style={{ lineHeight: 1.9, margin: '12px 0' }}>
            Subtotal <b style={{ float: 'right' }}>{aed(t.subtotal)}</b><br />
            Discount <b style={{ float: 'right' }}>− {aed(t.discount)}</b><br />
            VAT 5% <b style={{ float: 'right' }}>{aed(t.vat)}</b><br />
            <span style={{ fontSize: 20 }}>Total <b style={{ float: 'right', color: 'var(--pr)' }}>{aed(t.total)}</b></span>
          </p>
          <Btn primary full onClick={confirm}>Confirm Order</Btn>
        </Card>
      </div>
    </SalesShell>
  );
}

export function SalesInvoice() {
  const { route, go, orders, markPrinted, setCustomerId } = useApp();
  const i = route.id ?? 0;
  return (
    <SalesShell title="Tax Invoice">
      <div className="hs no" style={{ justifyContent: 'center', margin: '16px 0' }}>
        <Btn onClick={() => { setCustomerId(null); go('s-customers'); }}><Plus size={15} strokeWidth={2.2} /> New order</Btn>
        <Btn onClick={() => go('s-orders')}>Orders</Btn>
        <Btn primary onClick={() => { markPrinted(i); window.print(); }}><Printer size={15} strokeWidth={2.2} /> Print invoice</Btn>
      </div>
      <Invoice order={orders[i]} />
    </SalesShell>
  );
}

export function SalesOrders() {
  const { go, orders } = useApp();
  return (
    <SalesShell title="Orders / Invoices">
      <Card><OrdersTable orders={orders.filter((o) => o.van === MY_VAN)} onOpen={(o) => go('s-invoice', orders.indexOf(o))} empty="No orders today." /></Card>
    </SalesShell>
  );
}

export function SalesStock() {
  return (
    <SalesShell title="Van Stock">
      <Card>
        <Table head={['', 'Product', 'Variant', 'Available']} rows={vanStock(MY_VAN).map((r) => ({
          cells: [<div className="th" style={{ width: 34 }}><ProductImage product={r.product} size={16} /></div>, r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />],
        }))} />
      </Card>
    </SalesShell>
  );
}

export function SalesReceive() {
  const { go } = useApp();
  return (
    <SalesShell title="Receive Stock" actions={<Btn onClick={() => go('s-home')}><ArrowLeft size={15} strokeWidth={2.2} /> Home</Btn>}>
      <TransferHistory van={MY_VAN} />
    </SalesShell>
  );
}
