import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { INITIAL_ORDERS, MY_VAN, VANS } from './data';
import type { Line, Order, Route, RouteName } from './types';

type Ctx = {
  route: Route;
  go: (name: RouteName, id?: number) => void;
  customerId: number | null;
  setCustomerId: (id: number | null) => void;
  cart: Line[];
  setCart: (c: Line[]) => void;
  orders: Order[];
  placeOrder: (o: { method: string; discount: number; notes: string }) => void;
  markPrinted: (index: number) => void;
  toast: (msg: string) => void;
  toastMsg: string;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>({ name: 'login' });
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [cart, setCart] = useState<Line[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [toastMsg, setToastMsg] = useState('');
  const timer = useRef<number>();

  const go = useCallback((name: RouteName, id?: number) => {
    if (name === 'login') { setCart([]); setCustomerId(null); }
    setRoute({ name, id });
    window.scrollTo(0, 0);
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastMsg(''), 2200);
  }, []);

  const placeOrder: Ctx['placeOrder'] = ({ method, discount, notes }) => {
    const order: Order = {
      no: `INV-2026-${String(orders.length + 7).padStart(4, '0')}`,
      customer: customerId!, van: MY_VAN, rep: VANS[MY_VAN].rep, date: '30 Nov 2026',
      method, discount, notes, items: cart.map((l) => [...l] as Line), printed: false,
      payStatus: method === 'Credit' ? 'Unpaid' : 'Paid',
    };
    setOrders([order, ...orders]);
    setCart([]);
    go('s-invoice', 0);
  };

  const markPrinted = (index: number) => setOrders((os) => os.map((o, i) => (i === index ? { ...o, printed: true } : o)));

  return (
    <AppCtx.Provider value={{ route, go, customerId, setCustomerId, cart, setCart, orders, placeOrder, markPrinted, toast, toastMsg }}>
      {children}
    </AppCtx.Provider>
  );
}
