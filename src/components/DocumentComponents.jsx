import { Shield, Wrench, FileText, Clock, File } from 'lucide-react'
import './DocumentComponents.css'

// ============================================================
// InsuranceCard
// ============================================================
export function InsuranceCard({ insurance }) {
  const daysUntilRenewal = insurance.renewal_date
    ? Math.ceil((new Date(insurance.renewal_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="doc-card">
      <div className="doc-header">
        <div className="doc-icon insurance"><Shield size={18} /></div>
        <div className="doc-meta">
          <div className="doc-meta-label">Insurance</div>
          <div className="doc-meta-name">{insurance.provider}</div>
        </div>
        <span className={`pill-sm ${insurance.status === 'active' ? 'pill-active-status' : 'pill-due'}`}>
          {insurance.status}
        </span>
      </div>
      <div className="doc-rows">
        {insurance.policy_number && <DocRow k="Policy" v={insurance.policy_number} />}
        {insurance.coverage_amount && <DocRow k="Coverage" v={fmt(insurance.coverage_amount)} serif />}
        {insurance.annual_premium && <DocRow k="Premium" v={`${fmt(insurance.annual_premium)} / yr`} />}
        {insurance.renewal_date && (
          <DocRow k="Renews" v={new Date(insurance.renewal_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
        )}
      </div>
      {daysUntilRenewal && daysUntilRenewal > 0 && daysUntilRenewal <= 120 && (
        <div className="doc-renewal">
          <Clock size={14} />
          <span>Renews in <strong>{daysUntilRenewal} days</strong></span>
        </div>
      )}
      {insurance.document_url && <DocAction filename="Insurance policy" />}
    </div>
  )
}

// ============================================================
// WarrantyCard
// ============================================================
export function WarrantyCard({ appliances }) {
  const soonCount = appliances.filter(a => {
    if (!a.warranty_expiry) return false
    const days = Math.ceil((new Date(a.warranty_expiry) - new Date()) / (1000 * 60 * 60 * 24))
    return days > 0 && days <= 180
  }).length

  return (
    <div className="doc-card">
      <div className="doc-header">
        <div className="doc-icon warranty"><Wrench size={18} /></div>
        <div className="doc-meta">
          <div className="doc-meta-label">Appliance Warranty</div>
          <div className="doc-meta-name">{appliances.length} appliance{appliances.length !== 1 ? 's' : ''} covered</div>
        </div>
        {soonCount > 0 && <span className="pill-sm pill-due">{soonCount} due</span>}
      </div>
      <div className="doc-rows">
        {appliances.map(app => (
          <ApplianceRow key={app.id} appliance={app} />
        ))}
      </div>
      <DocAction filename={`${appliances.length} warranty docs`} actionLabel="Manage →" />
    </div>
  )
}

// ============================================================
// LeaseCard
// ============================================================
export function LeaseCard({ tenant }) {
  if (!tenant) return null

  const start = tenant.lease_start ? new Date(tenant.lease_start) : null
  const end = tenant.lease_end ? new Date(tenant.lease_end) : null
  const now = new Date()
  const totalMonths = tenant.lease_term_months || (start && end ? Math.round((end - start) / (1000 * 60 * 60 * 24 * 30.44)) : 0)
  const elapsedMonths = start ? Math.round((now - start) / (1000 * 60 * 60 * 24 * 30.44)) : 0
  const progress = totalMonths > 0 ? Math.min(100, Math.round((elapsedMonths / totalMonths) * 100)) : 0

  const fmtDate = (d) => d ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—'

  return (
    <div className="doc-card">
      <div className="doc-header">
        <div className="doc-icon lease"><FileText size={18} /></div>
        <div className="doc-meta">
          <div className="doc-meta-label">Lease</div>
          <div className="doc-meta-name">{tenant.first_name} {tenant.last_name} · {totalMonths}-month term</div>
        </div>
        <span className="pill-sm pill-active-status">Active</span>
      </div>

      {totalMonths > 0 && (
        <div className="lease-progress">
          <div className="lp-head">
            <span>Term Progress</span>
            <span>{elapsedMonths} / {totalMonths} mo</span>
          </div>
          <div className="lp-bar">
            <div className="lp-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="lp-foot">
            <span>{fmtDate(start)}</span>
            <span>{fmtDate(end)}</span>
          </div>
        </div>
      )}

      <div className="doc-rows">
        {tenant.monthly_rent && <DocRow k="Monthly Rent" v={fmt(tenant.monthly_rent)} serif />}
        {tenant.security_deposit && <DocRow k="Security Deposit" v={fmt(tenant.security_deposit)} />}
        <DocRow k="Renewal" v={`${tenant.renewal_type || 'Auto'} · ${tenant.renewal_notice_days || 60}-day notice`} />
      </div>
      <DocAction filename="Lease agreement" />
    </div>
  )
}

// ============================================================
// Helper sub-components
// ============================================================
function DocRow({ k, v, serif = false }) {
  return (
    <div className="doc-row">
      <span className="doc-row-k">{k}</span>
      <span className={`doc-row-v ${serif ? 'serif' : ''}`}>{v}</span>
    </div>
  )
}

function DocAction({ filename, actionLabel = 'View →' }) {
  return (
    <div className="doc-action">
      <div className="doc-action-file">
        <File size={14} />
        {filename}
      </div>
      <span className="doc-action-view">{actionLabel}</span>
    </div>
  )
}

function ApplianceRow({ appliance }) {
  const daysLeft = appliance.warranty_expiry
    ? Math.ceil((new Date(appliance.warranty_expiry) - new Date()) / (1000 * 60 * 60 * 24))
    : null
  const isSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 180

  return (
    <div className="appliance-row">
      <div className="appliance-icon"><Wrench size={13} /></div>
      <div className="appliance-info">
        <div className="appliance-name">{appliance.name}</div>
        <div className="appliance-brand">{[appliance.brand, appliance.model].filter(Boolean).join(' · ')}</div>
      </div>
      <div className="appliance-expiry">
        <div className="appliance-exp-label">Until</div>
        <div className={`appliance-exp-date ${isSoon ? 'soon' : ''}`}>
          {appliance.warranty_expiry
            ? new Date(appliance.warranty_expiry).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            : '—'}
        </div>
      </div>
    </div>
  )
}

function fmt(n) {
  return Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}
