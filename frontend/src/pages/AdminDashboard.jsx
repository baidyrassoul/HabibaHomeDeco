import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiPackage, FiShoppingBag, FiClock, FiDollarSign } from 'react-icons/fi'
import apiFetch from '../api'

export default function AdminDashboard() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    apiFetch('/api/orders/stats/count', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setStats)
      .catch(console.error)
  }, [token])

  if (!stats) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-cream-300 border-t-gold-500"></div>
      </div>
    )
  }

  const cards = [
    { title: 'Produits', value: stats.totalProducts, icon: FiPackage, color: 'bg-gold-100 text-gold-600 border-gold-200' },
    { title: 'Commandes', value: stats.totalOrders, icon: FiShoppingBag, color: 'bg-cream-200 text-anthracite-600 border-cream-300' },
    { title: 'En attente', value: stats.pendingOrders, icon: FiClock, color: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
    { title: 'Revenus', value: `${stats.totalRevenue.toFixed(2)} FCFA`, icon: FiDollarSign, color: 'bg-sage-50 text-sage-600 border-sage-200' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-serif text-anthracite-800 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-lg p-6 shadow-sm border border-cream-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg border ${card.color}`}>
                <card.icon size={24} />
              </div>
            </div>
            <p className="text-2xl font-bold text-anthracite-800">{card.value}</p>
            <p className="text-anthracite-400 text-sm mt-1">{card.title}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
