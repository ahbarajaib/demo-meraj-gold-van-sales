import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { INITIAL_EXPENSES, INITIAL_ORDERS, INITIAL_SETTLEMENTS, MY_VAN, VANS } from './data';
import type { Line, Order, Route, RouteName, Van, VanExpense, VanSettlement } from './types';
import { totals } from './utils';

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
  vans: Van[];
  addVan: (v: Omit<Van, 'id'>) => void;
  settlements: VanSettlement[];
  mainAccountBalance: number;
  expenses: VanExpense[];
  addExpense: (exp: Omit<VanExpense, 'id' | 'date' | 'time' | 'status'>) => void;
  deleteExpense: (id: string) => void;
  getVanTotalExpenses: (vanId: number) => number;
  getVanCashInHand: (vanId: number) => number;
  getVanTotalCashCollected: (vanId: number) => number;
  confirmCashSettlement: (vanId: number) => void;
  requestCashHandover: (vanId: number) => void;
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
  const [vans, setVans] = useState<Van[]>(VANS);
  const [settlements, setSettlements] = useState<VanSettlement[]>(INITIAL_SETTLEMENTS);
  const [expenses, setExpenses] = useState<VanExpense[]>(INITIAL_EXPENSES);
  const [mainAccountBalance, setMainAccountBalance] = useState<number>(142500); // Main Company Vault Balance (Emirates NBD)
  const timer = useRef<number>();

  const go = useCallback((name: RouteName, id?: number) => {
    if (name === 'login') { setCart([]); setCustomerId(null); }
    setRoute({ name, id });
    window.scrollTo(0, 0);
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastMsg(''), 2500);
  }, []);

  const addExpense = useCallback((exp: Omit<VanExpense, 'id' | 'date' | 'time' | 'status'>) => {
    const newExp: VanExpense = {
      ...exp,
      id: `EXP-2026-${String(expenses.length + 85).padStart(4, '0')}`,
      date: '30 Nov 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Recorded',
    };
    setExpenses((prev) => [newExp, ...prev]);
    toast(`Recorded ${exp.category} expense of AED ${exp.amount.toFixed(2)} for ${exp.vanName}`);
  }, [expenses.length, toast]);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    toast('Expense removed');
  }, [toast]);

  const placeOrder: Ctx['placeOrder'] = ({ method, discount, notes }) => {
    const vanObj = vans.find((v) => v.id === MY_VAN) ?? VANS[MY_VAN];
    const order: Order = {
      no: `INV-2026-${String(orders.length + 7).padStart(4, '0')}`,
      customer: customerId!, van: MY_VAN, rep: vanObj.rep, date: '30 Nov 2026',
      method, discount, notes, items: cart.map((l) => [...l] as Line), printed: false,
      payStatus: method === 'Credit' ? 'Unpaid' : 'Paid',
    };
    setOrders([order, ...orders]);
    setCart([]);
    go('s-invoice', 0);
  };

  const markPrinted = (index: number) => setOrders((os) => os.map((o, i) => (i === index ? { ...o, printed: true } : o)));

  const getVanTotalCashCollected = useCallback((vanId: number) => {
    return orders
      .filter((o) => o.van === vanId && o.method === 'Cash' && o.payStatus === 'Paid')
      .reduce((sum, o) => sum + totals(o.items, o.discount).total, 0);
  }, [orders]);

  const getVanTotalExpenses = useCallback((vanId: number) => {
    return expenses
      .filter((e) => e.vanId === vanId)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const getVanCashInHand = useCallback((vanId: number) => {
    const van = vans.find((v) => v.id === vanId);
    const totalCollected = getVanTotalCashCollected(vanId);
    const totalExpenses = getVanTotalExpenses(vanId);
    const handedOver = van?.cashHandedOver || 0;
    return Math.max(0, totalCollected - totalExpenses - handedOver);
  }, [vans, getVanTotalCashCollected, getVanTotalExpenses]);

  const confirmCashSettlement = useCallback((vanId: number) => {
    const van = vans.find((v) => v.id === vanId);
    if (!van) return;
    const cashInHand = getVanCashInHand(vanId);
    if (cashInHand <= 0) {
      toast(`${van.name} has no cash pending handover.`);
      return;
    }

    // Reset van cash in hand by incrementing cashHandedOver
    setVans((prev) =>
      prev.map((v) => (v.id === vanId ? { ...v, cashHandedOver: (v.cashHandedOver || 0) + cashInHand } : v))
    );

    // Approve recorded expenses for this van
    setExpenses((prev) =>
      prev.map((e) => (e.vanId === vanId ? { ...e, status: 'Approved' } : e))
    );

    // Deposit to Main Business Account
    setMainAccountBalance((prev) => prev + cashInHand);

    // Create settlement history record
    const newSettlement: VanSettlement = {
      id: `STL-2026-${String(settlements.length + 42).padStart(4, '0')}`,
      vanId,
      vanName: van.name,
      salesperson: van.rep,
      amount: cashInHand,
      date: '30 Nov 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      confirmedBy: 'Fatima Al Mansoori (Admin)',
      status: 'Confirmed',
      paymentRef: `DEP-MAIN-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    setSettlements((prev) => [newSettlement, ...prev]);

    toast(`Confirmed! Received Net AED ${cashInHand.toLocaleString('en-AE', { minimumFractionDigits: 2 })} from ${van.name}. Deposited to Main Business Account.`);
  }, [vans, getVanCashInHand, settlements.length, toast]);

  const requestCashHandover = useCallback((vanId: number) => {
    confirmCashSettlement(vanId);
  }, [confirmCashSettlement]);

  const addVan = useCallback((newV: Omit<Van, 'id'>) => {
    const newId = vans.length;
    const created: Van = { ...newV, id: newId, cashHandedOver: 0 };
    setVans((prev) => [...prev, created]);
    toast(`Van ${created.name} (${created.route}) created successfully!`);
  }, [vans.length, toast]);

  return (
    <AppCtx.Provider
      value={{
        route,
        go,
        customerId,
        setCustomerId,
        cart,
        setCart,
        orders,
        placeOrder,
        markPrinted,
        toast,
        toastMsg,
        vans,
        addVan,
        settlements,
        mainAccountBalance,
        expenses,
        addExpense,
        deleteExpense,
        getVanTotalExpenses,
        getVanCashInHand,
        getVanTotalCashCollected,
        confirmCashSettlement,
        requestCashHandover,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}
