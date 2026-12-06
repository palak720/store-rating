import { useEffect, useState } from 'react';
import api, { parseError } from '../api';
import { rules, validate } from '../validators';
import DataTable, { nextSort } from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';
import { RatingValue } from '../components/Stars.jsx';
import useSortedFetch from '../components/useSortedFetch.js';

const TABS = [['overview', 'Overview'], ['users', 'Users'], ['stores', 'Stores'], ['add', 'Add new']];
const ROLE_LABEL = { ADMIN: 'Administrator', USER: 'Normal user', OWNER: 'Store owner' };

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  return (
    <section className="panel">
      <h1>Administration</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'tab on' : 'tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'users' && <Users />}
      {tab === 'stores' && <Stores />}
      {tab === 'add' && <AddForms />}
    </section>
  );
}

function Overview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setStats(r.data)); }, []);
  if (!stats) return <p className="muted">Loading…</p>;
  return (
    <div className="stat-row">
      <div className="stat"><span className="stat-num">{stats.totalUsers}</span><span>Users</span></div>
      <div className="stat"><span className="stat-num">{stats.totalStores}</span><span>Stores</span></div>
      <div className="stat"><span className="stat-num">{stats.totalRatings}</span><span>Ratings submitted</span></div>
    </div>
  );
}

function Users() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [selected, setSelected] = useState(null);
  const { rows, loading, error, sort, setSort } = useSortedFetch('/admin/users', filters, { sortBy: 'name', order: 'asc' });
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  async function open(user) {
    const { data } = await api.get(`/admin/users/${user.id}`);
    setSelected(data);
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (r) => ROLE_LABEL[r.role] },
  ];

  return (
    <>
      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={setF('name')} aria-label="Filter by name" />
        <input placeholder="Filter by email" value={filters.email} onChange={setF('email')} aria-label="Filter by email" />
        <input placeholder="Filter by address" value={filters.address} onChange={setF('address')} aria-label="Filter by address" />
        <select value={filters.role} onChange={setF('role')} aria-label="Filter by role">
          <option value="">All roles</option>
          {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      {error && <div className="alert" role="alert">{error}</div>}
      <DataTable columns={columns} rows={rows} sort={sort} onSort={(k) => setSort(nextSort(sort, k))} onRowClick={open} empty={loading ? 'Loading users…' : 'No users match these filters.'} />
      {selected && (
        <aside className="detail" aria-label="User details">
          <button className="btn btn-quiet close" onClick={() => setSelected(null)}>Close</button>
          <h2>{selected.name}</h2>
          <dl>
            <dt>Email</dt><dd>{selected.email}</dd>
            <dt>Address</dt><dd>{selected.address}</dd>
            <dt>Role</dt><dd>{ROLE_LABEL[selected.role]}</dd>
            {selected.role === 'OWNER' && (
              <>
                <dt>Store</dt><dd>{selected.store?.storeName || 'No store assigned'}</dd>
                <dt>Store rating</dt><dd><RatingValue value={selected.rating} /></dd>
              </>
            )}
          </dl>
        </aside>
      )}
    </>
  );
}

function Stores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const { rows, loading, error, sort, setSort } = useSortedFetch('/admin/stores', filters, { sortBy: 'name', order: 'asc' });
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'rating', label: 'Rating', render: (r) => <RatingValue value={r.rating} /> },
  ];
  return (
    <>
      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={setF('name')} aria-label="Filter by name" />
        <input placeholder="Filter by email" value={filters.email} onChange={setF('email')} aria-label="Filter by email" />
        <input placeholder="Filter by address" value={filters.address} onChange={setF('address')} aria-label="Filter by address" />
      </div>
      {error && <div className="alert" role="alert">{error}</div>}
      <DataTable columns={columns} rows={rows} sort={sort} onSort={(k) => setSort(nextSort(sort, k))} empty={loading ? 'Loading stores…' : 'No stores match these filters.'} />
    </>
  );
}

function AddForms() {
  const [owners, setOwners] = useState([]);
  const loadOwners = () => api.get('/admin/users', { params: { role: 'OWNER', sortBy: 'name' } }).then((r) => setOwners(r.data));
  useEffect(() => { loadOwners(); }, []);

  return (
    <div className="two-col">
      <AddUser onCreated={loadOwners} />
      <AddStore owners={owners} />
    </div>
  );
}

function useAddForm(initial, check, endpoint, successText) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', text: '' });
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  async function submit(e, after) {
    e.preventDefault();
    const v = check(values);
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      await api.post(endpoint, values);
      setValues(initial);
      setStatus({ type: 'ok', text: successText });
      after?.();
    } catch (err) {
      const p = parseError(err);
      setErrors(p.fields);
      setStatus({ type: 'error', text: p.message });
    }
  }
  return { values, errors, status, set, submit };
}

function AddUser({ onCreated }) {
  const f = useAddForm({ name: '', email: '', address: '', password: '', role: 'USER' }, (v) => validate(v, ['name', 'email', 'address', 'password']), '/admin/users', 'User added');
  return (
    <form onSubmit={(e) => f.submit(e, onCreated)} noValidate>
      <h2>Add a user</h2>
      {f.status.text && <div className={f.status.type === 'ok' ? 'alert ok' : 'alert'} role="status">{f.status.text}</div>}
      <Field label="Full name" error={f.errors.name} hint="20–60 characters"><input value={f.values.name} onChange={f.set('name')} /></Field>
      <Field label="Email" error={f.errors.email}><input type="email" value={f.values.email} onChange={f.set('email')} /></Field>
      <Field label="Address" error={f.errors.address}><textarea rows="2" value={f.values.address} onChange={f.set('address')} /></Field>
      <Field label="Password" error={f.errors.password} hint="8–16 characters, one uppercase letter, one special character"><input type="password" value={f.values.password} onChange={f.set('password')} autoComplete="new-password" /></Field>
      <Field label="Role">
        <select value={f.values.role} onChange={f.set('role')}>
          {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <button className="btn">Add user</button>
    </form>
  );
}

function AddStore({ owners }) {
  const f = useAddForm(
    { name: '', email: '', address: '', ownerId: '' },
    (v) => {
      const errors = validate(v, ['email', 'address']);
      const nameError = rules.storeName(v.name);
      if (nameError) errors.name = nameError;
      return errors;
    },
    '/admin/stores',
    'Store added'
  );
  return (
    <form onSubmit={f.submit} noValidate>
      <h2>Add a store</h2>
      {f.status.text && <div className={f.status.type === 'ok' ? 'alert ok' : 'alert'} role="status">{f.status.text}</div>}
      <Field label="Store name" error={f.errors.name}><input value={f.values.name} onChange={f.set('name')} /></Field>
      <Field label="Store email" error={f.errors.email}><input type="email" value={f.values.email} onChange={f.set('email')} /></Field>
      <Field label="Address" error={f.errors.address}><textarea rows="2" value={f.values.address} onChange={f.set('address')} /></Field>
      <Field label="Store owner" error={f.errors.ownerId} hint="Optional. Add the owner as a user first.">
        <select value={f.values.ownerId} onChange={f.set('ownerId')}>
          <option value="">No owner yet</option>
          {owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
        </select>
      </Field>
      <button className="btn">Add store</button>
    </form>
  );
}
