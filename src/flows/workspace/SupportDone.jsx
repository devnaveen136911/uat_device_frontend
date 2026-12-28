import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import '../../components/forms.css';

export default function SupportDone() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id');
  return (
    <>
      <AppBar title="Ticket raised" showActions={false} />
      <main className="screen-scroll with-sticky-cta">
        <div className="flow-body">
          <div className="success-hero">
            <span className="success-hero__icon"><CheckCircle2 size={36} /></span>
            <h2>Ticket submitted</h2>
            <p>We will reply here and send you a notification.</p>
          </div>
          <div className="code-box">{id}</div>
          <button type="button" className="btn-outline" onClick={() => navigate('/home', { replace: true })}>Back to Home</button>
        </div>
      </main>
      <StickyCta label="View ticket" onClick={() => navigate(`/support/${id}`, { replace: true })} />
    </>
  );
}
