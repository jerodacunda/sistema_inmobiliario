export function SortableHeader({
  label,
  colKey,
  sortKey,
  sortDir,
  onSort,
}) {
  const active = sortKey === colKey

  return (
    <th
      style={{ cursor: 'pointer', userSelect: 'none' }}
      onClick={() => onSort(colKey)}
    >
      {label}

      {active && (
        <span style={{ marginLeft: 6 }}>
          {sortDir === 'asc' ? '▲' : '▼'}
        </span>
      )}
    </th>
  )
}