import './HeroImage.css'

export default function HeroImage({ compact = false, property, isOccupied = true }) {
  const address = property
    ? [property.address_line_1, property.address_line_2].filter(Boolean).join(', ')
    : ''
  const location = property
    ? `${property.city} · ${property.state} ${property.zip}`
    : ''

  return (
    <div className={`hero-image ${compact ? 'compact' : ''}`}>
      <svg viewBox={compact ? '0 0 380 92' : '0 0 380 200'} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8C9A4"/>
            <stop offset="100%" stopColor="#B5805A"/>
          </linearGradient>
          <linearGradient id="heroBrick" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A04A2C"/>
            <stop offset="100%" stopColor="#7A3520"/>
          </linearGradient>
          <pattern id="heroBrickPat" x="0" y="0" width="20" height="10" patternUnits="userSpaceOnUse">
            <rect width="20" height="10" fill="url(#heroBrick)"/>
            <line x1="0" y1="5" x2="20" y2="5" stroke="#5A2818" strokeWidth="0.4" opacity="0.5"/>
            <line x1="10" y1="0" x2="10" y2="5" stroke="#5A2818" strokeWidth="0.4" opacity="0.5"/>
          </pattern>
        </defs>
        <rect width="380" height="200" fill="url(#heroSky)"/>
        <circle cx="290" cy={compact ? '28' : '55'} r={compact ? '14' : '30'} fill="#F5D89A" opacity="0.6"/>
        {!compact && <circle cx="290" cy="55" r="18" fill="#FBE5B0" opacity="0.8"/>}
        <rect x="50" y={compact ? '22' : '50'} width="280" height={compact ? '70' : '150'} fill="url(#heroBrickPat)"/>
        <rect x="48" y={compact ? '20' : '46'} width="284" height={compact ? '3' : '8'} fill="#5A2818"/>
        <rect x="80" y={compact ? '34' : '70'} width={compact ? '28' : '40'} height={compact ? '28' : '45'} fill="#3A1810"/>
        <rect x="83" y={compact ? '37' : '73'} width={compact ? '22' : '34'} height={compact ? '22' : '39'} fill="#F5D89A"/>
        <rect x="170" y={compact ? '34' : '70'} width={compact ? '28' : '40'} height={compact ? '28' : '45'} fill="#3A1810"/>
        <rect x="173" y={compact ? '37' : '73'} width={compact ? '22' : '34'} height={compact ? '22' : '39'} fill="#3A2820"/>
        <rect x="260" y={compact ? '34' : '70'} width={compact ? '28' : '40'} height={compact ? '28' : '45'} fill="#3A1810"/>
        <rect x="263" y={compact ? '37' : '73'} width={compact ? '22' : '34'} height={compact ? '22' : '39'} fill="#F5D89A"/>
        {!compact && (
          <>
            <rect x="160" y="155" width="60" height="45" fill="#9B8E7A"/>
            <rect x="172" y="130" width="36" height="55" fill="#5A2818"/>
            <rect x="175" y="133" width="30" height="50" fill="#7A3520"/>
            <rect x="172" y="124" width="36" height="6" fill="#F5D89A" opacity="0.8"/>
            <rect x="40" y="160" width="3" height="40" fill="#3A2820"/>
            <circle cx="42" cy="155" r="18" fill="#4F6B3A" opacity="0.85"/>
          </>
        )}
        {compact && (
          <>
            <rect x="172" y="68" width="38" height="24" fill="#5A2818"/>
            <rect x="175" y="71" width="32" height="21" fill="#7A3520"/>
            <circle cx="35" cy="65" r="12" fill="#4F6B3A" opacity="0.85"/>
          </>
        )}
      </svg>

      {compact && (
        <>
          <div className="hero-overlay" />
          <div className="hero-text">
            <div className="hero-label">{location}</div>
            <h2>{address}</h2>
          </div>
        </>
      )}

      {!compact && isOccupied && (
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          Occupied
        </div>
      )}
    </div>
  )
}
