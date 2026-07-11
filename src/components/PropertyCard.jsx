import { useNavigate } from 'react-router-dom'
import { Mail, Phone, Home } from 'lucide-react'
import './PropertyCard.css'

const THUMB_COLORS = [
  'linear-gradient(135deg, #D4A574, #B5805A)',
  'linear-gradient(135deg, #A4B498, #6B7F5A)',
  'linear-gradient(135deg, #C9A4A0, #9B6F6A)',
]

export default function PropertyCard({ property, index = 0 }) {
  const navigate = useNavigate()
  const tenant = property.tenants?.find(t => t.is_primary) || property.tenants?.[0]
  const isOccupied = property.tenants?.length > 0
  const thumbColor = THUMB_COLORS[index % THUMB_COLORS.length]

  const address = [property.address_line_1, property.address_line_2].filter(Boolean).join(', ')

  return (
    <div
      className={`property-card animate-in animate-delay-${(index % 5) + 1}`}
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="property-card-thumb" style={{ background: thumbColor }}>
        <Home size={16} color="white" style={{ position: 'absolute', bottom: 8, right: 8, opacity: 0.9 }} />
      </div>

      <div className="property-card-info">
        <div className="property-card-address">{address}</div>

        <div className="property-card-tenant-row">
          <span className={`property-card-dot ${isOccupied ? '' : 'vacant'}`} />
          {isOccupied ? (
            <span className="property-card-tenant-name">
              {tenant.first_name} {tenant.last_name}
            </span>
          ) : (
            <span className="property-card-vacant-text">Vacant</span>
          )}
        </div>

        <div className="property-card-actions">
          {isOccupied ? (
            <>
              {tenant.email && (
                <a
                  href={`mailto:${tenant.email}`}
                  className="property-card-btn"
                  onClick={e => e.stopPropagation()}
                >
                  <Mail size={11} />
                  Email
                </a>
              )}
              {tenant.phone && (
                <a
                  href={`tel:${tenant.phone}`}
                  className="property-card-btn"
                  onClick={e => e.stopPropagation()}
                >
                  <Phone size={11} />
                  Call
                </a>
              )}
            </>
          ) : (
            <span className="property-card-btn disabled">No tenant assigned</span>
          )}
        </div>
      </div>
    </div>
  )
}
