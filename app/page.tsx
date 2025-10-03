"use client"

import type React from "react"

import { useCurrentAccount } from "@mysten/dapp-kit"
import { WalletConnect } from "@/components/wallet-connect"
import { StatsCard } from "@/components/stats-card"
import { FileText, Vote, Users, Shield, ArrowRight } from "lucide-react"
import { mockProposals } from "@/lib/sui-client"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function HomePage() {
  const currentAccount = useCurrentAccount()

  const activeProposals = mockProposals.filter((p) => p.status === "active").length
  const totalVotes = mockProposals.reduce((sum, p) => sum + p.totalVotes, 0)
  const uniqueVoters = Math.floor(totalVotes * 0.65)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">ZK Vote</h1>
              <p className="text-xs text-muted-foreground">Sui Testnet</p>
            </div>
          </div>

          <WalletConnect />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm text-primary">
            <Shield className="h-4 w-4" />
            Powered by SP1 zkVM
          </div>
          <h2 className="mb-4 text-5xl font-bold text-balance">Vote with Complete Privacy</h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground text-pretty">
            SP1 zero-knowledge proofs ensure your vote is counted while keeping your identity completely private. Built
            on Sui blockchain with Soundness Lab's Groth16 verifier technology.
          </p>
          {currentAccount ? (
            <Link href="/proposals">
              <Button size="lg" className="gap-2">
                View Proposals
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <div className="text-muted-foreground">Connect your wallet to start voting</div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="mb-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Active Proposals" value={activeProposals} icon={FileText} color="text-primary" />
          <StatsCard title="Total Votes Cast" value={totalVotes.toLocaleString()} icon={Vote} color="text-accent" />
          <StatsCard title="Unique Voters" value={uniqueVoters.toLocaleString()} icon={Users} color="text-chart-3" />
          <StatsCard title="Privacy Level" value="100%" icon={Shield} color="text-chart-2" />
        </div>

        {/* Features */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-bold">SP1 Zero-Knowledge Proofs</h3>
            <p className="text-muted-foreground">
              Your vote is verified without revealing your identity using SP1 zkVM and Soundness Lab's Groth16 SNARK
              verifier on Sui.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
              <Vote className="h-6 w-6 text-accent" />
            </div>
            <h3 className="mb-2 text-xl font-bold">Sui Blockchain</h3>
            <p className="text-muted-foreground">
              Built on Sui testnet for fast, secure, and cost-effective voting with instant finality.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
              <Users className="h-6 w-6 text-chart-3" />
            </div>
            <h3 className="mb-2 text-xl font-bold">Verifiable Results</h3>
            <p className="text-muted-foreground">
              All votes are publicly verifiable on-chain while maintaining complete voter anonymity.
            </p>
          </Card>
        </div>
      </main>
    </div>
  )
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-border bg-card ${className}`}>{children}</div>
}
