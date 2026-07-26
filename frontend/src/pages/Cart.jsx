import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { FiTrash2, FiMinus, FiPlus, FiArrowLeft, FiShoppingBag } from 'react-icons/fi'

const categoryIcons = {
  'Salon': '🛋️', 'Cuisine': '🍽️', 'Chambre': '🛏️',
  'Décoration Murale': '🖼️', 'Luminaires': '💡'
}

export default function Cart() {
  const { items, removeItem, updateQuantity, total, itemCount, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <FiShoppingBag className="mx-auto text-cream-400 mb-6" size={80} />
        <h2 className="text-2xl font-bold font-serif text-anthracite-800 mb-4">Votre panier est vide</h2>
        <p className="text-anthracite-400 mb-8">Découvrez nos produits et ajoutez vos coups de coeur au panier</p>
        <Link to="/catalog" className="btn-primary inline-block">Parcourir le catalogue</Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800">Mon Panier</h1>
        <button onClick={clearCart} className="text-red-400 hover:text-red-500 text-sm font-medium transition-colors">Vider le panier</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-lg p-4 shadow-sm flex gap-4 border border-cream-200 hover:shadow-md transition-shadow">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #F5EDE1, #D4B47A)' }}>
                {item.image_url ? (
                  <img src={item.image_url} alt={item.nom} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl opacity-20 font-serif text-gold-700">H</span>
                )}
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-semibold text-anthracite-800 text-sm sm:text-base truncate">{item.nom}</h3>
                  <button onClick={() => removeItem(item.id)} className="text-cream-400 hover:text-red-500 transition-colors">
                    <FiTrash2 size={18} />
                  </button>
                </div>
                <p className="text-gold-600 font-bold mt-1">{item.prix.toFixed(2)} FCFA</p>
                <div className="flex items-center gap-2 sm:gap-3 mt-3">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantite - 1)}
                    className="w-10 h-10 rounded border border-cream-300 flex items-center justify-center hover:bg-cream-100 transition-colors text-anthracite-500"
                  >
                    <FiMinus size={14} />
                  </button>
                  <span className="font-medium w-8 text-center text-anthracite-800">{item.quantite}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantite + 1)}
                    className="w-10 h-10 rounded border border-cream-300 flex items-center justify-center hover:bg-cream-100 transition-colors text-anthracite-500"
                  >
                    <FiPlus size={14} />
                  </button>
                  <span className="ml-auto font-bold text-anthracite-800">{(item.prix * item.quantite).toFixed(2)} FCFA</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg p-6 shadow-sm sticky top-24 border border-cream-200">
            <h3 className="font-bold text-anthracite-800 mb-4 text-lg">Récapitulatif</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-anthracite-400">
                <span>{itemCount} article{itemCount > 1 ? 's' : ''}</span>
              </div>
              <div className="border-t border-cream-200 pt-3 flex justify-between font-bold text-lg">
                <span className="text-anthracite-800">Total</span>
                <span className="text-gold-600">{total.toFixed(2)} FCFA</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full text-center block">
              Passer la commande
            </Link>
            <Link to="/catalog" className="flex items-center justify-center gap-2 mt-4 text-anthracite-400 hover:text-gold-500 text-sm transition-colors">
              <FiArrowLeft size={14} /> Continuer les achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
