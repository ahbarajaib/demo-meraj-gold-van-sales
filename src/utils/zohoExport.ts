import type { Customer, Order, Product, Van, VanExpense } from '../types';
import { totals } from '../utils';

/**
 * Triggers browser download of a CSV file.
 */
export function triggerCsvDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

/**
 * Generates and downloads Zoho Books compliant Invoices CSV
 * Compatible with Zoho Books -> Sales -> Invoices -> Import Invoices
 */
export function exportZohoInvoicesCsv(orders: Order[], customers: Customer[], products: Product[]) {
  const headers = [
    'Invoice Date',
    'Invoice Number',
    'Customer Name',
    'Due Date',
    'Item Name',
    'Item SKU',
    'Quantity',
    'Rate',
    'Discount %',
    'Tax Name',
    'Tax %',
    'Item Total',
    'Payment Mode',
    'Invoice Status',
    'Notes',
  ];

  const rows: string[] = [headers.join(',')];

  orders.forEach((o) => {
    const cust = customers.find((c) => c.id === o.customer);
    const custName = cust ? cust.name : `Customer #${o.customer}`;
    const dueDate = o.method === 'Credit' ? '30 Dec 2026' : o.date;

    o.items.forEach(([pId, vIdx, qty]) => {
      const prod = products[pId];
      const variant = prod?.variants[vIdx];
      const prodName = prod && variant ? `${prod.name} (${variant.size})` : `Product #${pId}`;
      const sku = variant ? variant.barcode : (prod?.sku ?? 'SKU-000');
      const rate = variant ? variant.price : 0;
      const lineSub = rate * qty * (1 - (o.discount || 0) / 100);
      const lineTotal = lineSub * 1.05;

      rows.push([
        escapeCsv(o.date),
        escapeCsv(o.no),
        escapeCsv(custName),
        escapeCsv(dueDate),
        escapeCsv(prodName),
        escapeCsv(sku),
        escapeCsv(qty),
        escapeCsv(rate.toFixed(2)),
        escapeCsv(o.discount || 0),
        escapeCsv('VAT 5%'),
        escapeCsv(5),
        escapeCsv(lineTotal.toFixed(2)),
        escapeCsv(o.method),
        escapeCsv(o.payStatus === 'Paid' ? 'Paid' : 'Unpaid'),
        escapeCsv(o.notes || 'Van sales delivered'),
      ].join(','));
    });
  });

  const filename = `zoho_invoices_${new Date().toISOString().slice(0, 10)}.csv`;
  triggerCsvDownload(filename, rows.join('\r\n'));
}

/**
 * Generates and downloads Zoho Books compliant Expenses CSV
 * Compatible with Zoho Books -> Purchases -> Expenses -> Import Expenses
 */
export function exportZohoExpensesCsv(expenses: VanExpense[]) {
  const headers = [
    'Expense Date',
    'Expense Account',
    'Paid Through',
    'Amount',
    'Tax Name',
    'Tax %',
    'Vendor Name',
    'Reference#',
    'Notes',
    'Van / Vehicle',
    'Driver',
  ];

  const rows: string[] = [headers.join(',')];

  expenses.forEach((e) => {
    // Map categories to standard Zoho Books Chart of Accounts
    let zohoAccount = 'Automobile Expense';
    if (e.category.includes('Parking') || e.category.includes('Toll') || e.category.includes('Salik')) {
      zohoAccount = 'Travel & Toll Expenses';
    } else if (e.category.includes('Maintenance')) {
      zohoAccount = 'Repairs and Maintenance';
    } else if (e.category.includes('Food') || e.category.includes('Refreshment')) {
      zohoAccount = 'Meals and Entertainment';
    }

    rows.push([
      escapeCsv(e.date),
      escapeCsv(zohoAccount),
      escapeCsv(`Petty Cash (${e.vanName})`),
      escapeCsv(e.amount.toFixed(2)),
      escapeCsv('VAT 5%'),
      escapeCsv(5),
      escapeCsv(e.notes.split('·')[0].trim() || 'General Vendor'),
      escapeCsv(e.id),
      escapeCsv(e.notes),
      escapeCsv(e.vanName),
      escapeCsv(e.salesperson),
    ].join(','));
  });

  const filename = `zoho_expenses_${new Date().toISOString().slice(0, 10)}.csv`;
  triggerCsvDownload(filename, rows.join('\r\n'));
}

/**
 * Generates and downloads Zoho Books End of Day Van Summary Journal CSV
 */
export function exportZohoEndOfDaySummaryCsv(vans: Van[], orders: Order[], expenses: VanExpense[]) {
  const headers = [
    'Date',
    'Van',
    'Salesperson',
    'Territory Route',
    'Cash Sales Collected',
    'Credit Sales (Receivable)',
    'Gross Van Sales',
    'Total Van Expenses Deducted',
    'Net Cash Settled to Admin',
    'Reconciliation Status',
  ];

  const rows: string[] = [headers.join(',')];

  vans.forEach((v) => {
    const vanOrders = orders.filter((o) => o.van === v.id);
    const cashSales = vanOrders
      .filter((o) => o.method === 'Cash' && o.payStatus === 'Paid')
      .reduce((sum, o) => sum + totals(o.items, o.discount).total, 0);

    const creditSales = vanOrders
      .filter((o) => o.method === 'Credit')
      .reduce((sum, o) => sum + totals(o.items, o.discount).total, 0);

    const vanExp = expenses
      .filter((e) => e.vanId === v.id)
      .reduce((sum, e) => sum + e.amount, 0);

    const netCash = Math.max(0, cashSales - vanExp);

    rows.push([
      escapeCsv('30 Nov 2026'),
      escapeCsv(v.name),
      escapeCsv(v.rep),
      escapeCsv(v.route),
      escapeCsv(cashSales.toFixed(2)),
      escapeCsv(creditSales.toFixed(2)),
      escapeCsv((cashSales + creditSales || v.sales).toFixed(2)),
      escapeCsv(vanExp.toFixed(2)),
      escapeCsv(netCash.toFixed(2)),
      escapeCsv(netCash <= (v.cashHandedOver || 0) ? 'Settled' : 'Pending Handover'),
    ].join(','));
  });

  const filename = `zoho_end_of_day_summary_${new Date().toISOString().slice(0, 10)}.csv`;
  triggerCsvDownload(filename, rows.join('\r\n'));
}
