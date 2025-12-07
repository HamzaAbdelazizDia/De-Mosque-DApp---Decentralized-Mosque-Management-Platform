import React, { useState, useEffect } from 'react';
import { useMosqueContract } from '../../hooks/useContract';
import { useWeb3 } from '../../context/Web3Context';
import { formatDate, getWithdrawalStatusLabel, getStatusColor } from '../../utils/formatters';
import { BellAlertIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const AgentDashboard = () => {
  const { account, isConnected } = useWeb3();
  const { confirmFiatTransfer, finalizeWithdrawal, getWithdrawal, listenToWithdrawalRequests, loading } = useMosqueContract();
  
  const [withdrawals, setWithdrawals] = useState([]);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [proofHash, setProofHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Listen for new withdrawal requests in real-time
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = listenToWithdrawalRequests((withdrawal) => {
      console.log('New withdrawal request:', withdrawal);
      
      // Add to list if not already present
      setWithdrawals((prev) => {
        const exists = prev.find((w) => w.withdrawalId === withdrawal.withdrawalId);
        if (exists) return prev;
        return [...prev, withdrawal];
      });
      
      // Show notification
      setSuccess(`New withdrawal request: ${withdrawal.amount} ETH`);
      setTimeout(() => setSuccess(''), 5000);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isConnected]);

  const handleConfirmTransfer = async (withdrawalId) => {
    setError('');
    setSuccess('');

    if (!proofHash) {
      setError('Please enter the proof hash (receipt hash)');
      return;
    }

    try {
      const tx = await confirmFiatTransfer(withdrawalId, proofHash);
      setSuccess('Fiat transfer confirmed on blockchain! ✓');
      setProofHash('');
      setSelectedWithdrawal(null);
      
      console.log('Confirmation successful:', tx);
    } catch (err) {
      console.error('Confirmation error:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  const handleFinalize = async (withdrawalId) => {
    setError('');
    setSuccess('');

    try {
      const tx = await finalizeWithdrawal(withdrawalId);
      setSuccess('Withdrawal finalized! You have been reimbursed. ✓');
      
      console.log('Finalization successful:', tx);
    } catch (err) {
      console.error('Finalization error:', err);
      setError(err.message || 'Transaction failed. Check if dispute window has passed (24 hours).');
    }
  };

  const loadWithdrawalDetails = async (withdrawalId) => {
    try {
      const details = await getWithdrawal(withdrawalId);
      setSelectedWithdrawal(details);
    } catch (err) {
      console.error('Error loading withdrawal:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Agent Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor and process withdrawal requests</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Connected as Agent</p>
            <p className="text-xs text-gray-500 font-mono">{account?.substring(0, 10)}...</p>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-blue-900 mb-2">Agent Workflow:</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Monitor withdrawal requests below (auto-updates via events)</li>
          <li>Send DZD to mosque's CCP account via BaridiMob</li>
          <li>Click "Confirm Transfer" and enter receipt hash</li>
          <li>Wait 24 hours for dispute window</li>
          <li>Click "Finalize" to receive reimbursement + 2% fee</li>
        </ol>
      </div>

      {/* Withdrawal Requests List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <BellAlertIcon className="w-6 h-6 text-primary-600" />
          Active Withdrawal Requests
        </h2>

        {withdrawals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <BellAlertIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No withdrawal requests at the moment</p>
            <p className="text-sm">New requests will appear here automatically</p>
          </div>
        ) : (
          <div className="space-y-4">
            {withdrawals.map((withdrawal, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">
                      Withdrawal Request #{withdrawal.withdrawalId}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Amount: <strong>{withdrawal.amount} ETH</strong>
                    </p>
                    <p className="text-sm text-gray-600">
                      Mosque: <span className="font-mono">{withdrawal.mosqueWallet?.substring(0, 10)}...</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Time: {formatDate(withdrawal.timestamp)}
                    </p>
                  </div>
                  <button
                    onClick={() => loadWithdrawalDetails(withdrawal.withdrawalId)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
                  >
                    Process
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal Details Modal */}
      {selectedWithdrawal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-4">
                Process Withdrawal #{selectedWithdrawal.id}
              </h3>

              <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-2">
                <p><strong>Amount:</strong> {selectedWithdrawal.amount} ETH</p>
                <p><strong>Mosque:</strong> <span className="font-mono text-sm">{selectedWithdrawal.mosqueWallet}</span></p>
                <p><strong>Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(selectedWithdrawal.status)}`}>
                    {getWithdrawalStatusLabel(selectedWithdrawal.status)}
                  </span>
                </p>
                <p><strong>Request Time:</strong> {formatDate(selectedWithdrawal.requestTime)}</p>
                {selectedWithdrawal.confirmationTime && selectedWithdrawal.confirmationTime !== '0' && (
                  <p><strong>Confirmation Time:</strong> {formatDate(selectedWithdrawal.confirmationTime)}</p>
                )}
              </div>

              {/* Status 0: Pending - Show confirm form */}
              {selectedWithdrawal.status === 0 && (
                <div className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <p className="text-sm text-yellow-800 font-semibold mb-2">Action Required:</p>
                    <p className="text-sm text-yellow-700">
                      1. Send {selectedWithdrawal.amount} ETH equivalent in DZD to the mosque's CCP account<br/>
                      2. Upload receipt and enter the hash below<br/>
                      3. Confirm the transfer on blockchain
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Proof Hash (Receipt Hash/IPFS CID)
                    </label>
                    <input
                      type="text"
                      value={proofHash}
                      onChange={(e) => setProofHash(e.target.value)}
                      placeholder="QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <button
                    onClick={() => handleConfirmTransfer(selectedWithdrawal.id)}
                    disabled={loading || !proofHash}
                    className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Processing...' : 'Confirm Fiat Transfer'}
                  </button>
                </div>
              )}

              {/* Status 1: Agent Confirmed - Show finalize option */}
              {selectedWithdrawal.status === 1 && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm text-blue-800">
                      ✓ Fiat transfer confirmed<br/>
                      ⏳ Waiting 24-hour dispute window<br/>
                      💰 After dispute window, you can finalize to receive reimbursement + 2% fee
                    </p>
                  </div>

                  <button
                    onClick={() => handleFinalize(selectedWithdrawal.id)}
                    disabled={loading}
                    className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Processing...' : 'Finalize & Get Reimbursed'}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    Note: This will fail if 24 hours haven't passed yet
                  </p>
                </div>
              )}

              {/* Status 2: Finalized */}
              {selectedWithdrawal.status === 2 && (
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                  <CheckCircleIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-center text-green-800 font-semibold">
                    Withdrawal finalized! You have been reimbursed.
                  </p>
                </div>
              )}

              {/* Status 3: Disputed */}
              {selectedWithdrawal.status === 3 && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                  <p className="text-red-800 font-semibold">⚠️ Disputed</p>
                  <p className="text-sm text-red-700 mt-2">
                    The mosque has disputed this withdrawal. Admin will investigate.
                  </p>
                </div>
              )}

              <button
                onClick={() => setSelectedWithdrawal(null)}
                className="mt-6 w-full py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
