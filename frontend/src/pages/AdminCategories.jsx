import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'
import apiFetch from '../api'

export default function AdminCategories() {
  const { token } = useAuth()
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [nom, setNom] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchCategories = () => {
    apiFetch('/api/categories')
      .then(res => res.json())
      .then(setCategories)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCategories() }, [])

  const openCreate = () => { setEditingCategory(null); setNom(''); setShowModal(true) }
  const openEdit = (cat) => { setEditingCategory(cat); setNom(cat.nom); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories'
    const method = editingCategory ? 'PUT' : 'POST'
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ nom })
    })
    if (res.ok) { setShowModal(false); fetchCategories() }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette catégorie ? Les produits associés seront aussi supprimés.')) return
    await apiFetch(`/api/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
    fetchCategories()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-anthracite-800">Catégories</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm sm:text-base whitespace-nowrap">
          <FiPlus /> Ajouter une catégorie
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
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">ID</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Nom</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-anthracite-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {categories.map(cat => (
                  <tr key={cat.id} className="hover:bg-cream-50 transition-colors">
                    <td className="px-6 py-4 text-anthracite-400">{cat.id}</td>
                    <td className="px-6 py-4 font-medium text-anthracite-800">{cat.nom}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(cat)} className="p-2 text-gold-600 hover:bg-gold-50 rounded-md transition-colors"><FiEdit2 size={16} /></button>
                        <button onClick={() => handleDelete(cat.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-md transition-colors"><FiTrash2 size={16} /></button>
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
          <div className="bg-white rounded-lg w-full max-w-md p-6 border border-cream-200 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-anthracite-800">
                {editingCategory ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-cream-400 hover:text-anthracite-700 transition-colors">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-anthracite-600 mb-1">Nom *</label>
                <input type="text" value={nom} onChange={e => setNom(e.target.value)} className="input-field" required />
              </div>
              <button type="submit" className="btn-primary w-full">
                {editingCategory ? 'Mettre à jour' : 'Créer'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
