// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title WaqfVoting
 * @notice Community governance system for deciding how Waqf funds are spent
 * @dev Implements time-locked voting with Sybil resistance
 * 
 * BLOCKCHAIN THEORY - CONSENSUS MECHANISMS (Chapter 2):
 * - Traditional consensus (PoW/PoS) secures the blockchain
 * - THIS contract implements APPLICATION-LEVEL consensus for fund allocation
 * - Uses cryptographic signatures (msg.sender) to ensure one-vote-per-address
 */
contract WaqfVoting is AccessControl {
    
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MOSQUE_ROLE = keccak256("MOSQUE_ROLE");
    
    // ============================================
    // PROPOSAL STRUCTURE
    // ============================================
    struct Proposal {
        uint256 id;
        string description;
        uint256 requestedAmount;
        uint256 projectId;
        address mosqueWallet;
        uint256 deadline;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 totalVoters;
        bool executed;
        ProposalStatus status;
    }
    
    enum ProposalStatus {
        Active,
        Passed,
        Rejected,
        Executed,
        Cancelled
    }
    
    // ============================================
    // STATE VARIABLES
    // ============================================
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(address => uint256) public votingWeight;
    
    uint256 public nextProposalId = 1;
    uint256 public constant MIN_VOTING_PERIOD = 3 days;
    uint256 public constant QUORUM_PERCENTAGE = 10;
    
    bool public useWeightedVoting = false;
    
    // ============================================
    // EVENTS
    // ============================================
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed mosque,
        string description,
        uint256 requestedAmount,
        uint256 deadline
    );
    
    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        bool support,
        uint256 weight,
        uint256 timestamp
    );
    
    event ProposalExecuted(
        uint256 indexed proposalId,
        uint256 finalYesVotes,
        uint256 finalNoVotes
    );
    
    event ProposalFinalized(
        uint256 indexed proposalId,
        ProposalStatus status
    );
    
    // ============================================
    // CONSTRUCTOR
    // ============================================
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }
    
    // ============================================
    // PROPOSAL CREATION
    // ============================================
    
    function createProposal(
        string memory _description,
        uint256 _requestedAmount,
        uint256 _projectId,
        uint256 _votingPeriodDays
    ) 
        external 
        onlyRole(MOSQUE_ROLE)
        returns (uint256)
    {
        require(_requestedAmount > 0, "Amount must be positive");
        require(_votingPeriodDays >= 3, "Minimum 3 days voting period");
        require(bytes(_description).length > 0, "Description required");
        
        uint256 proposalId = nextProposalId++;
        uint256 deadline = block.timestamp + (_votingPeriodDays * 1 days);
        
        proposals[proposalId] = Proposal({
            id: proposalId,
            description: _description,
            requestedAmount: _requestedAmount,
            projectId: _projectId,
            mosqueWallet: msg.sender,
            deadline: deadline,
            yesVotes: 0,
            noVotes: 0,
            totalVoters: 0,
            executed: false,
            status: ProposalStatus.Active
        });
        
        emit ProposalCreated(
            proposalId,
            msg.sender,
            _description,
            _requestedAmount,
            deadline
        );
        
        return proposalId;
    }
    
    // ============================================
    // VOTING FUNCTIONS
    // ============================================
    
    function vote(uint256 _proposalId, bool _support) external {
        Proposal storage proposal = proposals[_proposalId];
        
        require(proposal.status == ProposalStatus.Active, "Proposal not active");
        require(block.timestamp < proposal.deadline, "Voting period ended");
        require(!hasVoted[_proposalId][msg.sender], "Already voted");
        
        hasVoted[_proposalId][msg.sender] = true;
        
        uint256 weight = useWeightedVoting ? votingWeight[msg.sender] : 1;
        require(weight > 0, "No voting weight");
        
        if (_support) {
            proposal.yesVotes += weight;
        } else {
            proposal.noVotes += weight;
        }
        proposal.totalVoters += 1;
        
        emit VoteCast(_proposalId, msg.sender, _support, weight, block.timestamp);
    }
    
    // ============================================
    // PROPOSAL FINALIZATION
    // ============================================
    
    function finalizeProposal(uint256 _proposalId) external {
        Proposal storage proposal = proposals[_proposalId];
        
        require(proposal.status == ProposalStatus.Active, "Not active");
        require(block.timestamp >= proposal.deadline, "Voting still open");
        require(!proposal.executed, "Already finalized");
        
        bool passed = proposal.yesVotes > proposal.noVotes;
        
        proposal.status = passed ? ProposalStatus.Passed : ProposalStatus.Rejected;
        
        emit ProposalFinalized(_proposalId, proposal.status);
        
        if (passed) {
            emit ProposalExecuted(_proposalId, proposal.yesVotes, proposal.noVotes);
        }
    }
    
    function executeProposal(uint256 _proposalId) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        Proposal storage proposal = proposals[_proposalId];
        
        require(proposal.status == ProposalStatus.Passed, "Not passed");
        require(!proposal.executed, "Already executed");
        
        proposal.executed = true;
        proposal.status = ProposalStatus.Executed;
    }
    
    function cancelProposal(uint256 _proposalId) external {
        Proposal storage proposal = proposals[_proposalId];
        
        require(
            msg.sender == proposal.mosqueWallet || hasRole(ADMIN_ROLE, msg.sender),
            "Not authorized"
        );
        require(proposal.status == ProposalStatus.Active, "Not active");
        
        proposal.status = ProposalStatus.Cancelled;
        
        emit ProposalFinalized(_proposalId, ProposalStatus.Cancelled);
    }
    
    // ============================================
    // VOTING WEIGHT MANAGEMENT
    // ============================================
    
    function updateVotingWeight(address _voter, uint256 _additionalWeight) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        votingWeight[_voter] += _additionalWeight;
    }
    
    function setVotingWeight(address _voter, uint256 _weight) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        votingWeight[_voter] = _weight;
    }
    
    function setWeightedVoting(bool _enabled) external onlyRole(ADMIN_ROLE) {
        useWeightedVoting = _enabled;
    }
    
    // ============================================
    // VIEW FUNCTIONS
    // ============================================
    
    function getProposal(uint256 _proposalId) 
        external 
        view 
        returns (Proposal memory) 
    {
        return proposals[_proposalId];
    }
    
    function hasUserVoted(uint256 _proposalId, address _voter) 
        external 
        view 
        returns (bool) 
    {
        return hasVoted[_proposalId][_voter];
    }
    
    function getVotingWeight(address _voter) external view returns (uint256) {
        return useWeightedVoting ? votingWeight[_voter] : 1;
    }
    
    function isProposalPassing(uint256 _proposalId) 
        external 
        view 
        returns (bool) 
    {
        Proposal memory proposal = proposals[_proposalId];
        return proposal.yesVotes > proposal.noVotes;
    }
    
    function getActiveProposals() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i < nextProposalId; i++) {
            if (proposals[i].status == ProposalStatus.Active) {
                count++;
            }
        }
        
        uint256[] memory activeProposals = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i < nextProposalId; i++) {
            if (proposals[i].status == ProposalStatus.Active) {
                activeProposals[index] = i;
                index++;
            }
        }
        
        return activeProposals;
    }
}
