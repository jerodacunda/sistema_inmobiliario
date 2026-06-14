import { Search } from 'lucide-react'


export default function SearchBar({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div className="search-bar">
      <Search size={15} />
      <input
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-3)', padding: '0 2px', fontSize: 14,
            lineHeight: 1, display: 'flex', alignItems: 'center'
          }}
          title="Limpiar búsqueda">
          ✕
        </button>
      )}
    </div>
  )
}