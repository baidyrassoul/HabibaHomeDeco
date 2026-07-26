import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { FiFilter, FiShoppingBag, FiHeart } from 'react-icons/fi'
import apiFetch from '../api'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); observer.unobserve(el) } },
      { threshold: 0.08 }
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

export default function Catalog() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const { addItem } = useCart()

  const activeCategory = searchParams.get('categorie') || ''

  useEffect(() => {
    apiFetch('/api/categories')
      .then(res => res.json())
      .then(setCategories)
      .catch(console.error)
  }, [])

  useEffect(() => {
    setLoading(true)
    let url = '/api/products?'
    if (activeCategory) url += `categorie_id=${activeCategory}&`
    if (search) url += `search=${search}&`
    apiFetch(url)
      .then(res => res.json())
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [activeCategory, search])

  const handleFilter = (catId) => {
    if (catId) setSearchParams({ categorie: catId })
    else setSearchParams({})
  }

  const getActiveCatName = () => {
    if (!activeCategory) return 'Tous les produits'
    const cat = categories.find(c => c.id === parseInt(activeCategory))
    return cat ? cat.nom : 'Produits'
  }

  return (
    <div>
      {/* Header */}
      <div className="py-12 px-4" style={{ background: 'linear-gradient(135deg, #FAF6F0 0%, #F5EDE1 50%, #EDE1CF 100%)' }}>
        <div className="max-w-7xl mx-auto">
          <RevealDiv>
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mb-2">{getActiveCatName()}</h1>
            <p className="text-anthracite-400">{products.length} produit{products.length !== 1 ? 's' : ''} disponible{products.length !== 1 ? 's' : ''}</p>
          </RevealDiv>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & filter bar */}
        <RevealDiv className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <button
              onClick={() => handleFilter('')}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                !activeCategory
                  ? 'bg-gold-500 text-white shadow-md shadow-gold-500/25'
                  : 'bg-cream-200 text-anthracite-500 hover:bg-cream-300'
              }`}
            >
              Tout
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => handleFilter(String(cat.id))}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-1.5 ${
                  activeCategory === String(cat.id)
                    ? 'bg-gold-500 text-white shadow-md shadow-gold-500/25'
                    : 'bg-cream-200 text-anthracite-500 hover:bg-cream-300'
                }`}
              >
                <span className="text-sm">{categoryIcons[cat.nom]}</span>
                {cat.nom}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field w-full md:w-72"
          />
        </RevealDiv>

        {/* Products */}
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-2 border-cream-300 border-t-gold-500 animate-spin"></div>
              <p className="text-anthracite-400 text-sm">Chargement...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <span className="text-6xl block mb-4 opacity-30">🔍</span>
            <p className="text-anthracite-400 text-lg mb-2">Aucun produit trouvé</p>
            <p className="text-anthracite-300 text-sm">Essayez une autre catégorie ou recherche</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, i) => {
              const placeholderClass = `product-placeholder-${(i % 4) + 1}`
              return (
                <RevealDiv key={product.id} className={`delay-${(i % 4) * 100}`}>
                  <div className="card group">
                    <Link to={`/product/${product.id}`}>
                      <div className="aspect-square overflow-hidden relative">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.nom} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className={`w-full h-full ${placeholderClass} flex items-center justify-center`}>
                            <span className="text-6xl opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500">
                              {categoryIcons[product.categorie_nom] || '✨'}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        {product.featured === 1 && (
                          <div className="absolute top-3 left-3 bg-gold-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg">
                            Coup de coeur
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="p-4">
                      <p className="text-[10px] text-gold-600 uppercase tracking-widest font-semibold mb-1">{product.categorie_nom}</p>
                      <Link to={`/product/${product.id}`}>
                        <h3 className="font-semibold text-anthracite-800 hover:text-gold-600 transition-colors duration-300 leading-snug">{product.nom}</h3>
                      </Link>
                      <div className="flex items-center justify-between mt-3">
                        <p className="text-gold-600 font-bold text-lg">{product.prix.toFixed(0)} <span className="text-xs font-normal">FCFA</span></p>
                        <button
                          onClick={(e) => { e.preventDefault(); addItem(product); }}
                          className="w-10 h-10 rounded-full bg-gold-500 hover:bg-gold-600 text-white flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-gold-500/30 hover:scale-110"
                          title="Ajouter au panier"
                        >
                          <FiShoppingBag size={14} />
                        </button>
                      </div>
                      {product.stock <= 0 && (
                        <p className="text-red-400 text-xs mt-2 font-medium">Rupture de stock</p>
                      )}
                    </div>
                  </div>
                </RevealDiv>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
