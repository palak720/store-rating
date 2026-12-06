// Sortable table. columns: [{ key, label, sortable, render }]
export default function DataTable({ columns, rows, sort, onSort, onRowClick, empty = 'Nothing to show yet.' }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.sortBy === c.key;
              return (
                <th key={c.key} aria-sort={active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  {c.sortable === false ? (
                    c.label
                  ) : (
                    <button className="sort-btn" onClick={() => onSort(c.key)}>
                      {c.label}
                      <span aria-hidden="true" className={active ? 'arrow on' : 'arrow'}>
                        {active ? (sort.order === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
          )}
          {rows.map((r) => (
            <tr key={r.id} className={onRowClick ? 'clickable' : ''} onClick={() => onRowClick?.(r)}>
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(r) : r[c.key] ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Toggle helper: same column flips direction, a new column starts ascending.
export const nextSort = (sort, key) =>
  sort.sortBy === key ? { sortBy: key, order: sort.order === 'asc' ? 'desc' : 'asc' } : { sortBy: key, order: 'asc' };
