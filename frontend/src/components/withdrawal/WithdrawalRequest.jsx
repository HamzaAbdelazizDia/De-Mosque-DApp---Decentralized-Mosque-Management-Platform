import React, { useState } from 'react';
import { useMosqueContract } from '../../hooks/useContract';
import { useWeb3 } from '../../context/Web3Context';

const WithdrawalRequest = ({ projectId = 1 }) => {
  const { account, isConnected } = useWeb3();
  const { requestWithdrawal, getProjectBalance, loading } = useMosqueContract();
  
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const checkBalance = async () => {
    try {
      const bal = await getProjectBalance(projectId);
      setBalance(bal);
    } catch (err) {
      console.error('Error fetching balance:', err);
    }
  };

  React.useEffect(() => {
    if (isConnected) {
      checkBalance();
    }
  }, [isConnected, projectId]);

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

    if (balance && parseFloat(amount) > parseFloat(balance)) {
      setError('Insufficient project balance');
      return;
    }

    try {
      const tx = await requestWithdrawal(projectId, amount);
      setTxHash(tx.transactionHash);
      setSuccess(true);
      setAmount('');
      checkBalance(); // Refresh balance
      
      console.log('Withdrawal request successful:', tx);
    } catch (err) {
      console.error('Withdrawal request error:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Request Withdrawal
      </h2>

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
        <p className="text-sm text-blue-800">
          <strong>How it works:</strong>
        </p>
        <ol className="text-sm text-blue-700 mt-2 space-y-1 list-decimal list-inside">
          <li>Submit withdrawal request (locks funds on contract)</li>
          <li>Agent receives notification</li>
          <li>Agent sends DZD to your CCP account</li>
          <li>Agent confirms transfer on blockchain</li>
          <li>24-hour dispute window (you can dispute if fiat not received)</li>
          <li>After 24 hours, agent gets reimbursed automatically</li>
        </ol>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Project Balance:</strong> {balance !== null ? `${balance} ETH` : 'Loading...'}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <strong>Your wallet:</strong> {account ? `${account.substring(0, 6)}...${account.substring(38)}` : 'Not connected'}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Withdrawal Amount (ETH/ISLM)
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
          <p className="text-xs text-gray-500 mt-1">
            Available: {balance || '0'} ETH
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p className="font-semibold">Withdrawal request submitted! ✓</p>
            <p className="text-sm mt-1">
              An agent will process your request soon. You will receive DZD in your CCP account.
            </p>
            {txHash && (
              <p className="text-xs mt-2 font-mono">
                TX: {txHash.substring(0, 10)}...{txHash.substring(txHash.length - 8)}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !isConnected || !balance || parseFloat(balance) === 0}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-colors ${
            loading || !isConnected || !balance || parseFloat(balance) === 0
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700'
          }`}
        >
          {loading ? 'Processing...' : 'Request Withdrawal'}
        </button>
      </form>

      <div className="mt-6 text-xs text-gray-500">
        <p>⚠️ Funds will be locked until agent confirms fiat transfer</p>
        <p>✓ You have 24 hours to dispute if fiat not received</p>
        <p>✓ Agent earns 2% fee for providing liquidity service</p>
      </div>
    </div>
  );
};

export default WithdrawalRequest;
