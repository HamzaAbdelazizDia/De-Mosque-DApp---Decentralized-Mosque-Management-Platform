import React from 'react';
import { Tab } from '@headlessui/react';
import WithdrawalRequest from '../components/withdrawal/WithdrawalRequest';
import { useMosqueContract } from '../hooks/useContract';
import { useWeb3 } from '../context/Web3Context';

const MosqueDashboard = () => {
  const { account } = useWeb3();
  const { getMosqueProfile } = useMosqueContract();
  
  const [profile, setProfile] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadProfile = async () => {
      if (account) {
        try {
          const mosqueProfile = await getMosqueProfile(account);
          setProfile(mosqueProfile);
        } catch (err) {
          console.error('Error loading profile:', err);
        } finally {
          setLoading(false);
        }
      }
    };

    loadProfile();
  }, [account]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading mosque dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile || !profile.name) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg text-center">
            <p className="text-yellow-800 font-semibold mb-2">
              This wallet is not registered as a mosque
            </p>
            <p className="text-yellow-700 text-sm">
              Please register your mosque first from the home page
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Mosque Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {profile.name}
          </h1>
          <p className="text-gray-600">{profile.location}</p>
          
          <div className="mt-4 flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                profile.isVerified
                  ? 'bg-green-100 text-green-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              {profile.isVerified ? '✓ Verified' : '⏳ Pending Verification'}
            </span>
          </div>

          <div className="mt-6 grid md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Received</p>
              <p className="text-2xl font-bold text-primary-600">
                {profile.totalReceived} ETH
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Withdrawn</p>
              <p className="text-2xl font-bold text-gray-800">
                {profile.totalWithdrawn} ETH
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">CCP Account</p>
              <p className="text-lg font-mono text-gray-800">
                {profile.ccpNumber}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tab.Group>
          <Tab.List className="flex space-x-1 rounded-xl bg-primary-100 p-1 mb-8">
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 transition-colors
                ${
                  selected
                    ? 'bg-white text-primary-700 shadow'
                    : 'text-primary-600 hover:bg-white/[0.12] hover:text-primary-800'
                }`
              }
            >
              💰 Request Withdrawal
            </Tab>
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 transition-colors
                ${
                  selected
                    ? 'bg-white text-primary-700 shadow'
                    : 'text-primary-600 hover:bg-white/[0.12] hover:text-primary-800'
                }`
              }
            >
              📊 Statistics
            </Tab>
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-3 text-sm font-medium leading-5 transition-colors
                ${
                  selected
                    ? 'bg-white text-primary-700 shadow'
                    : 'text-primary-600 hover:bg-white/[0.12] hover:text-primary-800'
                }`
              }
            >
              📝 Create Proposal
            </Tab>
          </Tab.List>

          <Tab.Panels>
            <Tab.Panel>
              <WithdrawalRequest projectId={1} />
            </Tab.Panel>

            <Tab.Panel>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">Donation Statistics</h2>
                <p className="text-gray-600">
                  Detailed analytics coming soon...
                </p>
              </div>
            </Tab.Panel>

            <Tab.Panel>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">Create Spending Proposal</h2>
                <p className="text-gray-600">
                  Proposal creation interface coming soon...
                </p>
              </div>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default MosqueDashboard;
