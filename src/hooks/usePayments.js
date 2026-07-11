import { useEffect, useState, useMemo } from 'react'
import { supabase } from '../lib/supabase'

export function usePayments(propertyId) {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function fetchPayments() {
    if (!propertyId) return
    setLoading(true)

    const { data, error: err } = await supabase
      .from('payments')
      .select('*')
      .eq('property_id', propertyId)
      .order('due_date', { ascending: false })

    if (err) setError(err.message)
    else setPayments(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPayments()
  }, [propertyId])

  // Group by year
  const byYear = useMemo(() => {
    const groups = {}
    payments.forEach(p => {
      const year = new Date(p.due_date).getFullYear()
      if (!groups[year]) groups[year] = []
      groups[year].push(p)
    })
    // Sort years descending
    return Object.entries(groups)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([year, items]) => ({
        year: Number(year),
        payments: items.sort((a, b) => new Date(a.due_date) - new Date(b.due_date)),
        totalPaid: items.filter(i => i.status === 'paid' || i.status === 'late').reduce((s, i) => s + Number(i.amount), 0),
        paidCount: items.filter(i => i.status === 'paid' || i.status === 'late').length,
        onTimeCount: items.filter(i => i.status === 'paid').length,
        lateCount: items.filter(i => i.status === 'late').length,
        totalMonths: items.length
      }))
  }, [payments])

  const years = byYear.map(g => g.year)

  const lifetimeTotal = payments
    .filter(p => p.status === 'paid' || p.status === 'late')
    .reduce((s, p) => s + Number(p.amount), 0)

  return {
    payments,
    byYear,
    years,
    lifetimeTotal,
    loading,
    error,
    refresh: fetchPayments
  }
}
