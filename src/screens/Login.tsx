import { Card } from '../components/ui';
import { useApp } from '../store';

export function Login() {
  const { go } = useApp();
  return (
    <div className="lw">
      <div style={{ maxWidth: 720, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <h1 style={{ fontSize: 32 }}>🛒 Al Safa Foods</h1>
          <p className="mu">Van Sales &amp; Delivery Management · Dubai, UAE</p>
        </div>
        <div className="g">
          <Card><div className="big" onClick={() => go('a-dash')}><span>🧑‍💼</span>Admin<p className="mu" style={{ fontWeight: 400 }}>Fatima Al Mansoori<br />fatima@alsafafoods.ae</p></div></Card>
          <Card><div className="big" onClick={() => go('s-home')}><span>🚚</span>Van Salesperson<p className="mu" style={{ fontWeight: 400 }}>Rashid Khan · Van 2<br />rashid@alsafafoods.ae</p></div></Card>
        </div>
        <p className="mu" style={{ textAlign: 'center', marginTop: 18 }}>Demo prototype · dummy accounts, no sign-in required</p>
      </div>
    </div>
  );
}
