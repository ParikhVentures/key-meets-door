import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import TopNav from '../components/TopNav'
import './AddProperty.css'

const PROPERTY_TYPES = ['single-family', 'multi-unit', 'condo', 'townhouse', 'commercial']

export default function AddProperty() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    zip: '',
    property_type: 'single-family',
    bedrooms: '',
    bathrooms: '',
    sqft: '',
  })

  const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  async function handleSave() {
    if (!form.address_line_1 || !form.city || !form.state || !form.zip) return
    setSaving(true)

    const { data, error } = await supabase
      .from('properties')
      .insert({
        owner_id: user.id,
        address_line_1: form.address_line_1,
        address_line_2: form.address_line_2 || null,
        city: form.city,
        state: form.state,
        zip_code: form.zip,
        property_type: form.property_type,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        square_feet: form.sqft ? Number(form.sqft) : null,
      })
      .select()
      .single()

    setSaving(false)

    if (error) {
      console.error('Error saving property:', error)
      alert(`Failed to save property: ${error.message}`)
    } else if (data) {
      navigate(`/property/${data.id}`)
    }
  }

  return (
    <div className="page">
      <TopNav title="Add Property" />

      <div className="page-scroll">
        <div className="ap-form">
          <h2 className="ap-title">New Property</h2>

          <label className="input-label">Address *</label>
          <input className="input" placeholder="123 Main Street" value={form.address_line_1} onChange={update('address_line_1')} />

          <label className="input-label" style={{ marginTop: 16 }}>Unit / Apt</label>
          <input className="input" placeholder="Unit 4B" value={form.address_line_2} onChange={update('address_line_2')} />

          <div className="ap-row">
            <div className="ap-field">
              <label className="input-label">City *</label>
              <input className="input" placeholder="Brooklyn" value={form.city} onChange={update('city')} />
            </div>
            <div className="ap-field-sm">
              <label className="input-label">State *</label>
              <input className="input" placeholder="NY" maxLength={2} value={form.state} onChange={update('state')} />
            </div>
            <div className="ap-field-sm">
              <label className="input-label">ZIP *</label>
              <input className="input" placeholder="11215" value={form.zip} onChange={update('zip')} />
            </div>
          </div>

          <label className="input-label" style={{ marginTop: 16 }}>Property Type</label>
          <select className="input" value={form.property_type} onChange={update('property_type')}>
            {PROPERTY_TYPES.map(t => (
              <option key={t} value={t}>{t.replace('-', ' ')}</option>
            ))}
          </select>

          <div className="ap-row" style={{ marginTop: 16 }}>
            <div className="ap-field">
              <label className="input-label">Bedrooms</label>
              <input className="input" type="number" placeholder="2" value={form.bedrooms} onChange={update('bedrooms')} />
            </div>
            <div className="ap-field">
              <label className="input-label">Bathrooms</label>
              <input className="input" type="number" step="0.5" placeholder="1" value={form.bathrooms} onChange={update('bathrooms')} />
            </div>
            <div className="ap-field">
              <label className="input-label">Sq ft</label>
              <input className="input" type="number" placeholder="920" value={form.sqft} onChange={update('sqft')} />
            </div>
          </div>

          <button
            className="btn btn-primary ap-save"
            onClick={handleSave}
            disabled={saving || !form.address_line_1 || !form.city || !form.state || !form.zip}
          >
            {saving ? 'Saving…' : 'Save Property'}
          </button>
        </div>
      </div>
    </div>
  )
}
