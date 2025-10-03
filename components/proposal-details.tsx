"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Clock, Users, Shield, CheckCircle2, TrendingUp } from "lucide-react"
import type { VoteProposal } from "@/lib/sui-client"
import { ResultsChart } from "./results-chart"

interface ProposalDetailsProps {
  proposal: VoteProposal
}

export function ProposalDetails({ proposal }: ProposalDetailsProps) {
  const getTimeRemaining = () => {
    const now = Date.now()
    const remaining = proposal.endTime - now

    if (remaining < 0) {
      const ended = now - proposal.endTime
      const days = Math.floor(ended / 86400000)
      return `Ended ${days} days ago`
    }

    const days = Math.floor(remaining / 86400000)
    const hours = Math.floor((remaining % 86400000) / 3600000)

    if (days > 0) return `${days}d ${hours}h remaining`
    return `${hours}h remaining`
  }

  const getVotePercentage = (votes: number) => {
    if (proposal.totalVotes === 0) return 0
    return Math.round((votes / proposal.totalVotes) * 100)
  }

  const winningOption = proposal.votes.indexOf(Math.max(...proposal.votes))

  const chartData = proposal.options.map((option, index) => ({
    option: option.length > 15 ? option.substring(0, 15) + "..." : option,
    votes: proposal.votes[index] || 0,
    percentage: getVotePercentage(proposal.votes[index] || 0),
  }))

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="mb-3 flex items-center gap-2">
              <h1 className="text-3xl font-bold">{proposal.title}</h1>
              <Badge variant={proposal.status === "active" ? "default" : "secondary"} className="text-xs">
                {proposal.status === "active" ? "Active" : "Ended"}
              </Badge>
            </div>
            <p className="text-muted-foreground">{proposal.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{getTimeRemaining()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>{proposal.totalVotes.toLocaleString()} total votes</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span>ZK Privacy Enabled</span>
          </div>
        </div>
      </Card>

      {/* Results Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Vote Breakdown */}
        <Card className="p-6">
          <h3 className="mb-6 text-lg font-bold">Voting Results</h3>
          <div className="space-y-4">
            {proposal.options.map((option, index) => {
              const votes = proposal.votes[index] || 0
              const percentage = getVotePercentage(votes)
              const isWinning = index === winningOption && proposal.status === "ended"

              return (
                <div key={option} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{option}</span>
                      {isWinning && <CheckCircle2 className="h-4 w-4 text-accent" />}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {percentage}% ({votes.toLocaleString()})
                    </span>
                  </div>
                  <Progress value={percentage} className="h-3" />
                </div>
              )
            })}
          </div>
        </Card>

        {/* Chart */}
        <ResultsChart data={chartData} />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            Leading Option
          </div>
          <p className="text-2xl font-bold">{proposal.options[winningOption]}</p>
          <p className="text-sm text-muted-foreground">{getVotePercentage(proposal.votes[winningOption])}% of votes</p>
        </Card>

        <Card className="p-6">
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            Participation
          </div>
          <p className="text-2xl font-bold">{proposal.totalVotes.toLocaleString()}</p>
          <p className="text-sm text-muted-foreground">Total votes cast</p>
        </Card>

        <Card className="p-6">
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            Privacy
          </div>
          <p className="text-2xl font-bold">100%</p>
          <p className="text-sm text-muted-foreground">Anonymous votes via ZK proofs</p>
        </Card>
      </div>

      {/* Privacy Info */}
      <Card className="border-primary/20 bg-primary/5 p-6">
        <div className="flex gap-4">
          <Shield className="h-6 w-6 shrink-0 text-primary" />
          <div className="space-y-2">
            <h3 className="font-bold">Privacy-Preserving Verification</h3>
            <p className="text-sm text-muted-foreground">
              All votes on this proposal were verified using zero-knowledge proofs from Soundness Lab technology. Each
              vote is cryptographically proven to be valid without revealing the voter's identity. The results are
              publicly verifiable on the Sui blockchain while maintaining complete voter anonymity.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
