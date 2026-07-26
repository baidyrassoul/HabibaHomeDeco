import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { FiArrowLeft } from 'react-icons/fi'
import apiFetch from '../api'

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    nom_client: '',
    telephone: '',
    adresse: '',
    ville: ''
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.nom_client || !form.telephone || !form.adresse || !form.ville) {
      setError('Veuillez remplir tous les champs.')
      return
    }

    if (items.length === 0) {
      setError('Votre panier est vide.')
      return
    }

    setLoading(true)
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map(item => ({
            product_id: item.id,
            quantite: item.quantite
          }))
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      clearCart()
      navigate('/order-confirmation', { state: { order: data } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold font-serif text-anthracite-800 mb-4">Votre panier est vide</h2>
        <Link to="/catalog" className="btn-primary inline-block">Parcourir le catalogue</Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link to="/cart" className="inline-flex items-center gap-2 text-anthracite-400 hover:text-gold-500 mb-8 transition-colors">
        <FiArrowLeft /> Retour au panier
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800 mb-6 sm:mb-8">Finaliser la commande</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-lg p-6 shadow-sm border border-cream-200">
          <h3 className="font-bold text-anthracite-800 mb-6 text-lg">Informations de livraison</h3>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-md mb-6 text-sm border border-red-200">{error}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-anthracite-600 mb-1">Nom complet *</label>
              <input
                type="text"
                name="nom_client"
                value={form.nom_client}
                onChange={handleChange}
                className="input-field"
                placeholder="Votre nom complet"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-anthracite-600 mb-1">Téléphone *</label>
              <input
                type="tel"
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
                className="input-field"
                placeholder="+221 77 739 08 26"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-anthracite-600 mb-1">Adresse *</label>
              <input
                type="text"
                name="adresse"
                value={form.adresse}
                onChange={handleChange}
                className="input-field"
                placeholder="Adresse complète"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-anthracite-600 mb-1">Ville *</label>
              <input
                type="text"
                name="ville"
                value={form.ville}
                onChange={handleChange}
                className="input-field"
                placeholder="Dakar"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-8 py-4 text-lg"
          >
            {loading ? 'Envoi en cours...' : 'Confirmer la commande'}
          </button>
        </form>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg p-6 shadow-sm sticky top-24 border border-cream-200">
            <h3 className="font-bold text-anthracite-800 mb-4 text-lg">Votre commande</h3>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-anthracite-500">{item.nom} × {item.quantite}</span>
                  <span className="font-medium text-anthracite-700">{(item.prix * item.quantite).toFixed(2)} FCFA</span>
                </div>
              ))}
            </div>
            <div className="border-t border-cream-200 pt-4 flex justify-between font-bold text-lg">
              <span className="text-anthracite-800">Total</span>
              <span className="text-gold-600">{total.toFixed(2)} FCFA</span>
            </div>
            <p className="text-xs text-anthracite-400 mt-4">
              Paiement à la livraison. Un conseiller vous contactera pour confirmer votre commande.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
