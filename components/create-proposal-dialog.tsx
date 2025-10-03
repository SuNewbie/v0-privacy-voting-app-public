"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, X, Loader2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit"
import { VOTING_PACKAGE_ID, PROPOSAL_REGISTRY_ID, isContractDeployed, addDemoProposal } from "@/lib/sui-client"

interface CreateProposalDialogProps {
  walletAddress?: string
  connected: boolean
}

export function CreateProposalDialog({ walletAddress, connected }: CreateProposalDialogProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [options, setOptions] = useState<string[]>(["", ""])
  const [duration, setDuration] = useState("7")
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, ""])
    }
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const handleSubmit = async () => {
    if (!walletAddress) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to create a proposal",
        variant: "destructive",
      })
      return
    }

    if (!title.trim() || !description.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const validOptions = options.filter((opt) => opt.trim())
    if (validOptions.length < 2) {
      toast({
        title: "Invalid options",
        description: "Please provide at least 2 voting options",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)

    try {
      if (isContractDeployed()) {
        await new Promise<void>((resolve, reject) => {
          signAndExecuteTransaction(
            {
              transaction: async () => {
                const { Transaction } = await import("@mysten/sui/transactions")
                const tx = new Transaction()

                // Convert options to bytes
                const optionBytes = validOptions.map((opt) => Array.from(new TextEncoder().encode(opt)))

                tx.moveCall({
                  target: `${VOTING_PACKAGE_ID}::zk_voting::create_proposal`,
                  arguments: [
                    tx.object(PROPOSAL_REGISTRY_ID!),
                    tx.pure.vector("u8", Array.from(new TextEncoder().encode(title))),
                    tx.pure.vector("u8", Array.from(new TextEncoder().encode(description))),
                    tx.pure(optionBytes),
                    tx.pure.u64(Number.parseInt(duration)),
                    tx.object("0x6"), // Clock object
                  ],
                })

                return tx
              },
            },
            {
              onSuccess: () => resolve(),
              onError: (error) => {
                let errorMessage = "Failed to create proposal"
                if (error && typeof error === "object" && "message" in error) {
                  errorMessage = String(error.message)
                }
                reject(new Error(errorMessage))
              },
            },
          )
        })

        toast({
          title: "Proposal created",
          description: "Your proposal has been submitted to the blockchain",
        })
      } else {
        console.log("[v0] Demo mode: Creating proposal locally")
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Add to demo proposals
        const newProposal = {
          id: `0x${Math.random().toString(16).slice(2, 8)}`,
          title,
          description,
          options: validOptions,
          startTime: Date.now(),
          endTime: Date.now() + Number.parseInt(duration) * 86400000,
          totalVotes: 0,
          votes: validOptions.map(() => 0),
          status: "active" as const,
        }

        addDemoProposal(newProposal)

        toast({
          title: "Proposal created (Demo Mode)",
          description: "Your proposal has been created locally. Deploy the contract to create real on-chain proposals.",
        })
      }

      // Reset form
      setTitle("")
      setDescription("")
      setOptions(["", ""])
      setDuration("7")
      setOpen(false)
    } catch (error) {
      toast({
        title: "Failed to create proposal",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2" disabled={!connected}>
          <Plus className="h-4 w-4" />
          Create Proposal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Proposal</DialogTitle>
          <DialogDescription>
            Create a new voting proposal on the Sui blockchain. All votes will be private using ZK proofs.
          </DialogDescription>
        </DialogHeader>

        {!isContractDeployed() && (
          <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-yellow-500" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Demo Mode</p>
                <p className="text-xs text-muted-foreground">
                  Contract not deployed. Proposals will be created locally. Deploy the contract from
                  contracts/DEPLOYMENT.md for real on-chain proposals.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">
              Proposal Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Protocol Upgrade v2.0"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground">{title.length}/100 characters</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe what this proposal is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">{description.length}/500 characters</p>
          </div>

          <div className="space-y-3">
            <Label>
              Voting Options <span className="text-destructive">*</span>
            </Label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  maxLength={50}
                />
                {options.length > 2 && (
                  <Button variant="outline" size="icon" onClick={() => removeOption(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {options.length < 5 && (
              <Button variant="outline" onClick={addOption} className="w-full gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Voting Duration (days)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              max="30"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Voting will be open for {duration} days</p>
          </div>

          <div className="rounded-lg bg-primary/10 p-4">
            <p className="text-sm font-medium">Privacy Notice</p>
            <p className="text-xs text-muted-foreground">
              All votes on this proposal will be encrypted using zero-knowledge proofs, ensuring complete voter privacy
              while maintaining verifiability.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Proposal"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
