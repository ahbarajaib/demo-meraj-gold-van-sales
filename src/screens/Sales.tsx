import { useState, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowLeft,
  Boxes,
  Camera,
  Check,
  CheckCircle2,
  FileText,
  Flame,
  Image,
  LogOut,
  Paperclip,
  Plus,
  PlusCircle,
  Printer,
  Receipt,
  ShoppingBag,
  Store,
  Trophy,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { Invoice, OrdersTable } from '../components/Invoice';
import { ReceiptModal } from '../components/ReceiptModal';
import { SalesShell } from '../components/Shell';
import { Badge, Btn, Card, Chip, ProductFilters, ProductImage, SearchBar, Stepper, StockBadge, Table } from '../components/ui';
import { CUSTOMERS, MY_VAN, PRODUCTS, SAMPLE_RECEIPTS } from '../data';
import { useCustomerSearch, useProductFilter } from '../hooks';
import { useApp } from '../store';
import type { Line, VanExpense } from '../types';
import { aed, myLow, totals, vanStock } from '../utils';
import { TransferHistory } from './admin/Transfers';

export function SalesHome() {
  const {
    go,
    setCart,
    setCustomerId,
    getVanCashInHand,
    getVanTotalCashCollected,
    getVanTotalExpenses,
    requestCashHandover,
    expenses,
    addExpense,
    vans,
    toast,
  } = useApp();

  const low = myLow();
  const cashInHand = getVanCashInHand(MY_VAN);
  const totalCash = getVanTotalCashCollected(MY_VAN);
  const myExpenses = expenses.filter((e) => e.vanId === MY_VAN);
  const totalExpenses = getVanTotalExpenses(MY_VAN);

  // Modals & UI States
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showExpensesList, setShowExpensesList] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<VanExpense | null>(null);

  // Expense Form State
  const [category, setCategory] = useState<string>('Fuel / Petrol');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [receiptImg, setReceiptImg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fleet Motivational Leaderboard calculation
  const sortedVans = [...vans].sort((a, b) => b.sales - a.sales);
  const myRank = sortedVans.findIndex((v) => v.id === MY_VAN) + 1;
  const totalFleetSales = vans.reduce((sum, v) => sum + v.sales, 0);
  const fleetDailyTarget = 25000;
  const targetPct = Math.min(100, Math.round((totalFleetSales / fleetDailyTarget) * 100));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = parseFloat(amount);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      toast('Please enter a valid expense amount');
      return;
    }
    const finalCategory = isCustomCategory ? customCategory.trim() : category;
    if (!finalCategory) {
      toast('Please provide an expense category');
      return;
    }

    addExpense({
      vanId: MY_VAN,
      vanName: 'Van 2',
      salesperson: 'Rashid Khan',
      category: finalCategory,
      amount: finalAmount,
      notes: notes.trim() || 'Van route expense',
      receiptImage: receiptImg || undefined,
    });

    // Reset and close
    setShowAddExpense(false);
    setAmount('');
    setNotes('');
    setReceiptImg('');
    setIsCustomCategory(false);
    setCustomCategory('');
  };

  const tiles: [LucideIcon, string, () => void][] = [
    [PlusCircle, 'Start New Order', () => { setCustomerId(null); setCart([]); go('s-customers'); }],
    [Store, 'Customers', () => go('s-customers')],
    [Boxes, 'Van Stock', () => go('s-stock')],
    [ShoppingBag, 'Product Catalogue', () => go('s-catalogue')],
    [Receipt, 'Orders / Invoices', () => go('s-orders')],
    [ArrowDownToLine, 'Receive Stock', () => go('s-receive')],
  ];

  const PRESET_CATEGORIES = [
    'Fuel / Petrol',
    'Parking',
    'Salik / Toll',
    'Vehicle Maintenance',
    'Food & Refreshments',
  ];

  return (
    <SalesShell title="Van Sales Home">
      {/* Shift Active & 14h Auto-logout notice */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: 'var(--mu)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle2 size={13} style={{ color: 'var(--ok)' }} /> Shift active: <b>Van 2 (Rashid Khan)</b>
        </span>
        <Badge kind="ok">Shift auto-lock: 14h</Badge>
      </div>

      {low.length > 0 && (
        <Card style={{ background: 'var(--wb)', color: 'var(--wn)', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            <span>
              <b>{low.length} items running low:</b> {low.slice(0, 3).map((r) => `${r.product.name} ${r.product.variants[r.vi].size}`).join(', ')}
            </span>
          </div>
        </Card>
      )}

      {/* Salesperson Daily Cash Drawer & Expenses Hub */}
      <Card style={{ marginBottom: 16, border: cashInHand > 0 ? '1px solid #fed7aa' : '1px solid var(--bd)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: cashInHand > 0 ? 'var(--pl)' : 'var(--ob)',
                color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Wallet size={22} strokeWidth={2} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <b style={{ fontSize: 16 }}>Van Cash Drawer</b>
                {cashInHand > 0 ? <Badge kind="warn">Handover Due</Badge> : <Badge kind="ok">Settled</Badge>}
              </div>
              <p className="mu" style={{ margin: '2px 0 0', fontSize: 13 }}>
                Physical cash collected minus van expenses (fuel, parking)
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="mu" style={{ fontSize: 12, display: 'block' }}>Net Cash in Hand</span>
            <b style={{ fontSize: 24, color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(cashInHand)}</b>
          </div>
        </div>

        {/* Breakdown bar: Cash Collected - Expenses = Net Cash */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, margin: '14px 0', padding: '12px', background: 'var(--bg)', borderRadius: 12 }}>
          <div>
            <span className="mu" style={{ fontSize: 11, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Cash Collected</span>
            <b style={{ fontSize: 15, color: 'var(--tx)' }}>+{aed(totalCash)}</b>
          </div>
          <div>
            <span className="mu" style={{ fontSize: 11, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Van Expenses Paid</span>
            <b style={{ fontSize: 15, color: 'var(--dn)' }}>−{aed(totalExpenses)}</b>
            <small style={{ display: 'block', color: 'var(--mu)', fontSize: 11 }}>({myExpenses.length} bills attached)</small>
          </div>
          <div>
            <span className="mu" style={{ fontSize: 11, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Net Handover Due</span>
            <b style={{ fontSize: 15, color: cashInHand > 0 ? 'var(--pr)' : 'var(--ok)' }}>{aed(cashInHand)}</b>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--bd)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Btn small onClick={() => setShowAddExpense((s) => !s)}>
              <Plus size={14} strokeWidth={2.2} /> Log Van Expense
            </Btn>
            {myExpenses.length > 0 && (
              <Btn small onClick={() => setShowExpensesList((s) => !s)}>
                <FileText size={14} strokeWidth={2.2} /> {showExpensesList ? 'Hide Receipts' : `View Receipts (${myExpenses.length})`}
              </Btn>
            )}
          </div>

          {cashInHand > 0 ? (
            <Btn primary small onClick={() => requestCashHandover(MY_VAN)}>
              <ArrowDownLeft size={15} strokeWidth={2.2} /> Hand Over Net Cash & Bills
            </Btn>
          ) : (
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ok)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={15} /> All cash & bills settled with Admin
            </span>
          )}
        </div>

        {/* Collapsible Expense History List */}
        {showExpensesList && myExpenses.length > 0 && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px dashed var(--bd)' }}>
            <b style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>Today's Recorded Expenses & Attached Bills:</b>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {myExpenses.map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: '#ffffff',
                    border: '1px solid var(--bd)',
                    borderRadius: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {exp.receiptImage ? (
                      <div
                        onClick={() => setSelectedReceipt(exp)}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          overflow: 'hidden',
                          border: '1px solid var(--bd)',
                          cursor: 'pointer',
                          display: 'grid',
                          placeItems: 'center',
                          background: '#f1f5f9',
                          flexShrink: 0,
                        }}
                        title="Click to zoom receipt"
                      >
                        <img src={exp.receiptImage} alt={exp.category} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: 'var(--pl)',
                          color: 'var(--pr)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Receipt size={18} />
                      </div>
                    )}
                    <div>
                      <b style={{ fontSize: 13, display: 'block' }}>{exp.category}</b>
                      <small className="mu" style={{ fontSize: 11 }}>{exp.notes} · {exp.time}</small>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <b style={{ fontSize: 14, color: 'var(--dn)' }}>−{aed(exp.amount)}</b>
                    {exp.receiptImage && (
                      <Btn small onClick={() => setSelectedReceipt(exp)}>
                        View Bill
                      </Btn>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible Add Expense Form */}
        {showAddExpense && (
          <form
            onSubmit={handleSaveExpense}
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid var(--bd)',
              background: '#ffffff',
              padding: 16,
              borderRadius: 12,
              border: '1px solid var(--pr)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <b style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Receipt size={17} style={{ color: 'var(--pr)' }} /> Add Van Expense (Fuel, Parking, Toll)
              </b>
              <button
                type="button"
                onClick={() => setShowAddExpense(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mu)' }}
              >
                <X size={16} />
              </button>
            </div>

            <p className="mu" style={{ margin: '0 0 8px', fontSize: 12 }}>
              Amount will be deducted automatically from physical cash in hand.
            </p>

            {/* Category selection */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, marginBottom: 4 }}>Expense Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PRESET_CATEGORIES.map((cat) => (
                  <Chip
                    key={cat}
                    on={category === cat && !isCustomCategory}
                    onClick={() => {
                      setCategory(cat);
                      setIsCustomCategory(false);
                      if (cat === 'Fuel / Petrol') setReceiptImg(SAMPLE_RECEIPTS.fuel);
                      else if (cat === 'Parking') setReceiptImg(SAMPLE_RECEIPTS.parking);
                      else if (cat === 'Vehicle Maintenance') setReceiptImg(SAMPLE_RECEIPTS.maintenance);
                    }}
                  >
                    {cat}
                  </Chip>
                ))}
                <Chip
                  on={isCustomCategory}
                  onClick={() => setIsCustomCategory(true)}
                >
                  + Add Custom Category
                </Chip>
              </div>
            </div>

            {isCustomCategory && (
              <div style={{ marginBottom: 12 }}>
                <label>Custom Category Name
                  <input
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g. Weighbridge Fee, Puncture Repair"
                    required
                  />
                </label>
              </div>
            )}

            <div className="fm" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 12 }}>
              <label>Amount Paid (AED)
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 120.00"
                  required
                />
              </label>

              <label>Description / Vendor
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. ENOC Al Khail Rd / RTA 318C"
                  required
                />
              </label>
            </div>

            {/* Bill / Receipt Attachment */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, marginBottom: 4 }}>Bill / Receipt Photo</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <Btn
                  small
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={14} /> Snap / Upload Bill
                </Btn>

                <Btn
                  small
                  type="button"
                  onClick={() => setReceiptImg(SAMPLE_RECEIPTS.fuel)}
                >
                  Use Sample Petrol Receipt
                </Btn>

                <Btn
                  small
                  type="button"
                  onClick={() => setReceiptImg(SAMPLE_RECEIPTS.parking)}
                >
                  Use Sample Parking Ticket
                </Btn>
              </div>

              {receiptImg && (
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={receiptImg}
                    alt="Receipt preview"
                    style={{
                      width: 50,
                      height: 50,
                      objectFit: 'cover',
                      borderRadius: 8,
                      border: '1px solid var(--bd)',
                    }}
                  />
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ok)', display: 'block' }}>
                      ✓ Bill image attached
                    </span>
                    <button
                      type="button"
                      onClick={() => setReceiptImg('')}
                      style={{ background: 'none', border: 'none', color: 'var(--dn)', fontSize: 11, cursor: 'pointer', padding: 0 }}
                    >
                      Remove photo
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Btn primary type="submit">
                <Check size={16} /> Save Expense & Deduct Cash
              </Btn>
              <Btn type="button" onClick={() => setShowAddExpense(false)}>
                Cancel
              </Btn>
            </div>
          </form>
        )}
      </Card>

      {/* Salesperson Motivation: Today's Fleet Sales Leaderboard */}
      <Card style={{ marginBottom: 16, background: 'linear-gradient(135deg, #ffffff 0%, #fdfbf7 100%)', border: '1px solid #ebd9b8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--gold-bg)', color: 'var(--gold)', display: 'grid', placeItems: 'center' }}>
              <Trophy size={18} strokeWidth={2.2} />
            </div>
            <div>
              <b style={{ fontSize: 15, display: 'block' }}>Today’s Fleet Sales Leaderboard</b>
              <small className="mu" style={{ fontSize: 11 }}>Live sales race across all vans</small>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: myRank === 1 ? 'var(--ok)' : 'var(--pr)' }}>
              {myRank === 1 ? '🥇 #1 in Fleet Today' : `#${myRank} of ${vans.length} Vans`}
            </span>
          </div>
        </div>

        {/* Motivational Banner */}
        <div style={{ padding: '8px 12px', background: myRank === 1 ? 'var(--ob)' : 'var(--gold-bg)', borderRadius: 10, color: myRank === 1 ? 'var(--ok)' : 'var(--gold)', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Flame size={16} />
          <span>
            {myRank === 1
              ? 'You are leading the fleet today! Outstanding performance!'
              : `Keep going! Only AED ${aed(sortedVans[0].sales - (vans.find(v => v.id === MY_VAN)?.sales || 0))} to take the #1 spot!`}
          </span>
        </div>

        {/* Van Leaderboard List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {sortedVans.map((v, idx) => {
            const isMe = v.id === MY_VAN;
            const rankMedal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            return (
              <div
                key={v.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: isMe ? 'var(--pl)' : '#ffffff',
                  border: isMe ? '1px solid var(--pr)' : '1px solid var(--bd)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 15, width: 24, textAlign: 'center' }}>{rankMedal}</span>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: isMe ? 700 : 600 }}>
                      {v.name} · {v.rep} {isMe && <Badge kind="dn">You</Badge>}
                    </span>
                    <small className="mu" style={{ display: 'block', fontSize: 11 }}>{v.route}</small>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <b style={{ fontSize: 14, color: isMe ? 'var(--pr)' : 'var(--tx)' }}>{aed(v.sales)}</b>
                </div>
              </div>
            );
          })}
        </div>

        {/* Fleet Target Progress Bar */}
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--bd)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
            <span className="mu">Daily Fleet Goal ({aed(fleetDailyTarget)})</span>
            <b>{aed(totalFleetSales)} ({targetPct}%)</b>
          </div>
          <div style={{ height: 8, background: 'var(--bd)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${targetPct}%`, background: 'var(--pr)', borderRadius: 99 }} />
          </div>
        </div>
      </Card>

      {/* Navigation Quick Action Tiles */}
      <div className="g">
        {tiles.map(([Icon, label, onClick]) => (
          <Card key={label}>
            <div className="big" onClick={onClick}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Icon size={24} strokeWidth={2} />
              </div>
              {label}
            </div>
          </Card>
        ))}
      </div>

      <p style={{ textAlign: 'center' }}>
        <a className="mu" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => go('login')}>
          <LogOut size={14} strokeWidth={2} /> Switch role
        </a>
      </p>

      {/* Receipt Image Lightbox Modal */}
      <ReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        title={selectedReceipt ? `${selectedReceipt.category} Bill` : ''}
        imageSrc={selectedReceipt?.receiptImage}
        amount={selectedReceipt?.amount}
        category={selectedReceipt?.category}
        notes={selectedReceipt?.notes}
      />
    </SalesShell>
  );
}

export function SalesCustomers() {
  const { go, setCustomerId } = useApp();
  const s = useCustomerSearch();
  return (
    <SalesShell title="Select customer">
      <SearchBar value={s.q} onChange={s.setQ} placeholder="Search customers…" />
      {s.list.length === 0 ? <p className="mu">No customers found.</p> : (
        <div className="g3">
          {s.list.map((c) => (
            <div
              key={c.id}
              className="cd cc"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 18px',
                minHeight: 120,
              }}
              onClick={() => { setCustomerId(c.id); go('s-catalogue'); }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Store size={18} strokeWidth={2} />
                  </div>
                  <b style={{ fontSize: 16, lineHeight: 1.3 }}>{c.name}</b>
                </div>
                <p className="mu" style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 400 }}>{c.area} · {c.type}</p>
              </div>
              <div>
                {c.balance ? <Badge kind="warn">Outstanding {aed(c.balance)}</Badge> : <Badge kind="ok">No balance</Badge>}
              </div>
            </div>
          ))}
        </div>
      )}
    </SalesShell>
  );
}

export function SalesCatalogue() {
  const { go } = useApp();
  const f = useProductFilter();
  return (
    <SalesShell title="Product Catalogue">
      <ProductFilters {...f} />
      {f.list.length === 0 ? <p className="mu">No products found.</p> : (
        <div className="g3">
          {f.list.map((p) => (
            <div key={p.id} className="cd pc" onClick={() => go('s-product', p.id)}>
              <ProductImage product={p} size={84} />
              <div className="t">
                <b>{p.name}</b><p className="mu">{p.brand} · {p.variants.length} sizes</p>
                <b style={{ color: 'var(--pr)' }}>from {aed(Math.min(...p.variants.map((v) => v.price)))}</b>
              </div>
            </div>
          ))}
        </div>
      )}
    </SalesShell>
  );
}

export function SalesProduct() {
  const { route, go, cart, setCart, toast } = useApp();
  const p = PRODUCTS[route.id ?? 0];
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const v = p.variants[sel];
  const stock = vanStock(MY_VAN).find((r) => r.product.id === p.id && r.vi === sel)!.qty;
  const add = () => {
    const next = cart.map((l) => [...l] as Line);
    const hit = next.find((l) => l[0] === p.id && l[1] === sel);
    if (hit) hit[2] += qty; else next.push([p.id, sel, qty]);
    setCart(next);
    toast(`Added: ${p.name} — ${v.size}`);
    go('s-catalogue');
  };
  return (
    <SalesShell title={p.name} actions={<Btn onClick={() => go('s-catalogue')}><ArrowLeft size={15} strokeWidth={2.2} /> Catalogue</Btn>}>
      <div className="g2">
        <Card><ProductImage product={p} size={170} /><p>{p.description}</p></Card>
        <Card>
          <h2>Choose variant</h2>
          {p.variants.map((x, i) => {
            const q = vanStock(MY_VAN).find((r) => r.product.id === p.id && r.vi === i)!.qty;
            return (
              <Chip large key={x.size} on={sel === i} onClick={() => { setSel(i); setQty(1); }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {x.size}
                  {q <= 10 && <AlertCircle size={13} strokeWidth={2.5} style={{ color: 'var(--wn)' }} />}
                </span>
              </Chip>
            );
          })}
          <p style={{ fontSize: 21, margin: '12px 0 2px' }}><b>{p.name} — {v.size}</b></p>
          <b style={{ fontSize: 26, color: 'var(--pr)' }}>{aed(v.price)}</b>
          <p><StockBadge qty={stock} /> <span className="mu">on Van 2 · excl. 5% VAT</span></p>
          <Stepper value={qty} max={Math.max(stock, 1)} onChange={setQty} />
          <div style={{ marginTop: 16 }}><Btn primary full onClick={add}>Add to cart · {aed(v.price * qty)}</Btn></div>
        </Card>
      </div>
    </SalesShell>
  );
}

const METHODS = ['Cash', 'Credit'];

export function SalesCart() {
  const { go, cart, setCart, customerId, setCustomerId, placeOrder, toast } = useApp();
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const t = totals(cart, discount);
  const setQty = (i: number, q: number) => setCart(cart.map((l, j) => (j === i ? ([l[0], l[1], q] as Line) : l)));
  const confirm = () => { if (customerId === null) return toast('Please select a customer first'); placeOrder({ method, discount, notes }); };

  if (cart.length === 0) {
    return (
      <SalesShell title="Cart & Order">
        <Card style={{ textAlign: 'center', padding: 40 }}><h2>Your cart is empty</h2><p className="mu">Browse the catalogue to add products.</p><Btn primary onClick={() => go('s-catalogue')}>Open catalogue</Btn></Card>
      </SalesShell>
    );
  }
  return (
    <SalesShell title="Cart & Order">
      <div className="g2">
        <div>
          {cart.map(([pi, vi, q], i) => {
            const p = PRODUCTS[pi], v = p.variants[vi];
            return (
              <Card key={pi + '-' + vi} style={{ marginBottom: 10 }}>
                <div className="hs">
                  <div style={{ width: 70 }}><ProductImage product={p} size={34} /></div>
                  <div style={{ flex: 1, minWidth: 150 }}><b>{p.name} — {v.size}</b><br /><span className="mu">{aed(v.price)} each</span></div>
                  <Stepper value={q} max={Math.max(v.stock, 1)} onChange={(n) => setQty(i, n)} />
                  <b style={{ minWidth: 90, textAlign: 'right' }}>{aed(v.price * q)}</b>
                  <Btn small onClick={() => setCart(cart.filter((_, j) => j !== i))}><X size={15} strokeWidth={2.2} /></Btn>
                </div>
              </Card>
            );
          })}
        </div>
        <Card>
          <label>Customer
            <select value={customerId ?? ''} onChange={(e) => setCustomerId(e.target.value === '' ? null : Number(e.target.value))}>
              <option value="">Select customer…</option>
              {CUSTOMERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <p className="mu" style={{ margin: '12px 0 4px' }}>Discount</p>
          {[0, 2, 5, 10].map((d) => <Chip key={d} on={discount === d} onClick={() => setDiscount(d)}>{d}%</Chip>)}
          <p className="mu" style={{ margin: '6px 0 4px' }}>Payment method</p>
          {METHODS.map((m) => <Chip key={m} on={method === m} onClick={() => setMethod(m)}>{m}</Chip>)}
          <label>Order notes<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          <p style={{ lineHeight: 1.9, margin: '12px 0' }}>
            Subtotal <b style={{ float: 'right' }}>{aed(t.subtotal)}</b><br />
            Discount <b style={{ float: 'right' }}>− {aed(t.discount)}</b><br />
            VAT 5% <b style={{ float: 'right' }}>{aed(t.vat)}</b><br />
            <span style={{ fontSize: 20 }}>Total <b style={{ float: 'right', color: 'var(--pr)' }}>{aed(t.total)}</b></span>
          </p>
          <Btn primary full onClick={confirm}>Confirm Order</Btn>
        </Card>
      </div>
    </SalesShell>
  );
}

export function SalesInvoice() {
  const { route, go, orders, markPrinted, setCustomerId } = useApp();
  const i = route.id ?? 0;
  return (
    <SalesShell title="Tax Invoice">
      <div className="hs no" style={{ justifyContent: 'center', margin: '16px 0' }}>
        <Btn onClick={() => { setCustomerId(null); go('s-customers'); }}><Plus size={15} strokeWidth={2.2} /> New order</Btn>
        <Btn onClick={() => go('s-orders')}>Orders</Btn>
        <Btn primary onClick={() => { markPrinted(i); window.print(); }}><Printer size={15} strokeWidth={2.2} /> Print invoice</Btn>
      </div>
      <Invoice order={orders[i]} />
    </SalesShell>
  );
}

export function SalesOrders() {
  const { go, orders } = useApp();
  return (
    <SalesShell title="Orders / Invoices">
      <Card><OrdersTable orders={orders.filter((o) => o.van === MY_VAN)} onOpen={(o) => go('s-invoice', orders.indexOf(o))} empty="No orders today." /></Card>
    </SalesShell>
  );
}

export function SalesStock() {
  return (
    <SalesShell title="Van Stock">
      <Card>
        <Table head={['', 'Product', 'Variant', 'Available']} rows={vanStock(MY_VAN).map((r) => ({
          cells: [<div className="th" style={{ width: 34 }}><ProductImage product={r.product} size={16} /></div>, r.product.name, r.product.variants[r.vi].size, <StockBadge qty={r.qty} />],
        }))} />
      </Card>
    </SalesShell>
  );
}

export function SalesReceive() {
  const { go } = useApp();
  return (
    <SalesShell title="Receive Stock" actions={<Btn onClick={() => go('s-home')}><ArrowLeft size={15} strokeWidth={2.2} /> Home</Btn>}>
      <TransferHistory van={MY_VAN} />
    </SalesShell>
  );
}
