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
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Shield, Loader2, CheckCircle2, ExternalLink, AlertCircle } from "lucide-react"
import {
  generateZKProof,
  verifyZKProof,
  type SP1ProofData,
  VOTING_PACKAGE_ID,
  PROPOSAL_REGISTRY_ID,
  VOTE_RECORD_ID,
  isContractDeployed,
  updateDemoProposalVotes,
} from "@/lib/sui-client"
import { useToast } from "@/hooks/use-toast"
import { useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit"

interface VoteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  proposal: {
    id: string
    title: string
    options: string[]
  }
  walletAddress?: string
}

type VoteStep = "select" | "generating" | "verifying" | "submitting" | "success"

export function VoteDialog({ open, onOpenChange, proposal, walletAddress }: VoteDialogProps) {
  const [selectedOption, setSelectedOption] = useState<string>()
  const [step, setStep] = useState<VoteStep>("select")
  const [txHash, setTxHash] = useState<string>()
  const [proofData, setProofData] = useState<SP1ProofData>()
  const { toast } = useToast()

  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
  const suiClient = useSuiClient()

  const handleVote = async () => {
    if (!selectedOption || !walletAddress) return

    const optionIndex = proposal.options.indexOf(selectedOption)

    try {
      setStep("generating")
      console.log("[v0] Generating ZK proof for vote")
      const zkProof = await generateZKProof(walletAddress, proposal.id, optionIndex)
      setProofData(zkProof)

      setStep("verifying")
      console.log("[v0] Verifying ZK proof")
      const isValid = await verifyZKProof(zkProof)

      if (!isValid) {
        throw new Error("SP1 proof verification failed")
      }

      setStep("submitting")
      console.log("[v0] Submitting vote to blockchain")

      if (isContractDeployed()) {
        const result = await new Promise<{ success: boolean; txHash: string }>((resolve, reject) => {
          signAndExecuteTransaction(
            {
              transaction: async () => {
                const { Transaction } = await import("@mysten/sui/transactions")
                const tx = new Transaction()

                tx.moveCall({
                  target: `${VOTING_PACKAGE_ID}::zk_voting::cast_vote`,
                  arguments: [
                    tx.object(PROPOSAL_REGISTRY_ID!),
                    tx.object(VOTE_RECORD_ID!),
                    tx.pure.address(proposal.id),
                    tx.pure.u64(optionIndex),
                    tx.pure.vector("u8", Array.from(zkProof.proof)),
                    tx.pure.vector("u8", Array.from(zkProof.nullifier)),
                    tx.object("0x6"), // Clock object
                  ],
                })

                return tx
              },
            },
            {
              onSuccess: (result) => {
                resolve({
                  success: true,
                  txHash: result.digest,
                })
              },
              onError: (error) => {
                let errorMessage = "Transaction failed"
                try {
                  if (error && typeof error === "object") {
                    if ("message" in error && typeof error.message === "string") {
                      errorMessage = error.message
                    }
                  }
                } catch {
                  errorMessage = "Transaction failed. Please try again."
                }
                reject(new Error(errorMessage))
              },
            },
          )
        })

        setTxHash(result.txHash)
        setStep("success")
        toast({
          title: "Vote submitted successfully",
          description: "Your vote has been verified and recorded on Sui blockchain.",
        })
      } else {
        console.log("[v0] Demo mode: Recording vote locally")
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Update demo proposal votes
        updateDemoProposalVotes(proposal.id, optionIndex)

        // Generate a fake transaction hash for demo
        const fakeTxHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`
        setTxHash(fakeTxHash)
        setStep("success")

        toast({
          title: "Vote submitted (Demo Mode)",
          description: "Your vote has been recorded locally. Deploy the contract for real on-chain voting.",
        })
      }
    } catch (error) {
      let errorMessage = "Failed to submit vote"

      try {
        if (error instanceof Error) {
          errorMessage = error.message
        } else if (typeof error === "string") {
          errorMessage = error
        }
      } catch {
        errorMessage = "Failed to submit vote. Please try again."
      }

      console.error("[v0] Vote submission error:", errorMessage)

      toast({
        title: "Vote failed",
        description: errorMessage,
        variant: "destructive",
      })
      setStep("select")
    }
  }

  const handleClose = () => {
    setStep("select")
    setSelectedOption(undefined)
    setTxHash(undefined)
    setProofData(undefined)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {step === "success" ? "Vote Confirmed" : "Cast Your Vote"}
          </DialogTitle>
          <DialogDescription>{proposal.title}</DialogDescription>
        </DialogHeader>

        {!isContractDeployed() && step === "select" && (
          <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-yellow-500" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Demo Mode</p>
                <p className="text-xs text-muted-foreground">
                  Contract not deployed. Votes will be recorded locally. Deploy the contract from
                  contracts/DEPLOYMENT.md for real on-chain voting.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === "select" && (
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <Label>Select your choice</Label>
              <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
                {proposal.options.map((option) => (
                  <div key={option} className="flex items-center space-x-3 rounded-lg border border-border p-4">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="flex-1 cursor-pointer font-normal">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="rounded-lg bg-primary/10 p-4">
              <div className="flex gap-3">
                <Shield className="h-5 w-5 shrink-0 text-primary" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">SP1 Zero-Knowledge Proof</p>
                  <p className="text-xs text-muted-foreground">
                    Your vote will be encrypted using SP1 zkVM and verified on Sui blockchain with Soundness Lab's
                    Groth16 verifier. Your identity remains completely private while your vote is publicly verifiable.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {(step === "generating" || step === "verifying" || step === "submitting") && (
          <div className="space-y-6 py-8">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="h-16 w-16 rounded-full bg-primary/10" />
                <Loader2 className="absolute inset-0 m-auto h-8 w-8 animate-spin text-primary" />
              </div>
              <div className="text-center">
                <p className="font-medium">
                  {step === "generating" && "Generating SP1 ZK Proof..."}
                  {step === "verifying" && "Verifying Proof on Sui..."}
                  {step === "submitting" && "Submitting to Blockchain..."}
                </p>
                <p className="text-sm text-muted-foreground">
                  {step === "generating" && "Creating Groth16 SNARK proof using SP1 zkVM"}
                  {step === "verifying" && "Validating proof with Soundness Lab verifier"}
                  {step === "submitting" && "Broadcasting transaction to Sui testnet"}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="space-y-6 py-8">
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
                <CheckCircle2 className="h-8 w-8 text-accent" />
              </div>
              <div className="text-center">
                <p className="font-medium">Vote Recorded Successfully</p>
                <p className="text-sm text-muted-foreground">Your vote has been submitted with complete privacy</p>
              </div>
            </div>

            {txHash && (
              <div className="rounded-lg bg-secondary p-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Transaction Hash</p>
                <p className="break-all font-mono text-xs">{txHash}</p>
                {isContractDeployed() ? (
                  <a
                    href={`https://suiscan.xyz/testnet/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    View on Sui Explorer
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">Demo mode - transaction not on blockchain</p>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {step === "select" && (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleVote} disabled={!selectedOption || !walletAddress}>
                Submit Vote
              </Button>
            </>
          )}
          {step === "success" && (
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
