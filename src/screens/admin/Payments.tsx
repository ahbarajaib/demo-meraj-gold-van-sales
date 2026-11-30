import { useState, useRef } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  Banknote,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  FileCheck,
  FileSpreadsheet,
  FileText,
  History,
  Image,
  Plus,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { ReceiptModal } from '../../components/ReceiptModal';
import { Badge, Btn, Card, Chip, Table } from '../../components/ui';
import { CUSTOMERS, PRODUCTS, SAMPLE_RECEIPTS } from '../../data';
import { useApp } from '../../store';
import type { VanExpense } from '../../types';
import { aed, totals } from '../../utils';
import {
  exportZohoEndOfDaySummaryCsv,
  exportZohoExpensesCsv,
  exportZohoInvoicesCsv,
} from '../../utils/zohoExport';

export function Payments() {
  const {
    vans,
    settlements,
    mainAccountBalance,
    getVanCashInHand,
    getVanTotalCashCollected,
    getVanTotalExpenses,
    confirmCashSettlement,
    expenses,
    addExpense,
    orders,
    toast,
  } = useApp();

  const [filterVan, setFilterVan] = useState<number | 'all'>('all');
  const [expenseFilterVan, setExpenseFilterVan] = useState<number | 'all'>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<VanExpense | null>(null);

  // Admin Add Expense Modal / Form state
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expVanId, setExpVanId] = useState(0);
  const [expCategory, setExpCategory] = useState('Fuel / Petrol');
  const [expIsCustom, setExpIsCustom] = useState(false);
  const [expCustomCategory, setExpCustomCategory] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');
  const [expReceiptImg, setExpReceiptImg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Master Treasury Aggregations
  const totalFloatingCash = vans.reduce((sum, v) => sum + getVanCashInHand(v.id), 0);
  const totalTodaySales = vans.reduce((sum, v) => sum + v.sales, 0);
  const totalReceivables = CUSTOMERS.reduce((sum, c) => sum + c.balance, 0);
  const totalFleetExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Filtered settlements
  const displaySettlements = filterVan === 'all'
    ? settlements
    : settlements.filter((s) => s.vanId === filterVan);

  // Filtered expenses
  const displayExpenses = expenseFilterVan === 'all'
    ? expenses
    : expenses.filter((e) => e.vanId === expenseFilterVan);

  const handleAdminFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setExpReceiptImg(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAdminAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(expAmount);
    if (isNaN(val) || val <= 0) return toast('Please enter a valid amount');
    const vanObj = vans.find((v) => v.id === expVanId) ?? vans[0];
    const cat = expIsCustom ? expCustomCategory.trim() : expCategory;
    if (!cat) return toast('Please provide a category');

    addExpense({
      vanId: vanObj.id,
      vanName: vanObj.name,
      salesperson: vanObj.rep,
      category: cat,
      amount: val,
      notes: expNotes.trim() || 'Admin recorded expense',
      receiptImage: expReceiptImg || undefined,
    });

    setShowAddExpense(false);
    setExpAmount('');
    setExpNotes('');
    setExpReceiptImg('');
    setExpIsCustom(false);
    setExpCustomCategory('');
  };

  const PRESET_CATEGORIES = [
    'Fuel / Petrol',
    'Parking',
    'Salik / Toll',
    'Vehicle Maintenance',
    'Food & Refreshments',
  ];

  return (
    <AdminShell
      title="Payments & Treasury"
      subtitle="Multi-van cash settlements, petty expenses & company vault deposits"
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn small onClick={() => exportZohoInvoicesCsv(orders, CUSTOMERS, PRODUCTS)}>
            <FileSpreadsheet size={14} strokeWidth={2.2} /> Zoho Invoices (CSV)
          </Btn>
          <Btn small onClick={() => exportZohoExpensesCsv(expenses)}>
            <FileSpreadsheet size={14} strokeWidth={2.2} /> Zoho Expenses (CSV)
          </Btn>
          <Btn small onClick={() => exportZohoEndOfDaySummaryCsv(vans, orders, expenses)}>
            <Download size={14} strokeWidth={2.2} /> Zoho Daily Summary (CSV)
          </Btn>
        </div>
      }
    >
      {/* Primary KPI Row: Main Business Vault, Floating Cash, Sales, Expenses */}
      <div className="g" style={{ marginBottom: 18 }}>
        <div
          className="cd"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fdfbf7 100%)',
            border: '1px solid #ebd9b8',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={16} style={{ color: 'var(--gold)' }} /> Main Company Vault
            </span>
            <Badge kind="gold">Emirates NBD</Badge>
          </div>
          <b style={{ display: 'block', fontSize: 28, letterSpacing: '-0.02em', color: 'var(--tx)', margin: '4px 0' }}>
            {aed(mainAccountBalance)}
          </b>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <span className="mu" style={{ fontSize: 12 }}>Central Cash Collection Vault</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ok)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={14} /> Reconciled
            </span>
          </div>
        </div>

        <div className="cd kp">
          <span>Net Floating Cash in Vans</span>
          <b style={{ color: totalFloatingCash > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(totalFloatingCash)}</b>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            {totalFloatingCash > 0 ? (
              <Badge kind="warn">Awaiting Admin Handover</Badge>
            ) : (
              <Badge kind="ok">All Vans Settled</Badge>
            )}
          </span>
        </div>

        <div className="cd kp">
          <span>Total Van Expenses Paid</span>
          <b style={{ color: 'var(--dn)' }}>{aed(totalFleetExpenses)}</b>
          <span className="mu">Fuel, parking & vehicle bills</span>
        </div>

        <div className="cd kp">
          <span>Outstanding Receivables</span>
          <b style={{ color: '#b45309' }}>{aed(totalReceivables)}</b>
          <span className="mu">Customer credit terms (30-45d)</span>
        </div>
      </div>

      {/* Van Cash Settlement Hub */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Van Cash Settlement Hub</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Verify physical cash minus expenses and confirm deposit to the Main Vault.
            </p>
          </div>
          <Badge kind={totalFloatingCash > 0 ? 'warn' : 'ok'}>
            {totalFloatingCash > 0 ? `${vans.filter((v) => getVanCashInHand(v.id) > 0).length} vans pending handover` : 'All cleared'}
          </Badge>
        </div>

        <div className="g3">
          {vans.map((v) => {
            const cashInHand = getVanCashInHand(v.id);
            const totalCash = getVanTotalCashCollected(v.id);
            const totalExp = getVanTotalExpenses(v.id);
            const handedOver = v.cashHandedOver || 0;

            return (
              <Card
                key={v.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: cashInHand > 0 ? '1px solid #fed7aa' : '1px solid var(--bd)',
                  background: cashInHand > 0 ? 'linear-gradient(180deg, #ffffff 0%, #fffcf8 100%)' : 'var(--cd)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: cashInHand > 0 ? 'var(--pl)' : 'var(--ob)',
                          color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Truck size={20} strokeWidth={2} />
                      </div>
                      <div>
                        <b style={{ fontSize: 16, display: 'block' }}>{v.name}</b>
                        <small className="mu" style={{ fontSize: 12 }}>{v.route}</small>
                      </div>
                    </div>
                    {cashInHand > 0 ? (
                      <Badge kind="warn">Pending Handover</Badge>
                    ) : (
                      <Badge kind="ok">Settled</Badge>
                    )}
                  </div>

                  <div style={{ padding: '8px 0', borderTop: '1px solid var(--bd)', borderBottom: '1px solid var(--bd)', margin: '12px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span className="mu">Sales Rep:</span>
                      <b>{v.rep}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span className="mu">Cash Collected:</span>
                      <span>+{aed(totalCash)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span className="mu">Van Expenses Paid:</span>
                      <span style={{ color: 'var(--dn)', fontWeight: 600 }}>−{aed(totalExp)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span className="mu">Deposited to Vault:</span>
                      <span style={{ color: 'var(--ok)', fontWeight: 500 }}>{aed(handedOver)}</span>
                    </div>
                  </div>

                  <div style={{ margin: '12px 0 16px', textAlign: 'center', padding: '12px', background: 'var(--bg)', borderRadius: 12 }}>
                    <span className="mu" style={{ fontSize: 12, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Net Cash in Hand
                    </span>
                    <b style={{ fontSize: 24, color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)', display: 'block', marginTop: 2 }}>
                      {aed(cashInHand)}
                    </b>
                  </div>
                </div>

                <div>
                  {cashInHand > 0 ? (
                    <Btn
                      primary
                      full
                      onClick={() => confirmCashSettlement(v.id)}
                      style={{ gap: 8, fontSize: 14 }}
                    >
                      <CheckCircle2 size={16} strokeWidth={2.2} /> Confirm Receipt & Settle
                    </Btn>
                  ) : (
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: 'var(--ob)',
                        color: 'var(--ok)',
                        fontSize: 13,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <CheckCircle2 size={16} /> All net cash received & deposited
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Van Expenses & Attached Receipts Audit Hub */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0 }}>Van Expenses & Attached Receipts</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Petty cash disbursements (fuel, parking, maintenance) deducted from van cash.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <Btn small onClick={() => setShowAddExpense((s) => !s)}>
              <Plus size={14} /> Add Van Expense
            </Btn>
            <div style={{ display: 'flex', gap: 4 }}>
              <Btn small primary={expenseFilterVan === 'all'} onClick={() => setExpenseFilterVan('all')}>
                All Vans
              </Btn>
              {vans.map((v) => (
                <Btn
                  key={v.id}
                  small
                  primary={expenseFilterVan === v.id}
                  onClick={() => setExpenseFilterVan(v.id)}
                >
                  {v.name}
                </Btn>
              ))}
            </div>
          </div>
        </div>

        {/* Collapsible Admin Add Expense Form */}
        {showAddExpense && (
          <form
            onSubmit={handleAdminAddExpense}
            style={{
              marginBottom: 16,
              padding: 16,
              background: '#ffffff',
              borderRadius: 12,
              border: '1px solid var(--pr)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b style={{ fontSize: 15 }}>Record Van Route Expense</b>
              <button
                type="button"
                onClick={() => setShowAddExpense(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mu)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="fm" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 12 }}>
              <label>Assign to Van
                <select value={expVanId} onChange={(e) => setExpVanId(Number(e.target.value))}>
                  {vans.map((v) => <option key={v.id} value={v.id}>{v.name} · {v.rep}</option>)}
                </select>
              </label>

              <label>Amount (AED)
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="e.g. 150.00"
                  required
                />
              </label>

              <label>Vendor / Notes
                <input
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  placeholder="e.g. ENOC Petrol Station"
                  required
                />
              </label>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, marginBottom: 4 }}>Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PRESET_CATEGORIES.map((cat) => (
                  <Chip
                    key={cat}
                    on={expCategory === cat && !expIsCustom}
                    onClick={() => {
                      setExpCategory(cat);
                      setExpIsCustom(false);
                      if (cat === 'Fuel / Petrol') setExpReceiptImg(SAMPLE_RECEIPTS.fuel);
                      else if (cat === 'Parking') setExpReceiptImg(SAMPLE_RECEIPTS.parking);
                      else if (cat === 'Vehicle Maintenance') setExpReceiptImg(SAMPLE_RECEIPTS.maintenance);
                    }}
                  >
                    {cat}
                  </Chip>
                ))}
                <Chip on={expIsCustom} onClick={() => setExpIsCustom(true)}>
                  + Custom
                </Chip>
              </div>
            </div>

            {expIsCustom && (
              <div style={{ marginBottom: 12 }}>
                <label>Custom Category Name
                  <input
                    value={expCustomCategory}
                    onChange={(e) => setExpCustomCategory(e.target.value)}
                    placeholder="e.g. Tyre puncture repair"
                    required
                  />
                </label>
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, marginBottom: 4 }}>Bill Photo</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleAdminFileChange}
                />
                <Btn small type="button" onClick={() => fileInputRef.current?.click()}>
                  <Camera size={14} /> Upload Bill Photo
                </Btn>
                <Btn small type="button" onClick={() => setExpReceiptImg(SAMPLE_RECEIPTS.fuel)}>
                  Use Petrol Receipt
                </Btn>
                <Btn small type="button" onClick={() => setExpReceiptImg(SAMPLE_RECEIPTS.parking)}>
                  Use Parking Ticket
                </Btn>
              </div>
              {expReceiptImg && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={expReceiptImg} alt="Preview" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--bd)' }} />
                  <span style={{ fontSize: 12, color: 'var(--ok)', fontWeight: 600 }}>✓ Attached</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Btn primary type="submit">
                <Check size={16} /> Save Van Expense
              </Btn>
              <Btn type="button" onClick={() => setShowAddExpense(false)}>
                Cancel
              </Btn>
            </div>
          </form>
        )}

        <Table
          head={['Ref #', 'Van', 'Salesperson', 'Category', 'Amount', 'Bill Receipt', 'Notes & Vendor', 'Time', 'Status']}
          rows={displayExpenses.map((exp) => ({
            cells: [
              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{exp.id}</span>,
              <b>{exp.vanName}</b>,
              exp.salesperson,
              <Badge>{exp.category}</Badge>,
              <b style={{ color: 'var(--dn)' }}>−{aed(exp.amount)}</b>,
              exp.receiptImage ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    onClick={() => setSelectedReceipt(exp)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      overflow: 'hidden',
                      border: '1px solid var(--bd)',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                    title="Click to zoom receipt"
                  >
                    <img src={exp.receiptImage} alt={exp.category} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <Btn small onClick={() => setSelectedReceipt(exp)}>
                    View Bill
                  </Btn>
                </div>
              ) : (
                <span className="mu" style={{ fontSize: 12 }}>No photo</span>
              ),
              <span>{exp.notes}</span>,
              <span>{exp.date} · {exp.time}</span>,
              <Badge kind={exp.status === 'Approved' ? 'ok' : 'warn'}>{exp.status}</Badge>,
            ],
          }))}
          empty="No expenses recorded for selected van."
        />
      </Card>

      {/* Multi-Van Fleet Sales & End-of-Day Reconciliation Matrix (Strictly Cash & Credit) */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Fleet Revenue & Cash Handover Matrix</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Complete breakdown of cash collections, credit sales, and expense deductions across all vans.
            </p>
          </div>
          <Btn small onClick={() => exportZohoEndOfDaySummaryCsv(vans, orders, expenses)}>
            <Download size={14} /> Export Zoho Summary
          </Btn>
        </div>

        <Table
          head={['Van', 'Route', 'Salesperson', 'Cash Collected', 'Credit Sales', 'Total Sales', 'Expenses Paid', 'Net Cash in Hand', 'Settlement Status']}
          rows={vans.map((v) => {
            const vanOrders = orders.filter((o) => o.van === v.id);
            const cash = vanOrders.filter((o) => o.method === 'Cash').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
            const credit = vanOrders.filter((o) => o.method === 'Credit').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
            const total = v.sales;
            const exp = getVanTotalExpenses(v.id);
            const inHand = getVanCashInHand(v.id);

            return {
              cells: [
                <b>{v.name}</b>,
                v.route,
                v.rep,
                <span style={{ color: 'var(--tx)', fontWeight: 600 }}>+{aed(cash || getVanTotalCashCollected(v.id))}</span>,
                <span style={{ color: '#b45309' }}>{aed(credit)}</span>,
                <b>{aed(total)}</b>,
                <span style={{ color: 'var(--dn)', fontWeight: 600 }}>−{aed(exp)}</span>,
                <b style={{ color: inHand > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(inHand)}</b>,
                inHand > 0 ? <Badge kind="warn">Handover Due</Badge> : <Badge kind="ok">Settled</Badge>,
              ],
            };
          })}
        />
      </Card>

      {/* Settlement Audit History Ledger */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0 }}>Treasury Settlement & Vault Deposit Ledger</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Audit trail of all physical cash handovers received by Admin and credited to the company vault.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Btn
              small
              primary={filterVan === 'all'}
              onClick={() => setFilterVan('all')}
            >
              All Vans
            </Btn>
            {vans.map((v) => (
              <Btn
                key={v.id}
                small
                primary={filterVan === v.id}
                onClick={() => setFilterVan(v.id)}
              >
                {v.name}
              </Btn>
            ))}
          </div>
        </div>

        <Table
          head={['Settlement Ref', 'Van', 'Salesperson', 'Net Amount Received', 'Date & Time', 'Confirmed By', 'Vault Deposit Ref', 'Status']}
          rows={displaySettlements.map((s) => ({
            cells: [
              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{s.id}</span>,
              <b>{s.vanName}</b>,
              s.salesperson,
              <b style={{ color: 'var(--ok)' }}>+{aed(s.amount)}</b>,
              <span>{s.date} · {s.time}</span>,
              <span>{s.confirmedBy}</span>,
              <span className="mu" style={{ fontFamily: 'monospace', fontSize: 12 }}>{s.paymentRef}</span>,
              <Badge kind="ok"><CheckCircle2 size={12} /> {s.status}</Badge>,
            ],
          }))}
          empty="No settlement records found for selected filter."
        />
      </Card>

      {/* Bill Receipt Zoom Modal */}
      <ReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        title={selectedReceipt ? `${selectedReceipt.category} Bill` : ''}
        imageSrc={selectedReceipt?.receiptImage}
        amount={selectedReceipt?.amount}
        category={selectedReceipt?.category}
        notes={selectedReceipt?.notes}
      />
    </AdminShell>
  );
}
