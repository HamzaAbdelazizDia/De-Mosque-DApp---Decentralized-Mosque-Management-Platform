import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import Home from './pages/Home';
import DonatePage from './pages/DonatePage';
import MosqueDashboard from './pages/MosqueDashboard';
import AgentPortal from './pages/AgentPortal';
import BrowseMosques from './pages/BrowseMosques';
import MosqueRegistrationForm from './components/mosque/MosqueRegistrationForm';
import { formatAddress } from './utils/web3';

function Header() {
  const { account, isConnected, connectWallet, disconnectWallet } = useWeb3();

  return (
    <header className="bg-white shadow-md">
      <nav className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary-600">
            🕌 De-Mosque
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600 transition-colors">
              Home
            </Link>
            <Link to="/mosques" className="text-gray-700 hover:text-primary-600 transition-colors">
              Browse Mosques
            </Link>
            <Link to="/donate" className="text-gray-700 hover:text-primary-600 transition-colors">
              Donate
            </Link>
            <Link to="/mosque-dashboard" className="text-gray-700 hover:text-primary-600 transition-colors">
              Mosque Dashboard
            </Link>
            <Link to="/agent-portal" className="text-gray-700 hover:text-primary-600 transition-colors">
              Agent Portal
            </Link>
            <Link to="/register-mosque" className="text-gray-700 hover:text-primary-600 transition-colors">
              Register Mosque
            </Link>
          </div>

          <div>
            {isConnected ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">
                  {formatAddress(account)}
                </span>
                <button
                  onClick={disconnectWallet}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden mt-4 flex flex-col space-y-2">
          <Link to="/" className="text-gray-700 hover:text-primary-600">
            Home
          </Link>
          <Link to="/mosques" className="text-gray-700 hover:text-primary-600">
            Browse Mosques
          </Link>
          <Link to="/donate" className="text-gray-700 hover:text-primary-600">
            Donate
          </Link>
          <Link to="/mosque-dashboard" className="text-gray-700 hover:text-primary-600">
            Mosque Dashboard
          </Link>
          <Link to="/agent-portal" className="text-gray-700 hover:text-primary-600">
            Agent Portal
          </Link>
          <Link to="/register-mosque" className="text-gray-700 hover:text-primary-600">
            Register Mosque
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">De-Mosque</h3>
            <p className="text-gray-300 text-sm">
              Decentralized mosque management platform powered by blockchain technology.
              Transparent, secure, and community-driven.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/donate" className="text-gray-300 hover:text-white">
                  Donate
                </Link>
              </li>
              <li>
                <Link to="/register-mosque" className="text-gray-300 hover:text-white">
                  Register Mosque
                </Link>
              </li>
              <li>
                <Link to="/agent-portal" className="text-gray-300 hover:text-white">
                  Agent Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Technology</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>⚡ Built on HAQQ Network</li>
              <li>🔐 Secured by Smart Contracts</li>
              <li>💎 Powered by Ethereum</li>
              <li>🌐 Decentralized & Open Source</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-sm text-gray-400">
          <p>© 2024 De-Mosque. All rights reserved. Built with ❤️ for the community.</p>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <Router>
      <Web3Provider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/mosques" element={<BrowseMosques />} />
              <Route path="/donate" element={<DonatePage />} />
              <Route path="/mosque-dashboard" element={<MosqueDashboard />} />
              <Route path="/agent-portal" element={<AgentPortal />} />
              <Route path="/register-mosque" element={<MosqueRegistrationForm />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Web3Provider>
    </Router>
  );
}

export default App;
