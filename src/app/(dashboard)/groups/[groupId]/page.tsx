'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatDate, formatDateTime } from '@/lib/utils'
import { ThemedBackground } from '@/components/ui/ThemedBackground'

interface Category {
  id: string
  name: string
  description: string | null
  points: number
  icon: string | null
  color: string | null
  isActive: boolean
  sortOrder: number
}

interface Member {
  id: string
  name: string | null
  email: string
}

interface Group {
  id: string
  name: string
  role: 'ADMIN' | 'MEMBER'
  seasonStart: string
  seasonEnd: string
  categories: Category[]
  memberships: { user: Member; role: 'ADMIN' | 'MEMBER' }[]
  invites: { id: string; code: string; email: string; accepted: boolean; createdAt: string; inviter: { name: string | null } }[]
}

interface LeaderboardEntry {
  position: number
  id: string
  name: string
  totalPoints: number
  categories: { name: string; points: number; count: number; total: number; icon?: string | null; color?: string | null }[]
  entryCount: number
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[]
  period: 'season' | 'month' | 'week'
  seasonStart: string
  seasonEnd: string
  groupName: string
}

interface Entry {
  id: string
  date: string
  note: string | null
  points: number
  photoUrl: string | null
  category: Category
  user: { id: string; name: string | null }
}

export default function GroupDashboardPage() {
  const router = useRouter()
  const params = useParams()
  const groupId = params.groupId as string

  const [group, setGroup] = useState<Group | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [period, setPeriod] = useState<'season' | 'month' | 'week'>('season')
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'entries' | 'admin'>('leaderboard')

  useEffect(() => {
    fetchGroup()
    fetchLeaderboard()
    fetchEntries()
  }, [groupId, period])

  const fetchGroup = async () => {
    try {
      const response = await fetch(`/api/groups/${groupId}`)
      if (response.ok) {
        const data = await response.json()
        setGroup(data)
      } else if (response.status === 401 || response.status === 403) {
        router.push('/dashboard')
      }
    } catch {
      console.error('Error fetching group')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`/api/leaderboard/${groupId}?period=${period}`)
      if (response.ok) {
        const data = await response.json()
        setLeaderboard(data)
      }
    } catch {
      console.error('Error fetching leaderboard')
    }
  }

  const fetchEntries = async () => {
    try {
      const response = await fetch(`/api/entries?groupId=${groupId}`)
      if (response.ok) {
        const data = await response.json()
        setEntries(data)
      }
    } catch {
      console.error('Error fetching entries')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Gruppo non trovato</h1>
          <Link href="/dashboard" className="mt-4 text-indigo-600 hover:text-indigo-500">
            Torna alla dashboard
          </Link>
        </div>
      </div>
    )
  }

  const isAdmin = group.role === 'ADMIN'

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <ThemedBackground intensity="medium" />
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <h1 className="text-xl font-bold text-gray-900">{group.name}</h1>
              <span className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                {period === 'season' ? 'Stagione' : period === 'month' ? 'Ultimo mese' : 'Ultima settimana'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'season' | 'month' | 'week')}
                className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="season">Stagione completa</option>
                <option value="month">Ultimo mese</option>
                <option value="week">Ultima settimana</option>
              </select>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-t border-gray-200">
            <nav className="flex space-x-8 px-4" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'leaderboard'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                🏆 Classifica
              </button>
              <button
                onClick={() => setActiveTab('entries')}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'entries'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                📝 Azioni
              </button>
              <Link
                href={`/groups/${groupId}/gallery`}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  'border-purple-500 text-purple-600'
                }`}
              >
                🖼️ Galleria
              </Link>
              {isAdmin && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`py-3 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'admin'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  ⚙️ Admin
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'leaderboard' && leaderboard && (
          <LeaderboardView leaderboard={leaderboard} />
        )}

        {activeTab === 'entries' && (
          <EntriesView group={group} entries={entries} onRefresh={fetchEntries} />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminView group={group} onRefresh={fetchGroup} />
        )}
      </main>
    </div>
  )
}

function LeaderboardView({ leaderboard }: { leaderboard: LeaderboardData }) {
  if (leaderboard.leaderboard.length === 0) {
    return (
      <div className="text-center py-16">
        <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h3 className="mt-4 text-lg font-medium text-gray-900">Nessuna azione registrata</h3>
        <p className="mt-2 text-gray-500">La classifica apparirà quando i membri inizieranno ad aggiungere azioni</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pos</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giocatore</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Punti Totali</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dettaglio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {leaderboard.leaderboard.map((player) => (
              <tr key={player.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`font-bold text-lg ${
                    player.position === 1 ? 'text-yellow-600' :
                    player.position === 2 ? 'text-gray-600' :
                    player.position === 3 ? 'text-amber-700' : 'text-gray-900'
                  }`}>
                    #{player.position}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{player.name}</div>
                  <div className="text-sm text-gray-500">{player.entryCount} azioni</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-2xl font-bold text-indigo-600">{player.totalPoints}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {player.categories.map((cat) => (
                      <span
                        key={cat.name}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: cat.color ? `${cat.color}20` : '#f3f4f6',
                          color: cat.color || '#374151',
                        }}
                      >
                        {cat.icon && <span className="mr-1">{cat.icon}</span>}
                        {cat.name}: {cat.total} ({cat.count}×{cat.points})
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function EntriesView({ group, entries, onRefresh }: { group: Group; entries: Entry[]; onRefresh: () => void }) {
  const [showEntryModal, setShowEntryModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState({
    categoryId: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
    photoUrl: '',
  })
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const activeCategories = group.categories.filter((c) => c.isActive)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Il file deve essere un\'immagine')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Il file non può superare i 5MB')
        return
      }
      setError(null)
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  const removePhoto = () => {
    setPhotoFile(null)
    setPhotoPreview(null)
    setFormData({ ...formData, photoUrl: '' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    let photoUrl = formData.photoUrl

    // If a file was selected, upload it first
    if (photoFile) {
      setIsUploading(true)
      try {
        const formDataUpload = new FormData()
        formDataUpload.append('file', photoFile)
        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formDataUpload,
        })
        if (!uploadResponse.ok) {
          const result = await uploadResponse.json()
          throw new Error(result.error || 'Errore durante l\'upload')
        }
        const { url } = await uploadResponse.json()
        photoUrl = url
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Errore durante l\'upload della foto')
        setIsSubmitting(false)
        setIsUploading(false)
        return
      } finally {
        setIsUploading(false)
      }
    }

    try {
      const response = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId: group.id,
          categoryId: formData.categoryId,
          date: new Date(formData.date).toISOString(),
          note: formData.note,
          photoUrl,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        setError(result.error || 'Errore durante la creazione')
        return
      }

      setShowEntryModal(false)
      setFormData({ categoryId: '', date: new Date().toISOString().split('T')[0], note: '', photoUrl: '' })
      setPhotoFile(null)
      setPhotoPreview(null)
      onRefresh()
    } catch {
      setError('Si è verificato un errore')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (entryId: string) => {
    if (!confirm('Sei sicuro di voler eliminare questa azione?')) return

    try {
      const response = await fetch(`/api/entries/${entryId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        onRefresh()
      }
    } catch {
      console.error('Error deleting entry')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Le tue azioni</h2>
        <button
          onClick={() => setShowEntryModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          + Aggiungi azione
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Nessuna azione registrata</h3>
          <p className="mt-2 text-gray-500">Inizia ad aggiungere le tue azioni per guadagnare punti!</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
          {entries.map((entry) => (
            <div key={entry.id} className="p-4 hover:bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ backgroundColor: entry.category.color ? `${entry.category.color}20` : '#f3f4f6' }}
                >
                  {entry.category.icon}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{entry.category.name}</h3>
                  <p className="text-sm text-gray-500">{formatDate(entry.date)}</p>
                  {entry.note && <p className="text-sm text-gray-600 mt-1">{entry.note}</p>}
                  {entry.photoUrl && (
                    <a
                      href={entry.photoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block"
                    >
                      <img
                        src={entry.photoUrl}
                        alt="Foto prova"
                        className="max-w-xs max-h-24 rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                      />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`text-xl font-bold ${entry.points >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {entry.points >= 0 ? '+' : ''}{entry.points} pts
              </span>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                  aria-label="Elimina"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Entry Modal */}
      {showEntryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Aggiungi nuova azione</h3>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" onReset={() => { setPhotoFile(null); setPhotoPreview(null); setError(null); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Seleziona una categoria</option>
                  {activeCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name} ({cat.points} pts)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note (opzionale)</label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  rows={3}
                  maxLength={500}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Cosa è successo?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Foto prova (opzionale)</label>

                {/* File upload */}
                <div className="mb-2">
                  <label className="block text-sm text-gray-600 mb-1">Oppure carica dal dispositivo:</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    disabled={isUploading || isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                  />
                </div>

                {/* URL input */}
                <input
                  type="url"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://esempio.com/foto.jpg"
                />
                <p className="mt-1 text-xs text-gray-500">Incolla qui il link a una foto (es. da Imgur, Google Drive, ecc.)</p>

                {/* Preview */}
                {photoPreview && (
                  <div className="mt-3 relative max-w-xs">
                    <img
                      src={photoPreview}
                      alt="Anteprima"
                      className="w-full h-auto rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEntryModal(false)
                    setFormData({ categoryId: '', date: new Date().toISOString().split('T')[0], note: '', photoUrl: '' })
                    setPhotoFile(null)
                    setPhotoPreview(null)
                    setError(null)
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isUploading ? 'Upload foto...' : isSubmitting ? 'Salvataggio...' : 'Salva azione'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function AdminView({ group, onRefresh }: { group: Group; onRefresh: () => void }) {
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    points: 1,
    icon: '',
    color: '#6B7280',
    sortOrder: 0,
    isActive: true,
  })
  const [error, setError] = useState<string | null>(null)

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : '/api/categories'
      const method = editingCategory ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          groupId: group.id,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        setError(result.error || 'Errore durante il salvataggio')
        return
      }

      setShowCategoryModal(false)
      setEditingCategory(null)
      setFormData({ name: '', description: '', points: 1, icon: '', color: '#6B7280', sortOrder: 0, isActive: true })
      onRefresh()
    } catch {
      setError('Si è verificato un errore')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Sei sicuro di voler eliminare questa categoria? Le azioni esistenti manterranno i loro punti.')) return

    try {
      const response = await fetch(`/api/categories/${categoryId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        onRefresh()
      }
    } catch {
      console.error('Error deleting category')
    }
  }

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description || '',
      points: category.points,
      icon: category.icon || '',
      color: category.color || '#6B7280',
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    })
    setShowCategoryModal(true)
  }

  const handleInvite = async () => {
    try {
      const response = await fetch(`/api/groups/${group.id}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (response.ok) {
        const data = await response.json()
        navigator.clipboard.writeText(data.inviteUrl)
        alert(`Link invito copiato negli appunti!\n${data.inviteUrl}`)
      }
    } catch {
      console.error('Error creating invite')
    }
  }

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Sei sicuro di voler rimuovere questo membro?')) return

    try {
      const response = await fetch(`/api/groups/${group.id}/members/${userId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        onRefresh()
      }
    } catch {
      console.error('Error removing member')
    }
  }

  return (
    <div className="space-y-8">
      {/* Categories Management */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Gestione Categorie</h2>
          <button
            onClick={() => {
              setEditingCategory(null)
              setFormData({ name: '', description: '', points: 1, icon: '', color: '#6B7280', sortOrder: 0, isActive: true })
              setShowCategoryModal(true)
            }}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            + Aggiungi categoria
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
          {group.categories.map((category) => (
            <div key={category.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ backgroundColor: category.color ? `${category.color}20` : '#f3f4f6' }}
                >
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{category.name}</h3>
                  <p className="text-sm text-gray-500">
                    {category.points} punti • Ordine: {category.sortOrder}
                    {category.description && ` • ${category.description}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  category.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  {category.isActive ? 'Attiva' : 'Inattiva'}
                </span>
                <button
                  onClick={() => handleEditCategory(category)}
                  className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                >
                  Modifica
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  className="text-red-600 hover:text-red-900 text-sm font-medium"
                >
                  Elimina
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Members Management */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Membri del gruppo</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
          {group.memberships.map((membership) => (
            <div key={membership.user.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                  {membership.user.name?.[0]?.toUpperCase() || membership.user.email[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{membership.user.name || 'Senza nome'}</h3>
                  <p className="text-sm text-gray-500">{membership.user.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  membership.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                }`}>
                  {membership.role}
                </span>
                {membership.user.id !== group.memberships.find(m => m.role === 'ADMIN')?.user.id && (
                  <button
                    onClick={() => handleRemoveMember(membership.user.id)}
                    className="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Rimuovi
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invites */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Inviti</h2>
          <button
            onClick={handleInvite}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            Genera nuovo invito
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
          {group.invites.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Nessun invito generato</div>
          ) : (
            group.invites.map((invite) => (
              <div key={invite.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">Codice: <code className="bg-gray-100 px-2 py-1 rounded">{invite.code}</code></p>
                  <p className="text-sm text-gray-500">
                    {invite.accepted ? '✅ Accettato' : '⏳ In attesa'} • Creato da {invite.inviter.name || 'Sconosciuto'} il {formatDateTime(invite.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-6">
              {editingCategory ? 'Modifica categoria' : 'Nuova categoria'}
            </h3>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={50}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  maxLength={200}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Punti (positivi o negativi)</label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) })}
                  required
                  min={-100}
                  max={100}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">Usa valori negativi per penalità (es. -4 per \"Figura di merda\")</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icona (emoji)</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="🍺"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Colore</label>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ordine</label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">Categoria attiva</label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowCategoryModal(false); setEditingCategory(null); }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvataggio...' : 'Salva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}