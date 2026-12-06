import { useState } from 'react';
import api, { parseError } from '../api';
import { validate } from '../validators';
import Field from '../components/Field.jsx';

export default function ChangePassword() {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', text: '' });
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validate(values, ['newPassword']);
    if (!values.currentPassword) v.currentPassword = 'Enter your current password';
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      await api.put('/auth/password', values);
      setValues({ currentPassword: '', newPassword: '' });
      setStatus({ type: 'ok', text: 'Password updated' });
    } catch (err) {
      const p = parseError(err);
      setErrors(p.fields);
      setStatus({ type: 'error', text: p.message });
    }
  }

  return (
    <section className="panel narrow">
      <h1>Change password</h1>
      {status.text && <div className={status.type === 'ok' ? 'alert ok' : 'alert'} role="status">{status.text}</div>}
      <form onSubmit={submit} noValidate>
        <Field label="Current password" error={errors.currentPassword}><input type="password" value={values.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" /></Field>
        <Field label="New password" error={errors.newPassword} hint="8–16 characters, one uppercase letter, one special character"><input type="password" value={values.newPassword} onChange={set('newPassword')} autoComplete="new-password" /></Field>
        <button className="btn">Update password</button>
      </form>
    </section>
  );
}
