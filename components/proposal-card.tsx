"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Clock, Users, VoteIcon, ExternalLink } from "lucide-react"
import type { VoteProposal } from "@/lib/sui-client"
import { VoteDialog } from "./vote-dialog"
import Link from "next/link"

interface ProposalCardProps {
  proposal: VoteProposal
  walletAddress?: string
  connected: boolean
}

export function ProposalCard({ proposal, walletAddress, connected }: ProposalCardProps) {
  const [voteDialogOpen, setVoteDialogOpen] = useState(false)

  const getTimeRemaining = () => {
    const now = Date.now()
    const remaining = proposal.endTime - now

    if (remaining < 0) return "Ended"

    const days = Math.floor(remaining / 86400000)
    const hours = Math.floor((remaining % 86400000) / 3600000)

    if (days > 0) return `${days}d ${hours}h remaining`
    return `${hours}h remaining`
  }

  const getVotePercentage = (votes: number) => {
    if (proposal.totalVotes === 0) return 0
    return Math.round((votes / proposal.totalVotes) * 100)
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <h3 className="text-xl font-bold">{proposal.title}</h3>
                <Badge variant={proposal.status === "active" ? "default" : "secondary"}>
                  {proposal.status === "active" ? "Active" : "Ended"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{proposal.description}</p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{getTimeRemaining()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{proposal.totalVotes.toLocaleString()} votes</span>
            </div>
          </div>

          <div className="space-y-3">
            {proposal.options.map((option, index) => {
              const votes = proposal.votes[index] || 0
              const percentage = getVotePercentage(votes)

              return (
                <div key={option} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{option}</span>
                    <span className="text-muted-foreground">
                      {percentage}% ({votes.toLocaleString()})
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex border-t border-border bg-secondary/50">
          <Button
            onClick={() => setVoteDialogOpen(true)}
            disabled={!connected || proposal.status !== "active"}
            className="flex-1 gap-2 rounded-none"
            variant="ghost"
          >
            <VoteIcon className="h-4 w-4" />
            {!connected ? "Connect Wallet to Vote" : proposal.status !== "active" ? "Voting Ended" : "Cast Vote"}
          </Button>
          <Link href={`/proposal/${proposal.id}`} className="border-l border-border">
            <Button variant="ghost" className="h-full gap-2 rounded-none">
              <ExternalLink className="h-4 w-4" />
              Details
            </Button>
          </Link>
        </div>
      </Card>

      <VoteDialog
        open={voteDialogOpen}
        onOpenChange={setVoteDialogOpen}
        proposal={proposal}
        walletAddress={walletAddress}
      />
    </>
  )
}
