"use client"

import { useState } from "react"
import { WalletConnect } from "@/components/wallet-connect"
import { ProposalDetails } from "@/components/proposal-details"
import { Shield, ArrowLeft } from "lucide-react"
import { mockProposals } from "@/lib/sui-client"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"

export default function ProposalPage({ params }: { params: { id: string } }) {
  const [walletAddress, setWalletAddress] = useState<string>()
  const [connected, setConnected] = useState(false)

  const handleConnect = (address: string) => {
    setWalletAddress(address)
    setConnected(true)
  }

  const proposal = mockProposals.find((p) => p.id === params.id)

  if (!proposal) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Link href="/proposals">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">ZK Vote</h1>
              <p className="text-xs text-muted-foreground">Sui Testnet</p>
            </div>
          </div>

          <WalletConnect onConnect={handleConnect} connected={connected} address={walletAddress} />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <ProposalDetails proposal={proposal} />
      </main>
    </div>
  )
}
