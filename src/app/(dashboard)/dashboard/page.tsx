'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { auth, signOut } from '@/lib/auth'
import { SubtleBackground } from '@/components/ui/ThemedBackground'

const createGroupSchema = z.object({
  name: z.string().min(2, 'Il nome deve essere di almeno 2 caratteri').max(100),
})

type CreateGroupForm = z.infer<typeof createGroupSchema>

interface Group {
  id: string
  name: string
  role: 'ADMIN' | 'MEMBER'
  memberCount: number
  categoryCount: number
  seasonStart: string
  seasonEnd: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [groups, setGroups] = useState<Group[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateGroupForm>({
    resolver: zodResolver(createGroupSchema),
  })

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/groups')
      if (response.ok) {
        const data = await response.json()
        setGroups(data)
      } else if (response.status === 401) {
        router.push('/login')
      }
    } catch {
      console.error('Error fetching groups')
    } finally {
      setIsLoading(false)
    }
  }

  const onCreateGroup = async (data: CreateGroupForm) => {
    setCreateError(null)
    setIsCreating(true)

    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const result = await response.json()
        setCreateError(result.error || 'Errore durante la creazione')
        return
      }

      const newGroup = await response.json()
      setGroups((prev) => [newGroup, ...prev])
      reset()
      setShowCreateModal(false)
    } catch {
      setCreateError('Si è verificato un errore')
    } finally {
      setIsCreating(false)
    }
  }

  const handleSignOut = async () => {
    await signOut({ redirect: true, redirectTo: '/' })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <SubtleBackground />
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">Fantasy League</h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSignOut}
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Esci
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">I tuoi gruppi</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            + Crea nuovo gruppo
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-16">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Nessun gruppo</h3>
            <p className="mt-2 text-gray-500">Crea il tuo primo gruppo o unisciti a uno esistente con un codice invito</p>
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Crea gruppo
              </button>
              <Link
                href="/groups/join"
                className="bg-white text-indigo-600 border border-indigo-600 px-6 py-3 rounded-lg font-medium hover:bg-indigo-50 transition-colors"
              >
                Unisciti con codice
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/groups/${group.id}`}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{group.name}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    group.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {group.role === 'ADMIN' ? 'Admin' : 'Membro'}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><span className="font-medium text-gray-900">{group.memberCount}</span> membri</p>
                  <p><span className="font-medium text-gray-900">{group.categoryCount}</span> categorie</p>
                  <p>
                    Stagione: <span className="font-medium text-gray-900">
                      {new Date(group.seasonStart).toLocaleDateString('it-IT', { month: 'short', year: 'numeric' })} -{' '}
                      {new Date(group.seasonEnd).toLocaleDateString('it-IT', { month: 'short', year: 'numeric' })}
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Create Group Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Crea nuovo gruppo</h3>

              {createError && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4" role="alert">
                  {createError}
                </div>
              )}

              <form onSubmit={handleSubmit(onCreateGroup)} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Nome del gruppo
                  </label>
                  <input
                    id="name"
                    {...register('name')}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    placeholder="Es. Fantasy League Amici"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <p className="text-sm text-gray-500">
                  La stagione durerà 7 mesi a partire dal 1° Dicembre. Verranno create categorie di default
                  modificabili in seguito.
                </p>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => { setShowCreateModal(false); reset(); }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isCreating ? 'Creazione...' : 'Crea gruppo'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}