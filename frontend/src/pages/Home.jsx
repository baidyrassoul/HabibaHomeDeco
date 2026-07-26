import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiStar, FiTruck, FiShield, FiHeart } from 'react-icons/fi'
import apiFetch from '../api'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); observer.unobserve(el) } },
      { threshold: 0.12 }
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

const categoryPhotos = {
  'Salon': 'linear-gradient(135deg, #E8D5B8 0%, #D4B47A 50%, #C49E5E 100%)',
  'Cuisine': 'linear-gradient(135deg, #F5EDE1 0%, #E2CCA0 50%, #D4C0A0 100%)',
  'Chambre': 'linear-gradient(135deg, #E4EAE2 0%, #C9D5C5 50%, #A8BCA2 100%)',
  'Décoration Murale': 'linear-gradient(135deg, #EDE1CF 0%, #D4B47A 50%, #B08D57 100%)',
  'Luminaires': 'linear-gradient(135deg, #F0E5CE 0%, #E2CCA0 50%, #C49E5E 100%)',
  'Salle de Bain': 'linear-gradient(135deg, #E8E4DF 0%, #D1C9BF 50%, #B5A899 100%)',
  'Bureau': 'linear-gradient(135deg, #EDE1CF 0%, #D4C0A0 50%, #9A7A4A 100%)',
  'Extérieur': 'linear-gradient(135deg, #C9D5C5 0%, #A8BCA2 50%, #87A37E 100%)',
}

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [currentSlide, setCurrentSlide] = useState(0)

  const slides = [
    { title: 'L\'élégance habille votre maison', subtitle: 'Des pièces soigneusement sélectionnées pour créer un intérieur chaleureux et raffiné.', accent: 'Cadeaux & Nouveautés' },
    { title: 'Créez votre cocon', subtitle: 'Coussins, rideaux, tableaux... Chaque détail compte pour un intérieur qui vous ressemble.', accent: 'Collections exclusives' },
    { title: 'La lumière transforme tout', subtitle: 'Nos luminaires en rattan et cristal apportent une atmosphère unique à chaque pièce.', accent: 'Éclairage déco' },
  ]

  useEffect(() => {
    apiFetch('/api/products?featured=true')
      .then(res => res.json())
      .then(setFeatured)
      .catch(console.error)
    apiFetch('/api/categories')
      .then(res => res.json())
      .then(setCategories)
      .catch(console.error)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div>
      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-[80vh] md:min-h-[90vh] flex items-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #FAF6F0 0%, #F5EDE1 30%, #EDE1CF 60%, #E8D5B8 100%)' }}>
        {/* Decorative blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full opacity-20 animate-pulse-glow" style={{ background: 'radial-gradient(circle, #B08D57 0%, transparent 70%)' }}></div>
          <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full opacity-15 animate-pulse-glow" style={{ background: 'radial-gradient(circle, #C49E5E 0%, transparent 70%)', animationDelay: '1.5s' }}></div>
          <div className="absolute top-1/3 right-1/4 w-64 h-64 rounded-full opacity-10 animate-float" style={{ background: 'radial-gradient(circle, #A8BCA2 0%, transparent 70%)' }}></div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 left-[10%] text-6xl opacity-10 animate-float pointer-events-none">🖼️</div>
        <div className="absolute bottom-32 right-[8%] text-5xl opacity-10 animate-float-delay pointer-events-none">🛋️</div>
        <div className="absolute top-1/2 left-[5%] text-4xl opacity-10 animate-float pointer-events-none" style={{ animationDelay: '1s' }}>💡</div>
        <div className="absolute bottom-20 left-[30%] text-4xl opacity-10 animate-float-delay pointer-events-none">🪴</div>

        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center relative z-10 w-full">
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm border border-gold-200/50 rounded-full px-4 py-1.5 mb-6 animate-fade-in-up">
              <span className="w-2 h-2 bg-gold-500 rounded-full"></span>
              <span className="text-xs font-medium text-gold-700 tracking-wider uppercase">{slides[currentSlide].accent}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-serif text-anthracite-800 leading-[1.1] mb-6 animate-fade-in-up delay-100">
              {slides[currentSlide].title.split(' ').map((word, i) => (
                <span key={i}>
                  {i === slides[currentSlide].title.split(' ').length - 1
                    ? <span className="text-gold-500">{word} </span>
                    : word + ' '}
                </span>
              ))}
            </h1>

            <p className="text-base sm:text-lg text-anthracite-500 mb-8 leading-relaxed max-w-lg animate-fade-in-up delay-200">
              {slides[currentSlide].subtitle}
            </p>

            <div className="flex flex-wrap gap-4 animate-fade-in-up delay-300">
              <Link to="/catalog" className="btn-primary text-base flex items-center gap-2">
                Explorer la collection <FiArrowRight />
              </Link>
            </div>

            {/* Slide indicators */}
            <div className="flex gap-2 mt-10 animate-fade-in-up delay-400">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === currentSlide ? 'w-10 bg-gold-500' : 'w-4 bg-gold-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Hero visual grid */}
          <div className="animate-fade-in-scale delay-200 hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden shadow-xl h-40 xl:h-52 relative" style={{ background: 'linear-gradient(145deg, #E8D5B8, #D4B47A)' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-7xl opacity-60">🖼️</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/30 to-transparent">
                    <p className="text-white text-xs font-medium">Tableaux muraux</p>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden shadow-xl h-28 xl:h-36 relative" style={{ background: 'linear-gradient(145deg, #E4EAE2, #A8BCA2)' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl opacity-60">🛏️</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/30 to-transparent">
                    <p className="text-white text-xs font-medium">Chambres à coucher</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-2xl overflow-hidden shadow-xl h-28 xl:h-36 relative" style={{ background: 'linear-gradient(145deg, #F0E5CE, #C49E5E)' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl opacity-60">💡</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/30 to-transparent">
                    <p className="text-white text-xs font-medium">Luminaires</p>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden shadow-xl h-40 xl:h-52 relative" style={{ background: 'linear-gradient(145deg, #EDE1CF, #B08D57)' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-7xl opacity-60">🛋️</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/30 to-transparent">
                    <p className="text-white text-xs font-medium">Salon & Canapés</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TRUST BAR ===== */}
      <section className="bg-white border-y border-cream-200">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-center">
            {[
              { icon: FiTruck, text: 'Livraison à Dakar', sub: 'Gratuite dès 50 000 FCFA' },
              { icon: FiShield, text: 'Paiement à la livraison', sub: 'Sécurisé & pratique' },
              { icon: FiHeart, text: 'Pièces uniques', sub: 'Sélection exclusive' },
              { icon: FiStar, text: 'Conseil déco gratuit', sub: 'Par notre équipe' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 justify-center">
                <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center shrink-0 border border-gold-200/50">
                  <item.icon size={18} className="text-gold-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-anthracite-800">{item.text}</p>
                  <p className="text-xs text-anthracite-400">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <RevealDiv className="text-center mb-14">
            <p className="text-gold-500 text-sm font-medium tracking-widest uppercase mb-3">Explorez par pièce</p>
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mb-3">Nos Collections</h2>
            <p className="text-anthracite-400 max-w-xl mx-auto">
              Du salon à la chambre, trouvez l'inspiration pour chaque espace de votre maison
            </p>
          </RevealDiv>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {categories.map((cat, i) => (
              <RevealDiv key={cat.id} className={`delay-${(i % 4) * 100}`}>
                <Link
                  to={`/catalog?categorie=${cat.id}`}
                  className="group block rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative"
                  style={{ background: categoryPhotos[cat.nom] || 'linear-gradient(145deg, #EDE1CF, #D4C0A0)' }}
                >
                  <div className="aspect-[4/5] flex flex-col items-center justify-center p-6 relative">
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-500"></div>
                    <span className="text-5xl md:text-6xl mb-3 group-hover:scale-125 transition-transform duration-500 drop-shadow-lg relative z-10">
                      {categoryIcons[cat.nom] || '✨'}
                    </span>
                    <h3 className="font-semibold text-white text-sm md:text-base relative z-10 drop-shadow-md text-center">
                      {cat.nom}
                    </h3>
                    <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 relative z-10">
                      <span className="text-xs text-white/80 flex items-center gap-1">Voir plus <FiArrowRight size={12} /></span>
                    </div>
                  </div>
                </Link>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      {featured.length > 0 && (
        <section className="py-16 md:py-24 px-4" style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF6F0 100%)' }}>
          <div className="max-w-7xl mx-auto">
            <RevealDiv className="text-center mb-14">
              <p className="text-gold-500 text-sm font-medium tracking-widest uppercase mb-3">Sélection premium</p>
              <h2 className="text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mb-3">Nos Coups de Coeur</h2>
              <p className="text-anthracite-400 max-w-xl mx-auto">
                Les pièces préférées de notre équipe, choisies avec passion pour sublimer votre intérieur
              </p>
            </RevealDiv>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
              {featured.map((product, i) => {
                const placeholderClass = `product-placeholder-${(i % 4) + 1}`
                return (
                  <RevealDiv key={product.id} className={`delay-${(i % 4) * 100}`}>
                    <Link to={`/product/${product.id}`} className="card group block">
                      <div className="aspect-square overflow-hidden relative">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.nom} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className={`w-full h-full ${placeholderClass} flex items-center justify-center`}>
                            <span className="text-7xl opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500">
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
                      <div className="p-5">
                        <p className="text-[10px] text-gold-600 uppercase tracking-widest font-semibold mb-1.5">{product.categorie_nom}</p>
                        <h3 className="font-semibold text-anthracite-800 group-hover:text-gold-600 transition-colors duration-300 leading-snug">{product.nom}</h3>
                        <div className="flex items-center justify-between mt-3">
                          <p className="text-gold-600 font-bold text-lg">{product.prix.toFixed(0)} <span className="text-xs font-normal">FCFA</span></p>
                        </div>
                      </div>
                    </Link>
                  </RevealDiv>
                )
              })}
            </div>

            <RevealDiv className="text-center mt-14">
              <Link to="/catalog" className="btn-outline">
                Voir tout le catalogue
              </Link>
            </RevealDiv>
          </div>
        </section>
      )}

      {/* ===== INSPIRATION BANNER ===== */}
      <section className="relative py-16 md:py-32 px-4 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #3D3226 0%, #443A33 40%, #544840 100%)' }}></div>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-[15%] text-[120px] pointer-events-none">🖼️</div>
          <div className="absolute bottom-10 right-[15%] text-[100px] pointer-events-none">🛋️</div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[150px] pointer-events-none">🏠</div>
        </div>
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/3 w-80 h-80 bg-gold-400/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-gold-300/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <RevealDiv>
            <p className="text-gold-400/80 tracking-[0.3em] uppercase text-xs mb-6">Notre philosophie</p>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold font-serif text-cream-100 mb-6 leading-tight">
              Votre intérieur,<br />
              <span className="text-gold-400">notre passion</span>
            </h2>
            <p className="text-cream-400 text-base md:text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              Chaque pièce de notre collection est sélectionnée avec soin pour apporter chaleur, caractère et élégance à votre foyer. Des tableaux aux coussins, des luminaires aux vases — nous composons avec vous l'intérieur de vos rêves.
            </p>
            <Link to="/catalog" className="btn-primary text-base">
              Découvrir nos créations
            </Link>
          </RevealDiv>
        </div>
      </section>

      {/* ===== INSPIRATION GRID ===== */}
      <section className="py-16 md:py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <RevealDiv className="text-center mb-14">
            <p className="text-gold-500 text-sm font-medium tracking-widest uppercase mb-3">L'inspiration déco</p>
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mb-3">Idées pour chaque pièce</h2>
          </RevealDiv>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { emoji: '🖼️', title: 'Tableaux & Muraux', desc: 'Donnez du caractère à vos murs avec nos tableaux, miroirs et étagères décoratives. Un seul détail peut transformer une pièce.', gradient: 'linear-gradient(145deg, #EDE1CF, #D4B47A)' },
              { emoji: '🛏️', title: 'Chambres à coucher', desc: 'Créez un cocon de douceur avec nos sets de literie, coussins et rideaux. Le confort rencontre l\'élégance.', gradient: 'linear-gradient(145deg, #E4EAE2, #A8BCA2)' },
              { emoji: '🛋️', title: 'Salon & Séjour', desc: 'Des coussins aux plaids, des vases aux bougeoirs, habillez votre salon de style et de personnalité.', gradient: 'linear-gradient(145deg, #F0E5CE, #C49E5E)' },
            ].map((item, i) => (
              <RevealDiv key={i} className={`delay-${i * 200}`}>
                <div className="card group overflow-hidden">
                  <div className="h-48 relative flex items-center justify-center" style={{ background: item.gradient }}>
                    <span className="text-7xl opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-500">{item.emoji}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold font-serif text-anthracite-800 mb-2">{item.title}</h3>
                    <p className="text-anthracite-400 text-sm leading-relaxed">{item.desc}</p>
                    <Link to="/catalog" className="inline-flex items-center gap-1 text-gold-600 font-medium text-sm mt-4 group-hover:gap-2 transition-all duration-300">
                      Découvrir <FiArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-12 md:py-20 px-4" style={{ background: 'linear-gradient(135deg, #F5EDE1 0%, #EDE1CF 50%, #E8D5B8 100%)' }}>
        <div className="max-w-3xl mx-auto text-center">
          <RevealDiv>
            <span className="text-5xl mb-6 block">✨</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-anthracite-800 mb-4">
              Prêt à transformer votre intérieur ?
            </h2>
            <p className="text-anthracite-500 text-base md:text-lg mb-8">
              Parcourez notre catalogue et trouvez les pièces qui feront briller votre maison.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/catalog" className="btn-primary">Parcourir le catalogue</Link>
            </div>
          </RevealDiv>
        </div>
      </section>
    </div>
  )
}
