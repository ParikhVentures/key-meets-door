import { Outlet, useParams } from 'react-router-dom'
import { useProperty } from '../hooks/useProperty'
import TopNav from '../components/TopNav'
import SubTabs from '../components/SubTabs'
import './PropertyDetail.css'

export default function PropertyDetail() {
  const { id } = useParams()
  const { property, primaryTenant, isOccupied, financials, insurance, appliances, loading, error } = useProperty(id)

  if (loading) {
    return (
      <div className="page">
        <TopNav title="Loading…" />
        <div className="pd-loading">
          <div className="pl-skeleton" style={{ height: 92, margin: '0 16px' }} />
          <div className="pl-skeleton" style={{ height: 200, margin: '16px' }} />
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="page">
        <TopNav title="Property" />
        <div className="pl-error">
          <p>Failed to load property</p>
        </div>
      </div>
    )
  }

  const address = [property.address_line_1, property.address_line_2].filter(Boolean).join(', ')

  return (
    <div className="page">
      <TopNav title={`Property`} />

      <div className="page-scroll">
        <SubTabs propertyId={id} />

        {/* Sub-page content renders here */}
        <Outlet context={{ property, primaryTenant, isOccupied, financials, insurance, appliances }} />
      </div>
    </div>
  )
}
