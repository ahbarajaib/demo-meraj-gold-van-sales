import type { ReactNode } from 'react';
import { CUSTOMERS, MY_VAN, VANS } from '../data';
import { useApp } from '../store';
import type { RouteName } from '../types';
import { Badge } from './ui';

export const ADMIN_LINKS: [RouteName, string, string][] = [
  ['a-dash', 'Dashboard', '▦'], ['a-products', 'Products', '📦'], ['a-customers', 'Customers', '👥'], ['a-vans', 'Vans', '🚚'],
  ['a-transfers', 'Stock Transfers', '⇄'], ['a-orders', 'Invoices', '🧾'], ['a-reports', 'Reports', '📊'], ['a-users', 'Users', '👤'], ['a-audit', 'Audit Logs', '🕘'],
];
const ADMIN_PARENT: Partial<Record<RouteName, RouteName>> = {
  'a-product': 'a-products', 'a-pedit': 'a-products', 'a-customer': 'a-customers', 'a-cedit': 'a-customers', 'a-van': 'a-vans', 'a-invoice': 'a-orders',
};

type ShellProps = { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode };

export function AdminShell({ title, subtitle, actions, children }: ShellProps) {
  const { route, go } = useApp();
  const active = ADMIN_PARENT[route.name] ?? route.name;
  return (
    <div className="ad">
      <aside className="sb no">
        <div className="lg">🛒 Al Safa Foods<small>Admin · Fatima Al Mansoori</small></div>
        {ADMIN_LINKS.map(([name, label, icon]) => (
          <a key={name} className={active === name ? 'on' : ''} onClick={() => go(name)}>{icon} {label}</a>
        ))}
        <a onClick={() => go('login')}>⎋ Switch role</a>
      </aside>
      <main className="mn">
        <div className="hd no">
          <div><h1>{title}</h1><p className="mu">{subtitle}</p></div>
          <div className="hs">{actions}</div>
        </div>
        {children}
      </main>
    </div>
  );
}

const TABS: [RouteName, string, string][] = [
  ['s-home', 'Home', '🏠'], ['s-catalogue', 'Catalogue', '🛍️'], ['s-cart', 'Cart', '🛒'], ['s-orders', 'Orders', '🧾'], ['s-stock', 'Van Stock', '📦'],
];
const SALES_PARENT: Partial<Record<RouteName, RouteName>> = { 's-customers': 's-home', 's-receive': 's-home', 's-product': 's-catalogue', 's-invoice': 's-orders' };

export function SalesShell({ title, actions, children }: Omit<ShellProps, 'subtitle'>) {
  const { route, go, cart, customerId } = useApp();
  const active = SALES_PARENT[route.name] ?? route.name;
  const van = VANS[MY_VAN];
  return (
    <>
      <div className="sm">
        <div className="hd no">
          <div><h1>{title}</h1><p className="mu">{van.name} · {van.rep} · Monday, 30 Nov 2026</p></div>
          <div className="hs">{actions}{customerId !== null && <Badge kind="ok">👤 {CUSTOMERS[customerId].name}</Badge>}</div>
        </div>
        {children}
      </div>
      <nav className="tabs no">
        {TABS.map(([name, label, icon]) => (
          <a key={name} className={active === name ? 'on' : ''} onClick={() => go(name)}>
            <span>{icon}{name === 's-cart' && cart.length > 0 && <Badge kind="warn">{cart.length}</Badge>}</span>{label}
          </a>
        ))}
      </nav>
    </>
  );
}
