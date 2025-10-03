# Deploying the ZK Voting Contract to Sui Testnet

## Prerequisites

1. Install Sui CLI:
\`\`\`bash
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui
\`\`\`

2. Create a Sui wallet and get testnet tokens:
\`\`\`bash
sui client new-address ed25519
sui client switch --env testnet
\`\`\`

3. Get testnet SUI tokens from the faucet:
\`\`\`bash
curl --location --request POST 'https://faucet.testnet.sui.io/gas' \
--header 'Content-Type: application/json' \
--data-raw '{
    "FixedAmountRequest": {
        "recipient": "YOUR_WALLET_ADDRESS"
    }
}'
\`\`\`

## Deployment Steps

1. Navigate to the contracts directory:
\`\`\`bash
cd contracts/voting
\`\`\`

2. Build the contract:
\`\`\`bash
sui move build
\`\`\`

3. Deploy to testnet:
\`\`\`bash
sui client publish --gas-budget 100000000
\`\`\`

4. After deployment, you'll see output like:
\`\`\`
Published Objects:
  PackageID: 0xabcd1234...
  ProposalRegistry: 0xefgh5678...
  VoteRecord: 0xijkl9012...
\`\`\`

5. Copy these values and add them to your `.env.local` file:
\`\`\`env
NEXT_PUBLIC_VOTING_PACKAGE_ID=0xabcd1234...
NEXT_PUBLIC_PROPOSAL_REGISTRY_ID=0xefgh5678...
NEXT_PUBLIC_VOTE_RECORD_ID=0xijkl9012...
\`\`\`

## Testing the Contract

Test creating a proposal:
\`\`\`bash
sui client call \
  --package YOUR_PACKAGE_ID \
  --module zk_voting \
  --function create_proposal \
  --args REGISTRY_ID '["Test Proposal"]' '["Description"]' '[["Yes"],["No"]]' 7 0x6 \
  --gas-budget 10000000
\`\`\`

## Verifying on Sui Explorer

Visit https://suiscan.xyz/testnet/object/YOUR_PACKAGE_ID to view your deployed contract.
