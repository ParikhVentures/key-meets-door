import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { usePayments } from '../hooks/usePayments'
import { YearPicker, YearHeader, MonthRow } from '../components/PaymentComponents'

export default function PropertyPayments() {
  const { id } = useParams()
  const { byYear, years, loading } = usePayments(id)
  const [activeYear, setActiveYear] = useState(null)

  // Default to most recent year
  const currentYear = activeYear || years[0] || new Date().getFullYear()
  const group = byYear.find(g => g.year === currentYear)

  if (loading) {
    return (
      <div style={{ padding: 20 }}>
        {[1, 2, 3].map(i => (
          <div key={i} className="pl-skeleton" style={{ height: 60, marginBottom: 8 }} />
        ))}
      </div>
    )
  }

  if (!group || years.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)', fontSize: 14 }}>
        No payment records yet.
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: 32 }}>
      <YearHeader year={currentYear} group={group} />

      <YearPicker
        years={years}
        active={currentYear}
        onChange={setActiveYear}
        byYear={byYear}
      />

      <div className="card" style={{ margin: '0 16px' }}>
        {group.payments.map(payment => (
          <MonthRow key={payment.id} payment={payment} />
        ))}
      </div>
    </div>
  )
}
