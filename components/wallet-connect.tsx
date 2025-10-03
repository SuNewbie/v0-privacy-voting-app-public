"use client"

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit"
import { Wallet } from "lucide-react"

interface WalletConnectProps {
  onConnect?: (address: string) => void
  connected?: boolean
  address?: string
}

export function WalletConnect({ onConnect }: WalletConnectProps) {
  const currentAccount = useCurrentAccount()

  if (currentAccount?.address && onConnect) {
    onConnect(currentAccount.address)
  }

  return (
    <ConnectButton
      connectText={
        <>
          <Wallet className="h-4 w-4 mr-2" />
          Connect Wallet
        </>
      }
      className="sui-connect-button"
    />
  )
}
