import { Link, useLocation } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'

export default function OrderConfirmation() {
  const location = useLocation()
  const order = location.state?.order

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold font-serif text-anthracite-800 mb-4">Aucune commande trouvée</h2>
        <Link to="/catalog" className="btn-primary inline-block">Retour au catalogue</Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center mx-auto mb-6">
        <FiCheckCircle className="text-sage-600" size={40} />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800 mb-4">Commande confirmée !</h1>
      <p className="text-anthracite-500 mb-2">Merci pour votre commande, <strong className="text-anthracite-700">{order.nom_client}</strong></p>
      <p className="text-anthracite-500 mb-8">
        Numéro de commande : <span className="font-bold text-gold-600">#{order.id}</span>
      </p>

      <div className="bg-white rounded-lg p-6 shadow-sm text-left mb-8 border border-cream-200">
        <h3 className="font-bold text-anthracite-800 mb-4">Détails de la commande</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-anthracite-400">Nom</span>
            <span className="font-medium text-anthracite-700">{order.nom_client}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-anthracite-400">Téléphone</span>
            <span className="font-medium text-anthracite-700">{order.telephone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-anthracite-400">Adresse</span>
            <span className="font-medium text-anthracite-700">{order.adresse}, {order.ville}</span>
          </div>
          <div className="border-t border-cream-200 pt-2 mt-2">
            <div className="flex justify-between font-bold text-lg">
              <span className="text-anthracite-800">Total</span>
              <span className="text-gold-600">{order.total.toFixed(2)} FCFA</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h4 className="font-semibold text-anthracite-800 mb-2">Articles commandés :</h4>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm py-1">
              <span className="text-anthracite-500">{item.product_nom} × {item.quantite}</span>
              <span className="text-anthracite-700">{(item.prix_unitaire * item.quantite).toFixed(2)} FCFA</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-anthracite-400 text-sm mb-6">
        Un conseiller va vous contacter prochainement pour confirmer votre commande et organiser la livraison.
      </p>

      <Link to="/catalog" className="btn-primary inline-block">
        Continuer vos achats
      </Link>
    </div>
  )
}
