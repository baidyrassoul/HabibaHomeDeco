import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiEye, FiX } from 'react-icons/fi'
import apiFetch from '../api'

export default function AdminOrders() {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filter, setFilter] = useState('')

  const fetchOrders = () => {
    let url = '/api/orders'
    if (filter) url += `?statut=${filter}`
    apiFetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setOrders)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [filter])

  const updateStatut = async (orderId, statut) => {
    await apiFetch(`/api/orders/${orderId}/statut`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ statut })
    })
    fetchOrders()
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, statut })
    }
  }

  const statutColor = (statut) => {
    switch (statut) {
      case 'en attente': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'confirmée': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'livrée': return 'bg-sage-50 text-sage-700 border-sage-200'
      case 'annulée': return 'bg-red-50 text-red-700 border-red-200'
      default: return 'bg-cream-100 text-anthracite-500 border-cream-200'
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800">Commandes</h1>
        <div className="flex gap-2 flex-wrap">
          {['', 'en attente', 'confirmée', 'livrée', 'annulée'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                filter === s ? 'bg-anthracite-800 text-cream-100' : 'bg-cream-100 text-anthracite-500 hover:bg-cream-200'
              }`}
            >
              {s || 'Toutes'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-cream-300 border-t-gold-500"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-anthracite-400 text-lg">Aucune commande</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-cream-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-cream-100">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">#</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Client</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Téléphone</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Ville</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Total</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Statut</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Date</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-cream-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-anthracite-800">#{order.id}</td>
                    <td className="px-6 py-4 text-anthracite-700">{order.nom_client}</td>
                    <td className="px-6 py-4 text-anthracite-500">{order.telephone}</td>
                    <td className="px-6 py-4 text-anthracite-500">{order.ville}</td>
                    <td className="px-6 py-4 font-bold text-gold-600">{order.total.toFixed(2)} FCFA</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statutColor(order.statut)}`}>
                        {order.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-anthracite-400 text-sm">
                      {new Date(order.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 items-center">
                        <button onClick={() => setSelectedOrder(order)} className="p-2 text-gold-600 hover:bg-gold-50 rounded-md transition-colors">
                          <FiEye size={16} />
                        </button>
                        <select
                          value={order.statut}
                          onChange={(e) => updateStatut(order.id, e.target.value)}
                          className="text-xs border border-cream-300 rounded-md px-2 py-1.5 bg-white text-anthracite-700 focus:outline-none focus:ring-1 focus:ring-gold-400"
                        >
                          <option value="en attente">En attente</option>
                          <option value="confirmée">Confirmée</option>
                          <option value="livrée">Livrée</option>
                          <option value="annulée">Annulée</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 bg-anthracite-900/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 border border-cream-200 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-anthracite-800">Commande #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-cream-400 hover:text-anthracite-700 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-cream-50 rounded-md p-4 border border-cream-200">
                <h3 className="font-semibold text-anthracite-800 mb-2">Informations client</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="text-anthracite-400">Nom:</span> <span className="text-anthracite-700">{selectedOrder.nom_client}</span></p>
                  <p><span className="text-anthracite-400">Téléphone:</span> <span className="text-anthracite-700">{selectedOrder.telephone}</span></p>
                  <p><span className="text-anthracite-400">Adresse:</span> <span className="text-anthracite-700">{selectedOrder.adresse}</span></p>
                  <p><span className="text-anthracite-400">Ville:</span> <span className="text-anthracite-700">{selectedOrder.ville}</span></p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-anthracite-800 mb-2">Articles</h3>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-cream-50 rounded-md p-3 border border-cream-200">
                      <div>
                        <p className="font-medium text-anthracite-800">{item.product_nom}</p>
                        <p className="text-sm text-anthracite-400">× {item.quantite} à {item.prix_unitaire.toFixed(2)} FCFA</p>
                      </div>
                      <p className="font-bold text-anthracite-700">{(item.prix_unitaire * item.quantite).toFixed(2)} FCFA</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-cream-200 pt-4 flex justify-between font-bold text-lg">
                <span className="text-anthracite-800">Total</span>
                <span className="text-gold-600">{selectedOrder.total.toFixed(2)} FCFA</span>
              </div>

              <div className="bg-cream-50 rounded-md p-4 border border-cream-200">
                <h3 className="font-semibold text-anthracite-800 mb-2">Changer le statut</h3>
                <div className="flex gap-2 flex-wrap">
                  {['en attente', 'confirmée', 'livrée', 'annulée'].map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatut(selectedOrder.id, s)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize border transition-all ${
                        selectedOrder.statut === s ? statutColor(s) : 'bg-white text-anthracite-400 border-cream-300 hover:bg-cream-100'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
