import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  ArrowLeftRight,
  FileText,
  BarChart3,
  UserCheck,
  History,
  LogOut,
  Coins,
  Home,
  Store,
  ShoppingCart,
  Receipt,
  Boxes,
  User,
} from 'lucide-react';
import { CUSTOMERS, MY_VAN, VANS } from '../data';
import { useApp } from '../store';
import type { RouteName } from '../types';
import { Badge } from './ui';

export const ADMIN_LINKS: [RouteName, string, LucideIcon][] = [
  ['a-dash', 'Dashboard', LayoutDashboard],
  ['a-products', 'Products', Package],
  ['a-customers', 'Customers', Users],
  ['a-vans', 'Vans', Truck],
  ['a-transfers', 'Stock Transfers', ArrowLeftRight],
  ['a-orders', 'Invoices', FileText],
  ['a-reports', 'Reports', BarChart3],
  ['a-users', 'Users', UserCheck],
  ['a-audit', 'Audit Logs', History],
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
        <div className="lg" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: '#e8a33d', display: 'grid', placeItems: 'center', color: '#14211c', flexShrink: 0 }}>
            <Coins size={20} strokeWidth={2.2} />
          </div>
          <div>
            Meraj Gold
            <small>Admin · Fatima Al Mansoori</small>
          </div>
        </div>
        {ADMIN_LINKS.map(([name, label, Icon]) => (
          <a key={name} className={active === name ? 'on' : ''} onClick={() => go(name)} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon size={17} strokeWidth={2} /> <span>{label}</span>
          </a>
        ))}
        <a onClick={() => go('login')} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, opacity: 0.85 }}>
          <LogOut size={17} strokeWidth={2} /> <span>Switch role</span>
        </a>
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

const TABS: [RouteName, string, LucideIcon][] = [
  ['s-home', 'Home', Home],
  ['s-catalogue', 'Catalogue', Store],
  ['s-cart', 'Cart', ShoppingCart],
  ['s-orders', 'Orders', Receipt],
  ['s-stock', 'Van Stock', Boxes],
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
          <div className="hs">
            {actions}
            {customerId !== null && (
              <Badge kind="ok">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <User size={13} strokeWidth={2.2} /> {CUSTOMERS[customerId].name}
                </span>
              </Badge>
            )}
          </div>
        </div>
        {children}
      </div>
      <nav className="tabs no">
        {TABS.map(([name, label, Icon]) => (
          <a key={name} className={active === name ? 'on' : ''} onClick={() => go(name)}>
            <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={19} strokeWidth={2.1} />
              {name === 's-cart' && cart.length > 0 && (
                <span style={{ position: 'absolute', top: -6, right: -12, fontSize: 10, lineHeight: 1 }}>
                  <Badge kind="warn">{cart.length}</Badge>
                </span>
              )}
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
