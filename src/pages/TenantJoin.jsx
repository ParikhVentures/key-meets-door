import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './TenantJoin.css'

export default function TenantJoin() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [invite, setInvite] = useState(null)
  const [signing, setSigning] = useState(false)
  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  })

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing invite link')
      setLoading(false)
      return
    }
    fetchInviteInfo()
  }, [token])

  async function fetchInviteInfo() {
    const { data, error: err } = await supabase
      .from('tenant_invites')
      .select('*')
      .eq('invite_token', token)
      .single()

    if (err || !data) {
      setError('Invalid or expired invite link')
    } else if (data.status === 'accepted') {
      setError('This invite has already been used')
    } else {
      setInvite(data)
    }
    setLoading(false)
  }

  async function handleSignUp(e) {
    e.preventDefault()
    if (!form.password || !form.confirmPassword) return

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setSigning(true)
    setError('')

    // Sign up the tenant
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: invite.email,
      password: form.password,
    })

    if (signUpError) {
      setError(signUpError.message)
      setSigning(false)
      return
    }

    // Create tenant record
    const { error: tenantError } = await supabase
      .from('tenants')
      .insert({
        property_id: invite.property_id,
        first_name: invite.first_name,
        last_name: invite.last_name,
        email: invite.email,
        phone: invite.phone || null,
        lease_start: invite.lease_start || null,
        lease_end: invite.lease_end || null,
        monthly_rent: invite.monthly_rent || null,
        is_primary: false,
        user_id: authData.user.id,
      })

    if (tenantError) {
      setError('Failed to create tenant record')
      setSigning(false)
      return
    }

    // Update the invite record
    const { error: updateError } = await supabase
      .from('tenant_invites')
      .update({
        user_id: authData.user.id,
        status: 'accepted',
        invite_token: null,
      })
      .eq('id', invite.id)

    if (updateError) {
      console.error('Error updating invite:', updateError)
      setError('Error completing signup, but your account was created')
    } else {
      console.log('Invite accepted successfully')
    }

    // Redirect after 2 seconds
    setTimeout(() => navigate('/'), 2000)
  }

  const update = (field) => (e) => {
    setForm(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  if (loading) {
    return (
      <div className="tj-page">
        <div className="tj-card">
          <p className="tj-loading">Loading invite…</p>
        </div>
      </div>
    )
  }

  if (error && !invite) {
    return (
      <div className="tj-page">
        <div className="tj-card">
          <div className="tj-error-icon">⚠️</div>
          <h1 className="tj-title">Invite Invalid</h1>
          <p className="tj-message">{error}</p>
          <button className="btn btn-primary tj-btn" onClick={() => navigate('/login')}>
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="tj-page">
      <div className="tj-card">
        <h1 className="tj-title">Welcome!</h1>
        <p className="tj-message">
          You're invited to access a property on KeyMeetsDoor
        </p>

        <div className="tj-info">
          <p className="tj-info-label">Tenant Name:</p>
          <p className="tj-info-value">
            {invite.first_name} {invite.last_name}
          </p>
          <p className="tj-info-label">Email:</p>
          <p className="tj-info-value">{invite.email}</p>
        </div>

        <form onSubmit={handleSignUp} className="tj-form">
          <label className="input-label">Create Password</label>
          <input
            className="input"
            type="password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={update('password')}
            minLength={6}
            required
          />

          <label className="input-label" style={{ marginTop: 16 }}>
            Confirm Password
          </label>
          <input
            className="input"
            type="password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChange={update('confirmPassword')}
            minLength={6}
            required
          />

          {error && <div className="tj-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary tj-submit"
            disabled={signing || !form.password || !form.confirmPassword}
          >
            {signing ? 'Setting up account…' : 'Create Account'}
          </button>
        </form>

        <p className="tj-note">
          By signing up, you agree to our Terms of Service
        </p>
      </div>
    </div>
  )
}
