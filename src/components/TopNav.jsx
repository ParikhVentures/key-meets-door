import { useNavigate } from 'react-router-dom'
import { ChevronLeft, MoreVertical } from 'lucide-react'
import './TopNav.css'

export default function TopNav({ title = 'Property', onMore }) {
  const navigate = useNavigate()

  return (
    <div className="top-nav">
      <button className="top-nav-btn" onClick={() => navigate(-1)}>
        <ChevronLeft size={16} />
      </button>
      <span className="top-nav-title">{title}</span>
      <button className="top-nav-btn" onClick={onMore}>
        <MoreVertical size={16} />
      </button>
    </div>
  )
}
