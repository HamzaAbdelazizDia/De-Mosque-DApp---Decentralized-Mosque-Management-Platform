# De-Mosque DApp - Complete Setup Guide

## 🚀 Quick Start Guide

This guide will walk you through setting up and running the De-Mosque DApp from scratch.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MetaMask** browser extension - [Install here](https://metamask.io/)
- **Git** (optional, for cloning)

---

## 📁 Project Structure

```
de-mosque-dapp/
├── contracts/              # Solidity smart contracts
│   ├── MosqueCore.sol
│   └── WaqfVoting.sol
├── scripts/               # Deployment scripts
│   └── deploy.js
├── test/                  # Contract tests
│   └── MosqueCore.test.js
├── frontend/              # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom hooks
│   │   ├── context/      # Web3 context
│   │   ├── pages/        # Page components
│   │   ├── utils/        # Helper functions
│   │   └── contracts/    # Contract ABIs (auto-generated)
│   ├── package.json
│   └── tailwind.config.js
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 🔧 Step 1: Install Dependencies

### Root Project Dependencies

```bash
# Navigate to project root
cd /home/dia-hamza-abdelaziz/YEAR4/BC/Project

# Install contract dependencies
npm install
```

### Frontend Dependencies

```bash
# Navigate to frontend directory
cd frontend

# Install frontend dependencies
npm install

# Return to root
cd ..
```

---

## ⚙️ Step 2: Configure Environment Variables

### Root Environment (.env)

Create `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Your MetaMask private key (for deployment)
PRIVATE_KEY=your_private_key_here

# Agent address (trusted agent for fiat bridge)
AGENT_ADDRESS=0xYourAgentAddressHere

# HAQQ Testnet Configuration
HAQQ_RPC_URL=https://rpc.eth.testedge2.haqq.network
HAQQ_CHAIN_ID=54211
```

**⚠️ IMPORTANT:** Never commit your `.env` file to version control!

### Frontend Environment (frontend/.env.local)

Create `frontend/.env.local`:

```bash
cd frontend
cp .env.example .env.local
```

**Note:** Contract addresses will be added automatically after deployment.

---

## 🔨 Step 3: Compile Smart Contracts

```bash
# From project root
npm run compile
```

This will create the `artifacts/` directory with compiled contracts.

---

## 🧪 Step 4: Run Tests (Optional but Recommended)

```bash
npm run test
```

You should see all tests passing:
- Mosque registration ✓
- Direct crypto donations ✓
- Fiat bridge donations ✓
- Withdrawal flow ✓
- Dispute mechanism ✓

---

## 🚢 Step 5: Deploy Contracts

### Option A: Deploy to Local Hardhat Network (Recommended for Development)

**Terminal 1** - Start local blockchain:

```bash
npm run node
```

Keep this terminal running. You'll see:
- Local network running on http://127.0.0.1:8545
- List of test accounts with 10,000 ETH each

**Terminal 2** - Deploy contracts:

```bash
npm run deploy:local
```

You'll see:
```
Deploying contracts with account: 0x...
MosqueCore deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
WaqfVoting deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
✅ Deployment info saved
✅ ABIs copied to frontend
```

### Option B: Deploy to HAQQ Testnet (For Production Testing)

1. Get HAQQ testnet tokens from faucet
2. Add your funded wallet's private key to `.env`
3. Deploy:

```bash
npm run deploy:haqq
```

---

## 🔗 Step 6: Configure MetaMask

### Add HAQQ Testnet to MetaMask

1. Open MetaMask
2. Click network dropdown
3. Click "Add Network"
4. Enter:
   - **Network Name:** HAQQ Testnet
   - **RPC URL:** https://rpc.eth.testedge2.haqq.network
   - **Chain ID:** 54211
   - **Currency Symbol:** ISLM
   - **Block Explorer:** https://explorer.testedge2.haqq.network

### For Local Development

If using local Hardhat network:
- **Network Name:** Hardhat Local
- **RPC URL:** http://127.0.0.1:8545
- **Chain ID:** 31337
- **Currency Symbol:** ETH

### Import Test Account

For local development, import one of the Hardhat test accounts:
1. Copy a private key from Terminal 1 (where you ran `npm run node`)
2. MetaMask → Import Account → Paste private key

---

## 🎨 Step 7: Start Frontend

```bash
cd frontend
npm start
```

The app will open at http://localhost:3000

---

## ✅ Step 8: Verify Everything Works

### Test Wallet Connection

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Approve in MetaMask
4. Your address should appear in header

### Test Mosque Registration

1. Go to "Register Mosque"
2. Fill in:
   - Name: "Test Mosque"
   - Location: "Algiers, Algeria"
   - CCP: "00799999000012345678"
3. Submit and confirm in MetaMask
4. Wait for transaction confirmation

### Test Donation

1. Go to "Donate"
2. Select "Direct Crypto Donation"
3. Enter amount (e.g., 0.1 ETH)
4. Submit and confirm in MetaMask
5. Check transaction on blockchain explorer

---

## 🔍 Troubleshooting

### Issue: "Contract not deployed"

**Solution:**
```bash
# Re-run deployment
npm run deploy:local

# Verify contract addresses in frontend/.env.local
cat frontend/.env.local
```

### Issue: "Transaction failed"

**Possible causes:**
1. Insufficient gas
2. Wrong network selected in MetaMask
3. Contract not verified (for mosque-only functions)

**Solution:**
- Check MetaMask is on correct network
- Ensure you have enough ETH/ISLM for gas
- Check browser console for detailed error

### Issue: "Cannot read properties of undefined"

**Solution:**
```bash
# Ensure ABIs are copied
ls frontend/src/contracts/

# Should see:
# MosqueCore.json
# WaqfVoting.json
# deployment-info.json
```

### Issue: MetaMask not connecting

**Solution:**
1. Refresh page
2. Reset MetaMask account: Settings → Advanced → Reset Account
3. Clear browser cache

---

## 📚 Common Workflows

### Workflow 1: Donate Crypto

```
User → Connect Wallet → Donate Page → Enter Amount → Confirm → Done
```

### Workflow 2: Donate Fiat (BaridiMob)

```
User → Donate Page → Fiat Tab → Enter Details
→ Send DZD to Agent's CCP → Upload Receipt
→ Agent verifies → Agent calls donateViaAgent()
→ Donation credited on blockchain
```

### Workflow 3: Mosque Withdraws Funds

```
Mosque → Dashboard → Request Withdrawal → Enter Amount
→ Agent sees request → Agent sends DZD to mosque CCP
→ Agent confirms on blockchain → 24h dispute window
→ If no dispute → Agent gets reimbursed + fee
```

### Workflow 4: Community Voting

```
Mosque → Create Proposal → Community votes (Yes/No)
→ Voting period ends → Finalize proposal
→ If passed → Admin executes → Funds released
```

---

## 🎯 Testing Checklist

- [ ] Mosque registration works
- [ ] Direct crypto donation works
- [ ] Mosque can request withdrawal
- [ ] Agent can confirm fiat transfer
- [ ] Withdrawal finalizes after 24 hours
- [ ] Dispute mechanism works
- [ ] Voting interface works
- [ ] All transactions show in MetaMask
- [ ] Events are emitted correctly

---

## 📊 Monitoring

### View Contract Events

Use Hardhat console:

```bash
npx hardhat console --network localhost
```

Then:

```javascript
const MosqueCore = await ethers.getContractFactory("MosqueCore");
const mosque = await MosqueCore.attach("0x5FbDB...");

// Listen to donations
mosque.on("DonationReceived", (donor, mosque, amount) => {
  console.log(`Donation: ${amount} from ${donor}`);
});
```

### Check Contract State

```javascript
// Get mosque profile
const profile = await mosque.getMosqueProfile("0x...");
console.log(profile);

// Get project balance
const balance = await mosque.getProjectBalance(1);
console.log(ethers.formatEther(balance));
```

---

## 🔐 Security Best Practices

1. **Never commit `.env` file**
2. **Use separate wallets for development and production**
3. **Test on local network before deploying to testnet**
4. **Verify all transactions before confirming**
5. **Keep private keys secure**
6. **Use hardware wallet for production**

---

## 🚀 Deployment to Production

### Prerequisites

1. Mainnet wallet with sufficient ETH/ISLM
2. Verified contract on block explorer
3. Agent infrastructure in place
4. Legal compliance check

### Steps

1. Update `.env` with mainnet configuration
2. Deploy contracts: `npm run deploy:haqq`
3. Verify contracts on explorer
4. Update frontend production build
5. Deploy frontend to hosting (Vercel, Netlify, etc.)
6. Monitor for issues

---

## 📞 Support

For issues or questions:
1. Check this guide
2. Review smart contract comments
3. Check console for errors
4. Review test files for examples

---

## 🎉 Success!

You now have a fully functional De-Mosque DApp running locally!

**Next steps:**
- Explore the UI
- Test all features
- Review smart contract code
- Understand the fiat bridge flow
- Deploy to testnet

Happy coding! 🕌⛓️
