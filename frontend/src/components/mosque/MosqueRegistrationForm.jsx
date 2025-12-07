import React, { useState } from 'react';
import { useMosqueContract } from '../../hooks/useContract';
import { useWeb3 } from '../../context/Web3Context';
import { BuildingLibraryIcon } from '@heroicons/react/24/outline';

const MosqueRegistrationForm = () => {
  const { account, isConnected } = useWeb3();
  const { registerMosque, loading } = useMosqueContract();
  
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    ccpNumber: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setTxHash('');

    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    // Validation
    if (!formData.name || !formData.location || !formData.ccpNumber) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.ccpNumber.length < 18) {
      setError('CCP number must be at least 18 digits');
      return;
    }

    try {
      const tx = await registerMosque(
        formData.name,
        formData.location,
        formData.ccpNumber
      );
      
      setTxHash(tx.transactionHash);
      setSuccess(true);
      setFormData({ name: '', location: '', ccpNumber: '' });
      
      console.log('Mosque registered:', tx);
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-6">
        <BuildingLibraryIcon className="w-8 h-8 text-primary-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Register Your Mosque
          </h2>
          <p className="text-sm text-gray-600">
            Join the De-Mosque platform and start receiving donations
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-blue-900 mb-2">Registration Process:</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Fill in mosque details and CCP account number</li>
          <li>Submit transaction (costs small gas fee)</li>
          <li>Wait for admin verification (1-3 business days)</li>
          <li>Once verified, you can receive donations and request withdrawals</li>
        </ol>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mosque Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Djamaa El Djazair"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location (City, Wilaya) *
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., Algiers, Algeria"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CCP Account Number *
          </label>
          <input
            type="text"
            name="ccpNumber"
            value={formData.ccpNumber}
            onChange={handleChange}
            placeholder="00799999000012345678"
            maxLength="20"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono"
            disabled={loading}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            This is where you'll receive fiat (DZD) withdrawals via BaridiMob
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-700">
            <strong>Connected Wallet:</strong>
          </p>
          <p className="text-sm text-gray-600 font-mono mt-1">
            {account || 'Not connected'}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            This wallet address will be your mosque's identity on the blockchain
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p className="font-semibold">✓ Registration successful!</p>
            <p className="text-sm mt-2">
              Your mosque has been registered on the blockchain. An administrator will 
              verify your registration within 1-3 business days.
            </p>
            {txHash && (
              <p className="text-xs mt-2 font-mono break-all">
                Transaction: {txHash}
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
          {loading ? 'Registering...' : 'Register Mosque'}
        </button>
      </form>

      <div className="mt-6 text-xs text-gray-500">
        <p>✓ Registration is recorded on the immutable blockchain</p>
        <p>✓ Admin verification required before accepting donations</p>
        <p>✓ All transactions are transparent and auditable</p>
      </div>
    </div>
  );
};

export default MosqueRegistrationForm;
