import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { SuiWalletProvider } from "@/lib/wallet-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: "ZK Vote - Privacy Voting on Sui",
  description: "Privacy-preserving voting powered by SP1 zkVM and Soundness Lab technology on Sui blockchain",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <SuiWalletProvider>
          <Suspense fallback={null}>{children}</Suspense>
        </SuiWalletProvider>
        <Analytics />
      </body>
    </html>
  )
}
