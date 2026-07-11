import { Mail, Phone } from 'lucide-react'
import './DetailComponents.css'

// ============================================================
// TenantStrip
// ============================================================
export function TenantStrip({ tenant }) {
  if (!tenant) return null
  const initials = `${tenant.first_name?.[0] || ''}${tenant.last_name?.[0] || ''}`
  const leaseStart = tenant.lease_start
    ? new Date(tenant.lease_start).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null

  return (
    <div className="tenant-strip">
      <div className="tenant-avatar">{initials}</div>
      <div className="tenant-info">
        <div className="tenant-name">{tenant.first_name} {tenant.last_name}</div>
        {leaseStart && (
          <div className="tenant-since">Rented since · <strong>{leaseStart}</strong></div>
        )}
      </div>
      <div className="tenant-actions">
        {tenant.email && (
          <a href={`mailto:${tenant.email}`} className="tenant-action-btn">
            <Mail size={14} />
          </a>
        )}
        {tenant.phone && (
          <a href={`tel:${tenant.phone}`} className="tenant-action-btn">
            <Phone size={14} />
          </a>
        )}
      </div>
    </div>
  )
}

// ============================================================
// RentCard
// ============================================================
export function RentCard({ monthlyRent, lastPaid, nextDue }) {
  const fmt = (n) => Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

  return (
    <div className="rent-card">
      <div className="rent-label">Monthly Rent</div>
      <div className="rent-amount">
        {fmt(monthlyRent)}<span className="rent-period"> /month</span>
      </div>
      <div className="rent-meta">
        {lastPaid && <span>Last payment · <strong>{lastPaid}</strong></span>}
        {nextDue && <span>Next due · <strong>{nextDue}</strong></span>}
      </div>
    </div>
  )
}

// ============================================================
// FinancialRow
// ============================================================
export function FinancialRow({ icon: Icon, label, value, aside, mono = false }) {
  return (
    <div className="financial-row">
      <div className="financial-row-icon">
        <Icon size={15} strokeWidth={1.8} />
      </div>
      <div className="financial-row-text">
        <div className="financial-row-label">{label}</div>
        <div className={`financial-row-value ${mono ? 'mono' : ''}`}>{value}</div>
      </div>
      {aside && <div className="financial-row-aside">{aside}</div>}
    </div>
  )
}

// ============================================================
// SectionHeader
// ============================================================
export function SectionHeader({ title, action, onAction }) {
  return (
    <div className="section-h-row">
      <h3>{title}</h3>
      {action && (
        <button className="section-h-action" onClick={onAction}>{action}</button>
      )}
    </div>
  )
}
