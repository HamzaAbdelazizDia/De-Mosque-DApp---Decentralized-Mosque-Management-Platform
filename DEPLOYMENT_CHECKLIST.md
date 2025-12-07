# 🚀 Deployment Checklist

Use this checklist to deploy De-Mosque DApp step by step.

---

## ✅ Pre-Deployment (Development)

### 1. Environment Setup
- [ ] Node.js v16+ installed
- [ ] npm installed
- [ ] MetaMask extension installed
- [ ] Git initialized (optional)

### 2. Install Dependencies
```bash
cd /home/dia-hamza-abdelaziz/YEAR4/BC/Project
npm install
cd frontend && npm install && cd ..
```
- [ ] Root dependencies installed
- [ ] Frontend dependencies installed
- [ ] No installation errors

### 3. Configure Environment Variables
```bash
cp .env.example .env
nano .env  # or use your editor
```
- [ ] `.env` created
- [ ] `PRIVATE_KEY` set (from MetaMask)
- [ ] `AGENT_ADDRESS` set
- [ ] File added to `.gitignore`

### 4. Compile Contracts
```bash
npm run compile
```
- [ ] Contracts compiled successfully
- [ ] `artifacts/` directory created
- [ ] No compilation errors

### 5. Run Tests
```bash
npm run test
```
- [ ] All tests passing (20+ tests)
- [ ] No test failures
- [ ] Coverage looks good

---

## ✅ Local Deployment (Testing)

### 6. Start Local Blockchain
```bash
# Terminal 1
npm run node
```
- [ ] Hardhat network running
- [ ] Test accounts displayed
- [ ] Network accessible at http://127.0.0.1:8545

### 7. Deploy Contracts Locally
```bash
# Terminal 2
npm run deploy:local
```
- [ ] MosqueCore deployed
- [ ] WaqfVoting deployed
- [ ] Contract addresses saved
- [ ] ABIs copied to frontend
- [ ] `deployment-info.json` created

### 8. Verify Deployment
```bash
cat deployment-info.json
```
- [ ] File contains both contract addresses
- [ ] Deployer address correct
- [ ] Network is "hardhat" or "localhost"

### 9. Configure Frontend
```bash
cd frontend
cat src/contracts/MosqueCore.json | grep -c "function"
```
- [ ] ABIs present in frontend
- [ ] `MosqueCore.json` has content
- [ ] `WaqfVoting.json` has content
- [ ] `deployment-info.json` copied

### 10. Configure MetaMask
- [ ] Add Hardhat Local network to MetaMask
  - Network Name: Hardhat Local
  - RPC URL: http://127.0.0.1:8545
  - Chain ID: 31337
  - Currency: ETH
- [ ] Import test account (copy private key from terminal 1)
- [ ] Account has 10,000 ETH

### 11. Start Frontend
```bash
# From frontend directory
npm start
```
- [ ] App opens at http://localhost:3000
- [ ] No console errors
- [ ] UI loads correctly

### 12. Test Core Features
- [ ] Connect wallet works
- [ ] Can see account address in header
- [ ] Network detected correctly

---

## ✅ Feature Testing

### 13. Test Mosque Registration
- [ ] Go to "Register Mosque"
- [ ] Fill form (name, location, CCP)
- [ ] Submit transaction
- [ ] MetaMask popup appears
- [ ] Confirm transaction
- [ ] Success message shown
- [ ] Transaction hash displayed

### 14. Test Admin Verification
- [ ] Switch to admin account in MetaMask
- [ ] Manually call `verifyMosque()` or add admin UI
- [ ] Mosque marked as verified
- [ ] Can confirm in console

### 15. Test Crypto Donation
- [ ] Switch to donor account
- [ ] Go to "Donate" page
- [ ] Select "Direct Crypto Donation"
- [ ] Enter amount (e.g., 0.5 ETH)
- [ ] Submit and confirm in MetaMask
- [ ] Donation successful
- [ ] Balance updated

### 16. Test Fiat Donation Flow
- [ ] Go to "Donate" page
- [ ] Select "Fiat Donation"
- [ ] Complete all 3 steps
- [ ] Upload receipt works
- [ ] Form validation works
- [ ] UI flow clear

### 17. Test Withdrawal Request
- [ ] Switch to mosque account
- [ ] Go to "Mosque Dashboard"
- [ ] Request withdrawal
- [ ] Enter amount
- [ ] Submit and confirm
- [ ] Withdrawal ID received

### 18. Test Agent Portal
- [ ] Switch to agent account
- [ ] Go to "Agent Portal"
- [ ] See withdrawal request
- [ ] Can process request
- [ ] Event listener works

---

## ✅ Testnet Deployment (HAQQ)

### 19. Get HAQQ Testnet Tokens
- [ ] Add HAQQ Testnet to MetaMask
  - Network Name: HAQQ Testnet
  - RPC URL: https://rpc.eth.testedge2.haqq.network
  - Chain ID: 54211
  - Currency: ISLM
  - Explorer: https://explorer.testedge2.haqq.network
- [ ] Request testnet tokens from faucet
- [ ] Confirm balance > 0.5 ISLM

### 20. Update Environment
```bash
nano .env
```
- [ ] `HAQQ_RPC_URL` set correctly
- [ ] `PRIVATE_KEY` has funded testnet account
- [ ] `AGENT_ADDRESS` set to testnet address

### 21. Deploy to HAQQ Testnet
```bash
npm run deploy:haqq
```
- [ ] Deployment successful
- [ ] Contract addresses saved
- [ ] ABIs copied to frontend
- [ ] Transaction hashes received

### 22. Verify on Block Explorer
- [ ] Open https://explorer.testedge2.haqq.network
- [ ] Search for MosqueCore address
- [ ] Contract appears
- [ ] Transactions visible
- [ ] Repeat for WaqfVoting

### 23. Update Frontend Config
```bash
cd frontend
nano .env.local
```
- [ ] `REACT_APP_MOSQUE_CORE_ADDRESS` updated
- [ ] `REACT_APP_WAQF_VOTING_ADDRESS` updated
- [ ] `REACT_APP_CHAIN_ID=54211`
- [ ] `REACT_APP_NETWORK_NAME=HAQQ Testnet`

### 24. Test on Testnet
- [ ] Frontend connects to testnet
- [ ] Can register mosque
- [ ] Can donate crypto
- [ ] Can request withdrawal
- [ ] All features work as expected

---

## ✅ Production Preparation

### 25. Code Review
- [ ] All TODOs addressed
- [ ] No console.log in production code
- [ ] Error handling comprehensive
- [ ] Loading states implemented
- [ ] User feedback clear

### 26. Security Audit
- [ ] ReentrancyGuard on all withdrawals
- [ ] Access control enforced
- [ ] Input validation present
- [ ] No obvious vulnerabilities
- [ ] Consider professional audit

### 27. Documentation
- [ ] README.md complete
- [ ] SETUP_GUIDE.md clear
- [ ] Code comments adequate
- [ ] User guide created

### 28. Build Frontend
```bash
cd frontend
npm run build
```
- [ ] Build completes successfully
- [ ] No errors or warnings
- [ ] `build/` directory created
- [ ] Files optimized

---

## ✅ Production Deployment (Optional)

### 29. Deploy Frontend
Choose a hosting platform:
- [ ] Vercel / Netlify / AWS / etc.
- [ ] Configure environment variables
- [ ] Deploy build folder
- [ ] Custom domain (optional)

### 30. Deploy to Mainnet (When Ready)
**⚠️ WARNING: Use with extreme caution**
- [ ] Full security audit completed
- [ ] Insurance/backup plan in place
- [ ] Mainnet wallet funded
- [ ] Agent infrastructure ready
- [ ] Legal compliance verified
- [ ] Community notified

### 31. Monitor Deployment
- [ ] Set up error monitoring
- [ ] Monitor contract events
- [ ] Track gas usage
- [ ] User analytics
- [ ] Health checks

---

## ✅ Post-Deployment

### 32. Documentation
- [ ] Update README with live URLs
- [ ] Document contract addresses
- [ ] Create user tutorials
- [ ] FAQ section

### 33. Community
- [ ] Announce launch
- [ ] Provide support channels
- [ ] Gather feedback
- [ ] Plan updates

---

## 🎉 Deployment Complete!

**Your De-Mosque DApp is live and ready to revolutionize mosque donations!**

---

## 🔧 Troubleshooting

### Deployment fails
- Check network connectivity
- Verify sufficient gas
- Check private key is correct
- Review error messages

### Frontend can't connect
- Verify contract addresses in .env.local
- Check network ID matches
- Ensure ABIs are copied
- Clear browser cache

### Transactions fail
- Check gas limits
- Verify account has funds
- Ensure correct network selected
- Check contract permissions

---

## 📞 Support

For issues during deployment:
1. Check SETUP_GUIDE.md
2. Review error logs
3. Test each step individually
4. Check MetaMask console

---

**Good luck with your deployment! 🚀🕌**
