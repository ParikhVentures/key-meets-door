import { useOutletContext } from 'react-router-dom'
import { Home, DollarSign, Calendar, Building } from 'lucide-react'
import { TenantStrip, RentCard, FinancialRow, SectionHeader } from '../components/DetailComponents'
import PropertyPhotos from '../components/PropertyPhotos'

export default function PropertyOverview() {
  const { property, primaryTenant, isOccupied, financials } = useOutletContext()

  const address = [property.address_line_1, property.address_line_2].filter(Boolean).join(', ')
  const details = [
    property.bedrooms && `${property.bedrooms} bed`,
    property.bathrooms && `${property.bathrooms} bath`,
    property.square_feet && `${property.square_feet} sq ft`,
    property.property_type,
  ].filter(Boolean).join(' · ')

  const fmt = (n) => n ? Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) : '—'

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Header - Address and details */}
      <div style={{ padding: '16px 16px 12px' }}>
        <div className="text-eyebrow">{property.city} · {property.state} {property.zip_code}</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 24, lineHeight: 1.1, letterSpacing: '-0.02em', margin: '6px 0 4px' }}>
          {address}
        </h2>
        {details && <div style={{ fontSize: 12, color: 'var(--muted)' }}>{details}</div>}
      </div>

      {/* Tenant */}
      {isOccupied && <TenantStrip tenant={primaryTenant} />}

      {/* Rent card */}
      {primaryTenant?.monthly_rent && (
        <RentCard monthlyRent={primaryTenant.monthly_rent} />
      )}

      {/* Financials */}
      {financials && (
        <>
          <SectionHeader title="Financials" action="Edit" />
          <div className="card" style={{ margin: '0 16px' }}>
            {financials.mortgage_servicer && (
              <FinancialRow
                icon={Home}
                label="Mortgage Servicer"
                value={financials.mortgage_servicer}
                aside={financials.mortgage_account ? `Acct ····${financials.mortgage_account.slice(-4)}` : undefined}
              />
            )}
            {financials.mortgage_balance && (
              <FinancialRow
                icon={DollarSign}
                label="Mortgage Amount"
                value={fmt(financials.mortgage_balance)}
                aside="Balance"
                mono
              />
            )}
            {financials.yearly_taxes && (
              <FinancialRow
                icon={Calendar}
                label="Yearly Taxes"
                value={fmt(financials.yearly_taxes)}
                aside={`${fmt(financials.yearly_taxes / 12)}/mo`}
                mono
              />
            )}
            {financials.monthly_hoa != null && (
              <FinancialRow
                icon={Building}
                label="Monthly HOA"
                value={fmt(financials.monthly_hoa)}
                aside="Due 1st"
                mono
              />
            )}
          </div>
        </>
      )}

      {/* Photos */}
      <div style={{ marginTop: 28 }}>
        <PropertyPhotos property={property} isOccupied={isOccupied} />
      </div>
    </div>
  )
}
