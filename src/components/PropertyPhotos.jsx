import { useState } from 'react'
import { Upload, X } from 'lucide-react'
import './PropertyPhotos.css'

export default function PropertyPhotos({ property, isOccupied }) {
  const [photos, setPhotos] = useState([])
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || [])
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPhotos(prev => [...prev, {
          id: Date.now() + Math.random(),
          src: event.target.result
        }])
      }
      reader.readAsDataURL(file)
    })
  }

  const removePhoto = (id) => {
    setPhotos(photos.filter(p => p.id !== id))
  }

  const address = property
    ? [property.address_line_1, property.address_line_2].filter(Boolean).join(', ')
    : ''
  const location = property
    ? `${property.city} · ${property.state} ${property.zip_code}`
    : ''

  return (
    <div className="property-photos">
      {photos.length === 0 ? (
        <label className="photo-placeholder">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handlePhotoUpload}
            style={{ display: 'none' }}
          />
          <div className="photo-placeholder-content">
            <Upload size={32} />
            <div className="photo-placeholder-text">
              <p className="photo-placeholder-title">Add Photos</p>
              <p className="photo-placeholder-hint">Click to upload property photos</p>
            </div>
          </div>
        </label>
      ) : (
        <>
          <div className="photo-gallery">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="photo-thumbnail"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <img src={photo.src} alt={`Photo ${index + 1}`} />
                {hoveredIndex === index && (
                  <button
                    className="photo-delete"
                    onClick={() => removePhoto(photo.id)}
                    title="Remove photo"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
            <label className="photo-add-more">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
              <Upload size={24} />
            </label>
          </div>

          <div className="photo-overlay" />
          <div className="photo-text">
            <div className="photo-label">{location}</div>
            <h2>{address}</h2>
            {isOccupied && (
              <div className="photo-badge">
                <span className="photo-badge-dot" />
                Occupied
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
