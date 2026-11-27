'use client'

import { Suspense } from 'react'
import { Providers } from '@/app/providers'
import { ReactNode } from 'react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>}>
        {children}
      </Suspense>
    </Providers>
  )
}