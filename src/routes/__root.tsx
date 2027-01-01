import React from 'react'
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import Footer from '../components/Footer'
import stylesHref from '../styles.css?url'
import { ThemeProvider, themeScript } from '../components/ThemeProvider'
import { ModeToggle } from '../components/ModeToggle'
import FilePizzaQueryClientProvider from '../components/QueryClientProvider'
// >>> fileTransfer:begin — network diagnostics
import NetworkPanel from '../../custom/components/NetworkPanel'
// <<< fileTransfer:end

// >>> fileTransfer:begin — branding
const title = 'fileTransfer • Direct peer-to-peer file transfer'
const description = 'Encrypted, direct browser-to-browser file transfer.'
// <<< fileTransfer:end

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content:
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
      },
      { title },
      { name: 'description', content: description },
      // >>> fileTransfer:begin — branding
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: '/images/fb.png' },
      // <<< fileTransfer:end
    ],
    scripts: [{ children: themeScript }],
    links: [
      { rel: 'stylesheet', href: stylesHref },
      { rel: 'icon', href: '/favicon.ico' },
      // >>> fileTransfer:begin — branding
      { rel: 'apple-touch-icon', href: '/images/icon-192.png' },
      // <<< fileTransfer:end
    ],
  }),
  component: RootComponent,
})

export function RootDocument({
  children,
}: {
  children: React.ReactNode
}): React.ReactElement {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <FilePizzaQueryClientProvider>
            <main>{children}</main>
            <Footer />
            <ModeToggle />
            {/* fileTransfer:begin — network diagnostics */}
            <NetworkPanel />
            {/* fileTransfer:end */}
          </FilePizzaQueryClientProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}

function RootComponent(): React.ReactElement {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}
