import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Download,
  FileCheck,
  History,
  ShieldCheck,
  TrendingUp,
  Truck,
  Wallet,
} from 'lucide-react';
import { AdminShell } from '../../components/Shell';
import { Badge, Btn, Card, Table } from '../../components/ui';
import { CUSTOMERS } from '../../data';
import { useApp } from '../../store';
import { aed, totals } from '../../utils';

export function Payments() {
  const { vans, settlements, mainAccountBalance, getVanCashInHand, getVanTotalCashCollected, confirmCashSettlement, orders, toast } = useApp();
  const [filterVan, setFilterVan] = useState<number | 'all'>('all');

  // Master Treasury Aggregations
  const totalFloatingCash = vans.reduce((sum, v) => sum + getVanCashInHand(v.id), 0);
  const totalTodaySales = vans.reduce((sum, v) => sum + v.sales, 0);
  const totalReceivables = CUSTOMERS.reduce((sum, c) => sum + c.balance, 0);

  // Filtered settlements
  const displaySettlements = filterVan === 'all'
    ? settlements
    : settlements.filter((s) => s.vanId === filterVan);

  return (
    <AdminShell
      title="Payments & Treasury"
      subtitle="Multi-van cash settlements, company treasury & live bank deposits"
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn small onClick={() => toast('Treasury ledger exported to CSV successfully.')}>
            <Download size={14} strokeWidth={2.2} /> Export Ledger
          </Btn>
        </div>
      }
    >
      {/* Primary KPI Row: Main Business Account & Floating Cash */}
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
              <Building2 size={16} style={{ color: 'var(--gold)' }} /> Main Business Account
            </span>
            <Badge kind="gold">Emirates NBD</Badge>
          </div>
          <b style={{ display: 'block', fontSize: 28, letterSpacing: '-0.02em', color: 'var(--tx)', margin: '4px 0' }}>
            {aed(mainAccountBalance)}
          </b>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <span className="mu" style={{ fontSize: 12 }}>IBAN: AE29 0331 8290 0019 4410</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ok)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={14} /> Reconciled
            </span>
          </div>
        </div>

        <div className="cd kp">
          <span>Floating Cash in Vans</span>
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
          <span>Today’s Combined Sales</span>
          <b>{aed(totalTodaySales)}</b>
          <span className="mu">Across all {vans.length} active vans</span>
        </div>

        <div className="cd kp">
          <span>Outstanding Receivables</span>
          <b style={{ color: '#b45309' }}>{aed(totalReceivables)}</b>
          <span className="mu">Customer credit terms (30-45d)</span>
        </div>
      </div>

      {/* Van Cash Settlement Drawer Hub */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Van Cash Settlement Hub</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Verify physical cash collected by sales reps and settle into the Main Business Account.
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
                      <span className="mu">Total Cash Collected:</span>
                      <span>{aed(totalCash)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span className="mu">Deposited to Main Account:</span>
                      <span style={{ color: 'var(--ok)', fontWeight: 500 }}>{aed(handedOver)}</span>
                    </div>
                  </div>

                  <div style={{ margin: '12px 0 16px', textAlign: 'center', padding: '12px', background: 'var(--bg)', borderRadius: 12 }}>
                    <span className="mu" style={{ fontSize: 12, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Current Cash in Van Drawer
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
                      <CheckCircle2 size={16} /> All cash deposited to Main Account
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Multi-Van Sales & Payment Methods Matrix */}
      <Card style={{ marginBottom: 20 }}>
        <h2>Combined Fleet Revenue & Payment Channels</h2>
        <Table
          head={['Van', 'Route', 'Salesperson', 'Cash Sales', 'Card / Bank', 'Credit Sales', 'Total Revenue', 'Van Drawer', 'Status']}
          rows={vans.map((v) => {
            const vanOrders = orders.filter((o) => o.van === v.id);
            const cash = vanOrders.filter((o) => o.method === 'Cash').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
            const cardBank = vanOrders.filter((o) => o.method === 'Card' || o.method === 'Bank Transfer').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
            const credit = vanOrders.filter((o) => o.method === 'Credit').reduce((s, o) => s + totals(o.items, o.discount).total, 0);
            const total = v.sales;
            const inHand = getVanCashInHand(v.id);

            return {
              cells: [
                <b>{v.name}</b>,
                v.route,
                v.rep,
                aed(cash || getVanTotalCashCollected(v.id)),
                aed(cardBank),
                aed(credit),
                <b>{aed(total)}</b>,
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
            <h2 style={{ margin: 0 }}>Treasury Settlement & Handover Ledger</h2>
            <p className="mu" style={{ margin: 0, fontSize: 13 }}>
              Audit trail of all cash handovers deposited from vans into the Main Business Account.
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
          head={['Settlement Ref', 'Van', 'Salesperson', 'Amount Deposited', 'Date & Time', 'Confirmed By', 'Main Account Ref', 'Status']}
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
    </AdminShell>
  );
}
