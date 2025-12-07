import React, { useState } from 'react';
import { Tab } from '@headlessui/react';
import DonationForm from '../components/donation/DonationForm';
import FiatDonationFlow from '../components/donation/FiatDonationFlow';

const DonatePage = () => {
  const [selectedMosque, setSelectedMosque] = useState({
    address: '0x0000000000000000000000000000000000000000',
    name: 'Grand Mosque',
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Make a Donation
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Choose your preferred donation method
        </p>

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
              💳 Direct Crypto Donation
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
              🇩🇿 Fiat Donation (BaridiMob)
            </Tab>
          </Tab.List>

          <Tab.Panels>
            <Tab.Panel>
              <DonationForm 
                mosqueAddress={selectedMosque.address}
                mosqueName={selectedMosque.name}
                projectId={1}
              />
            </Tab.Panel>

            <Tab.Panel>
              <FiatDonationFlow 
                mosqueName={selectedMosque.name}
                mosqueAddress={selectedMosque.address}
              />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-3">Which method should I choose?</h3>
          
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-gray-700">💳 Direct Crypto Donation</p>
              <p className="text-sm text-gray-600">
                Best if you already have cryptocurrency (ETH/ISLM) in your wallet.
                Instant, no intermediaries, lowest fees.
              </p>
            </div>

            <div>
              <p className="font-semibold text-gray-700">🇩🇿 Fiat Donation (BaridiMob)</p>
              <p className="text-sm text-gray-600">
                Best for Algerian donors who want to pay with DZD via BaridiMob/CCP.
                Agent bridges your fiat payment to crypto. Takes 5-15 minutes to process.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;
