import { Web3 } from 'web3';

let web3Instance = null;

/**
 * Initialize Web3 instance
 * Connects to MetaMask or fallback RPC provider
 */
export const initWeb3 = async () => {
  try {
    // Check if MetaMask is installed
    if (window.ethereum) {
      web3Instance = new Web3(window.ethereum);
      
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      console.log('Web3 initialized with MetaMask');
      return web3Instance;
    } 
    // Fallback to RPC provider
    else {
      const rpcUrl = process.env.REACT_APP_RPC_URL || 'http://localhost:8545';
      web3Instance = new Web3(new Web3.providers.HttpProvider(rpcUrl));
      
      console.warn('MetaMask not detected. Using RPC provider:', rpcUrl);
      return web3Instance;
    }
  } catch (error) {
    console.error('Error initializing Web3:', error);
    throw error;
  }
};

/**
 * Get Web3 instance (initialize if not exists)
 */
export const getWeb3 = async () => {
  if (!web3Instance) {
    return await initWeb3();
  }
  return web3Instance;
};

/**
 * Get contract instance
 * @param {array} abi - Contract ABI array
 * @param {string} address - Contract address
 */
export const getContract = async (abi, address) => {
  const web3 = await getWeb3();
  return new web3.eth.Contract(abi, address);
};

/**
 * Get connected account
 */
export const getAccount = async () => {
  const web3 = await getWeb3();
  const accounts = await web3.eth.getAccounts();
  return accounts[0];
};

/**
 * Get network ID
 */
export const getNetworkId = async () => {
  const web3 = await getWeb3();
  return await web3.eth.net.getId();
};

/**
 * Get network name
 */
export const getNetworkName = async () => {
  const networkId = await getNetworkId();
  const networks = {
    1: 'Ethereum Mainnet',
    5: 'Goerli Testnet',
    11155111: 'Sepolia Testnet',
    31337: 'Hardhat Local',
    54211: 'HAQQ Testnet'
  };
  return networks[networkId] || `Unknown Network (${networkId})`;
};

/**
 * Convert Wei to ETH
 */
export const fromWei = (wei) => {
  const web3 = new Web3();
  return web3.utils.fromWei(wei.toString(), 'ether');
};

/**
 * Convert ETH to Wei
 */
export const toWei = (eth) => {
  const web3 = new Web3();
  return web3.utils.toWei(eth.toString(), 'ether');
};

/**
 * Format address (0x1234...5678)
 */
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

/**
 * Check if MetaMask is installed
 */
export const isMetaMaskInstalled = () => {
  return typeof window.ethereum !== 'undefined';
};

/**
 * Switch network in MetaMask
 */
export const switchNetwork = async (chainId) => {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
  } catch (error) {
    // If network doesn't exist, add it
    if (error.code === 4902) {
      await addNetwork(chainId);
    } else {
      throw error;
    }
  }
};

/**
 * Add network to MetaMask
 */
export const addNetwork = async (chainId) => {
  const networkConfigs = {
    54211: {
      chainId: '0xD3C3',
      chainName: 'HAQQ Testnet',
      nativeCurrency: {
        name: 'ISLM',
        symbol: 'ISLM',
        decimals: 18,
      },
      rpcUrls: ['https://rpc.eth.testedge2.haqq.network'],
      blockExplorerUrls: ['https://explorer.testedge2.haqq.network'],
    },
  };

  const config = networkConfigs[chainId];
  if (!config) {
    throw new Error(`Network configuration not found for chainId ${chainId}`);
  }

  await window.ethereum.request({
    method: 'wallet_addEthereumChain',
    params: [config],
  });
};

/**
 * Listen to account changes
 */
export const onAccountsChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('accountsChanged', callback);
  }
};

/**
 * Listen to network changes
 */
export const onChainChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', callback);
  }
};

/**
 * Remove event listeners
 */
export const removeAllListeners = () => {
  if (window.ethereum) {
    window.ethereum.removeAllListeners();
  }
};

export default {
  initWeb3,
  getWeb3,
  getContract,
  getAccount,
  getNetworkId,
  getNetworkName,
  fromWei,
  toWei,
  formatAddress,
  isMetaMaskInstalled,
  switchNetwork,
  addNetwork,
  onAccountsChanged,
  onChainChanged,
  removeAllListeners,
};
