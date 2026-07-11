import { Search, X } from 'lucide-react'
import './SearchBar.css'

export default function SearchBar({ value, onChange, placeholder = 'Search address or tenant…' }) {
  return (
    <div className="search-bar">
      <Search size={16} strokeWidth={2} />
      <input
        type="text"
        className="search-bar-input"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button className="search-bar-clear" onClick={() => onChange('')}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}
