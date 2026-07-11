import { useNavigate, useLocation } from 'react-router-dom'
import './SubTabs.css'

export default function SubTabs({ propertyId }) {
  const navigate = useNavigate()
  const location = useLocation()
  const base = `/property/${propertyId}`

  const tabs = [
    { path: base, label: 'Overview' },
    { path: `${base}/tenants`, label: 'Tenants' },
    { path: `${base}/documents`, label: 'Documents' },
    { path: `${base}/payments`, label: 'Payments' },
  ]

  return (
    <div className="subtabs">
      {tabs.map(tab => (
        <button
          key={tab.path}
          className={`subtab ${location.pathname === tab.path ? 'active' : ''}`}
          onClick={() => navigate(tab.path)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
