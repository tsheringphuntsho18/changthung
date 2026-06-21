import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' },
      { title: 'Phob & Ara — Bhutanese Drinking Games' },
      { name: 'description', content: 'The ultimate Bhutanese drinking game collection. The Phob, Chhu-Sip Imposter, and Truth or Drink.' },
      { name: 'theme-color', content: '#0F0E0C' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body style={{ margin: 0, padding: 0, background: '#0F0E0C' }}>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
