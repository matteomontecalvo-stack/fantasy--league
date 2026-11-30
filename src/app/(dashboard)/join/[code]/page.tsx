'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SubtleBackground } from '@/components/ui/ThemedBackground'

const joinSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(6, 'La password deve essere di almeno 6 caratteri'),
})

type JoinForm = z.infer<typeof joinSchema>

export default function JoinGroupPage() {
  const router = useRouter()
  const params = useParams()
  const inviteCode = params.code as string
  const [groupInfo, setGroupInfo] = useState<{ name: string } | null>(null)
  const [step, setStep] = useState<'loading' | 'auth' | 'register' | 'success'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinForm>({
    resolver: zodResolver(joinSchema),
  })

  useEffect(() => {
    async function fetchGroupInfo() {
      try {
        const response = await fetch(`/api/groups/invite/${inviteCode}`)
        if (response.ok) {
          const data = await response.json()
          setGroupInfo({ name: data.groupName })
        } else {
          setError('Codice invito non valido o scaduto')
          setStep('auth')
        }
      } catch {
        setError('Errore durante il caricamento')
        setStep('auth')
      }
    }
    fetchGroupInfo()
  }, [inviteCode])

  const onLogin = async (data: JoinForm) => {
    setError(null)
    setIsLoading(true)

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        setError('Email o password non corretti')
      } else {
        await joinGroup()
      }
    } catch {
      setError('Si è verificato un errore')
    } finally {
      setIsLoading(false)
    }
  }

  const onRegister = async (data: JoinForm) => {
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.email.split('@')[0],
          email: data.email,
          password: data.password,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Errore durante la registrazione')
        return
      }

      await joinGroup()
    } catch {
      setError('Si è verificato un errore')
    } finally {
      setIsLoading(false)
    }
  }

  const joinGroup = async () => {
    try {
      const response = await fetch(`/api/groups/invite/${inviteCode}/accept`, {
        method: 'POST',
      })

      if (response.ok) {
        setStep('success')
        setTimeout(() => {
          router.push('/dashboard')
          router.refresh()
        }, 2000)
      } else {
        const result = await response.json()
        setError(result.error || 'Errore durante l\'accesso al gruppo')
      }
    } catch {
      setError('Si è verificato un errore')
    }
  }

  if (step === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 relative">
      <SubtleBackground />
      <div className="max-w-md w-full space-y-8">
        <div>
          <h1 className="text-center text-3xl font-bold text-gray-900">Fantasy League</h1>
          {groupInfo && (
            <h2 className="mt-4 text-center text-xl text-gray-600">
              Unisciti a <span className="font-bold text-indigo-600">{groupInfo.name}</span>
            </h2>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm" role="alert">
            {error}
          </div>
        )}

        {step === 'success' && (
          <div className="bg-green-50 text-green-600 p-4 rounded-lg text-center">
            <p className="font-medium">Sei entrato nel gruppo!</p>
            <p className="text-sm">Reindirizzamento alla dashboard...</p>
          </div>
        )}

        {(step === 'auth' || step === 'register') && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(step === 'auth' ? onLogin : onRegister)}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  {...register('email')}
                  className={`appearance-none rounded-md relative block w-full px-3 py-2 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                  placeholder="Email"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  type="password"
                  autoComplete={step === 'auth' ? 'current-password' : 'new-password'}
                  required
                  {...register('password')}
                  className={`appearance-none rounded-md relative block w-full px-3 py-2 border ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                  placeholder={step === 'auth' ? 'Password' : 'Password (min. 6 caratteri)'}
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Caricamento...' : step === 'auth' ? 'Accedi e unisciti' : 'Registrati e unisciti'}
              </button>
            </div>
          </form>
        )}

        {(step === 'auth' || step === 'register') && (
          <p className="text-center text-sm text-gray-600">
            {step === 'auth'
              ? 'Non hai un account? '
              : 'Hai già un account? '}
            <button
              onClick={() => setStep(step === 'auth' ? 'register' : 'auth')}
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              {step === 'auth' ? 'Registrati' : 'Accedi'}
            </button>
          </p>
        )}

        <p className="text-center text-sm text-gray-600">
          <Link href="/" className="font-medium text-indigo-600 hover:text-indigo-500">
            Torna alla home
          </Link>
        </p>
      </div>
    </div>
  )
}