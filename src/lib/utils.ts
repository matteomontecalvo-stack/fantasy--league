import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function getSeasonDates(year?: number): { start: Date; end: Date } {
  const targetYear = year ?? new Date().getFullYear()
  const start = new Date(targetYear, 11, 1) // 1 Dicembre (mese 11 = Dicembre)
  const end = new Date(targetYear + 1, 5, 30) // 30 Giugno anno successivo (mese 5 = Giugno)
  return { start, end }
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isDateInSeason(date: Date | string, seasonStart: Date, seasonEnd: Date): boolean {
  const d = new Date(date)
  return d >= seasonStart && d <= seasonEnd
}