import { useState } from 'react';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { Badge, Btn, Card, Chip, ProductFilters, ProductImage, StockBadge, Table } from '../../components/ui';
import { CATEGORIES, PRODUCTS } from '../../data';
import { useProductFilter } from '../../hooks';
import { useApp } from '../../store';
import type { Category, Product, Variant } from '../../types';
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
  const v = p?.variants[sel] ?? p?.variants[0];
  if (!p || !v) {
    return (
      <AdminShell title="Product Not Found" actions={<Btn onClick={() => go('a-products')}><ArrowLeft size={15} strokeWidth={2.2} /> Back</Btn>}>
        <Card><p className="mu">This product does not exist.</p></Card>
      </AdminShell>
    );
  }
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
          {p.variants.map((x, i) => <Chip key={x.size || i} on={sel === i} onClick={() => setSel(i)}>{x.size || `Variant ${i + 1}`}</Chip>)}
          <p style={{ fontSize: 20, margin: '10px 0 2px' }}><b>{p.name} — {v.size}</b></p>
          <b style={{ color: 'var(--pr)', fontSize: 22 }}>{aed(v.price)}</b>
          <p><StockBadge qty={v.stock} /></p>
        </Card>
      </div>
      <Card style={{ marginTop: 14 }}>
        <h2>Variants ({p.variants.length})</h2>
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

  const [name, setName] = useState(p?.name ?? '');
  const [brand, setBrand] = useState(p?.brand ?? 'Meraj Gold');
  const [category, setCategory] = useState<Category>(p?.category ?? 'Spices');
  const [sku, setSku] = useState(p?.sku ?? `SP-${Math.floor(100 + Math.random() * 900)}`);
  const [description, setDescription] = useState(p?.description ?? '');
  const [variants, setVariants] = useState<Variant[]>(() =>
    p?.variants?.length
      ? p.variants.map((v) => ({ ...v }))
      : [
          { size: '250g', price: 12, cost: 8, stock: 60, barcode: `629100${Math.floor(1000 + Math.random() * 9000)}` },
          { size: '500g', price: 22, cost: 15, stock: 40, barcode: `629100${Math.floor(1000 + Math.random() * 9000)}` },
        ]
  );

  const addVariant = () => {
    const nextBarcode = `629100${Math.floor(1000 + Math.random() * 9000)}`;
    setVariants((prev) => [
      ...prev,
      { size: '', price: 0, cost: 0, stock: 20, barcode: nextBarcode },
    ]);
    toast('Added new variant row');
  };

  const removeVariant = (index: number) => {
    if (variants.length <= 1) {
      toast('A product must have at least one variant');
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
    toast('Variant removed');
  };

  const updateVariant = <K extends keyof Variant>(index: number, field: K, val: Variant[K]) => {
    setVariants((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast('Please enter a product name');
      return;
    }
    if (variants.length === 0) {
      toast('Please add at least one variant');
      return;
    }
    const missingSize = variants.some((v) => !v.size.trim());
    if (missingSize) {
      toast('Please specify a pack size for every variant');
      return;
    }

    if (isNew) {
      const newProduct: Product = {
        id: PRODUCTS.length,
        name: name.trim(),
        brand: brand.trim() || 'Meraj Gold',
        category,
        emoji: '📦',
        image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=640',
        description,
        sku: sku.trim(),
        variants,
      };
      PRODUCTS.push(newProduct);
      toast(`Created ${newProduct.name} with ${variants.length} variants`);
      go('a-products');
    } else {
      p.name = name.trim();
      p.brand = brand.trim() || 'Meraj Gold';
      p.category = category;
      p.sku = sku.trim();
      p.description = description;
      p.variants = variants;
      toast(`Saved ${p.name} with ${variants.length} variants`);
      go('a-product', p.id);
    }
  };

  return (
    <AdminShell
      title={isNew ? 'New product' : `Edit ${p.name}`}
      subtitle="Product details and variants"
      actions={
        <>
          <Btn onClick={() => go(isNew ? 'a-products' : 'a-product', p?.id)}>Cancel</Btn>
          <Btn primary onClick={handleSave}>Save product</Btn>
        </>
      }
    >
      <Card>
        <div className="fm">
          <label>Product name
            <input value={name} placeholder="e.g. Cardamom Pods" onChange={(e) => setName(e.target.value)} />
          </label>
          <label>Brand
            <input value={brand} placeholder="e.g. Meraj Gold" onChange={(e) => setBrand(e.target.value)} />
          </label>
          <label>Category
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>SKU
            <input value={sku} placeholder="e.g. SP-CRD" onChange={(e) => setSku(e.target.value)} />
          </label>
          <label>VAT rate (%)
            <input value="5" readOnly style={{ opacity: 0.8 }} />
          </label>
          <label>Status
            <select><option>Active</option><option>Inactive</option></select>
          </label>
        </div>
        <label style={{ marginTop: 14 }}>Description
          <textarea rows={3} value={description} placeholder="Product description…" onChange={(e) => setDescription(e.target.value)} />
        </label>
      </Card>
      <Card style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Variants ({variants.length})</h2>
          <Btn small onClick={addVariant}><Plus size={14} strokeWidth={2.2} /> Add variant</Btn>
        </div>
        <Table
          head={['Variant label', 'Pack size', 'Selling (AED)', 'Cost (AED)', 'Barcode', 'Stock', '']}
          empty="No variants yet. Click 'Add variant' to add one."
          rows={variants.map((x, i) => ({
            cells: [
              <b key={`n-${i}`} style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{name || 'Product'} {x.size || '—'}</b>,
              <input
                key={`s-${i}`}
                placeholder="e.g. 500g"
                value={x.size}
                onChange={(e) => updateVariant(i, 'size', e.target.value)}
              />,
              <input
                key={`p-${i}`}
                type="number"
                step="0.5"
                min="0"
                value={x.price || ''}
                placeholder="0.00"
                onChange={(e) => updateVariant(i, 'price', parseFloat(e.target.value) || 0)}
              />,
              <input
                key={`c-${i}`}
                type="number"
                step="0.5"
                min="0"
                value={x.cost || ''}
                placeholder="0.00"
                onChange={(e) => updateVariant(i, 'cost', parseFloat(e.target.value) || 0)}
              />,
              <input
                key={`b-${i}`}
                placeholder="Barcode"
                value={x.barcode}
                onChange={(e) => updateVariant(i, 'barcode', e.target.value)}
              />,
              <input
                key={`q-${i}`}
                type="number"
                min="0"
                value={x.stock ?? ''}
                placeholder="0"
                onChange={(e) => updateVariant(i, 'stock', parseInt(e.target.value, 10) || 0)}
              />,
              <button
                key={`d-${i}`}
                type="button"
                title="Remove variant"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--dn)',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 6,
                }}
                onClick={() => removeVariant(i)}
              >
                <Trash2 size={16} strokeWidth={2} />
              </button>,
            ],
          }))}
        />
        <div style={{ marginTop: 12 }}>
          <Btn small onClick={addVariant}><Plus size={14} strokeWidth={2.2} /> Add variant</Btn>
        </div>
      </Card>
    </AdminShell>
  );
}
