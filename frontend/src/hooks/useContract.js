import { useState, useEffect } from 'react';
import { getContract, fromWei, toWei } from '../utils/web3';
import { useWeb3 } from '../context/Web3Context';
import MosqueCoreArtifact from '../contracts/MosqueCore.json';
import WaqfVotingArtifact from '../contracts/WaqfVoting.json';

const MosqueCoreABI = MosqueCoreArtifact.abi;
const WaqfVotingABI = WaqfVotingArtifact.abi;

/**
 * Custom hook for interacting with MosqueCore contract
 */
export const useMosqueContract = () => {
  const { web3, account } = useWeb3();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const contractAddress = process.env.REACT_APP_MOSQUE_CORE_ADDRESS;

  useEffect(() => {
    const initContract = async () => {
      if (web3 && contractAddress) {
        try {
          const contractInstance = await getContract(MosqueCoreABI, contractAddress);
          setContract(contractInstance);
          console.log('MosqueCore contract initialized:', contractAddress);
        } catch (err) {
          console.error('Error initializing contract:', err);
          setError(err.message);
        }
      }
    };

    initContract();
  }, [web3, contractAddress]);

  // Helper to ensure contract is ready
  const ensureContract = () => {
    if (!contract) {
      throw new Error('Contract not initialized. Please connect your wallet and ensure the contract address is configured.');
    }
    if (!account) {
      throw new Error('No account connected. Please connect your wallet.');
    }
  };

  /**
   * Register a new mosque
   */
  const registerMosque = async (name, location, ccpNumber) => {
    if (!contract) {
      throw new Error('Contract not initialized. Please connect your wallet.');
    }
    
    try {
      setLoading(true);
      setError(null);

      const tx = await contract.methods
        .registerMosque(name, location, ccpNumber)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Direct crypto donation
   */
  const donate = async (mosqueAddress, projectId, amountInEth) => {
    ensureContract();
    
    try {
      setLoading(true);
      setError(null);

      const amountInWei = toWei(amountInEth);

      const tx = await contract.methods
        .donate(mosqueAddress, projectId)
        .send({ from: account, value: amountInWei });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Fiat bridge donation (Agent only)
   */
  const donateViaAgent = async (donorAddress, mosqueAddress, projectId, proofHash, amountInEth) => {
    ensureContract();
    
    try {
      setLoading(true);
      setError(null);

      const amountInWei = toWei(amountInEth);

      const tx = await contract.methods
        .donateViaAgent(donorAddress, mosqueAddress, projectId, proofHash)
        .send({ from: account, value: amountInWei });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Request withdrawal (Mosque only)
   */
  const requestWithdrawal = async (projectId, amountInEth) => {
    ensureContract();
    
    try {
      setLoading(true);
      setError(null);

      const amountInWei = toWei(amountInEth);

      const tx = await contract.methods
        .requestWithdrawal(projectId, amountInWei)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Confirm fiat transfer (Agent only)
   */
  const confirmFiatTransfer = async (withdrawalId, proofHash) => {
    try {
      setLoading(true);
      setError(null);

      const tx = await contract.methods
        .confirmFiatTransfer(withdrawalId, proofHash)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Finalize withdrawal
   */
  const finalizeWithdrawal = async (withdrawalId) => {
    try {
      setLoading(true);
      setError(null);

      const tx = await contract.methods
        .finalizeWithdrawal(withdrawalId)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Dispute withdrawal (Mosque only)
   */
  const disputeWithdrawal = async (withdrawalId, reason) => {
    try {
      setLoading(true);
      setError(null);

      const tx = await contract.methods
        .disputeWithdrawal(withdrawalId, reason)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Get mosque profile
   */
  const getMosqueProfile = async (mosqueAddress) => {
    try {
      const profile = await contract.methods.getMosqueProfile(mosqueAddress).call();
      return {
        name: profile.name,
        location: profile.location,
        ccpNumber: profile.ccpNumber,
        mosqueWallet: profile.mosqueWallet,
        isVerified: profile.isVerified,
        totalReceived: fromWei(profile.totalReceived),
        totalWithdrawn: fromWei(profile.totalWithdrawn),
      };
    } catch (err) {
      console.error('Error getting mosque profile:', err);
      throw err;
    }
  };

  /**
   * Get project balance
   */
  const getProjectBalance = async (projectId) => {
    try {
      const balance = await contract.methods.getProjectBalance(projectId).call();
      return fromWei(balance);
    } catch (err) {
      console.error('Error getting project balance:', err);
      throw err;
    }
  };

  /**
   * Get withdrawal details
   */
  const getWithdrawal = async (withdrawalId) => {
    try {
      const withdrawal = await contract.methods.getWithdrawal(withdrawalId).call();
      return {
        id: withdrawal.id.toString(),
        mosqueWallet: withdrawal.mosqueWallet,
        amount: fromWei(withdrawal.amount),
        requestTime: withdrawal.requestTime.toString(),
        confirmationTime: withdrawal.confirmationTime.toString(),
        agent: withdrawal.agent,
        fiatProofHash: withdrawal.fiatProofHash,
        status: Number(withdrawal.status),
      };
    } catch (err) {
      console.error('Error getting withdrawal:', err);
      throw err;
    }
  };

  /**
   * Listen to WithdrawalRequested events
   */
  const listenToWithdrawalRequests = (callback) => {
    if (!contract) return;

    const event = contract.events.WithdrawalRequested();
    
    event.on('data', (eventData) => {
      callback({
        withdrawalId: eventData.returnValues.withdrawalId,
        mosqueWallet: eventData.returnValues.mosqueWallet,
        amount: fromWei(eventData.returnValues.amount),
        timestamp: eventData.returnValues.timestamp,
      });
    });

    return () => event.removeAllListeners();
  };

  return {
    contract,
    loading,
    error,
    registerMosque,
    donate,
    donateViaAgent,
    requestWithdrawal,
    confirmFiatTransfer,
    finalizeWithdrawal,
    disputeWithdrawal,
    getMosqueProfile,
    getProjectBalance,
    getWithdrawal,
    listenToWithdrawalRequests,
  };
};

/**
 * Custom hook for interacting with WaqfVoting contract
 */
export const useVotingContract = () => {
  const { web3, account } = useWeb3();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const contractAddress = process.env.REACT_APP_WAQF_VOTING_ADDRESS;

  useEffect(() => {
    const initContract = async () => {
      if (web3 && contractAddress) {
        try {
          const contractInstance = await getContract(WaqfVotingABI, contractAddress);
          setContract(contractInstance);
        } catch (err) {
          console.error('Error initializing voting contract:', err);
          setError(err.message);
        }
      }
    };

    initContract();
  }, [web3, contractAddress]);

  /**
   * Create a new proposal
   */
  const createProposal = async (description, requestedAmountEth, projectId, votingPeriodDays) => {
    try {
      setLoading(true);
      setError(null);

      const amountInWei = toWei(requestedAmountEth);

      const tx = await contract.methods
        .createProposal(description, amountInWei, projectId, votingPeriodDays)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Vote on a proposal
   */
  const vote = async (proposalId, support) => {
    try {
      setLoading(true);
      setError(null);

      const tx = await contract.methods
        .vote(proposalId, support)
        .send({ from: account });

      setLoading(false);
      return tx;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Get proposal details
   */
  const getProposal = async (proposalId) => {
    try {
      const proposal = await contract.methods.getProposal(proposalId).call();
      return {
        id: proposal.id.toString(),
        description: proposal.description,
        requestedAmount: fromWei(proposal.requestedAmount),
        projectId: proposal.projectId.toString(),
        mosqueWallet: proposal.mosqueWallet,
        deadline: proposal.deadline.toString(),
        yesVotes: proposal.yesVotes.toString(),
        noVotes: proposal.noVotes.toString(),
        totalVoters: proposal.totalVoters.toString(),
        executed: proposal.executed,
        status: Number(proposal.status),
      };
    } catch (err) {
      console.error('Error getting proposal:', err);
      throw err;
    }
  };

  /**
   * Check if user has voted
   */
  const hasUserVoted = async (proposalId, voterAddress) => {
    try {
      return await contract.methods.hasUserVoted(proposalId, voterAddress).call();
    } catch (err) {
      console.error('Error checking vote status:', err);
      throw err;
    }
  };

  return {
    contract,
    loading,
    error,
    createProposal,
    vote,
    getProposal,
    hasUserVoted,
  };
};

export default { useMosqueContract, useVotingContract };
