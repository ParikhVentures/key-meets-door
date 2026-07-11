import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import TabBar from './components/TabBar'

// Pages
import Login from './pages/Login'
import Join from './pages/Join'
import TenantJoin from './pages/TenantJoin'
import PropertiesList from './pages/PropertiesList'
import PropertyDetail from './pages/PropertyDetail'
import PropertyOverview from './pages/PropertyOverview'
import PropertyTenants from './pages/PropertyTenants'
import PropertyDocuments from './pages/PropertyDocuments'
import PropertyPayments from './pages/PropertyPayments'
import AddProperty from './pages/AddProperty'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh', color: 'var(--muted)' }}>
        Loading…
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/join" element={<Join />} />
        <Route path="/tenant-join" element={<TenantJoin />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

        <Route path="/" element={
          <ProtectedRoute>
            <PropertiesList />
          </ProtectedRoute>
        } />

        <Route path="/add-property" element={
          <ProtectedRoute>
            <AddProperty />
          </ProtectedRoute>
        } />

        <Route path="/property/:id" element={
          <ProtectedRoute>
            <PropertyDetail />
          </ProtectedRoute>
        }>
          <Route index element={<PropertyOverview />} />
          <Route path="tenants" element={<PropertyTenants />} />
          <Route path="documents" element={<PropertyDocuments />} />
          <Route path="payments" element={<PropertyPayments />} />
        </Route>

        {/* Placeholder routes for Tab 2, Tab 3, Profile */}
        <Route path="/calendar" element={
          <ProtectedRoute>
            <PlaceholderPage title="Tab 2" subtitle="Coming soon" />
          </ProtectedRoute>
        } />
        <Route path="/messages" element={
          <ProtectedRoute>
            <PlaceholderPage title="Tab 3" subtitle="Coming soon" />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {user && <TabBar />}
    </div>
  )
}

function PlaceholderPage({ title, subtitle }) {
  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 40 }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, marginBottom: 8 }}>{title}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{subtitle}</p>
      </div>
    </div>
  )
}

function ProfilePage() {
  const { owner, signOut } = useAuth()
  return (
    <div className="page" style={{ padding: '60px 24px', textAlign: 'center' }}>
      <div style={{
        width: 64, height: 64, borderRadius: '50%', margin: '0 auto 16px',
        background: 'linear-gradient(135deg, #C97D5A, #B54A2C)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'white', fontFamily: 'var(--font-display)', fontSize: 28
      }}>
        {owner?.first_name?.[0] || 'U'}
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 400, marginBottom: 4 }}>
        {owner?.first_name} {owner?.last_name}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 32 }}>{owner?.email}</p>
      <button className="btn btn-secondary" onClick={signOut}>Sign Out</button>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
