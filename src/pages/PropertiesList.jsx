import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProperties } from '../hooks/useProperties'
import SearchBar from '../components/SearchBar'
import FilterChips from '../components/FilterChips'
import PropertyCard from '../components/PropertyCard'
import FAB from '../components/FAB'
import './PropertiesList.css'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'vacant', label: 'Vacant' },
]

export default function PropertiesList() {
  const { owner } = useAuth()
  const { properties, total, occupiedCount, vacantCount, loading, error, refresh } = useProperties()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    let list = properties

    // Filter by occupancy
    if (filter === 'occupied') list = list.filter(p => p.tenants?.length > 0)
    if (filter === 'vacant') list = list.filter(p => !p.tenants || p.tenants.length === 0)

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(p => {
        const address = `${p.address_line_1} ${p.address_line_2 || ''}`.toLowerCase()
        const tenant = p.tenants?.[0]
        const tenantName = tenant ? `${tenant.first_name} ${tenant.last_name}`.toLowerCase() : ''
        return address.includes(q) || tenantName.includes(q)
      })
    }

    // Sort: occupied first, then alphabetical
    return list.sort((a, b) => {
      const aOcc = a.tenants?.length > 0 ? 0 : 1
      const bOcc = b.tenants?.length > 0 ? 0 : 1
      if (aOcc !== bOcc) return aOcc - bOcc
      return a.address_line_1.localeCompare(b.address_line_1)
    })
  }, [properties, search, filter])

  return (
    <div className="page">
      {/* Header */}
      <div className="pl-header">
        <div>
          <div className="text-eyebrow">
            Hello{owner?.first_name ? `, ${owner.first_name}` : ''}
          </div>
          <h1 className="pl-title">Properties</h1>
          <div className="pl-counts">
            <strong>{total} total</strong> · {occupiedCount} occupied · {vacantCount} vacant
          </div>
        </div>
        <div className="pl-avatar" onClick={() => navigate('/profile')}>
          {owner?.first_name?.[0] || 'U'}
        </div>
      </div>

      <SearchBar value={search} onChange={setSearch} />
      <FilterChips options={FILTERS} active={filter} onChange={setFilter} />

      {/* List */}
      <div className="page-scroll">
        <div className="pl-list">
          {loading && (
            <>
              {[1, 2, 3].map(i => (
                <div key={i} className="pl-skeleton" />
              ))}
            </>
          )}

          {error && (
            <div className="pl-error">
              <p>Failed to load properties</p>
              <button className="btn btn-secondary" onClick={refresh}>Retry</button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="pl-empty">
              {search ? (
                <p>No properties found for "{search}"</p>
              ) : total === 0 ? (
                <>
                  <p>No properties yet</p>
                  <button className="btn btn-primary" onClick={() => navigate('/add-property')}>
                    Add your first property
                  </button>
                </>
              ) : (
                <p>No {filter} properties</p>
              )}
            </div>
          )}

          {filtered.map((property, i) => (
            <PropertyCard key={property.id} property={property} index={i} />
          ))}
        </div>
      </div>

      <FAB onClick={() => navigate('/add-property')} />
    </div>
  )
}
