import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'
import apiFetch from '../api'

export default function AdminProducts() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    nom: '', description: '', prix: '', categorie_id: '', stock: '', featured: false
  })
  const [image, setImage] = useState(null)

  const fetchProducts = () => {
    apiFetch('/api/products')
      .then(res => res.json())
      .then(setProducts)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchProducts()
    apiFetch('/api/categories')
      .then(res => res.json())
      .then(setCategories)
      .catch(console.error)
  }, [])

  const openCreate = () => {
    setEditingProduct(null)
    setForm({ nom: '', description: '', prix: '', categorie_id: '', stock: '', featured: false })
    setImage(null)
    setShowModal(true)
  }

  const openEdit = (product) => {
    setEditingProduct(product)
    setForm({
      nom: product.nom,
      description: product.description || '',
      prix: product.prix,
      categorie_id: product.categorie_id,
      stock: product.stock,
      featured: !!product.featured
    })
    setImage(null)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('nom', form.nom)
    formData.append('description', form.description)
    formData.append('prix', form.prix)
    formData.append('categorie_id', form.categorie_id)
    formData.append('stock', form.stock)
    formData.append('featured', form.featured ? 'true' : 'false')
    if (image) formData.append('image', image)

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products'
    const method = editingProduct ? 'PUT' : 'POST'

    const res = await apiFetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    })

    if (res.ok) {
      setShowModal(false)
      fetchProducts()
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return
    await apiFetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
    fetchProducts()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800">Produits</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm sm:text-base whitespace-nowrap">
          <FiPlus /> Ajouter un produit
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-cream-300 border-t-gold-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-cream-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-cream-100">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Image</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Nom</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Catégorie</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Prix</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Stock</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {products.map(product => (
                  <tr key={product.id} className="hover:bg-cream-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #F5EDE1, #D4B47A)' }}>
                        {product.image_url ? (
                          <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs opacity-30 font-serif text-gold-700">H</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-anthracite-800">{product.nom}</td>
                    <td className="px-6 py-4 text-anthracite-500">{product.categorie_nom}</td>
                    <td className="px-6 py-4 text-anthracite-800 font-medium">{product.prix.toFixed(2)} FCFA</td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-medium ${product.stock > 0 ? 'text-sage-600' : 'text-red-500'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(product)} className="p-2 text-gold-600 hover:bg-gold-50 rounded-md transition-colors"><FiEdit2 size={16} /></button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-md transition-colors"><FiTrash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-anthracite-900/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 border border-cream-200 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-anthracite-800">
                {editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-cream-400 hover:text-anthracite-700 transition-colors">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-anthracite-600 mb-1">Nom *</label>
                <input type="text" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-anthracite-600 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-field" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-anthracite-600 mb-1">Prix (FCFA) *</label>
                  <input type="number" step="0.01" value={form.prix} onChange={e => setForm({...form, prix: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-anthracite-600 mb-1">Stock</label>
                  <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-anthracite-600 mb-1">Catégorie *</label>
                <select value={form.categorie_id} onChange={e => setForm({...form, categorie_id: e.target.value})} className="input-field" required>
                  <option value="">Sélectionner...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-anthracite-600 mb-1">Photo</label>
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} className="input-field" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} className="rounded border-cream-400 text-gold-500 focus:ring-gold-400" />
                <label htmlFor="featured" className="text-sm text-anthracite-600">Produit en vedette</label>
              </div>
              <button type="submit" className="btn-primary w-full">
                {editingProduct ? 'Mettre à jour' : 'Créer le produit'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
