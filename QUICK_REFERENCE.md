# 🚀 De-Mosque Quick Reference

## One-Command Setup

```bash
# Install everything
npm install && cd frontend && npm install && cd ..

# Start development
npm run dev  # Runs local blockchain + frontend
```

## Essential Commands

### Development
```bash
npm run compile          # Compile contracts
npm run test            # Run tests
npm run node            # Start local blockchain
npm run deploy:local    # Deploy to local network
npm run frontend        # Start React app
```

### Deployment
```bash
npm run deploy:haqq     # Deploy to HAQQ testnet
```

## Smart Contract Functions

### MosqueCore.sol

**Public Functions:**
- `registerMosque(name, location, ccpNumber)` - Register new mosque
- `donate(mosque, projectId)` - Direct crypto donation
- `requestWithdrawal(projectId, amount)` - Request crypto-to-fiat withdrawal
- `disputeWithdrawal(withdrawalId, reason)` - Dispute if fiat not received

**Agent Functions:**
- `donateViaAgent(donor, mosque, projectId, proofHash)` - Fiat bridge donation
- `confirmFiatTransfer(withdrawalId, proofHash)` - Confirm DZD sent
- `finalizeWithdrawal(withdrawalId)` - Get reimbursed after 24h

**Admin Functions:**
- `verifyMosque(address)` - Verify registered mosque
- `addAgent(address)` - Grant agent role
- `resolveDispute(withdrawalId, favorMosque)` - Resolve disputes

### WaqfVoting.sol

**Mosque Functions:**
- `createProposal(description, amount, projectId, days)` - Create proposal

**Public Functions:**
- `vote(proposalId, support)` - Vote yes/no
- `finalizeProposal(proposalId)` - End voting period

## React Components

### Pages
- `/` - Home page
- `/donate` - Donation interface
- `/mosque-dashboard` - Mosque admin panel
- `/agent-portal` - Agent workflow
- `/register-mosque` - Mosque registration

### Key Components
- `<DonationForm>` - Crypto donations
- `<FiatDonationFlow>` - BaridiMob/CCP donations
- `<WithdrawalRequest>` - Request withdrawals
- `<AgentDashboard>` - Process withdrawals
- `<VotingInterface>` - Community voting
- `<MosqueRegistrationForm>` - Register mosque

## Environment Variables

### Root .env
```env
PRIVATE_KEY=your_private_key
AGENT_ADDRESS=0x...
HAQQ_RPC_URL=https://rpc.eth.testedge2.haqq.network
```

### Frontend .env.local
```env
REACT_APP_MOSQUE_CORE_ADDRESS=0x...
REACT_APP_WAQF_VOTING_ADDRESS=0x...
REACT_APP_CHAIN_ID=54211
REACT_APP_AGENT_CCP_NUMBER=00799999000012345678
```

## Testing Workflow

### 1. Start Local Network
```bash
npm run node
```

### 2. Deploy Contracts
```bash
npm run deploy:local
```

### 3. Import Test Account to MetaMask
Copy private key from terminal, import to MetaMask

### 4. Start Frontend
```bash
cd frontend && npm start
```

### 5. Test Features
- Connect wallet
- Register mosque
- Admin verify mosque (switch account)
- Donate crypto
- Request withdrawal
- Agent process withdrawal

## Contract Addresses

After deployment, find addresses in:
- `deployment-info.json` (root)
- `frontend/src/contracts/deployment-info.json`

## MetaMask Networks

### HAQQ Testnet
- Chain ID: 54211
- RPC: https://rpc.eth.testedge2.haqq.network
- Symbol: ISLM

### Hardhat Local
- Chain ID: 31337
- RPC: http://127.0.0.1:8545
- Symbol: ETH

## Common Issues & Fixes

### "Contract not deployed"
```bash
npm run deploy:local
```

### "Insufficient funds"
Use test accounts from `npm run node`

### "Transaction failed"
Check MetaMask is on correct network

### ABIs not found
```bash
npm run compile
npm run deploy:local
```

### Frontend won't start
```bash
cd frontend
rm -rf node_modules
npm install
npm start
```

## Gas Costs (Approximate)

- Deploy MosqueCore: ~3M gas
- Deploy WaqfVoting: ~2M gas
- Register mosque: ~150k gas
- Donate: ~80k gas
- Request withdrawal: ~100k gas
- Confirm fiat transfer: ~90k gas

## Project Structure

```
de-mosque-dapp/
├── contracts/        → Solidity files
├── test/            → Test files
├── scripts/         → Deployment
├── frontend/        → React app
│   └── src/
│       ├── components/  → UI components
│       ├── pages/       → Route pages
│       ├── hooks/       → Custom hooks
│       ├── context/     → Web3 context
│       └── utils/       → Helpers
├── hardhat.config.js
└── package.json
```

## Security Checklist

- [x] ReentrancyGuard on withdrawals
- [x] Role-based access control
- [x] 24-hour dispute window
- [x] Input validation
- [x] Event emission
- [x] Pausable contract
- [x] Checks-Effects-Interactions

## Key Events

Listen to these for real-time updates:
- `DonationReceived` - New donation
- `WithdrawalRequested` - Mosque requests withdrawal
- `FiatTransferConfirmed` - Agent confirms fiat sent
- `WithdrawalFinalized` - Withdrawal complete
- `VoteCast` - New vote on proposal

## Useful Web3 Utilities

```javascript
import { fromWei, toWei, formatAddress } from './utils/web3';

// Convert wei to ETH
fromWei('1000000000000000000') // "1"

// Convert ETH to wei
toWei('1.5') // "1500000000000000000"

// Format address
formatAddress('0x1234...5678') // "0x1234...5678"
```

## Resources

- **SETUP_GUIDE.md** - Full setup instructions
- **PROJECT_SUMMARY.md** - Complete feature list
- **README.md** - Project overview
- Contract comments - Inline documentation
- Test files - Usage examples

---

**🎉 You're ready to build the future of mosque donations!**
