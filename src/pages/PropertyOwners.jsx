import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Plus, X, Mail, Copy, Check } from 'lucide-react'
import './PropertyOwners.css'

function generateToken() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export default function PropertyOwners() {
  const { property } = useOutletContext()
  const [owners, setOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [form, setForm] = useState({
    email: '',
    first_name: '',
    last_name: '',
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchOwners()
  }, [property?.id])

  async function fetchOwners() {
    if (!property?.id) return
    setLoading(true)
    const { data, error } = await supabase
      .from('property_owners')
      .select('*')
      .eq('property_id', property.id)
      .order('created_at', { ascending: true })

    if (!error) {
      setOwners(data || [])
    }
    setLoading(false)
  }

  async function handleInviteOwner(e) {
    e.preventDefault()
    if (!form.email || !form.first_name || !form.last_name) return

    setInviting(true)
    setMessage({ type: '', text: '' })

    const inviteToken = generateToken()

    // Create invite record with token
    const { data: inviteData, error: inviteError } = await supabase
      .from('property_owners')
      .insert({
        property_id: property.id,
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
        status: 'invited',
        invite_token: inviteToken,
      })
      .select()

    if (inviteError) {
      setMessage({ type: 'error', text: 'Failed to create invite. Please try again.' })
      setInviting(false)
      return
    }

    setOwners([...owners, inviteData[0]])
    setForm({ email: '', first_name: '', last_name: '' })
    setShowForm(false)
    setInviting(false)
  }

  async function handleRemoveOwner(ownerId) {
    const { error } = await supabase
      .from('property_owners')
      .delete()
      .eq('id', ownerId)

    if (!error) {
      setOwners(owners.filter(o => o.id !== ownerId))
    }
  }

  function copyInviteLink(owner) {
    const inviteUrl = `${window.location.origin}/join?token=${owner.invite_token}`
    navigator.clipboard.writeText(inviteUrl)
    setCopiedId(owner.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const update = (field) => (e) => {
    setForm(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  return (
    <div className="po-container">
      <div className="po-header">
        <h2>Co-Owners</h2>
        <button className="btn btn-primary po-add-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          Invite Owner
        </button>
      </div>

      {message.text && (
        <div className={`po-message po-message-${message.type}`}>
          {message.text}
        </div>
      )}

      {showForm && (
        <form className="po-form" onSubmit={handleInviteOwner}>
          <div className="po-form-header">
            <h3>Invite Co-Owner</h3>
            <button type="button" className="po-close" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <label className="input-label">Email *</label>
          <input
            className="input"
            type="email"
            placeholder="owner@example.com"
            value={form.email}
            onChange={update('email')}
            required
          />

          <div className="po-row">
            <div className="po-field">
              <label className="input-label">First Name *</label>
              <input
                className="input"
                value={form.first_name}
                onChange={update('first_name')}
                required
              />
            </div>
            <div className="po-field">
              <label className="input-label">Last Name *</label>
              <input
                className="input"
                value={form.last_name}
                onChange={update('last_name')}
                required
              />
            </div>
          </div>

          <div className="po-info">
            <p>You'll get a shareable invite link to send to them via email, Slack, or any other method.</p>
          </div>

          <button
            type="submit"
            className="btn btn-primary po-submit"
            disabled={inviting || !form.email || !form.first_name || !form.last_name}
          >
            {inviting ? 'Creating Invite…' : 'Create Invite'}
          </button>
        </form>
      )}

      {loading ? (
        <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--muted)' }}>
          Loading co-owners…
        </div>
      ) : owners.length === 0 ? (
        <div className="po-empty">
          <p>No co-owners yet</p>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
            Invite others to manage this property
          </p>
        </div>
      ) : (
        <div className="po-list">
          {owners.map(owner => (
            <div key={owner.id} className="po-card">
              <div className="po-card-header">
                <div className="po-card-content">
                  <div className="po-name">
                    {owner.first_name} {owner.last_name}
                  </div>
                  <div className="po-email-section">
                    <Mail size={14} />
                    <a href={`mailto:${owner.email}`} className="po-email">{owner.email}</a>
                  </div>
                  {owner.status === 'invited' && (
                    <div className="po-status-badge invited">
                      Pending invite
                    </div>
                  )}
                  {owner.status === 'active' && (
                    <div className="po-status-badge active">
                      Active
                    </div>
                  )}
                </div>
                <button
                  className="po-delete"
                  onClick={() => handleRemoveOwner(owner.id)}
                  title="Remove co-owner"
                >
                  <X size={20} />
                </button>
              </div>

              {owner.status === 'invited' && owner.invite_token && (
                <button
                  className="po-copy-link"
                  onClick={() => copyInviteLink(owner)}
                  title="Copy invite link"
                >
                  {copiedId === owner.id ? (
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
