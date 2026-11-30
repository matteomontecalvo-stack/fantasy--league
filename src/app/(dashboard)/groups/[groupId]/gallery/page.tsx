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

interface Group {
  id: string
  name: string
  role: 'ADMIN' | 'MEMBER'
  seasonStart: string
  seasonEnd: string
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

export default function GalleryPage() {
  const router = useRouter()
  const params = useParams()
  const groupId = params.groupId as string

  const [group, setGroup] = useState<Group | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null)

  useEffect(() => {
    fetchGroup()
    fetchEntries()
  }, [groupId])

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

  const fetchEntries = async () => {
    try {
      const response = await fetch(`/api/entries?groupId=${groupId}`)
      if (response.ok) {
        const data = await response.json()
        // Filter only entries with photos
        const entriesWithPhotos = data.filter((e: Entry) => e.photoUrl)
        setEntries(entriesWithPhotos)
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

  const entriesWithPhotos = entries.filter((e) => e.photoUrl)

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <ThemedBackground intensity="medium" />
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/groups/${groupId}`} className="text-gray-600 hover:text-gray-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <h1 className="text-xl font-bold text-gray-900">{group.name}</h1>
              <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                Galleria Foto
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Galleria prove</h2>
          <p className="text-gray-600 mt-1">
            {entriesWithPhotos.length} {entriesWithPhotos.length === 1 ? 'foto' : 'foto'}
            dalle tue azioni con prova fotografica
          </p>
        </div>

        {entriesWithPhotos.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Nessuna foto nella galleria</h3>
            <p className="mt-2 text-gray-500">Le foto appariranno qui quando aggiungi azioni con prova fotografica</p>
            <Link
              href={`/groups/${groupId}?tab=entries`}
              className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Aggiungi azione con foto
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {entriesWithPhotos.map((entry) => (
              <div
                key={entry.id}
                className="group relative bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedPhoto(entry.photoUrl!)}
              >
                <div className="aspect-square relative overflow-hidden">
                  <img
                    src={entry.photoUrl!}
                    alt={`Foto prova: ${entry.category.name}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between">
                    <span className="bg-black/70 text-white text-xs px-2 py-1 rounded">
                      {entry.points >= 0 ? '+' : ''}{entry.points} pts
                    </span>
                    <span
                      className="bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1"
                      style={{ backgroundColor: entry.category.color ? `${entry.category.color}CC` : '#374151CC' }}
                    >
                      {entry.category.icon}
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-gray-900 truncate">{entry.category.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{formatDate(entry.date)}</p>
                  {entry.note && <p className="text-sm text-gray-600 truncate mt-1">{entry.note}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fullscreen photo viewer */}
        {selectedPhoto && (
          <div
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Visualizza foto a schermo intero"
          >
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedPhoto(null); }}
              className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
              aria-label="Chiudi"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={selectedPhoto}
              alt="Foto a schermo intero"
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </main>
    </div>
  )
}