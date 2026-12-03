import type { ComponentType } from 'react';
import { Toast } from './components/ui';
import { Login } from './screens/Login';
import { CustomerEdit, CustomerList, CustomerProfile } from './screens/admin/Customers';
import { Dashboard } from './screens/admin/Dashboard';
import { InvoiceDetail, InvoiceList } from './screens/admin/Invoices';
import { AuditLog, Users } from './screens/admin/Misc';
import { Payments } from './screens/admin/Payments';
import { ProductDetail, ProductEdit, ProductList } from './screens/admin/Products';
import { Reports } from './screens/admin/Reports';
import { Tracking } from './screens/admin/Tracking';
import { Transfers } from './screens/admin/Transfers';
import { VanDetail, VanList } from './screens/admin/Vans';
import { SalesCart, SalesCatalogue, SalesCustomers, SalesHome, SalesInvoice, SalesOrders, SalesProduct, SalesReceive, SalesStock } from './screens/Sales';
import { useApp } from './store';
import type { RouteName } from './types';

const SCREENS: Record<RouteName, ComponentType> = {
  login: Login,
  'a-dash': Dashboard, 'a-products': ProductList, 'a-product': ProductDetail, 'a-pedit': ProductEdit,
  'a-customers': CustomerList, 'a-customer': CustomerProfile, 'a-cedit': CustomerEdit,
  'a-vans': VanList, 'a-van': VanDetail, 'a-tracking': Tracking, 'a-payments': Payments, 'a-transfers': Transfers, 'a-orders': InvoiceList, 'a-invoice': InvoiceDetail,
  'a-reports': Reports, 'a-users': Users, 'a-audit': AuditLog,
  's-home': SalesHome, 's-customers': SalesCustomers, 's-catalogue': SalesCatalogue, 's-product': SalesProduct,
  's-stock': SalesStock, 's-cart': SalesCart, 's-invoice': SalesInvoice, 's-orders': SalesOrders, 's-receive': SalesReceive,
};

export default function App() {
  const { route, toastMsg } = useApp();
  const Screen = SCREENS[route.name];
  return (
    <>
      {/* key resets per-screen local state (filters, variant selection) on navigation */}
      <Screen key={`${route.name}-${route.id ?? ''}`} />
      <Toast message={toastMsg} />
    </>
  );
}
