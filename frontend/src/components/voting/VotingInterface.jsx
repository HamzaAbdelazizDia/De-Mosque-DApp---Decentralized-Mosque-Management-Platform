import React, { useState } from 'react';
import { useVotingContract } from '../../hooks/useContract';
import { useWeb3 } from '../../context/Web3Context';
import { getProposalStatusLabel, getStatusColor, getTimeRemaining } from '../../utils/formatters';
import { HandThumbUpIcon, HandThumbDownIcon } from '@heroicons/react/24/outline';

const VotingInterface = ({ proposal }) => {
  const { account, isConnected } = useWeb3();
  const { vote, hasUserVoted, loading } = useVotingContract();
  
  const [hasVoted, setHasVoted] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  React.useEffect(() => {
    const checkVoteStatus = async () => {
      if (isConnected && account && proposal) {
        try {
          const voted = await hasUserVoted(proposal.id, account);
          setHasVoted(voted);
        } catch (err) {
          console.error('Error checking vote status:', err);
        }
      }
    };

    checkVoteStatus();
  }, [isConnected, account, proposal]);

  const handleVote = async (support) => {
    setError('');
    setSuccess(false);

    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    if (hasVoted) {
      setError('You have already voted on this proposal');
      return;
    }

    try {
      await vote(proposal.id, support);
      setSuccess(true);
      setHasVoted(true);
      
      console.log(`Voted ${support ? 'YES' : 'NO'} on proposal ${proposal.id}`);
    } catch (err) {
      console.error('Voting error:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  if (!proposal) {
    return <div className="text-gray-500">No proposal selected</div>;
  }

  const isActive = proposal.status === 0;
  const timeRemaining = getTimeRemaining(Number(proposal.deadline));
  const totalVotes = Number(proposal.yesVotes) + Number(proposal.noVotes);
  const yesPercentage = totalVotes > 0 ? (Number(proposal.yesVotes) / totalVotes) * 100 : 0;
  const noPercentage = totalVotes > 0 ? (Number(proposal.noVotes) / totalVotes) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Proposal #{proposal.id}
          </h2>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${getStatusColor(proposal.status)}`}>
            {getProposalStatusLabel(proposal.status)}
          </span>
        </div>
        {isActive && (
          <div className="text-right">
            <p className="text-sm text-gray-600">Time Remaining</p>
            <p className="text-lg font-bold text-primary-600">{timeRemaining}</p>
          </div>
        )}
      </div>

      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
        <p className="text-gray-700">{proposal.description}</p>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Requested Amount</p>
            <p className="font-bold text-gray-900">{proposal.requestedAmount} ETH</p>
          </div>
          <div>
            <p className="text-gray-600">Project ID</p>
            <p className="font-bold text-gray-900">#{proposal.projectId}</p>
          </div>
        </div>
      </div>

      {/* Voting Results */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-800 mb-3">Current Results</h3>
        
        {/* Yes Votes */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-green-700">Yes</span>
            <span className="text-sm font-bold text-green-700">{proposal.yesVotes} votes ({yesPercentage.toFixed(1)}%)</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${yesPercentage}%` }}
            />
          </div>
        </div>

        {/* No Votes */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-red-700">No</span>
            <span className="text-sm font-bold text-red-700">{proposal.noVotes} votes ({noPercentage.toFixed(1)}%)</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-red-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${noPercentage}%` }}
            />
          </div>
        </div>

        <p className="text-sm text-gray-600 mt-2">
          Total Voters: {proposal.totalVoters}
        </p>
      </div>

      {/* Voting Buttons */}
      {isActive && !hasVoted && (
        <div className="space-y-4">
          <p className="text-sm text-gray-700 font-medium">Cast Your Vote:</p>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleVote(true)}
              disabled={loading}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400"
            >
              <HandThumbUpIcon className="w-5 h-5" />
              Vote Yes
            </button>
            
            <button
              onClick={() => handleVote(false)}
              disabled={loading}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:bg-gray-400"
            >
              <HandThumbDownIcon className="w-5 h-5" />
              Vote No
            </button>
          </div>
        </div>
      )}

      {hasVoted && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg">
          ✓ You have already voted on this proposal
        </div>
      )}

      {!isActive && (
        <div className="bg-gray-50 border border-gray-200 text-gray-700 px-4 py-3 rounded-lg">
          Voting has ended for this proposal
        </div>
      )}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          Vote successfully cast! Thank you for participating in community governance.
        </div>
      )}

      <div className="mt-6 text-xs text-gray-500">
        <p>🔐 Your vote is recorded on the blockchain</p>
        <p>📊 Results are publicly verifiable</p>
        <p>⚖️ One wallet = One vote</p>
      </div>
    </div>
  );
};

export default VotingInterface;
