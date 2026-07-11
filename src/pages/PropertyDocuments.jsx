import { useOutletContext } from 'react-router-dom'
import { InsuranceCard, WarrantyCard, LeaseCard } from '../components/DocumentComponents'

export default function PropertyDocuments() {
  const { primaryTenant, insurance, appliances } = useOutletContext()

  const hasInsurance = insurance?.length > 0
  const hasAppliances = appliances?.length > 0
  const hasTenant = !!primaryTenant

  if (!hasInsurance && !hasAppliances && !hasTenant) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)', fontSize: 14 }}>
        No documents yet. Add insurance, warranty, or lease information.
      </div>
    )
  }

  return (
    <div style={{ padding: '18px 16px 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {insurance.map(ins => (
        <InsuranceCard key={ins.id} insurance={ins} />
      ))}

      {hasAppliances && (
        <WarrantyCard appliances={appliances} />
      )}

      {hasTenant && (
        <LeaseCard tenant={primaryTenant} />
      )}
    </div>
  )
}
