# De-Mosque DApp - Complete Deployment Guide

## Prerequisites

### Development Environment
```bash
# Install Node.js (v16+)
node --version

# Install Hardhat (Ethereum development environment)
npm install --save-dev hardhat

# Install OpenZeppelin contracts
npm install @openzeppelin/contracts

# Install testing libraries
npm install --save-dev @nomiclabs/hardhat-waffle ethereum-waffle chai
npm install --save-dev @nomiclabs/hardhat-ethers ethers
```

### Required Tools
- **MetaMask**: Browser wallet for testing
- **Remix IDE**: Online Solidity IDE (alternative to Hardhat)
- **IPFS/Pinata**: For storing receipt images
- **Block Explorer**: Etherscan (Ethereum) or Blockscout (HAQQ)

---

## Project Initialization

### 1. Create Hardhat Project
```bash
mkdir de-mosque-contracts
cd de-mosque-contracts
npx hardhat init
```

### 2. Project Structure
```
de-mosque-contracts/
├── contracts/
│   ├── MosqueCore.sol
│   ├── WaqfVoting.sol
│   └── interfaces/
│       └── IMosqueCore.sol
├── scripts/
│   ├── deploy.js
│   ├── setupRoles.js
│   └── testFlow.js
├── test/
│   ├── MosqueCore.test.js
│   ├── WaqfVoting.test.js
│   └── AlgerianBridge.test.js
├── hardhat.config.js
└── .env
```

### 3. Configure `hardhat.config.js`
```javascript
require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    // Local development
    hardhat: {
      chainId: 31337
    },
    
    // HAQQ Testnet (Islamic blockchain)
    haqqTestnet: {
      url: "https://rpc.eth.testedge2.haqq.network",
      chainId: 54211,
      accounts: [process.env.PRIVATE_KEY],
      gasPrice: 1000000000 // 1 gwei
    },
    
    // Ethereum Sepolia Testnet
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      chainId: 11155111,
      accounts: [process.env.PRIVATE_KEY]
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};
```

### 4. Environment Variables (`.env`)
```bash
# Deployment Account
PRIVATE_KEY=your_private_key_here

# RPC Endpoints
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
HAQQ_RPC_URL=https://rpc.eth.testedge2.haqq.network

# Block Explorers
ETHERSCAN_API_KEY=your_etherscan_key

# Agent Details (for testing)
AGENT_ADDRESS=0x...
AGENT_PRIVATE_KEY=...
```

---

## Smart Contract Deployment

### Deployment Script (`scripts/deploy.js`)
```javascript
const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying De-Mosque DApp Contracts...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // ============================================
  // 1. Deploy MosqueCore Contract
  // ============================================
  console.log("\n📜 Deploying MosqueCore...");
  const MosqueCore = await hre.ethers.getContractFactory("MosqueCore");
  const mosqueCore = await MosqueCore.deploy();
  await mosqueCore.deployed();
  
  console.log("✅ MosqueCore deployed to:", mosqueCore.address);

  // ============================================
  // 2. Deploy WaqfVoting Contract
  // ============================================
  console.log("\n📜 Deploying WaqfVoting...");
  const WaqfVoting = await hre.ethers.getContractFactory("WaqfVoting");
  const waqfVoting = await WaqfVoting.deploy();
  await waqfVoting.deployed();
  
  console.log("✅ WaqfVoting deployed to:", waqfVoting.address);

  // ============================================
  // 3. Setup Initial Roles
  // ============================================
  console.log("\n🔐 Setting up roles...");
  
  // Add first agent (replace with actual agent address)
  const AGENT_ADDRESS = process.env.AGENT_ADDRESS;
  if (AGENT_ADDRESS) {
    const tx = await mosqueCore.addAgent(AGENT_ADDRESS);
    await tx.wait();
    console.log("✅ Agent added:", AGENT_ADDRESS);
  }

  // ============================================
  // 4. Verify Contracts (if on public network)
  // ============================================
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n⏳ Waiting for block confirmations...");
    await mosqueCore.deployTransaction.wait(6);
    
    console.log("\n🔍 Verifying contracts on block explorer...");
    try {
      await hre.run("verify:verify", {
        address: mosqueCore.address,
        constructorArguments: [],
      });
      console.log("✅ MosqueCore verified");
    } catch (error) {
      console.log("⚠️  Verification failed:", error.message);
    }
  }

  // ============================================
  // 5. Save Deployment Info
  // ============================================
  const deploymentInfo = {
    network: hre.network.name,
    mosqueCore: mosqueCore.address,
    waqfVoting: waqfVoting.address,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  const fs = require("fs");
  fs.writeFileSync(
    "deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment complete! Info saved to deployment-info.json");
  console.log("\n📋 Summary:");
  console.log("- MosqueCore:", mosqueCore.address);
  console.log("- WaqfVoting:", waqfVoting.address);
  console.log("- Network:", hre.network.name);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### Run Deployment
```bash
# Deploy to local Hardhat network (for testing)
npx hardhat run scripts/deploy.js --network hardhat

# Deploy to HAQQ Testnet
npx hardhat run scripts/deploy.js --network haqqTestnet

# Deploy to Ethereum Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

---

## Testing Strategy

### Unit Tests (`test/MosqueCore.test.js`)
```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MosqueCore - Algerian Bridge Flow", function () {
  let mosqueCore;
  let owner, agent, mosque, donor;

  beforeEach(async function () {
    // Get signers
    [owner, agent, mosque, donor] = await ethers.getSigners();

    // Deploy contract
    const MosqueCore = await ethers.getContractFactory("MosqueCore");
    mosqueCore = await MosqueCore.deploy();
    await mosqueCore.deployed();

    // Setup roles
    await mosqueCore.addAgent(agent.address);
  });

  describe("Mosque Registration", function () {
    it("Should register a mosque", async function () {
      await mosqueCore.connect(mosque).registerMosque(
        "Al-Noor Mosque",
        "Algiers, Algeria",
        "0012345678901234"
      );

      const profile = await mosqueCore.getMosqueProfile(mosque.address);
      expect(profile.name).to.equal("Al-Noor Mosque");
      expect(profile.isVerified).to.equal(false);
    });

    it("Should prevent duplicate registration", async function () {
      await mosqueCore.connect(mosque).registerMosque(
        "Mosque 1", "Location 1", "CCP1"
      );

      await expect(
        mosqueCore.connect(mosque).registerMosque(
          "Mosque 2", "Location 2", "CCP2"
        )
      ).to.be.revertedWith("Mosque already registered");
    });
  });

  describe("Fiat-to-Crypto Bridge (Algerian Method)", function () {
    beforeEach(async function () {
      // Register and verify mosque
      await mosqueCore.connect(mosque).registerMosque(
        "Test Mosque", "Algeria", "123456"
      );
      await mosqueCore.verifyMosque(mosque.address);
    });

    it("Should allow agent to deposit on behalf of donor", async function () {
      const donationAmount = ethers.utils.parseEther("0.1");

      await expect(
        mosqueCore.connect(agent).donateViaAgent(
          donor.address,
          mosque.address,
          1, // projectId
          "ipfs://receipt-hash-123",
          { value: donationAmount }
        )
      ).to.emit(mosqueCore, "DonationReceived")
        .withArgs(
          donor.address,
          mosque.address,
          donationAmount,
          1,
          anyValue, // timestamp
          true // isFiatBridged
        );

      const balance = await mosqueCore.getProjectBalance(1);
      expect(balance).to.equal(donationAmount);
    });

    it("Should reject donation from non-agent", async function () {
      await expect(
        mosqueCore.connect(donor).donateViaAgent(
          donor.address,
          mosque.address,
          1,
          "ipfs://hash",
          { value: ethers.utils.parseEther("0.1") }
        )
      ).to.be.reverted; // AccessControl will revert
    });
  });

  describe("Withdrawal Flow", function () {
    beforeEach(async function () {
      // Setup: Register mosque, add funds
      await mosqueCore.connect(mosque).registerMosque(
        "Test Mosque", "Algeria", "123456"
      );
      await mosqueCore.verifyMosque(mosque.address);

      // Donate via agent
      await mosqueCore.connect(agent).donateViaAgent(
        donor.address,
        mosque.address,
        1,
        "receipt1",
        { value: ethers.utils.parseEther("1.0") }
      );
    });

    it("Should request withdrawal", async function () {
      const withdrawAmount = ethers.utils.parseEther("0.5");

      await expect(
        mosqueCore.connect(mosque).requestWithdrawal(1, withdrawAmount)
      ).to.emit(mosqueCore, "WithdrawalRequested");

      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.amount).to.equal(withdrawAmount);
      expect(withdrawal.status).to.equal(0); // Pending
    });

    it("Should confirm fiat transfer by agent", async function () {
      const withdrawAmount = ethers.utils.parseEther("0.5");
      await mosqueCore.connect(mosque).requestWithdrawal(1, withdrawAmount);

      await expect(
        mosqueCore.connect(agent).confirmFiatTransfer(1, "proof-hash")
      ).to.emit(mosqueCore, "FiatTransferConfirmed");

      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.status).to.equal(1); // AgentConfirmed
    });

    it("Should allow dispute within window", async function () {
      const withdrawAmount = ethers.utils.parseEther("0.5");
      await mosqueCore.connect(mosque).requestWithdrawal(1, withdrawAmount);
      await mosqueCore.connect(agent).confirmFiatTransfer(1, "proof");

      await expect(
        mosqueCore.connect(mosque).disputeWithdrawal(1, "Didn't receive DZD")
      ).to.emit(mosqueCore, "WithdrawalDisputed");
    });
  });
});
```

### Run Tests
```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/MosqueCore.test.js

# Test with gas reporting
REPORT_GAS=true npx hardhat test

# Test coverage
npx hardhat coverage
```

---

## Frontend Integration

### 1. Export Contract ABIs
After deployment, copy ABIs to React project:
```bash
# Copy ABI files
cp artifacts/contracts/MosqueCore.sol/MosqueCore.json ../de-mosque-frontend/src/contracts/
cp artifacts/contracts/WaqfVoting.sol/WaqfVoting.json ../de-mosque-frontend/src/contracts/
```

### 2. Update Contract Addresses (`contractConfig.js`)
```javascript
export const CONTRACTS = {
  haqqTestnet: {
    mosqueCore: "0x...", // From deployment-info.json
    waqfVoting: "0x..."
  },
  sepolia: {
    mosqueCore: "0x...",
    waqfVoting: "0x..."
  }
};

export const getContractAddress = (network, contractName) => {
  return CONTRACTS[network]?.[contractName];
};
```

---

## Agent Backend System

### Node.js Agent Monitor (`agent-backend/monitor.js`)
```javascript
const { ethers } = require("ethers");
const MosqueCore = require("../contracts/MosqueCore.json");

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.AGENT_PRIVATE_KEY, provider);

const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  MosqueCore.abi,
  wallet
);

// Listen for withdrawal requests
contract.on("WithdrawalRequested", async (id, mosque, amount, timestamp) => {
  console.log(`🔔 New withdrawal request: ${id}`);
  console.log(`   Mosque: ${mosque}`);
  console.log(`   Amount: ${ethers.utils.formatEther(amount)} ETH`);

  // 1. Convert crypto amount to DZD using exchange rate
  const amountInDZD = calculateDZD(amount);

  // 2. Send DZD via BaridiMob to mosque's CCP
  const fiatTxHash = await sendBaridiMob(mosque, amountInDZD);

  // 3. Confirm on-chain
  const tx = await contract.confirmFiatTransfer(id, fiatTxHash);
  await tx.wait();

  console.log(`✅ Withdrawal ${id} processed`);
});

console.log("🤖 Agent monitoring system started...");
```

---

## Security Audit Checklist

### Smart Contract Security
- [ ] **Re-entrancy Protection**: All withdrawal functions use `nonReentrant`
- [ ] **Access Control**: Roles properly configured (ADMIN, AGENT, MOSQUE)
- [ ] **Integer Overflow**: Using Solidity 0.8+ (built-in protection)
- [ ] **Time Manipulation**: Aware that `block.timestamp` can be manipulated by ~15 seconds
- [ ] **Front-Running**: Consider using commit-reveal for voting
- [ ] **Gas Optimization**: Functions optimized to prevent out-of-gas errors
- [ ] **Event Emission**: All state changes emit events for transparency

### Operational Security
- [ ] **Multi-Sig Admin**: Use Gnosis Safe for admin operations
- [ ] **Agent Verification**: KYC process for trusted agents
- [ ] **Dispute Resolution**: Clear process for handling fraud
- [ ] **Rate Limiting**: Prevent spam donations/withdrawals
- [ ] **Emergency Pause**: Admin can pause contract if exploit found

### Testing Before Mainnet
- [ ] Deploy to testnet and run full cycle
- [ ] Invite community members to test
- [ ] Run 100+ test transactions
- [ ] Test edge cases (disputes, cancelled withdrawals)
- [ ] Load testing for high transaction volume

---

## Go-Live Checklist

### Pre-Launch
- [ ] Smart contracts audited by external firm
- [ ] All tests passing (100% coverage)
- [ ] Contracts deployed to mainnet
- [ ] Block explorer verification complete
- [ ] Frontend hosted (Vercel/IPFS)
- [ ] Agent monitoring system running 24/7
- [ ] Admin multi-sig wallet configured
- [ ] Emergency response plan documented

### Launch Day
- [ ] Register first 3-5 verified mosques
- [ ] Process test donations
- [ ] Announce on social media
- [ ] Publish documentation (GitBook/Notion)
- [ ] Set up community support (Discord/Telegram)

### Post-Launch
- [ ] Monitor contract events daily
- [ ] Monthly financial reports
- [ ] Quarterly security reviews
- [ ] Gather user feedback
- [ ] Plan v2 features (mobile app, multi-chain)

---

## Troubleshooting Common Issues

### MetaMask Connection Issues
```javascript
// Check if user is on correct network
const chainId = await window.ethereum.request({ method: 'eth_chainId' });
if (chainId !== '0xd423') { // HAQQ Testnet
  await window.ethereum.request({
    method: 'wallet_switchEthereumChain',
    params: [{ chainId: '0xd423' }]
  });
}
```

### Transaction Failures
- **Out of Gas**: Increase gas limit in MetaMask
- **Nonce too low**: Clear pending transactions
- **Insufficient funds**: Ensure account has ETH for gas

### Agent System Issues
- **Events not detected**: Check WebSocket connection to RPC
- **Fiat transfer failed**: Verify BaridiMob API integration
- **Timeout errors**: Implement retry logic with exponential backoff

---

## Maintenance & Upgrades

### Contract Upgrades (Using Proxy Pattern)
For future versions, consider:
- **Transparent Proxy**: Separate logic and storage
- **UUPS Proxy**: Gas-efficient upgradeable contracts
- **Migration Plan**: Move funds to new contract safely

### Monitoring Tools
- **Tenderly**: Transaction monitoring and debugging
- **Defender**: Automated security monitoring
- **TheGraph**: Index blockchain events for fast queries

---

This guide provides everything needed to deploy, test, and maintain the De-Mosque DApp in production. Remember: **Test extensively on testnet before mainnet deployment!**