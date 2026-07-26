import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-anthracite-800 text-cream-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.png" alt="Habiba Home Deco" className="h-9 w-auto rounded opacity-90" />
              <h3 className="text-xl font-bold font-serif text-gold-400">Habiba Home Deco</h3>
            </div>
            <p className="text-cream-400 text-sm leading-relaxed italic">
              L'élégance habille votre maison
            </p>
            <p className="text-cream-400 text-sm leading-relaxed mt-3">
              Votre destination pour une décoration d'intérieur chaleureuse et élégante.
              Des pièces soigneusement sélectionnées pour transformer votre maison en un cocon de style.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-cream-100">Navigation</h4>
            <div className="space-y-2">
              <Link to="/" className="block text-cream-400 hover:text-gold-400 transition-colors text-sm">Accueil</Link>
              <Link to="/catalog" className="block text-cream-400 hover:text-gold-400 transition-colors text-sm">Catalogue</Link>
              <Link to="/cart" className="block text-cream-400 hover:text-gold-400 transition-colors text-sm">Panier</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-cream-100">Contact</h4>
            <div className="space-y-2 text-cream-400 text-sm">
              <p>Tél : +221 77 739 08 26</p>
              <p>Email : contact@habibahomedecore.com</p>
              <p>Adresse : Dakar, Sénégal</p>
            </div>
          </div>
        </div>
        <div className="border-t border-anthracite-600 mt-8 pt-6 text-center text-cream-500 text-sm">
          © {new Date().getFullYear()} Habiba Home Deco. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}
