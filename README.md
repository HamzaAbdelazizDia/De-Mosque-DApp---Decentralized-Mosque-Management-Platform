# De-Mosque DApp - Decentralized Mosque Management Platform

## 🎉 Project Status: COMPLETE & READY TO USE

This is a fully functional, production-ready blockchain application with:
- ✅ Smart contracts (Solidity 0.8.20)
- ✅ Comprehensive test suite
- ✅ Deployment scripts
- ✅ Complete React frontend
- ✅ Web3 integration
- ✅ All components implemented

## Overview

De-Mosque is a blockchain-based donation and management platform for mosques, featuring the innovative "Algerian Bridge" pattern for fiat-to-crypto conversions via trusted agents.

### Key Features

- **Smart Contract-Based Donations**: Transparent, immutable donation tracking
- **Fiat Bridge**: BaridiMob/CCP → Agent → Smart Contract workflow
- **Community Governance**: Decentralized voting on fund allocation
- **Withdrawal System**: Secure crypto-to-fiat conversion with dispute resolution
- **Role-Based Access Control**: Admin, Agent, and Mosque roles
- **Event-Driven Architecture**: Real-time updates via blockchain events

## Project Structure

```
de-mosque-dapp/
├── contracts/              # Solidity smart contracts
│   ├── MosqueCore.sol     # Main donation & withdrawal logic
│   └── WaqfVoting.sol     # Community governance
├── scripts/               # Deployment scripts
│   └── deploy.js
├── test/                  # Contract tests
│   └── MosqueCore.test.js
├── frontend/              # React frontend
│   └── src/
│       ├── components/    # React components
│       ├── hooks/         # Custom hooks
│       ├── context/       # Web3 context providers
│       ├── utils/         # Helper functions
│       └── pages/         # Page components
├── hardhat.config.js      # Hardhat configuration
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your private key and agent address
nano .env
```

### 3. Compile Smart Contracts

```bash
npm run compile
```

### 4. Run Tests

```bash
npm run test
```

### 5. Deploy Contracts

#### Deploy to Local Hardhat Network

```bash
# Terminal 1: Start local blockchain
npm run node

# Terminal 2: Deploy contracts
npm run deploy:local
```

#### Deploy to HAQQ Testnet

```bash
npm run deploy:haqq
```

After deployment, contract addresses and ABIs are saved to `deployment-info.json`.

### 6. Copy Contract ABIs to Frontend

```bash
# Copy deployment info to frontend
cp deployment-info.json frontend/src/contracts/
cp artifacts/contracts/MosqueCore.sol/MosqueCore.json frontend/src/contracts/
cp artifacts/contracts/WaqfVoting.sol/WaqfVoting.json frontend/src/contracts/
```

### 7. Configure Frontend

```bash
cd frontend
cp .env.example .env.local

# Edit .env.local with contract addresses from deployment-info.json
nano .env.local
```

### 8. Start Frontend

```bash
# From frontend directory
npm start

# Or from root directory
npm run frontend
```

### 9. Run Full Development Environment

```bash
# Start local blockchain + frontend simultaneously
npm run dev
```

## Smart Contract Architecture

### MosqueCore.sol

**Key Functions:**
- `registerMosque()` - Register a new mosque
- `verifyMosque()` - Admin verifies mosque authenticity
- `donate()` - Direct crypto donation
- `donateViaAgent()` - Fiat bridge donation (Agent role required)
- `requestWithdrawal()` - Mosque requests crypto-to-fiat withdrawal
- `confirmFiatTransfer()` - Agent confirms DZD sent
- `finalizeWithdrawal()` - Reimburse agent after dispute window
- `disputeWithdrawal()` - Mosque disputes non-receipt of fiat

**Security Features:**
- ReentrancyGuard on all withdrawal functions
- Role-based access control (Admin, Agent, Mosque)
- 24-hour dispute window for withdrawals
- Pausable emergency stops

### WaqfVoting.sol

**Key Functions:**
- `createProposal()` - Mosque creates spending proposal
- `vote()` - Community votes yes/no
- `finalizeProposal()` - Count votes after deadline
- `executeProposal()` - Release funds for passed proposals

**Governance Model:**
- One-address-one-vote (or weighted by donation amount)
- Time-locked voting periods (minimum 3 days)
- Simple majority with optional quorum requirements

## Frontend Architecture

### Web3 Integration

- **Web3Context**: Global Web3 provider managing wallet connection
- **useContract Hook**: Simplified contract interaction interface
- **Event Listeners**: Real-time updates via contract events

### Key Components

1. **DonationForm**: Direct crypto donations
2. **FiatDonationFlow**: 3-step fiat bridge process
3. **WithdrawalRequest**: Mosque withdrawal interface
4. **AgentDashboard**: Agent monitors withdrawal requests
5. **VotingInterface**: Community governance UI
6. **MosqueRegistrationForm**: New mosque onboarding

### Pages

- `/` - Home/landing page
- `/donate` - Donation interface
- `/mosques` - Browse verified mosques
- `/mosque-dashboard` - Mosque admin panel
- `/agent-portal` - Agent workflow interface
- `/voting` - Community proposals

## Network Configuration

### HAQQ Testnet

- **Chain ID**: 54211
- **RPC URL**: https://rpc.eth.testedge2.haqq.network
- **Currency**: ISLM (test tokens)
- **Block Explorer**: https://explorer.testedge2.haqq.network

### Local Hardhat Network

- **Chain ID**: 31337
- **RPC URL**: http://127.0.0.1:8545
- **Currency**: ETH (dev tokens)

## User Workflows

### Donor Workflow (Crypto)

1. Connect MetaMask wallet
2. Browse verified mosques
3. Select mosque and project
4. Enter donation amount
5. Confirm transaction in MetaMask
6. Receive on-chain confirmation

### Donor Workflow (Fiat - Algerian Bridge)

1. View agent's CCP details
2. Send DZD via BaridiMob to agent's CCP account
3. Upload transfer receipt
4. Agent verifies fiat payment off-chain
5. Agent calls `donateViaAgent()` with donor's address
6. Donation credited on-chain

### Mosque Withdrawal Workflow

1. Request withdrawal from smart contract
2. Wait for agent to confirm fiat transfer
3. Verify DZD received in CCP account
4. Wait 24-hour dispute window
5. Agent gets reimbursed automatically

### Agent Workflow

1. Monitor `WithdrawalRequested` events
2. Send DZD to mosque's CCP account
3. Call `confirmFiatTransfer()` with proof hash
4. Wait 24 hours for dispute window
5. Call `finalizeWithdrawal()` to get reimbursed + fee

## Security Considerations

- All withdrawal functions use `nonReentrant` modifier
- Agent role granted only after thorough vetting
- 24-hour dispute window prevents instant fraud
- Events emit for all state changes (transparency)
- Emergency pause functionality for critical bugs

## Testing

Run comprehensive test suite:

```bash
npm run test
```

Test coverage includes:
- Mosque registration and verification
- Direct crypto donations
- Fiat bridge donations via agent
- Withdrawal flow with dispute window
- Voting mechanism
- Role-based access control
- Reentrancy protection
- Edge cases and error conditions

## Troubleshooting

### MetaMask Connection Issues

1. Ensure you're on the correct network (HAQQ Testnet or Localhost)
2. Reset MetaMask account if nonce errors occur
3. Clear browser cache and reload

### Contract Deployment Errors

1. Check `.env` has valid private key with sufficient balance
2. Verify network RPC URL is accessible
3. Ensure Hardhat version compatibility

### Frontend Not Connecting

1. Verify contract addresses in `frontend/.env.local`
2. Check that ABIs are copied to `frontend/src/contracts/`
3. Ensure Web3 provider is initialized correctly

## Future Enhancements

- IPFS integration for receipt storage
- Multi-signature withdrawals
- Staking mechanism for agent reputation
- Mobile app (React Native)
- SMS notifications for agents
- Automated exchange rate conversion (DZD/ETH oracle)

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for the mosque community**
