import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProperty(propertyId) {
  const [property, setProperty] = useState(null)
  const [financials, setFinancials] = useState(null)
  const [insurance, setInsurance] = useState([])
  const [appliances, setAppliances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function fetchAll() {
    if (!propertyId) return
    setLoading(true)
    setError(null)

    try {
      // Fetch property (required)
      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select(`*, tenants (*)`)
        .eq('id', propertyId)
        .single()

      if (propertyError || !propertyData) {
        setError('Property not found')
        setLoading(false)
        return
      }

      setProperty(propertyData)

      // Fetch optional data (don't fail if these don't exist)
      const { data: financialsData } = await supabase
        .from('financials')
        .select('*')
        .eq('property_id', propertyId)
        .single()

      const { data: insuranceData } = await supabase
        .from('insurance')
        .select('*')
        .eq('property_id', propertyId)

      const { data: appliancesData } = await supabase
        .from('appliances')
        .select('*')
        .eq('property_id', propertyId)
        .order('warranty_expiry', { ascending: true })

      setFinancials(financialsData || null)
      setInsurance(insuranceData || [])
      setAppliances(appliancesData || [])
      setError(null)
    } catch (err) {
      setError('Failed to load property details')
      console.error('Error fetching property:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [propertyId])

  const primaryTenant = property?.tenants?.find(t => t.is_primary) || property?.tenants?.[0]
  const isOccupied = property?.tenants?.length > 0

  return {
    property,
    primaryTenant,
    isOccupied,
    financials,
    insurance,
    appliances,
    loading,
    error,
    refresh: fetchAll
  }
}
