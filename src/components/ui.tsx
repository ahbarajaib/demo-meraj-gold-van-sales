import { useState, type CSSProperties, type ReactNode } from 'react';
import { Minus, Package, Plus, Search } from 'lucide-react';
import { CATEGORIES, CATEGORY_COLORS } from '../data';
import type { Product } from '../types';

export const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => <div className="cd" style={style}>{children}</div>;
export const Badge = ({ children, kind = '' }: { children: ReactNode; kind?: '' | 'warn' | 'dn' | 'ok' | 'gold' }) => <span className={`bd ${kind}`}>{children}</span>;
export const StockBadge = ({ qty }: { qty: number }) =>
  qty === 0 ? <Badge kind="dn">Out of stock</Badge> : qty <= 10 ? <Badge kind="warn">Low · {qty}</Badge> : <Badge kind="ok">{qty} in stock</Badge>;

type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  full?: boolean;
  small?: boolean;
  type?: 'button' | 'submit' | 'reset';
  style?: CSSProperties;
};
export const Btn = ({ children, onClick, primary, full, small, type = 'button', style }: BtnProps) => (
  <button type={type} style={style} className={`bt${primary ? ' p' : ''}${full ? ' full' : ''}${small ? ' sm2' : ''}`} onClick={onClick}>{children}</button>
);

export const Chip = ({ on, onClick, children, large }: { on: boolean; onClick: () => void; children: ReactNode; large?: boolean }) => (
  <button className={`ch${on ? ' on' : ''}${large ? ' lgc' : ''}`} onClick={onClick}>{children}</button>
);

/** Product photo with a clean placeholder fallback if the image fails to load. */
export function ProductImage({ product, size = 40 }: { product: Product; size?: number }) {
  const [failed, setFailed] = useState(false);
  const [a, b] = CATEGORY_COLORS[product.category];
  return (
    <div className="im" style={{ background: `linear-gradient(135deg,${a},${b})` }}>
      {failed ? (
        <span style={{ color: '#fff', opacity: 0.9, display: 'grid', placeItems: 'center' }}>
          <Package size={Math.round(size * 0.5)} strokeWidth={1.8} />
        </span>
      ) : (
        <img src={product.image} alt={product.name} loading="lazy" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

export type Row = { cells: ReactNode[]; onClick?: () => void };
export function Table({ head, rows, empty = 'Nothing to show.' }: { head: string[]; rows: Row[]; empty?: string }) {
  return (
    <>
      <div className="ov">
        <table>
          <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={r.onClick ? 'ck' : undefined} onClick={r.onClick}>
                {r.cells.map((c, j) => <td key={j}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="mu" style={{ textAlign: 'center', padding: 24 }}>{empty}</p>}
    </>
  );
}

export function Stepper({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const set = (n: number) => onChange(Math.max(1, Math.min(max, n)));
  return (
    <div className="stp">
      <button aria-label="Decrease" onClick={() => set(value - 1)}>
        <Minus size={15} strokeWidth={2.2} />
      </button>
      <input inputMode="numeric" value={value} onChange={(e) => set(parseInt(e.target.value, 10) || 1)} />
      <button aria-label="Increase" onClick={() => set(value + 1)}>
        <Plus size={15} strokeWidth={2.2} />
      </button>
    </div>
  );
}

export function Bars({ rows, format }: { rows: [string, number][]; format: (n: number) => string }) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="bars">
      {rows.map(([label, v]) => (
        <div className="br" key={label}><span>{label}</span><i><b style={{ width: `${(v / max) * 100}%` }} /></i><em>{format(v)}</em></div>
      ))}
    </div>
  );
}

export const Field = ({ label, value, type = 'text' }: { label: string; value: string | number; type?: string }) => (
  <label>{label}<input type={type} defaultValue={value} /></label>
);

export const SearchBar = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: 16 }}>
    <Search size={18} strokeWidth={2} style={{ position: 'absolute', left: 14, color: 'var(--mu)', pointerEvents: 'none' }} />
    <input
      style={{ paddingLeft: 42, background: 'var(--cd)', borderRadius: 12, border: '1px solid var(--bd)', fontSize: 15 }}
      placeholder={placeholder.replace(/^[🔍\s]+/, '')}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export function ProductFilters({ q, setQ, cat, setCat }: { q: string; setQ: (v: string) => void; cat: string; setCat: (v: string) => void }) {
  return (
    <Card style={{ marginBottom: 14 }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: 12 }}>
        <Search size={17} strokeWidth={2} style={{ position: 'absolute', left: 14, color: 'var(--mu)', pointerEvents: 'none' }} />
        <input
          style={{ paddingLeft: 42 }}
          placeholder="Search products…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {CATEGORIES.map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
    </Card>
  );
}

export const Toast = ({ message }: { message: string }) => <div id="toast" className={message ? 'on' : ''}>{message}</div>;
