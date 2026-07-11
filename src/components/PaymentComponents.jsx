import './PaymentComponents.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function fmt(n) {
  return Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

// ============================================================
// YearPicker
// ============================================================
export function YearPicker({ years, active, onChange, byYear }) {
  return (
    <div className="year-picker">
      {years.map(year => {
        const group = byYear.find(g => g.year === year)
        return (
          <button
            key={year}
            className={`year-pill ${active === year ? 'active' : ''}`}
            onClick={() => onChange(year)}
          >
            {year}
            {group && <span className="year-pill-badge">{group.paidCount}/{group.totalMonths}</span>}
          </button>
        )
      })}
    </div>
  )
}

// ============================================================
// YearHeader
// ============================================================
export function YearHeader({ year, group }) {
  return (
    <div className="year-head">
      <div className="year-title">
        {year}
        <em>{group.paidCount}/{group.totalMonths}</em>
      </div>
      <div className="year-meta">
        <div className="year-meta-v">{fmt(group.totalPaid)}</div>
        <div className="year-meta-k">Collected YTD</div>
      </div>
    </div>
  )
}

// ============================================================
// MonthRow
// ============================================================
export function MonthRow({ payment }) {
  const dueDate = new Date(payment.due_date)
  const paidDate = payment.paid_date ? new Date(payment.paid_date) : null
  const month = MONTHS[dueDate.getMonth()]
  const day = paidDate ? String(paidDate.getDate()).padStart(2, '0') : String(dueDate.getDate()).padStart(2, '0')
  const year = String(dueDate.getFullYear()).slice(-2)
  const monthName = dueDate.toLocaleDateString('en-US', { month: 'long' })

  const now = new Date()
  const isCurrent = dueDate.getMonth() === now.getMonth() && dueDate.getFullYear() === now.getFullYear()
  const isFuture = dueDate > now && !isCurrent
  const isLate = payment.status === 'late'

  const dueFmt = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const paidFmt = paidDate ? paidDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null

  let metaText = ''
  if (isFuture) {
    const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
    metaText = daysUntil <= 30 ? `Due in ${daysUntil} days` : `Due ${dueFmt}, ${dueDate.getFullYear()}`
  } else if (isLate && paidDate) {
    const daysLate = Math.ceil((paidDate - dueDate) / (1000 * 60 * 60 * 24))
    metaText = `Due ${dueFmt} · ${daysLate} days late`
  } else if (paidDate) {
    metaText = `Due ${dueFmt} · Paid ${paidFmt}`
  }

  let statusClass = 'paid'
  let statusText = 'Paid'
  if (payment.status === 'late') { statusClass = 'late'; statusText = 'Late' }
  else if (payment.status === 'pending' || payment.status === 'missed') { statusClass = 'upcoming'; statusText = 'Upcoming' }
  if (isFuture) { statusClass = 'upcoming'; statusText = 'Upcoming' }

  return (
    <div className={`month-row ${isCurrent ? 'current' : ''} ${isFuture ? 'future' : ''}`}>
      <div className={`month-chip ${isFuture ? 'future' : ''}`}>
        <span className="month-chip-band">{month}</span>
        <span className="month-chip-num">{day}</span>
        <span className="month-chip-yr">'{year}</span>
      </div>

      <div className="month-info">
        <div className="month-due">
          {monthName}{isCurrent ? ' · This month' : ''}
        </div>
        <div className="month-meta">
          {isLate ? (
            <span className="month-late-text">{metaText}</span>
          ) : (
            metaText
          )}
        </div>
      </div>

      <div className="month-right">
        <div className={`month-amt ${isFuture ? 'dim' : ''}`}>{fmt(payment.amount)}</div>
        <div className={`pill pill-${statusClass}`}>
          <span className="pill-dot" />
          {statusText}
        </div>
      </div>
    </div>
  )
}
