import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../AuthContext.jsx';
import { parseError } from '../api';
import Field from '../components/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(values.email, values.password);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(parseError(err).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Log in</h1>
        <p className="muted">Customers, store owners and administrators all sign in here.</p>
        {error && <div className="alert" role="alert">{error}</div>}
        <Field label="Email"><input type="email" value={values.email} onChange={set('email')} autoComplete="email" required /></Field>
        <Field label="Password"><input type="password" value={values.password} onChange={set('password')} autoComplete="current-password" required /></Field>
        <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="switch">New here? <Link to="/signup">Create an account</Link></p>
      </form>
    </div>
  );
}
