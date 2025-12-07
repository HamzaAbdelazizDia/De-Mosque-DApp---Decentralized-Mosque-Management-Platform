import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { useMosqueContract } from '../hooks/useContract';
import { BuildingLibraryIcon, MapPinIcon, BanknotesIcon } from '@heroicons/react/24/outline';

const BrowseMosques = () => {
  const { isConnected, connectWallet } = useWeb3();
  const { } = useMosqueContract(); // Keep for future use
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);

  // For demo purposes, you would fetch this from your contract or backend
  // This is a placeholder implementation
  useEffect(() => {
    const fetchMosques = async () => {
      try {
        setLoading(true);
        // In a real app, you'd have a way to get all registered mosques
        // For now, we'll just show an empty state
        // You could store mosque addresses in a subgraph or backend
        setMosques([]);
      } catch (err) {
        console.error('Error fetching mosques:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isConnected) {
      fetchMosques();
    } else {
      setLoading(false);
    }
  }, [isConnected]);

  if (!isConnected) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <BuildingLibraryIcon className="w-20 h-20 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Connect Your Wallet
          </h2>
          <p className="text-gray-600 mb-6">
            Please connect your wallet to browse mosques
          </p>
          <button
            onClick={connectWallet}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading mosques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Browse Mosques
        </h1>
        <p className="text-gray-600">
          Discover verified mosques and support them with transparent donations
        </p>
      </div>

      {mosques.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg">
          <BuildingLibraryIcon className="w-20 h-20 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Mosques Yet
          </h3>
          <p className="text-gray-600 mb-6">
            There are no registered mosques at the moment.
            <br />
            Be the first to register your mosque!
          </p>
          <Link
            to="/register-mosque"
            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Register Your Mosque
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mosques.map((mosque, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                      {mosque.name}
                    </h3>
                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPinIcon className="w-4 h-4 mr-1" />
                      {mosque.location}
                    </div>
                  </div>
                  {mosque.verified && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                      Verified
                    </span>
                  )}
                </div>

                <div className="bg-gray-50 rounded p-4 mb-4">
                  <div className="flex items-center text-gray-700">
                    <BanknotesIcon className="w-5 h-5 mr-2 text-primary-600" />
                    <div>
                      <p className="text-xs text-gray-500">Total Received</p>
                      <p className="text-lg font-bold">{mosque.totalDonations} ETH</p>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/donate?mosque=${mosque.address}`}
                  className="block w-full text-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Donate Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Section */}
      <div className="mt-12 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-2">
          Why Donate Through De-Mosque?
        </h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">✓</span>
            <span>100% transparent - every donation is recorded on the blockchain</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">✓</span>
            <span>Direct to mosque - no middlemen taking cuts</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">✓</span>
            <span>Verified mosques - admin approval ensures legitimacy</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">✓</span>
            <span>Fiat option available - donate with BaridiMob/CCP</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default BrowseMosques;
