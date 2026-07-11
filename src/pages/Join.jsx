import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './Join.css'

export default function Join() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [owner, setOwner] = useState(null)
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
    fetchOwnerInfo()
  }, [token])

  async function fetchOwnerInfo() {
    const { data, error: err } = await supabase
      .from('property_owners')
      .select('*')
      .eq('invite_token', token)
      .single()

    if (err || !data) {
      setError('Invalid or expired invite link')
    } else if (data.status === 'active') {
      setError('This invite has already been used')
    } else {
      setOwner(data)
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

    // Sign up the user
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: owner.email,
      password: form.password,
    })

    if (signUpError) {
      setError(signUpError.message)
      setSigning(false)
      return
    }

    // Update the property_owner record with user_id and mark as active
    const { error: updateError } = await supabase
      .from('property_owners')
      .update({
        user_id: authData.user.id,
        status: 'active',
        invite_token: null, // Clear the token so it can't be reused
      })
      .eq('id', owner.id)

    if (updateError) {
      setError('Failed to activate invite')
      setSigning(false)
      return
    }

    // Auto-log in invited users after signup (no email confirmation needed)
    // The confirmation email will still be sent, but they can access immediately
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: owner.email,
      password: form.password
    })

    if (loginError) {
      // If auto-login fails, send them to login page
      setTimeout(() => navigate('/login'), 2000)
    } else {
      // Successfully logged in - redirect to properties
      setTimeout(() => navigate('/'), 1500)
    }
  }

  const update = (field) => (e) => {
    setForm(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  if (loading) {
    return (
      <div className="join-page">
        <div className="join-card">
          <p className="join-loading">Loading invite…</p>
        </div>
      </div>
    )
  }

  if (error && !owner) {
    return (
      <div className="join-page">
        <div className="join-card">
          <div className="join-error-icon">⚠️</div>
          <h1 className="join-title">Invite Invalid</h1>
          <p className="join-message">{error}</p>
          <button className="btn btn-primary join-btn" onClick={() => navigate('/login')}>
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="join-page">
      <div className="join-card">
        <h1 className="join-title">Welcome!</h1>
        <p className="join-message">
          You're invited to manage a property on KeyMeetsDoor
        </p>

        <div className="join-info">
          <p className="join-info-label">Invitee:</p>
          <p className="join-info-value">
            {owner.first_name} {owner.last_name}
          </p>
          <p className="join-info-label">Email:</p>
          <p className="join-info-value">{owner.email}</p>
        </div>

        <form onSubmit={handleSignUp} className="join-form">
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

          {error && <div className="join-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary join-submit"
            disabled={signing || !form.password || !form.confirmPassword}
          >
            {signing ? 'Setting up account…' : 'Set Password & Continue'}
          </button>
        </form>

        <p className="join-note">
          By signing up, you agree to our Terms of Service
        </p>
      </div>
    </div>
  )
}
