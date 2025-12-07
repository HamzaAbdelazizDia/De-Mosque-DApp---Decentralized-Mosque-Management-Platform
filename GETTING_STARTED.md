# 🎯 De-Mosque DApp - Ready to Use!

## ✅ Issue Fixed: "Cannot read properties of null (reading 'methods')"

**Problem:** The contract JSON files contain full Hardhat artifacts (with `abi`, `bytecode`, etc.), not just the ABI array.

**Solution Applied:** Updated `/frontend/src/hooks/useContract.js` to extract the `.abi` property from the imported artifacts.

```javascript
// Before (❌ Error)
import MosqueCoreABI from '../contracts/MosqueCore.json';

// After (✅ Fixed)
import MosqueCoreArtifact from '../contracts/MosqueCore.json';
const MosqueCoreABI = MosqueCoreArtifact.abi;
```

---

## 🚀 How to Run the Application

### Prerequisites Running:
✅ **Hardhat Node:** Running at http://127.0.0.1:8545 (PID: 270087)
✅ **Contracts Deployed:**
- MosqueCore: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- WaqfVoting: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
✅ **Environment Variables:** Created in `frontend/.env.local`

### Start the Frontend:

```bash
cd frontend
npm start
```

The app will open at: **http://localhost:3000**

---

## 🦊 MetaMask Configuration

### 1. Add Hardhat Local Network
- **Network Name:** Hardhat Local
- **RPC URL:** http://127.0.0.1:8545
- **Chain ID:** 31337
- **Currency Symbol:** ETH

### 2. Import Test Account
Use Account #0 (Deployer/Admin):
```
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Balance: 10,000 ETH
```

### Other Test Accounts Available:
```
Account #1 (Agent):
Address: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account #2 (Mosque):
Address: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

Account #3 (Donor):
Address: 0x90F79bf6EB2c4f870365E785982E1f101E93b906
Private Key: 0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6
```

---

## 🧪 Testing the Application

### 1. Register a Mosque
- Connect with Account #2 (Mosque)
- Navigate to "Register Mosque"
- Fill in: Name, Location, CCP Account
- Submit transaction

### 2. Verify Mosque (Admin Only)
Open browser console and run:
```javascript
// Connect with Account #0 (Admin)
const mosqueCore = new web3.eth.Contract(
  MosqueCoreABI, 
  '0x5FbDB2315678afecb367f032d93F642f64180aa3'
);
await mosqueCore.methods.verifyMosque('0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC').send({from: account});
```

### 3. Make a Donation
- Connect with Account #3 (Donor)
- Go to "Donate" page
- Select "Direct Crypto Donation"
- Enter amount (e.g., 1 ETH)
- Submit and confirm in MetaMask

### 4. Test Fiat Bridge
- Go to "Donate" page
- Select "Fiat Donation (BaridiMob/CCP)"
- Complete 3-step flow
- Upload receipt image

### 5. Request Withdrawal
- Connect with Account #2 (Mosque)
- Go to "Mosque Dashboard"
- Request withdrawal amount
- Submit transaction

### 6. Agent Processing
- Connect with Account #1 (Agent)
- Go to "Agent Portal"
- See pending withdrawal requests
- Process and confirm fiat transfer

---

## 📊 Application Features

### For Mosques 🕌
- ✅ Register mosque profile
- ✅ View total donations received
- ✅ Request crypto-to-fiat withdrawals
- ✅ Track withdrawal status
- ✅ Dispute if fiat not received (24h window)

### For Donors 💰
- ✅ Direct crypto donations (ETH)
- ✅ Fiat donations via BaridiMob/CCP
- ✅ View transaction history
- ✅ Donation receipts

### For Agents 🔄
- ✅ Bridge fiat-to-crypto donations
- ✅ Process withdrawal requests
- ✅ Confirm fiat transfers
- ✅ Earn 2% service fee
- ✅ Real-time notification system

### For Community 🗳️
- ✅ Create funding proposals
- ✅ Vote on waqf allocations
- ✅ Transparent decision-making
- ✅ Execute approved proposals

---

## 🔐 Security Features

✅ **Role-Based Access Control** (Admin, Agent, Mosque)
✅ **Reentrancy Protection** on all withdrawal functions
✅ **Pausable Contract** for emergency stops
✅ **24-Hour Dispute Window** for withdrawal verification
✅ **Locked Funds** mechanism prevents agent fund manipulation
✅ **Event Emissions** for transparency and auditing
✅ **Input Validation** on all contract functions

---

## 📁 Project Structure

```
/home/dia-hamza-abdelaziz/YEAR4/BC/Project/
├── contracts/
│   ├── MosqueCore.sol        # Main donation/withdrawal contract
│   └── WaqfVoting.sol         # Community governance contract
├── test/
│   └── MosqueCore.test.js     # 32 passing tests
├── scripts/
│   └── deploy.js              # Deployment automation
├── frontend/
│   ├── src/
│   │   ├── components/        # React UI components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── context/           # Web3 provider
│   │   ├── contracts/         # ABIs and deployment info
│   │   └── utils/             # Helper functions
│   └── .env.local             # Environment variables (CREATED)
├── deployment-info.json       # Contract addresses
├── SETUP_GUIDE.md             # Complete setup instructions
├── PROJECT_SUMMARY.md         # Feature overview
├── QUICK_REFERENCE.md         # Command reference
└── DEPLOYMENT_CHECKLIST.md   # Step-by-step deployment
```

---

## 🐛 Troubleshooting

### Issue: "Cannot read properties of null"
✅ **FIXED** - Updated hook to use `.abi` property from artifacts

### Issue: "Failed to connect to network"
**Solution:** Ensure Hardhat node is running:
```bash
npx hardhat node
```

### Issue: "Transaction reverted"
**Causes:**
- Mosque not verified (admin must verify first)
- Insufficient balance for withdrawal
- Not authorized (check role)

**Solution:** Check browser console for detailed error messages

### Issue: MetaMask not detecting network
**Solution:**
1. Manually add network in MetaMask
2. Ensure Chain ID is 31337
3. RPC URL is http://127.0.0.1:8545

---

## 📚 Additional Resources

- **Smart Contract Tests:** `npm run test` (32 tests, all passing)
- **Contract Compilation:** `npx hardhat compile`
- **Clean & Rebuild:** `npm run clean && npx hardhat compile`
- **Deploy to HAQQ Testnet:** `npm run deploy:haqq` (after configuring .env)

---

## 🎉 Success Metrics

✅ **32/32 Tests Passing**
✅ **Contracts Deployed Successfully**
✅ **Frontend Compiled (warnings only)**
✅ **Environment Variables Configured**
✅ **ABIs Copied and Fixed**
✅ **Blockchain Node Running**

---

## 🚀 Next Steps

1. **Start Frontend:** `cd frontend && npm start`
2. **Open Browser:** http://localhost:3000
3. **Connect MetaMask:** Use Account #0
4. **Test Features:** Follow testing guide above
5. **Deploy to Testnet:** When ready for HAQQ network

---

## 💡 Pro Tips

- **Use Multiple Browser Profiles** for testing different roles (Admin, Agent, Mosque, Donor)
- **Check Browser Console** for detailed transaction logs
- **Monitor Hardhat Node Terminal** to see real-time transactions
- **Use MetaMask Activity Tab** to track transaction history
- **Clear Cache** if UI doesn't update (Ctrl+Shift+R)

---

**Your De-Mosque DApp is ready to revolutionize mosque donations in Algeria! 🕌⛓️🇩🇿**
