import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../AuthContext.jsx';
import { parseError } from '../api';
import { validate } from '../validators';
import Field from '../components/Field.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validate(values, ['name', 'email', 'address', 'password']);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError('');
    try {
      const user = await signup(values);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      const p = parseError(err);
      setError(p.message);
      setErrors(p.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card wide" onSubmit={submit} noValidate>
        <h1>Create your account</h1>
        {error && <div className="alert" role="alert">{error}</div>}
        <Field label="Full name" error={errors.name} hint="20–60 characters"><input value={values.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label="Email" error={errors.email}><input type="email" value={values.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Address" error={errors.address} hint="Up to 400 characters"><textarea rows="3" value={values.address} onChange={set('address')} autoComplete="street-address" /></Field>
        <Field label="Password" error={errors.password} hint="8–16 characters, one uppercase letter, one special character"><input type="password" value={values.password} onChange={set('password')} autoComplete="new-password" /></Field>
        <button className="btn" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="switch">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
