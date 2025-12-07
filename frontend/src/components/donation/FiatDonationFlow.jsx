import React, { useState } from 'react';
import { CheckCircleIcon, DocumentArrowUpIcon, BanknotesIcon } from '@heroicons/react/24/outline';

const FiatDonationFlow = ({ mosqueName, mosqueAddress }) => {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');

  const agentCcpNumber = process.env.REACT_APP_AGENT_CCP_NUMBER || '00799999000012345678';
  const agentCcpKey = process.env.REACT_APP_AGENT_CCP_KEY || '12';

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceipt(file);
    }
  };

  const handleSubmit = async () => {
    // In production, upload to IPFS and notify agent
    console.log('Submitting fiat donation:', {
      amount,
      donorName,
      donorEmail,
      receipt: receipt?.name,
      mosque: mosqueAddress,
    });
    
    setStep(4);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Fiat Donation via BaridiMob/CCP
      </h2>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div
                className={`h-1 w-16 mx-2 ${
                  step > s ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Enter Amount */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary-600 mb-4">
            <BanknotesIcon className="w-6 h-6" />
            <h3 className="text-lg font-semibold">Step 1: Enter Donation Amount</h3>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Email (optional)
            </label>
            <input
              type="email"
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (DZD)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="5000"
              min="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!amount || !donorName || parseFloat(amount) < 100}
            className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Continue to Payment Details
          </button>
        </div>
      )}

      {/* Step 2: Show CCP Details */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary-600 mb-4">
            <BanknotesIcon className="w-6 h-6" />
            <h3 className="text-lg font-semibold">Step 2: Send Payment via BaridiMob</h3>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p className="text-sm text-yellow-800 font-semibold mb-2">
              ⚠️ Important Instructions
            </p>
            <p className="text-sm text-yellow-700">
              Send exactly <strong>{amount} DZD</strong> to the agent's CCP account below.
              Then upload the transfer receipt in the next step.
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg border-2 border-dashed border-gray-300">
            <h4 className="font-bold text-gray-800 mb-4">Agent's CCP Account Details</h4>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">CCP Account Number</p>
                <p className="text-xl font-mono font-bold text-gray-900">{agentCcpNumber}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Key (Clé)</p>
                <p className="text-xl font-mono font-bold text-gray-900">{agentCcpKey}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Amount to Send</p>
                <p className="text-2xl font-bold text-primary-600">{amount} DZD</p>
              </div>
            </div>
          </div>

          <div className="text-sm text-gray-600 space-y-1">
            <p>📱 Open BaridiMob app</p>
            <p>💸 Go to "Virement CCP"</p>
            <p>📝 Enter the CCP number and key above</p>
            <p>✅ Confirm the transaction</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
            >
              I've Sent the Payment
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Upload Receipt */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary-600 mb-4">
            <DocumentArrowUpIcon className="w-6 h-6" />
            <h3 className="text-lg font-semibold">Step 3: Upload Transfer Receipt</h3>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              Please upload a screenshot of your BaridiMob transfer receipt.
              This helps the agent verify your payment quickly.
            </p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <DocumentArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            
            {receipt ? (
              <div>
                <p className="text-green-600 font-semibold">✓ File uploaded</p>
                <p className="text-sm text-gray-600">{receipt.name}</p>
                <button
                  onClick={() => setReceipt(null)}
                  className="text-sm text-red-600 hover:underline mt-2"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">Drag and drop or click to upload</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="receipt-upload"
                />
                <label
                  htmlFor="receipt-upload"
                  className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg cursor-pointer hover:bg-primary-700"
                >
                  Choose File
                </label>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={!receipt}
              className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Submit Donation
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && (
        <div className="text-center space-y-4">
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto" />
          <h3 className="text-2xl font-bold text-gray-800">Donation Submitted!</h3>
          
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg text-left">
            <p className="text-sm text-green-800 mb-2">
              <strong>What happens next:</strong>
            </p>
            <ol className="text-sm text-green-700 space-y-1 list-decimal list-inside">
              <li>Agent verifies your BaridiMob payment</li>
              <li>Agent converts DZD to crypto equivalent</li>
              <li>Agent calls smart contract with your donation</li>
              <li>Your donation appears on blockchain (takes 5-15 min)</li>
            </ol>
          </div>

          <p className="text-gray-600">
            You will receive a confirmation email at <strong>{donorEmail || 'your email'}</strong> once 
            the agent processes your donation.
          </p>

          <button
            onClick={() => {
              setStep(1);
              setAmount('');
              setReceipt(null);
              setDonorName('');
              setDonorEmail('');
            }}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
          >
            Make Another Donation
          </button>
        </div>
      )}
    </div>
  );
};

export default FiatDonationFlow;
