import { useState } from 'react';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { Badge, Btn, Card, Chip, Field, ProductFilters, ProductImage, StockBadge, Table } from '../../components/ui';
import { CATEGORIES, PRODUCTS } from '../../data';
import { useProductFilter } from '../../hooks';
import { useApp } from '../../store';
import { aed } from '../../utils';

export function ProductList() {
  const { go } = useApp();
  const f = useProductFilter();
  return (
    <AdminShell title="Products" subtitle="Manage products and variants" actions={<Btn primary onClick={() => go('a-pedit', -1)}><Plus size={15} strokeWidth={2.2} /> New product</Btn>}>
      <ProductFilters {...f} />
      <Card>
        <Table
          head={['', 'Product', 'Brand', 'Category', 'Variants', 'Status']}
          empty="No products match your search."
          rows={f.list.map((p) => ({
            onClick: () => go('a-product', p.id),
            cells: [<div className="th"><ProductImage product={p} size={22} /></div>, <b>{p.name}</b>, p.brand, p.category, p.variants.length, <Badge kind="ok">Active</Badge>],
          }))}
        />
      </Card>
    </AdminShell>
  );
}

export function ProductDetail() {
  const { route, go } = useApp();
  const p = PRODUCTS[route.id ?? 0];
  const [sel, setSel] = useState(0);
  const v = p.variants[sel];
  return (
    <AdminShell title={p.name} subtitle={`${p.brand} · ${p.category}`} actions={<><Btn onClick={() => go('a-pedit', p.id)}><Pencil size={14} strokeWidth={2.2} /> Edit</Btn><Btn onClick={() => go('a-products')}><ArrowLeft size={15} strokeWidth={2.2} /> Back</Btn></>}>
      <div className="g2">
        <Card>
          <div className="hs" style={{ alignItems: 'flex-start' }}>
            <div style={{ width: 200 }}><ProductImage product={p} size={90} /></div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <p>{p.description}</p>
              <p className="mu">Category: {p.category} · SKU: {p.sku} · VAT rate: 5%<br />Barcode: {v.barcode}</p>
              <Badge kind="ok">Active</Badge>
            </div>
          </div>
        </Card>
        <Card>
          <h2>Select variant</h2>
          {p.variants.map((x, i) => <Chip key={x.size} on={sel === i} onClick={() => setSel(i)}>{x.size}</Chip>)}
          <p style={{ fontSize: 20, margin: '10px 0 2px' }}><b>{p.name} — {v.size}</b></p>
          <b style={{ color: 'var(--pr)', fontSize: 22 }}>{aed(v.price)}</b>
          <p><StockBadge qty={v.stock} /></p>
        </Card>
      </div>
      <Card style={{ marginTop: 14 }}>
        <h2>Variants</h2>
        <Table
          head={['', 'Variant', 'Pack size', 'Unit', 'Selling', 'Cost', 'Barcode', 'Stock', 'Status']}
          rows={p.variants.map((x) => ({
            cells: [<div className="th" style={{ width: 34 }}><ProductImage product={p} size={16} /></div>, <b>{p.name} {x.size}</b>, x.size,
              /(L|ml)$/.test(x.size) ? 'Litre' : 'Kilogram', aed(x.price), aed(x.cost), x.barcode, <StockBadge qty={x.stock} />, <Badge kind="ok">Active</Badge>],
          }))}
        />
      </Card>
    </AdminShell>
  );
}

export function ProductEdit() {
  const { route, go, toast } = useApp();
  const p = PRODUCTS[route.id ?? -1];
  const isNew = !p;
  return (
    <AdminShell
      title={isNew ? 'New product' : `Edit ${p.name}`} subtitle="Product details and variants"
      actions={<><Btn onClick={() => go('a-products')}>Cancel</Btn><Btn primary onClick={() => { toast('Product saved (demo)'); go('a-products'); }}>Save product</Btn></>}
    >
      <Card>
        <div className="fm">
          <Field label="Product name" value={p?.name ?? ''} /><Field label="Brand" value={p?.brand ?? ''} />
          <label>Category<select defaultValue={p?.category}>{CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}</select></label>
          <Field label="SKU" value={p?.sku ?? ''} /><Field label="VAT rate (%)" value="5" />
          <label>Status<select><option>Active</option><option>Inactive</option></select></label>
        </div>
        <label style={{ marginTop: 14 }}>Description<textarea rows={3} defaultValue={p?.description ?? ''} /></label>
      </Card>
      <Card style={{ marginTop: 14 }}>
        <h2>Variants</h2>
        <Table
          head={['Variant', 'Pack size', 'Selling (AED)', 'Cost (AED)', 'Barcode', 'Stock', 'Status']}
          empty="No variants yet."
          rows={(p?.variants ?? []).map((x) => ({
            cells: [<input defaultValue={`${p.name} ${x.size}`} />, <input defaultValue={x.size} />, <input defaultValue={x.price} />, <input defaultValue={x.cost} />,
              <input defaultValue={x.barcode} />, <input defaultValue={x.stock} />, <Badge kind="ok">Active</Badge>],
          }))}
        />
        <div style={{ marginTop: 10 }}><Btn small onClick={() => toast('Variant row added (demo)')}><Plus size={14} strokeWidth={2.2} /> Add variant</Btn></div>
      </Card>
    </AdminShell>
  );
}
