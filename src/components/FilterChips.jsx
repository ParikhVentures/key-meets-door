import './FilterChips.css'

export default function FilterChips({ options, active, onChange }) {
  return (
    <div className="filter-chips">
      {options.map(opt => (
        <button
          key={opt.value}
          className={`chip ${active === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
