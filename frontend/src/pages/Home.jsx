import React from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { BuildingLibraryIcon, CurrencyDollarIcon, UsersIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

const Home = () => {
  const { isConnected, connectWallet } = useWeb3();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">
              De-Mosque
            </h1>
            <p className="text-2xl mb-4">
              Decentralized Mosque Management Platform
            </p>
            <p className="text-xl mb-8 text-primary-100">
              Transparent donations, secure withdrawals, community governance
            </p>
            
            {!isConnected ? (
              <button
                onClick={connectWallet}
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors"
              >
                Connect Wallet to Get Started
              </button>
            ) : (
              <div className="flex gap-4 justify-center">
                <Link
                  to="/donate"
                  className="px-8 py-4 bg-white text-primary-600 rounded-lg font-bold hover:bg-gray-100 transition-colors"
                >
                  Donate Now
                </Link>
                <Link
                  to="/mosques"
                  className="px-8 py-4 bg-primary-500 text-white rounded-lg font-bold hover:bg-primary-400 transition-colors"
                >
                  Browse Mosques
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
          Key Features
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <CurrencyDollarIcon className="w-12 h-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Transparent Donations</h3>
            <p className="text-gray-600">
              Every donation is recorded on the blockchain, creating an immutable audit trail
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <BuildingLibraryIcon className="w-12 h-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Fiat Bridge</h3>
            <p className="text-gray-600">
              Donate with BaridiMob/CCP via trusted agents who bridge fiat to crypto
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <UsersIcon className="w-12 h-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Community Governance</h3>
            <p className="text-gray-600">
              Vote on how Waqf funds are spent through decentralized proposals
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <ShieldCheckIcon className="w-12 h-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Secure Withdrawals</h3>
            <p className="text-gray-600">
              24-hour dispute window and smart contract escrow protect all parties
            </p>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xl mb-4">
                1
              </div>
              <h3 className="text-xl font-bold mb-2">For Donors</h3>
              <ul className="text-gray-600 space-y-2">
                <li>✓ Connect wallet (MetaMask)</li>
                <li>✓ Choose crypto or fiat donation</li>
                <li>✓ Select verified mosque</li>
                <li>✓ Confirm transaction</li>
                <li>✓ Track your donation on blockchain</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xl mb-4">
                2
              </div>
              <h3 className="text-xl font-bold mb-2">For Mosques</h3>
              <ul className="text-gray-600 space-y-2">
                <li>✓ Register with CCP details</li>
                <li>✓ Wait for admin verification</li>
                <li>✓ Receive donations transparently</li>
                <li>✓ Request withdrawals to CCP</li>
                <li>✓ Create spending proposals</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xl mb-4">
                3
              </div>
              <h3 className="text-xl font-bold mb-2">For Community</h3>
              <ul className="text-gray-600 space-y-2">
                <li>✓ View all donations publicly</li>
                <li>✓ Vote on spending proposals</li>
                <li>✓ Hold mosques accountable</li>
                <li>✓ Participate in governance</li>
                <li>✓ Verify transactions on-chain</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8">
            Join the transparent, decentralized future of mosque donations
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/donate"
              className="px-8 py-4 bg-white text-primary-600 rounded-lg font-bold hover:bg-gray-100 transition-colors"
            >
              Start Donating
            </Link>
            <Link
              to="/register-mosque"
              className="px-8 py-4 bg-primary-500 text-white rounded-lg font-bold hover:bg-primary-400 transition-colors border-2 border-white"
            >
              Register Mosque
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-primary-600">100%</p>
            <p className="text-gray-600 mt-2">Transparent</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary-600">24h</p>
            <p className="text-gray-600 mt-2">Dispute Window</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary-600">2%</p>
            <p className="text-gray-600 mt-2">Agent Fee</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary-600">∞</p>
            <p className="text-gray-600 mt-2">Immutable Records</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
