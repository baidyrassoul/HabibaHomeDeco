import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { FiShoppingBag, FiMenu, FiX, FiLogOut, FiHome, FiGrid, FiPackage } from 'react-icons/fi'
import { useState, useEffect } from 'react'

export default function Navbar({ admin }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (admin) return
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [admin])

  if (admin) {
    return (
      <nav className="bg-anthracite-800 text-cream-100 shadow-lg relative z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4 flex justify-between items-center">
          <Link to="/admin" className="text-base sm:text-xl font-bold font-serif text-gold-400 truncate">Habiba Home Deco - Admin</Link>
          <div className="hidden md:flex space-x-6">
            <Link to="/admin" className="hover:text-gold-300 flex items-center gap-1 transition-colors"><FiHome /> Dashboard</Link>
            <Link to="/admin/products" className="hover:text-gold-300 flex items-center gap-1 transition-colors"><FiPackage /> Produits</Link>
            <Link to="/admin/categories" className="hover:text-gold-300 flex items-center gap-1 transition-colors"><FiGrid /> Catégories</Link>
            <Link to="/admin/orders" className="hover:text-gold-300 flex items-center gap-1 transition-colors"><FiShoppingBag /> Commandes</Link>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { logout(); navigate('/') }} className="hidden md:flex hover:text-gold-300 items-center gap-1 transition-colors text-sm"><FiLogOut /> Déconnexion</button>
            <button className="md:hidden text-cream-100" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-anthracite-700 border-t border-anthracite-600 px-4 py-3 space-y-3">
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="block hover:text-gold-300 transition-colors py-1">Dashboard</Link>
            <Link to="/admin/products" onClick={() => setMenuOpen(false)} className="block hover:text-gold-300 transition-colors py-1">Produits</Link>
            <Link to="/admin/categories" onClick={() => setMenuOpen(false)} className="block hover:text-gold-300 transition-colors py-1">Catégories</Link>
            <Link to="/admin/orders" onClick={() => setMenuOpen(false)} className="block hover:text-gold-300 transition-colors py-1">Commandes</Link>
            <button onClick={() => { logout(); navigate('/') }} className="block hover:text-gold-300 transition-colors py-1 text-left w-full">Déconnexion</button>
          </div>
        )}
      </nav>
    )
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-cream-50/95 backdrop-blur-md shadow-md border-b border-cream-300/50'
        : 'bg-cream-50/80 backdrop-blur-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3 text-2xl font-bold font-serif text-gold-600 tracking-wide">
          <img src="/logo.png" alt="Habiba Home Deco" className="h-10 w-auto rounded" />
          <span className="hidden sm:inline">Habiba Home Deco</span>
        </Link>

        <div className="hidden md:flex space-x-8 items-center">
          <Link to="/" className="text-anthracite-600 hover:text-gold-500 font-medium transition-colors duration-200">Accueil</Link>
          <Link to="/catalog" className="text-anthracite-600 hover:text-gold-500 font-medium transition-colors duration-200">Catalogue</Link>
          <Link to="/cart" className="relative text-anthracite-600 hover:text-gold-500 transition-colors duration-200 flex items-center gap-1">
            <FiShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-gold-500 text-cream-50 text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                {itemCount}
              </span>
            )}
          </Link>
        </div>

        <button className="md:hidden text-anthracite-700" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-cream-50 border-t border-cream-300 px-4 py-4 space-y-3 shadow-lg">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block text-anthracite-700 hover:text-gold-500 font-medium transition-colors">Accueil</Link>
          <Link to="/catalog" onClick={() => setMenuOpen(false)} className="block text-anthracite-700 hover:text-gold-500 font-medium transition-colors">Catalogue</Link>
          <Link to="/cart" onClick={() => setMenuOpen(false)} className="block text-anthracite-700 hover:text-gold-500 font-medium flex items-center gap-2 transition-colors">
            Panier {itemCount > 0 && <span className="bg-gold-500 text-cream-50 text-xs rounded-full px-2 py-0.5">{itemCount}</span>}
          </Link>
        </div>
      )}
    </nav>
  )
}
