import React, { useState } from 'react';
import { useMosqueContract } from '../../hooks/useContract';
import { useWeb3 } from '../../context/Web3Context';

const DonationForm = ({ mosqueAddress, mosqueName, projectId = 1 }) => {
  const { account, isConnected } = useWeb3();
  const { donate, loading } = useMosqueContract();
  
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setTxHash('');

    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      const tx = await donate(mosqueAddress, projectId, amount);
      setTxHash(tx.transactionHash);
      setSuccess(true);
      setAmount('');
      
      console.log('Donation successful:', tx);
    } catch (err) {
      console.error('Donation error:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Donate to {mosqueName}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Donation Amount (ETH/ISLM)
          </label>
          <input
            type="number"
            step="0.001"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Your wallet:</strong> {account ? `${account.substring(0, 6)}...${account.substring(38)}` : 'Not connected'}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <strong>Mosque:</strong> {mosqueAddress ? `${mosqueAddress.substring(0, 6)}...${mosqueAddress.substring(38)}` : 'N/A'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p className="font-semibold">Donation successful! 🎉</p>
            {txHash && (
              <p className="text-sm mt-1">
                Transaction: {txHash.substring(0, 10)}...{txHash.substring(txHash.length - 8)}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !isConnected}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-colors ${
            loading || !isConnected
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700'
          }`}
        >
          {loading ? 'Processing...' : 'Donate Now'}
        </button>
      </form>

      <div className="mt-6 text-xs text-gray-500">
        <p>✓ Secure blockchain transaction</p>
        <p>✓ Transparent and immutable</p>
        <p>✓ No intermediaries</p>
      </div>
    </div>
  );
};

export default DonationForm;
