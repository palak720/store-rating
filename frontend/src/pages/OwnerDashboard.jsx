import { useEffect, useState } from 'react';
import api from '../api';
import DataTable, { nextSort } from '../components/DataTable.jsx';
import { RatingValue } from '../components/Stars.jsx';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sort, setSort] = useState({ sortBy: 'date', order: 'desc' });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/owner/dashboard', { params: sort })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Could not load your dashboard'));
  }, [sort]);

  if (error) return <div className="alert" role="alert">{error}</div>;
  if (!data) return <p className="center-note">Loading…</p>;
  if (!data.store) {
    return (
      <section className="panel">
        <h1>Your store</h1>
        <p className="muted">No store is linked to your account yet. Ask an administrator to assign one.</p>
      </section>
    );
  }

  const { store, raters } = data;
  const columns = [
    { key: 'name', label: 'Customer' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address', sortable: false },
    { key: 'rating', label: 'Rating', render: (r) => <RatingValue value={r.rating} /> },
    { key: 'date', label: 'Rated on', render: (r) => new Date(r.ratedAt).toLocaleDateString() },
  ];

  return (
    <section className="panel">
      <h1>{store.name}</h1>
      <p className="muted">{store.address}</p>
      <div className="stat-row">
        <div className="stat"><span className="stat-num">{store.averageRating ?? '—'}</span><span>Average rating</span></div>
        <div className="stat"><span className="stat-num">{store.ratingCount}</span><span>Ratings received</span></div>
      </div>
      <h2>Customers who rated your store</h2>
      <DataTable columns={columns} rows={raters} sort={sort} onSort={(k) => setSort(nextSort(sort, k))} empty="No ratings yet." />
    </section>
  );
}
