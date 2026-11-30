import { ShieldCheck, Truck } from 'lucide-react';
import { MerajLogoBadge } from '../components/MerajLogo';
import { Card } from '../components/ui';
import { useApp } from '../store';

export function Login() {
  const { go } = useApp();
  return (
    <div className="lw">
      <div style={{ maxWidth: 720, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', marginBottom: 12, filter: 'drop-shadow(0 6px 16px rgba(217,37,44,0.25))' }}>
            <MerajLogoBadge size={54} />
          </div>
          <h1 style={{ fontSize: 32, letterSpacing: '-0.02em', color: 'var(--tx)' }}>Meraj Gold</h1>
          <div style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 3 }}>
            The Golden Touch of Nature
          </div>
          <p className="mu" style={{ marginTop: 6, fontSize: 13 }}>Van Sales &amp; Delivery Management · Dubai, UAE</p>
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
              <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--gold-bg)', color: 'var(--gold)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Truck size={28} strokeWidth={2} />
              </div>
              Van Salesperson
              <p className="mu" style={{ fontWeight: 400 }}>Rashid Khan · Van 2<br />rashid@merajgold.ae</p>
            </div>
          </Card>
        </div>
        <p className="mu" style={{ textAlign: 'center', marginTop: 22 }}>Demo prototype · dummy accounts, no sign-in required</p>
      </div>
    </div>
  );
}
