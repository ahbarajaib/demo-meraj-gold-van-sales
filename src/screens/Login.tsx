import { Coins, ShieldCheck, Truck } from 'lucide-react';
import { Card } from '../components/ui';
import { useApp } from '../store';

export function Login() {
  const { go } = useApp();
  return (
    <div className="lw">
      <div style={{ maxWidth: 720, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #f7d95f, #d9a21b)', color: '#14211c', marginBottom: 12, boxShadow: '0 4px 14px rgba(217, 162, 27, 0.25)' }}>
            <Coins size={30} strokeWidth={2.2} />
          </div>
          <h1 style={{ fontSize: 30, letterSpacing: '-0.02em' }}>Meraj Gold</h1>
          <p className="mu">Van Sales &amp; Delivery Management · Dubai, UAE</p>
        </div>
        <div className="g">
          <Card>
            <div className="big" onClick={() => go('a-dash')}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--pl)', color: 'var(--pr)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <ShieldCheck size={28} strokeWidth={2} />
              </div>
              Admin
              <p className="mu" style={{ fontWeight: 400 }}>Fatima Al Mansoori<br />fatima@merajgold.ae</p>
            </div>
          </Card>
          <Card>
            <div className="big" onClick={() => go('s-home')}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--wb)', color: 'var(--wn)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Truck size={28} strokeWidth={2} />
              </div>
              Van Salesperson
              <p className="mu" style={{ fontWeight: 400 }}>Rashid Khan · Van 2<br />rashid@merajgold.ae</p>
            </div>
          </Card>
        </div>
        <p className="mu" style={{ textAlign: 'center', marginTop: 18 }}>Demo prototype · dummy accounts, no sign-in required</p>
      </div>
    </div>
  );
}
