# De-Mosque DApp - React Frontend Structure

## Project Tree

```
de-mosque-frontend/
│
├── public/
│   ├── index.html
│   └── manifest.json
│
├── src/
│   │
│   ├── contracts/                  # Smart contract ABIs & addresses
│   │   ├── MosqueCore.json
│   │   ├── WaqfVoting.json
│   │   └── contractConfig.js
│   │
│   ├── components/
│   │   │
│   │   ├── common/                 # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── Notification.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.jsx          # Navigation, wallet connect button
│   │   │   ├── Footer.jsx
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── mosque/
│   │   │   ├── MosqueRegistrationForm.jsx
│   │   │   ├── MosqueCard.jsx      # Display mosque info
│   │   │   ├── MosqueList.jsx      # Browse all mosques
│   │   │   └── MosqueProfile.jsx   # Detailed mosque page
│   │   │
│   │   ├── donation/
│   │   │   ├── DonationForm.jsx    # Direct crypto donation
│   │   │   ├── FiatDonationFlow.jsx # Algerian BaridiMob flow
│   │   │   ├── DonationHistory.jsx
│   │   │   └── ReceiptUpload.jsx   # Upload BaridiMob receipt
│   │   │
│   │   ├── withdrawal/
│   │   │   ├── WithdrawalRequest.jsx
│   │   │   ├── WithdrawalList.jsx   # For agents to monitor
│   │   │   ├── AgentDashboard.jsx   # Agent's work interface
│   │   │   └── DisputeModal.jsx     # Mosque disputes withdrawal
│   │   │
│   │   ├── voting/
│   │   │   ├── ProposalList.jsx
│   │   │   ├── ProposalCard.jsx
│   │   │   ├── CreateProposal.jsx
│   │   │   ├── VotingInterface.jsx  # Cast vote UI
│   │   │   └── VotingResults.jsx    # Real-time vote counts
│   │   │
│   │   └── blockchain/
│   │       ├── BlockchainExplorer.jsx  # Show tx on Etherscan
│   │       ├── TransactionStatus.jsx   # Pending/confirmed states
│   │       └── EventLog.jsx            # Display contract events
│   │
│   ├── hooks/                      # Custom React hooks
│   │   ├── useContract.js          # Interact with smart contracts
│   │   ├── useWallet.js            # Web3 wallet connection
│   │   ├── useMosque.js            # Fetch mosque data
│   │   ├── useDonations.js         # Donation history
│   │   ├── useVoting.js            # Proposal & voting logic
│   │   └── useAgent.js             # Agent-specific functions
│   │
│   ├── context/
│   │   ├── Web3Context.jsx         # Global Web3 provider
│   │   ├── UserContext.jsx         # User role (donor/mosque/agent)
│   │   └── NotificationContext.jsx # Toast notifications
│   │
│   ├── utils/
│   │   ├── web3.js                 # Web3.js initialization
│   │   ├── contractHelpers.js      # Parse events, format data
│   │   ├── formatters.js           # Wei to ETH, timestamps, etc.
│   │   ├── validators.js           # Form validation
│   │   └── ipfsUpload.js           # Upload receipts to IPFS
│   │
│   ├── pages/
│   │   ├── Home.jsx                # Landing page
│   │   ├── ExploreMosques.jsx      # Browse verified mosques
│   │   ├── DonatePage.jsx          # Donation interface
│   │   ├── MosqueDashboard.jsx     # For mosque admins
│   │   ├── AgentPortal.jsx         # For trusted agents
│   │   ├── VotingPage.jsx          # Community governance
│   │   ├── TransparencyPage.jsx    # Public donation ledger
│   │   └── AdminPanel.jsx          # Platform admin controls
│   │
│   ├── services/
│   │   ├── mosqueService.js        # API calls for mosque data
│   │   ├── donationService.js      # Handle donations
│   │   ├── withdrawalService.js    # Withdrawal flows
│   │   ├── votingService.js        # Proposal & voting
│   │   └── agentService.js         # Agent verification
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── styles/
│   │       ├── globals.css
│   │       └── tailwind.css
│   │
│   ├── App.jsx                     # Main component
│   ├── index.js                    # Entry point
│   └── routes.js                   # React Router config
│
├── .env.example                    # Environment variables template
├── package.json
├── tailwind.config.js
└── README.md
```

---

## Key Files Explained

### 1. `src/utils/web3.js` - Web3 Initialization
```javascript
import Web3 from 'web3';

export const initWeb3 = async () => {
  if (window.ethereum) {
    const web3 = new Web3(window.ethereum);
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    return web3;
  } else {
    alert('Please install MetaMask!');
    return null;
  }
};

export const getContract = (web3, abi, address) => {
  return new web3.eth.Contract(abi, address);
};
```

### 2. `src/hooks/useContract.js` - Contract Interaction Hook
```javascript
import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import MosqueCoreABI from '../contracts/MosqueCore.json';
import { CONTRACT_ADDRESS } from '../contracts/contractConfig';

export const useMosqueContract = () => {
  const { web3, account } = useWeb3();
  const [contract, setContract] = useState(null);

  useEffect(() => {
    if (web3) {
      const instance = new web3.eth.Contract(
        MosqueCoreABI.abi,
        CONTRACT_ADDRESS
      );
      setContract(instance);
    }
  }, [web3]);

  const donate = async (mosqueAddress, projectId, amount) => {
    return await contract.methods
      .donate(mosqueAddress, projectId)
      .send({ from: account, value: web3.utils.toWei(amount, 'ether') });
  };

  return { contract, donate };
};
```

### 3. `src/components/donation/FiatDonationFlow.jsx` - Algerian Bridge UI
```javascript
import React, { useState } from 'react';
import { useMosqueContract } from '../../hooks/useContract';

export const FiatDonationFlow = () => {
  const [step, setStep] = useState(1); // 1: Enter amount, 2: Pay fiat, 3: Upload receipt
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState(null);

  const handleFiatPayment = () => {
    // Display agent's CCP details
    alert('Please transfer ' + amount + ' DZD to CCP: 0012345678901234');
    setStep(2);
  };

  const handleReceiptUpload = async (file) => {
    // Upload to IPFS and notify agent
    const ipfsHash = await uploadToIPFS(file);
    // Agent monitors this and calls donateViaAgent() on-chain
    setReceipt(ipfsHash);
    setStep(3);
  };

  return (
    <div className="fiat-donation-flow">
      {step === 1 && (
        <div>
          <input 
            type="number" 
            placeholder="Amount in DZD" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button onClick={handleFiatPayment}>Proceed to Payment</button>
        </div>
      )}
      {step === 2 && (
        <div>
          <p>Transfer {amount} DZD via BaridiMob to Agent's CCP</p>
          <input type="file" onChange={(e) => handleReceiptUpload(e.target.files[0])} />
        </div>
      )}
      {step === 3 && (
        <p>✅ Receipt uploaded! Agent is verifying your payment...</p>
      )}
    </div>
  );
};
```

### 4. `src/components/voting/VotingInterface.jsx` - Cast Vote UI
```javascript
import React, { useState } from 'react';
import { useVotingContract } from '../../hooks/useContract';

export const VotingInterface = ({ proposalId }) => {
  const { castVote } = useVotingContract();
  const [loading, setLoading] = useState(false);

  const handleVote = async (support) => {
    setLoading(true);
    try {
      await castVote(proposalId, support);
      alert('Vote cast successfully!');
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="voting-interface">
      <button 
        onClick={() => handleVote(true)}
        disabled={loading}
        className="btn-yes"
      >
        Vote YES
      </button>
      <button 
        onClick={() => handleVote(false)}
        disabled={loading}
        className="btn-no"
      >
        Vote NO
      </button>
    </div>
  );
};
```

### 5. `src/components/withdrawal/AgentDashboard.jsx` - Agent Interface
```javascript
import React, { useEffect, useState } from 'react';
import { useMosqueContract } from '../../hooks/useContract';

export const AgentDashboard = () => {
  const { contract } = useMosqueContract();
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);

  useEffect(() => {
    // Listen for WithdrawalRequested events
    contract.events.WithdrawalRequested({}, (error, event) => {
      if (!error) {
        setPendingWithdrawals(prev => [...prev, event.returnValues]);
      }
    });
  }, [contract]);

  const confirmFiatTransfer = async (withdrawalId, proofHash) => {
    await contract.methods
      .confirmFiatTransfer(withdrawalId, proofHash)
      .send({ from: agentAddress });
  };

  return (
    <div className="agent-dashboard">
      <h2>Pending Withdrawals</h2>
      {pendingWithdrawals.map(withdrawal => (
        <div key={withdrawal.withdrawalId}>
          <p>Amount: {withdrawal.amount} ETH</p>
          <p>Mosque: {withdrawal.mosqueWallet}</p>
          <button onClick={() => confirmFiatTransfer(withdrawal.withdrawalId, 'hash123')}>
            Confirm Fiat Sent
          </button>
        </div>
      ))}
    </div>
  );
};
```

---

## Environment Variables (`.env.example`)

```bash
# Blockchain Network
REACT_APP_NETWORK=haqq-testnet
REACT_APP_CHAIN_ID=11235
REACT_APP_RPC_URL=https://rpc.testnet.haqq.network

# Smart Contract Addresses (update after deployment)
REACT_APP_MOSQUE_CORE_ADDRESS=0x...
REACT_APP_VOTING_ADDRESS=0x...

# IPFS (for storing receipts)
REACT_APP_IPFS_API_KEY=your_pinata_api_key

# Agent CCP Details (displayed to users)
REACT_APP_AGENT_CCP_NUMBER=0012345678901234
REACT_APP_AGENT_CCP_NAME=De-Mosque Agent
```

---

## Installation & Setup

```bash
# Install dependencies
npm install web3 @openzeppelin/contracts react-router-dom axios

# For UI
npm install @headlessui/react @heroicons/react

# Run development server
npm start
```

---

## Key Features Implementation

### 🔐 Wallet Connection
- Use `useWallet` hook to detect MetaMask
- Show connected address in header
- Auto-detect user role (mosque/agent/donor)

### 📊 Real-Time Transparency
- Listen to `DonationReceived` events
- Display donations in real-time feed
- Link to blockchain explorer (Etherscan/Blockscout)

### 🔔 Notifications
- Use `NotificationContext` for toast messages
- Show tx status: "Pending" → "Confirmed" → "Success"
- Error handling with user-friendly messages

### 🌐 Algerian Localization
- Add Arabic translations for UI
- Format currency as DZD
- Display BaridiMob instructions clearly

---

## Testing Strategy

### Smart Contracts
```bash
# Using Hardhat
npx hardhat test

# Deploy to testnet
npx hardhat run scripts/deploy.js --network haqq-testnet
```

### Frontend
```bash
# Unit tests (Jest)
npm test

# E2E tests (Cypress)
npm run cypress:open
```

---

## Security Considerations

1. **Never expose private keys** in frontend code
2. **Validate all user inputs** before sending transactions
3. **Show gas estimates** before confirming transactions
4. **Implement transaction signing** via MetaMask (not in-app)
5. **Rate limit** agent API calls to prevent abuse
6. **Encrypt uploaded receipts** using IPFS + user's public key

---

## Deployment Checklist

- [ ] Deploy smart contracts to HAQQ testnet
- [ ] Verify contracts on block explorer
- [ ] Update `contractConfig.js` with deployed addresses
- [ ] Set up agent monitoring system (Node.js backend)
- [ ] Configure IPFS gateway for receipt storage
- [ ] Test entire donation → withdrawal flow
- [ ] Set up admin multi-sig wallet for contract upgrades
- [ ] Launch frontend on Vercel/Netlify
- [ ] Monitor contract events with TheGraph (optional)

---

This structure provides a complete, production-ready framework for the De-Mosque DApp with strong separation of concerns and blockchain best practices.