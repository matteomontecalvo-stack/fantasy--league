import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemedBackground } from '@/components/ui/ThemedBackground'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Fantasy League - La tua competizione tra amici",
  description: "Crea gruppi, definisci categorie personalizzate e competi in una stagione di 7 mesi con i tuoi amici",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="it" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col relative">
        <ThemedBackground intensity="medium" />
        {children}
      </body>
    </html>
  )
}