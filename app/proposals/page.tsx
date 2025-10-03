"use client"

import { useCurrentAccount } from "@mysten/dapp-kit"
import { WalletConnect } from "@/components/wallet-connect"
import { ProposalCard } from "@/components/proposal-card"
import { CreateProposalDialog } from "@/components/create-proposal-dialog"
import { Shield, ArrowLeft } from "lucide-react"
import { getDemoProposals } from "@/lib/sui-client"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function ProposalsPage() {
  const currentAccount = useCurrentAccount()
  const [proposals, setProposals] = useState(getDemoProposals())

  useEffect(() => {
    const interval = setInterval(() => {
      setProposals(getDemoProposals())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const activeProposals = proposals.filter((p) => p.status === "active")
  const endedProposals = proposals.filter((p) => p.status === "ended")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Link href="/">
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

          <div className="flex items-center gap-3">
            <CreateProposalDialog walletAddress={currentAccount?.address} connected={!!currentAccount} />
            <WalletConnect />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="mb-2 text-3xl font-bold">Active Proposals</h2>
          <p className="text-muted-foreground">Vote on active proposals with complete privacy using ZK proofs</p>
        </div>

        <div className="mb-12 grid gap-6 lg:grid-cols-2">
          {activeProposals.map((proposal) => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              walletAddress={currentAccount?.address}
              connected={!!currentAccount}
            />
          ))}
        </div>

        {endedProposals.length > 0 && (
          <>
            <div className="mb-8">
              <h2 className="mb-2 text-3xl font-bold">Past Proposals</h2>
              <p className="text-muted-foreground">View results from completed votes</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {endedProposals.map((proposal) => (
                <ProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  walletAddress={currentAccount?.address}
                  connected={!!currentAccount}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
