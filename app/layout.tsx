import type { Metadata } from "next"
import { Geist, Geist_Mono, Libre_Baskerville } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"

import "./globals.css"
import { NavigationHistory } from "@/components/navigation-history"
import { PagePrefetcher } from "@/components/page-prefetcher"
import { PageTransitions } from "@/components/page-transition"
import { ThemeProvider } from "@/components/theme-provider"
import { rootMetadata } from "@/lib/metadata"
import { musicArchiveNavigation } from "@/lib/music"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre-baskerville",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = rootMetadata

const staticPageHrefs = [
  "/",
  "/fun",
  "/fun/research",
  "/album",
  "/miky",
  "/movies",
  "/mute",
  "/music",
  "/music/all",
  "/research",
]

const pagePrefetchHrefs = [
  ...staticPageHrefs,
  ...musicArchiveNavigation.flatMap(({ months, year }) =>
    months.map((month) => `/music/all?year=${year}&month=${month.slug}`)
  ),
]

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "font-sans antialiased",
        geist.variable,
        libreBaskerville.variable,
        fontMono.variable
      )}
    >
      <body>
        <Analytics />
        <ThemeProvider>
          {children}
          <PagePrefetcher hrefs={pagePrefetchHrefs} />
          <PageTransitions />
          <NavigationHistory />
        </ThemeProvider>
      </body>
    </html>
  )
}
