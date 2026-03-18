import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Bayt al-Hikmah — Islamic Knowledge Graph',
  description: 'Explore the intellectual network of the Islamic Golden Age',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
      </head>
      <body className="h-screen overflow-hidden bg-ink-50 dark:bg-ink-900 text-ink-800 dark:text-ink-200">
        {children}
      </body>
    </html>
  )
}
