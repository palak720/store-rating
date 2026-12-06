import { useState } from 'react';
import api, { parseError } from '../api';
import DataTable, { nextSort } from '../components/DataTable.jsx';
import { RatingValue, StarPicker } from '../components/Stars.jsx';
import useSortedFetch from '../components/useSortedFetch.js';

export default function UserStores() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [saving, setSaving] = useState(null);
  const [message, setMessage] = useState('');
  const { rows, loading, error, sort, setSort, refresh } = useSortedFetch('/stores', filters, { sortBy: 'name', order: 'asc' });
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  async function rate(store, value) {
    setSaving(store.id);
    setMessage('');
    try {
      await api.put(`/stores/${store.id}/rating`, { rating: value });
      setMessage(`${store.myRating ? 'Updated' : 'Saved'} your rating for ${store.name}`);
      refresh();
    } catch (err) {
      setMessage(parseError(err).message);
    } finally {
      setSaving(null);
    }
  }

  const columns = [
    { key: 'name', label: 'Store' },
    { key: 'address', label: 'Address' },
    { key: 'overallRating', label: 'Overall rating', render: (r) => <RatingValue value={r.overallRating} /> },
    { key: 'myRating', label: 'Your rating', render: (r) => <RatingValue value={r.myRating} /> },
    {
      key: 'action',
      label: 'Rate this store',
      sortable: false,
      render: (r) => <StarPicker value={r.myRating} disabled={saving === r.id} onChange={(n) => rate(r, n)} />,
    },
  ];

  return (
    <section className="panel">
      <h1>Stores</h1>
      <div className="filters">
        <input placeholder="Search by store name" value={filters.name} onChange={setF('name')} aria-label="Search by store name" />
        <input placeholder="Search by address" value={filters.address} onChange={setF('address')} aria-label="Search by address" />
      </div>
      {message && <div className="alert ok" role="status">{message}</div>}
      {error && <div className="alert" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        rows={rows}
        sort={sort}
        onSort={(k) => setSort(nextSort(sort, k))}
        empty={loading ? 'Loading stores…' : 'No stores match your search.'}
      />
    </section>
  );
}
