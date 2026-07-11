import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Plus, X, Mail, Copy, Check } from 'lucide-react'
import './PropertyTenants.css'

function generateToken() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export default function PropertyTenants() {
  const { property } = useOutletContext()
  const { user } = useAuth()
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    lease_start: '',
    lease_end: '',
    monthly_rent: '',
  })

  useEffect(() => {
    fetchTenants()
  }, [property?.id])

  async function fetchTenants() {
    if (!property?.id) return
    setLoading(true)

    try {
      // Fetch actual tenants
      const { data: actualTenants, error: tenantsError } = await supabase
        .from('tenants')
        .select('*')
        .eq('property_id', property.id)
        .order('is_primary', { ascending: false })

      // Fetch pending invites (not yet accepted)
      const { data: invites, error: invitesError } = await supabase
        .from('tenant_invites')
        .select('*')
        .eq('property_id', property.id)
        .is('user_id', null)

      const allTenants = [
        ...(actualTenants || []),
        ...(invites || [])
      ]

      console.log('Tenants:', actualTenants, 'Invites:', invites, 'Combined:', allTenants)
      setTenants(allTenants)
    } catch (err) {
      console.error('Error fetching tenants:', err)
    }
    setLoading(false)
  }

  async function handleInviteTenant(e) {
    e.preventDefault()
    console.log('Form data:', form)

    if (!form.first_name || !form.last_name || !form.email) {
      console.warn('Missing required fields')
      alert('Please fill in: First Name, Last Name, and Email')
      return
    }

    const inviteToken = generateToken()

    try {
      // Create tenant invite record
      const { error } = await supabase
        .from('tenant_invites')
        .insert({
          property_id: property.id,
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          phone: form.phone || null,
          lease_start: form.lease_start || null,
          lease_end: form.lease_end || null,
          monthly_rent: form.monthly_rent ? Number(form.monthly_rent) : null,
          invite_token: inviteToken,
          status: 'invited',
        })

      if (error) {
        console.error('Error creating invite:', error)
        alert('Error: ' + error.message)
        return
      }

      console.log('Invite created successfully!')
      setForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        lease_start: '',
        lease_end: '',
        monthly_rent: '',
      })
      setShowForm(false)
      // Refresh tenants to show the invite
      fetchTenants()
    } catch (err) {
      console.error('Exception creating invite:', err)
      alert('Error: ' + err.message)
    }
  }

  async function handleDeleteTenant(tenantId) {
    const { error } = await supabase
      .from('tenants')
      .delete()
      .eq('id', tenantId)

    if (!error) {
      setTenants(tenants.filter(t => t.id !== tenantId))
    }
  }

  async function handleDeleteInvite(inviteId) {
    const { error } = await supabase
      .from('tenant_invites')
      .delete()
      .eq('id', inviteId)

    if (!error) {
      fetchTenants()
    }
  }

  function copyInviteLink(invite) {
    const inviteUrl = `${window.location.origin}/tenant-join?token=${invite.invite_token}`
    navigator.clipboard.writeText(inviteUrl)
    setCopiedId(invite.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const update = (field) => (e) => {
    setForm(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  return (
    <div className="pt-container">
      <div className="pt-header">
        <h2>Tenants</h2>
        <button className="btn btn-primary pt-add-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          Invite Tenant
        </button>
      </div>

      {showForm && (
        <form className="pt-form" onSubmit={handleInviteTenant}>
          <div className="pt-form-header">
            <h3>Invite Tenant</h3>
            <button type="button" className="pt-close" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <label className="input-label">Email *</label>
          <input
            className="input"
            type="email"
            placeholder="tenant@example.com"
            value={form.email}
            onChange={update('email')}
            required
          />

          <div className="pt-row">
            <div className="pt-field">
              <label className="input-label">First Name *</label>
              <input
                className="input"
                value={form.first_name}
                onChange={update('first_name')}
                required
              />
            </div>
            <div className="pt-field">
              <label className="input-label">Last Name *</label>
              <input
                className="input"
                value={form.last_name}
                onChange={update('last_name')}
                required
              />
            </div>
          </div>

          <label className="input-label">Phone</label>
          <input
            className="input"
            placeholder="(555) 123-4567"
            value={form.phone}
            onChange={update('phone')}
          />

          <div className="pt-row" style={{ marginTop: 12 }}>
            <div className="pt-field">
              <label className="input-label">Lease Start</label>
              <input
                className="input"
                type="date"
                value={form.lease_start}
                onChange={update('lease_start')}
              />
            </div>
            <div className="pt-field">
              <label className="input-label">Lease End</label>
              <input
                className="input"
                type="date"
                value={form.lease_end}
                onChange={update('lease_end')}
              />
            </div>
          </div>

          <label className="input-label" style={{ marginTop: 12 }}>Monthly Rent</label>
          <input
            className="input"
            type="number"
            placeholder="2500"
            value={form.monthly_rent}
            onChange={update('monthly_rent')}
          />

          <div className="pt-info">
            <p>They'll receive a shareable link to sign up and view this property.</p>
          </div>

          <button type="submit" className="btn btn-primary pt-submit">
            Generate Invite Link
          </button>
        </form>
      )}

      {loading ? (
        <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--muted)' }}>
          Loading tenants…
        </div>
      ) : tenants.length === 0 ? (
        <div className="pt-empty">
          <p>No tenants yet</p>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
            Invite your first tenant to get started
          </p>
        </div>
      ) : (
        <div className="pt-list">
          {tenants.map(item => (
            <div key={item.id} className="pt-card">
              <div className="pt-card-header">
                <div>
                  <div className="pt-name">
                    {item.first_name} {item.last_name}
                    {item.is_primary && <span className="pt-badge">Primary</span>}
                    {!item.user_id && <span className="pt-badge-pending">Invite Pending</span>}
                  </div>
                  {item.email && (
                    <div className="pt-email-section">
                      <Mail size={12} />
                      <a href={`mailto:${item.email}`} className="pt-contact">{item.email}</a>
                    </div>
                  )}
                  {item.phone && <a href={`tel:${item.phone}`} className="pt-contact">{item.phone}</a>}
                </div>
                <button
                  className="pt-delete"
                  onClick={() => item.user_id ? handleDeleteTenant(item.id) : handleDeleteInvite(item.id)}
                  title="Delete"
                >
                  <X size={20} />
                </button>
              </div>

              {(item.lease_start || item.lease_end || item.monthly_rent) && (
                <div className="pt-details">
                  {item.lease_start && (
                    <div className="pt-detail-row">
                      <span>Lease Start:</span>
                      <span>{new Date(item.lease_start).toLocaleDateString()}</span>
                    </div>
                  )}
                  {item.lease_end && (
                    <div className="pt-detail-row">
                      <span>Lease End:</span>
                      <span>{new Date(item.lease_end).toLocaleDateString()}</span>
                    </div>
                  )}
                  {item.monthly_rent && (
                    <div className="pt-detail-row">
                      <span>Monthly Rent:</span>
                      <span>${Number(item.monthly_rent).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )}

              {!item.user_id && item.invite_token && (
                <button
                  className="pt-copy-link"
                  onClick={() => copyInviteLink(item)}
                  title="Copy invite link"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check size={14} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      Copy Invite Link
                    </>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
