'use client'

import Link from 'next/link'
import { ThemedBackground } from '@/components/ui/ThemedBackground'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white relative">
      <ThemedBackground intensity="high" />
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <img src="/fantasy-logo.png" alt="Fantasy League" className="h-12 w-12 rounded-full object-cover ring-2 ring-indigo-500/40" />
            <h1 className="text-3xl font-bold text-gray-900">Fantasy League</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">
              Accedi
            </Link>
            <Link
              href="/register"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Registrati
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <svg className="mx-auto h-24 w-24 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h2 className="mt-8 text-4xl font-bold text-gray-900">Il tuo Fantasy League personalizzato</h2>
          <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
            Crea gruppi con gli amici, definisci le tue categorie di azioni folli e competi in una stagione di 7 mesi.
            Drink = 3 punti, Azione folle = 5 punti, e molto altro!
          </p>

          <div className="mt-10 flex justify-center space-x-4">
            <Link
              href="/register"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium text-lg hover:bg-indigo-700 transition-colors"
            >
              Inizia gratis
            </Link>
            <Link
              href="/login"
              className="bg-white text-indigo-600 border-2 border-indigo-600 px-8 py-3 rounded-lg font-medium text-lg hover:bg-indigo-50 transition-colors"
            >
              Accedi
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon="👥"
            title="Gruppi privati"
            description="Crea il tuo gruppo e invita gli amici con un codice univoco. Solo chi ha il link può entrare."
          />
          <FeatureCard
            icon="🏷️"
            title="Categorie personalizzate"
            description="Definisci le tue azioni: drink, figure di merda, rimorchi, spese folli. Tu decidi i punti!"
          />
          <FeatureCard
            icon="🏆"
            title="Classifiche dinamiche"
            description="Visualizza la classifica per stagione, mese o settimana. Breakdown completo per categoria."
          />
        </div>

        <div className="mt-20 max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">Categorie di default</h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {defaultCategories.map((cat, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${cat.color}20` }}
                >
                  {cat.icon}
                </div>
                <div>
                  <dt className="font-medium text-gray-900">{cat.name}</dt>
                  <dd className="text-sm text-gray-500">{cat.description} • <span className="font-bold text-indigo-600">{cat.points} pts</span></dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500 text-sm">
        <p>Fantasy League - La tua competizione tra amici, senza regole fisse.</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-gray-200 hover:shadow-xl transition-shadow relative overflow-hidden">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

const defaultCategories = [
  { name: 'Drink bevuto', description: 'Un drink alcolico bevuto', points: 3, icon: '🍺', color: '#F59E0B' },
  { name: 'Azione folle', description: 'Qualcosa di completamente pazzo', points: 5, icon: '🤪', color: '#EF4444' },
  { name: 'Figura di merda', description: 'Momento imbarazzante pubblico', points: 4, icon: '🤦', color: '#F97316' },
  { name: 'Rimorchio riuscito', description: 'Approccio andato a buon fine', points: 6, icon: '💘', color: '#EC4899' },
  { name: 'Risveglio difficile', description: 'Sveglia traumatica post-serata', points: 2, icon: '😵', color: '#8B5CF6' },
  { name: 'Spesa folle', description: 'Acquisto impulsivo assurdo', points: 4, icon: '💸', color: '#10B981' },
]