"use client"

import { WalletConnect } from "@/components/wallet-connect"
import { Shield, Code, Lock, CheckCircle2, ExternalLink } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getSP1CircuitInfo } from "@/lib/sp1-proof"

export default function AboutPage() {
  const [walletAddress, setWalletAddress] = useState<string>()
  const [connected, setConnected] = useState(false)

  const handleConnect = (address: string) => {
    setWalletAddress(address)
    setConnected(true)
  }

  const circuitInfo = getSP1CircuitInfo()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">ZK Vote</h1>
              <p className="text-xs text-muted-foreground">Sui Testnet</p>
            </div>
          </Link>

          <WalletConnect onConnect={handleConnect} connected={connected} address={walletAddress} />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Hero */}
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-4xl font-bold">About ZK Vote</h2>
            <p className="text-lg text-muted-foreground">
              Privacy-preserving voting powered by SP1 zkVM and Soundness Lab technology
            </p>
          </div>

          {/* Technology Stack */}
          <div className="mb-12 rounded-lg border border-border bg-card p-8">
            <h3 className="mb-6 text-2xl font-bold">Technology Stack</h3>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Code className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="mb-2 font-bold">SP1 zkVM (Succinct Labs)</h4>
                  <p className="text-sm text-muted-foreground">
                    Zero-knowledge virtual machine that allows developers to write standard Rust code to generate ZK
                    proofs. No cryptography expertise required - just write normal programs and SP1 handles the proof
                    generation.
                  </p>
                  <a
                    href="https://www.succinct.xyz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    Learn more <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h4 className="mb-2 font-bold">Soundness Lab SP1-Sui Verifier</h4>
                  <p className="text-sm text-muted-foreground">
                    Open-source Groth16 SNARK verifier that makes SP1 proofs compatible with Sui blockchain. Enables
                    on-chain verification of zero-knowledge proofs using BN254 elliptic curve pairing.
                  </p>
                  <a
                    href="https://github.com/SoundnessLabs/sp1-sui"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    View on GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-chart-3/10">
                  <Lock className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <h4 className="mb-2 font-bold">Sui Blockchain</h4>
                  <p className="text-sm text-muted-foreground">
                    High-performance layer-1 blockchain with native support for zero-knowledge proofs. Provides fast
                    finality, low costs, and built-in cryptographic primitives for ZK verification.
                  </p>
                  <a
                    href="https://sui.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    Learn more <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Circuit Information */}
          <div className="mb-12 rounded-lg border border-border bg-card p-8">
            <h3 className="mb-6 text-2xl font-bold">ZK Circuit Details</h3>

            <div className="mb-6">
              <h4 className="mb-2 font-bold text-primary">{circuitInfo.name}</h4>
              <p className="text-sm text-muted-foreground">{circuitInfo.description}</p>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-secondary p-4">
                <p className="mb-1 text-xs font-medium text-muted-foreground">Proof System</p>
                <p className="text-sm font-mono">{circuitInfo.proofSystem}</p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="mb-1 text-xs font-medium text-muted-foreground">Prover</p>
                <p className="text-sm font-mono">{circuitInfo.prover}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="mb-3 font-bold">What the Circuit Proves (Public)</h4>
                <div className="space-y-2">
                  {circuitInfo.publicStatements.map((statement, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <p className="text-sm text-muted-foreground">{statement}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-bold">What Remains Private</h4>
                <div className="space-y-2">
                  {circuitInfo.privateInputs.map((input, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <p className="text-sm text-muted-foreground">{input}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-bold">Security Guarantees</h4>
                <div className="space-y-2">
                  {circuitInfo.guarantees.map((guarantee, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Shield className="mt-0.5 h-4 w-4 shrink-0 text-chart-2" />
                      <p className="text-sm text-muted-foreground">{guarantee}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="mb-12 rounded-lg border border-border bg-card p-8">
            <h3 className="mb-6 text-2xl font-bold">How It Works</h3>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  1
                </div>
                <div>
                  <h4 className="mb-1 font-bold">Vote Selection</h4>
                  <p className="text-sm text-muted-foreground">
                    You select your vote choice in the UI. Your wallet address and vote are kept private.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  2
                </div>
                <div>
                  <h4 className="mb-1 font-bold">SP1 Proof Generation</h4>
                  <p className="text-sm text-muted-foreground">
                    SP1 zkVM executes the voting circuit with your private inputs and generates a Groth16 SNARK proof.
                    This proves you're eligible to vote without revealing your identity.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  3
                </div>
                <div>
                  <h4 className="mb-1 font-bold">On-Chain Verification</h4>
                  <p className="text-sm text-muted-foreground">
                    The proof is submitted to Sui blockchain where Soundness Lab's sp1-sui verifier contract validates
                    it. The contract checks the proof using BN254 elliptic curve cryptography.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  4
                </div>
                <div>
                  <h4 className="mb-1 font-bold">Vote Recording</h4>
                  <p className="text-sm text-muted-foreground">
                    If the proof is valid, your vote is recorded on-chain with a nullifier hash to prevent double
                    voting. Your identity remains completely private while the vote is publicly verifiable.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Resources */}
          <div className="rounded-lg border border-border bg-card p-8">
            <h3 className="mb-6 text-2xl font-bold">Resources</h3>

            <div className="space-y-3">
              <a
                href="https://soundness.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg bg-secondary p-4 transition-colors hover:bg-secondary/80"
              >
                <span className="font-medium">Soundness Lab</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <a
                href="https://github.com/SoundnessLabs/sp1-sui"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg bg-secondary p-4 transition-colors hover:bg-secondary/80"
              >
                <span className="font-medium">SP1-Sui GitHub Repository</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <a
                href="https://soundness.xyz/blog/sp1sui"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg bg-secondary p-4 transition-colors hover:bg-secondary/80"
              >
                <span className="font-medium">SP1 Verifier on Sui - Blog Post</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <a
                href="https://www.succinct.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg bg-secondary p-4 transition-colors hover:bg-secondary/80"
              >
                <span className="font-medium">Succinct Labs (SP1 zkVM)</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link href="/proposals">
              <Button size="lg">View Active Proposals</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
