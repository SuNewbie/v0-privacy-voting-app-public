// Sui blockchain client configuration for testnet
export const SUI_NETWORK = "testnet"
export const SUI_RPC_URL = "https://fullnode.testnet.sui.io:443"

// Mock Sui wallet connection for demo purposes
// In production, use @mysten/dapp-kit for real wallet integration
export interface SuiWallet {
  address: string
  connected: boolean
}

export interface VoteProposal {
  id: string
  title: string
  description: string
  options: string[]
  startTime: number
  endTime: number
  totalVotes: number
  votes: number[]
  status: "active" | "ended" | "pending"
}

// Mock data for demonstration
export const mockProposals: VoteProposal[] = [
  {
    id: "0x1a2b3c",
    title: "Protocol Upgrade v2.0",
    description: "Should we upgrade the protocol to version 2.0 with enhanced privacy features?",
    options: ["Yes, upgrade", "No, keep current", "Abstain"],
    startTime: Date.now() - 86400000,
    endTime: Date.now() + 172800000,
    totalVotes: 1247,
    votes: [892, 234, 121],
    status: "active",
  },
  {
    id: "0x4d5e6f",
    title: "Treasury Allocation",
    description: "Allocate 100,000 SUI tokens for ecosystem development grants",
    options: ["Approve", "Reject", "Modify amount"],
    startTime: Date.now() - 172800000,
    endTime: Date.now() + 86400000,
    totalVotes: 2156,
    votes: [1523, 445, 188],
    status: "active",
  },
  {
    id: "0x7g8h9i",
    title: "Governance Model Change",
    description: "Transition to quadratic voting for future proposals",
    options: ["Support", "Oppose"],
    startTime: Date.now() - 259200000,
    endTime: Date.now() - 86400000,
    totalVotes: 3421,
    votes: [2134, 1287],
    status: "ended",
  },
]

export const VOTING_PACKAGE_ID = process.env.NEXT_PUBLIC_VOTING_PACKAGE_ID
export const PROPOSAL_REGISTRY_ID = process.env.NEXT_PUBLIC_PROPOSAL_REGISTRY_ID
export const VOTE_RECORD_ID = process.env.NEXT_PUBLIC_VOTE_RECORD_ID

export const isContractDeployed = () => {
  return !!(
    VOTING_PACKAGE_ID &&
    PROPOSAL_REGISTRY_ID &&
    VOTE_RECORD_ID &&
    VOTING_PACKAGE_ID.startsWith("0x") &&
    PROPOSAL_REGISTRY_ID.startsWith("0x") &&
    VOTE_RECORD_ID.startsWith("0x")
  )
}

import { generateSP1VoteProof, verifySP1ProofOnSui, submitVoteWithSP1Proof, type SP1ProofData } from "./sp1-proof"

// ZK Proof generation (mock implementation)
export async function generateZKProof(
  voterAddress: string,
  proposalId: string,
  optionIndex: number,
): Promise<SP1ProofData> {
  // Generate SP1 Groth16 proof using Soundness Lab technology
  // This creates a zero-knowledge proof that:
  // 1. Proves the voter is eligible (has valid Sui address)
  // 2. Proves the voter hasn't voted before (unique nullifier)
  // 3. Proves the vote is for a valid option
  // WITHOUT revealing the voter's identity

  const proofData = await generateSP1VoteProof(voterAddress, proposalId, optionIndex)
  return proofData
}

// Verify ZK proof (mock implementation)
export async function verifyZKProof(proofData: SP1ProofData): Promise<boolean> {
  // Verify the SP1 Groth16 proof on Sui blockchain
  // Uses the sp1-sui verifier contract deployed by Soundness Lab
  const isValid = await verifySP1ProofOnSui(proofData)
  return isValid
}

// Submit vote with ZK proof
export async function submitVote(
  proposalId: string,
  optionIndex: number,
  proofData: SP1ProofData,
): Promise<{ success: boolean; txHash?: string }> {
  // using the wallet's signAndExecuteTransaction
  const result = await submitVoteWithSP1Proof(proposalId, optionIndex, proofData)

  return {
    success: result.success,
    txHash: result.txHash,
  }
}

let demoProposals: VoteProposal[] = [...mockProposals]

export function getDemoProposals(): VoteProposal[] {
  return demoProposals
}

export function addDemoProposal(proposal: VoteProposal): void {
  demoProposals = [proposal, ...demoProposals]
}

export function updateDemoProposalVotes(proposalId: string, optionIndex: number): void {
  demoProposals = demoProposals.map((p) => {
    if (p.id === proposalId) {
      const newVotes = [...p.votes]
      newVotes[optionIndex] = (newVotes[optionIndex] || 0) + 1
      return {
        ...p,
        votes: newVotes,
        totalVotes: p.totalVotes + 1,
      }
    }
    return p
  })
}
