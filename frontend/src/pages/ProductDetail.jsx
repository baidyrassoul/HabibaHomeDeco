import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { FiArrowLeft, FiShoppingBag, FiMinus, FiPlus } from 'react-icons/fi'
import apiFetch from '../api'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); observer.unobserve(el) } },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}

function RevealDiv({ children, className = '', ...props }) {
  const ref = useReveal()
  return <div ref={ref} className={`reveal ${className}`} {...props}>{children}</div>
}

const categoryIcons = {
  'Salon': '🛋️', 'Cuisine': '🍽️', 'Chambre': '🛏️',
  'Décoration Murale': '🖼️', 'Luminaires': '💡',
  'Salle de Bain': '🛁', 'Bureau': '🪑', 'Extérieur': '🌿'
}

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()

  useEffect(() => {
    apiFetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    addItem(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-cream-300 border-t-gold-500"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-anthracite-400 text-lg">Produit non trouvé</p>
        <Link to="/catalog" className="btn-primary mt-4 inline-block">Retour au catalogue</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link to="/catalog" className="inline-flex items-center gap-2 text-anthracite-400 hover:text-gold-500 mb-8 transition-colors">
        <FiArrowLeft /> Retour au catalogue
      </Link>

      <div className="grid md:grid-cols-2 gap-6 md:gap-12">
        <RevealDiv>
          <div className="rounded-xl overflow-hidden aspect-square bg-cream-100">
            {product.image_url ? (
              <img src={product.image_url} alt={product.nom} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            ) : (
              <div className="w-full h-full product-placeholder flex items-center justify-center">
                <span className="text-8xl opacity-30">{categoryIcons[product.categorie_nom] || '✨'}</span>
              </div>
            )}
          </div>
        </RevealDiv>

        <RevealDiv className="delay-200">
          <span className="text-xs text-gold-600 bg-gold-50 border border-gold-200 px-3 py-1 rounded-full uppercase tracking-wide font-medium">{product.categorie_nom}</span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mt-4 mb-4">{product.nom}</h1>
          <p className="text-2xl sm:text-3xl text-gold-600 font-bold mb-6">{product.prix.toFixed(2)} FCFA</p>

          <div className="mb-6">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              product.stock > 0
                ? 'bg-sage-100 text-sage-700 border border-sage-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}>
              {product.stock > 0 ? `${product.stock} en stock` : 'Rupture de stock'}
            </span>
          </div>

          <div className="mb-8">
            <h3 className="font-semibold text-anthracite-800 mb-2">Description</h3>
            <p className="text-anthracite-500 leading-relaxed">{product.description || 'Aucune description disponible.'}</p>
          </div>

          {product.stock > 0 && (
            <div className="mb-8">
              <h3 className="font-semibold text-anthracite-800 mb-3">Quantité</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-md border border-cream-300 flex items-center justify-center hover:bg-cream-100 transition-colors text-anthracite-600"
                >
                  <FiMinus />
                </button>
                <span className="text-xl font-semibold w-12 text-center text-anthracite-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-10 h-10 rounded-md border border-cream-300 flex items-center justify-center hover:bg-cream-100 transition-colors text-anthracite-600"
                >
                  <FiPlus />
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`w-full py-4 rounded-md font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-300 ${
              added
                ? 'bg-sage-500 text-white'
                : product.stock > 0
                  ? 'btn-primary'
                  : 'bg-cream-300 text-anthracite-400 cursor-not-allowed'
            }`}
          >
            <FiShoppingBag />
            {added ? 'Ajouté au panier !' : product.stock > 0 ? 'Ajouter au panier' : 'Indisponible'}
          </button>
        </RevealDiv>
      </div>
    </div>
  )
}
