import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Calendar, MessageSquare, User } from 'lucide-react'
import './TabBar.css'

const tabs = [
  { path: '/', icon: Home, label: 'Properties' },
  { path: '/calendar', icon: Calendar, label: 'Tab 2' },
  { path: '/messages', icon: MessageSquare, label: 'Tab 3' },
  { path: '/profile', icon: User, label: 'Profile' },
]

export default function TabBar() {
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <nav className="tab-bar">
      {tabs.map(tab => (
        <button
          key={tab.path}
          className={`tab-bar-item ${isActive(tab.path) ? 'active' : ''}`}
          onClick={() => navigate(tab.path)}
        >
          <tab.icon size={20} strokeWidth={1.8} />
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
