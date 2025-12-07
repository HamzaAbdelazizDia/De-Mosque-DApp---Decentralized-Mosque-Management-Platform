import React, { createContext, useContext, useState, useEffect } from 'react';
import { initWeb3, getAccount, getNetworkId, onAccountsChanged, onChainChanged, removeAllListeners } from '../utils/web3';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [networkId, setNetworkId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError(null);

      // Request account access from MetaMask
      if (window.ethereum) {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
      }

      const web3Instance = await initWeb3();
      const userAccount = await getAccount();
      const chainId = await getNetworkId();

      setWeb3(web3Instance);
      setAccount(userAccount);
      setNetworkId(Number(chainId));
      setLoading(false);

      console.log('Wallet connected:', userAccount);
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWeb3(null);
    setAccount(null);
    setNetworkId(null);
    removeAllListeners();
    console.log('Wallet disconnected');
  };

  useEffect(() => {
    // Check if already connected but don't auto-connect
    const checkConnection = async () => {
      try {
        if (window.ethereum && window.ethereum.selectedAddress) {
          // User is already connected, initialize
          await connectWallet();
        } else {
          setLoading(false);
        }
      } catch (err) {
        setLoading(false);
      }
    };

    checkConnection();

    // Listen for account changes
    onAccountsChanged((accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setAccount(accounts[0]);
      }
    });

    // Listen for network changes
    onChainChanged((chainId) => {
      window.location.reload();
    });

    return () => {
      removeAllListeners();
    };
  }, []);

  const value = {
    web3,
    account,
    networkId,
    loading,
    error,
    connectWallet,
    disconnectWallet,
    isConnected: !!account,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};

export default Web3Context;
