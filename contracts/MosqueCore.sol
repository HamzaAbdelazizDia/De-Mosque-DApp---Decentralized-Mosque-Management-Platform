// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title MosqueCore
 * @notice Decentralized Mosque Management Platform - Core Contract
 * @dev Implements the "Algerian Bridge" pattern for fiat-to-crypto donations
 * 
 * BLOCKCHAIN FOUNDATIONS (Chapter 2 - BC_chapter2.pdf):
 * - Immutability: All donations/withdrawals create permanent records via events
 * - Decentralization: No single party controls the ledger; it's distributed across P2P nodes
 * - Trustlessness: Smart contracts replace traditional intermediaries (banks/admins)
 * 
 * CRYPTOGRAPHIC SECURITY (Chapter 2):
 * - Digital Signatures: Every transaction is signed by msg.sender's private key
 * - Hashing: Keccak-256 used for generating unique IDs and verifying data integrity
 * - Non-repudiation: Users cannot deny transactions; signatures prove authenticity
 */
contract MosqueCore is AccessControl, ReentrancyGuard, Pausable {
    
    // ============================================
    // ROLE DEFINITIONS - ACCESS CONTROL (Chapter 4)
    // ============================================
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant AGENT_ROLE = keccak256("AGENT_ROLE");
    bytes32 public constant MOSQUE_ROLE = keccak256("MOSQUE_ROLE");
    
    // ============================================
    // STATE VARIABLES - THE BLOCKCHAIN "STATE" (Chapter 3)
    // ============================================
    
    struct MosqueProfile {
        string name;
        string location;
        string ccpNumber;
        address mosqueWallet;
        bool isVerified;
        uint256 totalReceived;
        uint256 totalWithdrawn;
    }
    
    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
        uint256 projectId;
        bool isFiatBridged;
    }
    
    struct WithdrawalRequest {
        uint256 id;
        address mosqueWallet;
        uint256 amount;
        uint256 requestTime;
        uint256 confirmationTime;
        address agent;
        string fiatProofHash;
        WithdrawalStatus status;
    }
    
    enum WithdrawalStatus {
        Pending,
        AgentConfirmed,
        Finalized,
        Disputed,
        Cancelled
    }
    
    // ============================================
    // MAPPINGS - EFFICIENT KEY-VALUE STORAGE
    // ============================================
    mapping(address => MosqueProfile) public mosques;
    mapping(uint256 => WithdrawalRequest) public withdrawals;
    mapping(address => bool) public registeredMosques;
    mapping(uint256 => uint256) public projectBalances;
    mapping(uint256 => Donation[]) public projectDonations;
    mapping(address => uint256) public agentLockedFunds;
    
    uint256 public nextWithdrawalId = 1;
    uint256 public constant DISPUTE_WINDOW = 24 hours;
    uint256 public constant AGENT_FEE_BPS = 200; // 2%
    
    // ============================================
    // EVENTS - TRANSPARENCY & OFF-CHAIN MONITORING
    // ============================================
    
    event MosqueRegistered(
        address indexed mosqueWallet,
        string name,
        string location
    );
    
    event DonationReceived(
        address indexed donor,
        address indexed mosqueWallet,
        uint256 amount,
        uint256 projectId,
        uint256 timestamp,
        bool isFiatBridged
    );
    
    event MosqueVerified(address indexed mosqueWallet, address indexed verifier);
    
    event WithdrawalRequested(
        uint256 indexed withdrawalId,
        address indexed mosqueWallet,
        uint256 amount,
        uint256 timestamp
    );
    
    event FiatTransferConfirmed(
        uint256 indexed withdrawalId,
        address indexed agent,
        string proofHash,
        uint256 timestamp
    );
    
    event WithdrawalFinalized(
        uint256 indexed withdrawalId,
        address indexed agent,
        uint256 agentReimbursement
    );
    
    event WithdrawalDisputed(
        uint256 indexed withdrawalId,
        address indexed mosque,
        string reason
    );
    
    // ============================================
    // CONSTRUCTOR
    // ============================================
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }
    
    // ============================================
    // MODIFIERS
    // ============================================
    
    modifier onlyVerifiedMosque() {
        require(
            registeredMosques[msg.sender] && mosques[msg.sender].isVerified,
            "Not a verified mosque"
        );
        _;
    }
    
    modifier mosqueExists(address _mosque) {
        require(registeredMosques[_mosque], "Mosque not registered");
        _;
    }
    
    // ============================================
    // MOSQUE REGISTRATION FUNCTIONS
    // ============================================
    
    function registerMosque(
        string memory _name,
        string memory _location,
        string memory _ccpNumber
    ) external whenNotPaused {
        require(!registeredMosques[msg.sender], "Mosque already registered");
        require(bytes(_name).length > 0, "Name required");
        require(bytes(_ccpNumber).length > 0, "CCP number required");
        
        mosques[msg.sender] = MosqueProfile({
            name: _name,
            location: _location,
            ccpNumber: _ccpNumber,
            mosqueWallet: msg.sender,
            isVerified: false,
            totalReceived: 0,
            totalWithdrawn: 0
        });
        
        registeredMosques[msg.sender] = true;
        _grantRole(MOSQUE_ROLE, msg.sender);
        
        emit MosqueRegistered(msg.sender, _name, _location);
    }
    
    function verifyMosque(address _mosque) 
        external 
        onlyRole(ADMIN_ROLE) 
        mosqueExists(_mosque) 
    {
        require(!mosques[_mosque].isVerified, "Already verified");
        mosques[_mosque].isVerified = true;
        
        emit MosqueVerified(_mosque, msg.sender);
    }
    
    // ============================================
    // DONATION FUNCTIONS
    // ============================================
    
    function donate(address _mosque, uint256 _projectId) 
        external 
        payable 
        whenNotPaused 
        mosqueExists(_mosque) 
    {
        require(msg.value > 0, "Must send ETH");
        require(mosques[_mosque].isVerified, "Mosque not verified");
        
        projectBalances[_projectId] += msg.value;
        mosques[_mosque].totalReceived += msg.value;
        
        projectDonations[_projectId].push(Donation({
            donor: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp,
            projectId: _projectId,
            isFiatBridged: false
        }));
        
        emit DonationReceived(
            msg.sender,
            _mosque,
            msg.value,
            _projectId,
            block.timestamp,
            false
        );
    }
    
    function donateViaAgent(
        address _donor,
        address _mosque,
        uint256 _projectId,
        string memory _fiatProofHash
    ) 
        external 
        payable 
        onlyRole(AGENT_ROLE) 
        whenNotPaused 
        mosqueExists(_mosque) 
    {
        require(msg.value > 0, "Must send ETH equivalent");
        require(mosques[_mosque].isVerified, "Mosque not verified");
        require(_donor != address(0), "Invalid donor address");
        
        projectBalances[_projectId] += msg.value;
        mosques[_mosque].totalReceived += msg.value;
        
        projectDonations[_projectId].push(Donation({
            donor: _donor,
            amount: msg.value,
            timestamp: block.timestamp,
            projectId: _projectId,
            isFiatBridged: true
        }));
        
        emit DonationReceived(
            _donor,
            _mosque,
            msg.value,
            _projectId,
            block.timestamp,
            true
        );
    }
    
    // ============================================
    // WITHDRAWAL FUNCTIONS
    // ============================================
    
    function requestWithdrawal(uint256 _projectId, uint256 _amount)
        external
        onlyVerifiedMosque
        nonReentrant
        whenNotPaused
    {
        require(_amount > 0, "Amount must be positive");
        require(projectBalances[_projectId] >= _amount, "Insufficient project balance");
        
        projectBalances[_projectId] -= _amount;
        
        uint256 withdrawalId = nextWithdrawalId++;
        withdrawals[withdrawalId] = WithdrawalRequest({
            id: withdrawalId,
            mosqueWallet: msg.sender,
            amount: _amount,
            requestTime: block.timestamp,
            confirmationTime: 0,
            agent: address(0),
            fiatProofHash: "",
            status: WithdrawalStatus.Pending
        });
        
        emit WithdrawalRequested(withdrawalId, msg.sender, _amount, block.timestamp);
    }
    
    function confirmFiatTransfer(uint256 _withdrawalId, string memory _proofHash)
        external
        onlyRole(AGENT_ROLE)
        nonReentrant
    {
        WithdrawalRequest storage withdrawal = withdrawals[_withdrawalId];
        require(withdrawal.status == WithdrawalStatus.Pending, "Invalid status");
        require(bytes(_proofHash).length > 0, "Proof hash required");
        
        withdrawal.status = WithdrawalStatus.AgentConfirmed;
        withdrawal.confirmationTime = block.timestamp;
        withdrawal.fiatProofHash = _proofHash;
        withdrawal.agent = msg.sender;
        
        agentLockedFunds[msg.sender] += withdrawal.amount;
        
        emit FiatTransferConfirmed(_withdrawalId, msg.sender, _proofHash, block.timestamp);
    }
    
    function finalizeWithdrawal(uint256 _withdrawalId)
        external
        nonReentrant
    {
        WithdrawalRequest storage withdrawal = withdrawals[_withdrawalId];
        require(withdrawal.status == WithdrawalStatus.AgentConfirmed, "Not confirmed");
        require(
            block.timestamp >= withdrawal.confirmationTime + DISPUTE_WINDOW,
            "Dispute window not passed"
        );
        require(withdrawal.agent != address(0), "Invalid agent");
        
        uint256 fee = (withdrawal.amount * AGENT_FEE_BPS) / 10000;
        uint256 agentReimbursement = withdrawal.amount + fee;
        
        address agent = withdrawal.agent;
        
        withdrawal.status = WithdrawalStatus.Finalized;
        agentLockedFunds[agent] -= withdrawal.amount;
        mosques[withdrawal.mosqueWallet].totalWithdrawn += withdrawal.amount;
        
        (bool success, ) = agent.call{value: agentReimbursement}("");
        require(success, "Transfer to agent failed");
        
        emit WithdrawalFinalized(_withdrawalId, agent, agentReimbursement);
    }
    
    function disputeWithdrawal(uint256 _withdrawalId, string memory _reason)
        external
        onlyVerifiedMosque
    {
        WithdrawalRequest storage withdrawal = withdrawals[_withdrawalId];
        require(withdrawal.mosqueWallet == msg.sender, "Not your withdrawal");
        require(withdrawal.status == WithdrawalStatus.AgentConfirmed, "Cannot dispute");
        require(
            block.timestamp < withdrawal.confirmationTime + DISPUTE_WINDOW,
            "Dispute window expired"
        );
        
        withdrawal.status = WithdrawalStatus.Disputed;
        
        emit WithdrawalDisputed(_withdrawalId, msg.sender, _reason);
    }
    
    function resolveDispute(uint256 _withdrawalId, bool _favorMosque)
        external
        onlyRole(ADMIN_ROLE)
        nonReentrant
    {
        WithdrawalRequest storage withdrawal = withdrawals[_withdrawalId];
        require(withdrawal.status == WithdrawalStatus.Disputed, "Not disputed");
        
        if (_favorMosque) {
            projectBalances[0] += withdrawal.amount;
            agentLockedFunds[withdrawal.agent] -= withdrawal.amount;
        } else {
            withdrawal.status = WithdrawalStatus.AgentConfirmed;
            withdrawal.confirmationTime = block.timestamp - DISPUTE_WINDOW;
        }
    }
    
    // ============================================
    // AGENT MANAGEMENT
    // ============================================
    
    function addAgent(address _agent) external onlyRole(ADMIN_ROLE) {
        grantRole(AGENT_ROLE, _agent);
    }
    
    function removeAgent(address _agent) external onlyRole(ADMIN_ROLE) {
        revokeRole(AGENT_ROLE, _agent);
    }
    
    // ============================================
    // VIEW FUNCTIONS
    // ============================================
    
    function getMosqueProfile(address _mosque) 
        external 
        view 
        returns (MosqueProfile memory) 
    {
        return mosques[_mosque];
    }
    
    function getProjectBalance(uint256 _projectId) external view returns (uint256) {
        return projectBalances[_projectId];
    }
    
    function getProjectDonations(uint256 _projectId) 
        external 
        view 
        returns (Donation[] memory) 
    {
        return projectDonations[_projectId];
    }
    
    function getWithdrawal(uint256 _withdrawalId) 
        external 
        view 
        returns (WithdrawalRequest memory) 
    {
        return withdrawals[_withdrawalId];
    }
    
    function getAgentLockedFunds(address _agent) external view returns (uint256) {
        return agentLockedFunds[_agent];
    }
    
    // ============================================
    // EMERGENCY FUNCTIONS
    // ============================================
    
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }
    
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
    
    receive() external payable {}
    fallback() external payable {}
}
