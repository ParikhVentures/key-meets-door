import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useProperties() {
  const { user } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function fetchProperties() {
    if (!user) {
      setLoading(false)
      setProperties([])
      return
    }
    setLoading(true)
    setError(null)

    try {
      // Fetch properties owned by user
      const { data: ownedProps, error: ownedErr } = await supabase
        .from('properties')
        .select(`
          *,
          tenants (
            id, first_name, last_name, email, phone,
            is_primary, lease_start, lease_end, monthly_rent
          )
        `)
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })

      if (ownedErr) {
        console.error('Error fetching owned properties:', ownedErr)
        setError(ownedErr.message)
        setLoading(false)
        return
      }

      // Fetch properties where user is a co-owner
      const { data: coOwnProps, error: coOwnErr } = await supabase
        .from('property_owners')
        .select(`
          property_id,
          properties (
            *,
            tenants (
              id, first_name, last_name, email, phone,
              is_primary, lease_start, lease_end, monthly_rent
            )
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')

      const coOwnedProperties = coOwnErr ? [] : (coOwnProps?.map(p => p.properties) || [])

      // Combine owned and co-owned properties, remove duplicates
      const allProps = [...(ownedProps || []), ...coOwnedProperties]
      const uniqueProps = Array.from(new Map(allProps.map(p => [p.id, p])).values())

      setProperties(uniqueProps)
      console.log('Properties loaded:', uniqueProps)
    } catch (e) {
      console.error('Exception fetching properties:', e)
      setError('Failed to load properties')
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchProperties()
  }, [user])

  const occupied = properties.filter(p => p.tenants?.length > 0)
  const vacant = properties.filter(p => !p.tenants || p.tenants.length === 0)

  return {
    properties,
    occupied,
    vacant,
    total: properties.length,
    occupiedCount: occupied.length,
    vacantCount: vacant.length,
    loading,
    error,
    refresh: fetchProperties
  }
}
