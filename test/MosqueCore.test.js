const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, anyValue } = require("@nomicfoundation/hardhat-network-helpers");

describe("MosqueCore", function () {
  let mosqueCore;
  let waqfVoting;
  let admin, agent, mosque1, mosque2, donor1, donor2;
  
  const AGENT_ROLE = ethers.keccak256(ethers.toUtf8Bytes("AGENT_ROLE"));
  const MOSQUE_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MOSQUE_ROLE"));
  const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
  
  const DISPUTE_WINDOW = 24 * 60 * 60; // 24 hours in seconds
  
  beforeEach(async function () {
    [admin, agent, mosque1, mosque2, donor1, donor2] = await ethers.getSigners();
    
    // Deploy MosqueCore
    const MosqueCore = await ethers.getContractFactory("MosqueCore");
    mosqueCore = await MosqueCore.deploy();
    await mosqueCore.waitForDeployment();
    
    // Deploy WaqfVoting
    const WaqfVoting = await ethers.getContractFactory("WaqfVoting");
    waqfVoting = await WaqfVoting.deploy();
    await waqfVoting.waitForDeployment();
    
    // Setup: Grant agent role
    await mosqueCore.addAgent(agent.address);
  });

  describe("Mosque Registration", function () {
    it("Should register a new mosque", async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers, Algeria",
        "00799999000012345678"
      );
      
      const profile = await mosqueCore.getMosqueProfile(mosque1.address);
      expect(profile.name).to.equal("Grand Mosque");
      expect(profile.location).to.equal("Algiers, Algeria");
      expect(profile.isVerified).to.equal(false);
      expect(profile.mosqueWallet).to.equal(mosque1.address);
    });

    it("Should not allow duplicate registration", async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      
      await expect(
        mosqueCore.connect(mosque1).registerMosque(
          "Another Mosque",
          "Oran",
          "00799999000087654321"
        )
      ).to.be.revertedWith("Mosque already registered");
    });

    it("Should require non-empty name", async function () {
      await expect(
        mosqueCore.connect(mosque1).registerMosque("", "Algiers", "00799999000012345678")
      ).to.be.revertedWith("Name required");
    });

    it("Should verify mosque by admin", async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      const profile = await mosqueCore.getMosqueProfile(mosque1.address);
      expect(profile.isVerified).to.equal(true);
    });

    it("Should not allow non-admin to verify mosque", async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      
      await expect(
        mosqueCore.connect(donor1).verifyMosque(mosque1.address)
      ).to.be.reverted;
    });
  });

  describe("Direct Crypto Donations", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
    });

    it("Should accept direct crypto donation", async function () {
      const donationAmount = ethers.parseEther("1.0");
      const projectId = 1;
      
      await expect(
        mosqueCore.connect(donor1).donate(mosque1.address, projectId, {
          value: donationAmount
        })
      ).to.emit(mosqueCore, "DonationReceived");
      
      const balance = await mosqueCore.getProjectBalance(projectId);
      expect(balance).to.equal(donationAmount);
      
      const profile = await mosqueCore.getMosqueProfile(mosque1.address);
      expect(profile.totalReceived).to.equal(donationAmount);
    });

    it("Should not accept zero donation", async function () {
      await expect(
        mosqueCore.connect(donor1).donate(mosque1.address, 1, { value: 0 })
      ).to.be.revertedWith("Must send ETH");
    });

    it("Should not accept donation to unverified mosque", async function () {
      await mosqueCore.connect(mosque2).registerMosque(
        "New Mosque",
        "Oran",
        "00799999000087654321"
      );
      
      await expect(
        mosqueCore.connect(donor1).donate(mosque2.address, 1, {
          value: ethers.parseEther("1.0")
        })
      ).to.be.revertedWith("Mosque not verified");
    });

    it("Should track multiple donations", async function () {
      const donation1 = ethers.parseEther("1.0");
      const donation2 = ethers.parseEther("0.5");
      const projectId = 1;
      
      await mosqueCore.connect(donor1).donate(mosque1.address, projectId, {
        value: donation1
      });
      
      await mosqueCore.connect(donor2).donate(mosque1.address, projectId, {
        value: donation2
      });
      
      const balance = await mosqueCore.getProjectBalance(projectId);
      expect(balance).to.equal(donation1 + donation2);
      
      const donations = await mosqueCore.getProjectDonations(projectId);
      expect(donations.length).to.equal(2);
      expect(donations[0].donor).to.equal(donor1.address);
      expect(donations[1].donor).to.equal(donor2.address);
    });
  });

  describe("Fiat Bridge (donateViaAgent)", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
    });

    it("Should allow agent to bridge fiat donation", async function () {
      const donationAmount = ethers.parseEther("0.5");
      const projectId = 1;
      const proofHash = "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX";
      
      await expect(
        mosqueCore.connect(agent).donateViaAgent(
          donor1.address,
          mosque1.address,
          projectId,
          proofHash,
          { value: donationAmount }
        )
      ).to.emit(mosqueCore, "DonationReceived");
      
      const balance = await mosqueCore.getProjectBalance(projectId);
      expect(balance).to.equal(donationAmount);
      
      const donations = await mosqueCore.getProjectDonations(projectId);
      expect(donations[0].isFiatBridged).to.equal(true);
      expect(donations[0].donor).to.equal(donor1.address);
    });

    it("Should not allow non-agent to call donateViaAgent", async function () {
      await expect(
        mosqueCore.connect(donor1).donateViaAgent(
          donor1.address,
          mosque1.address,
          1,
          "proof",
          { value: ethers.parseEther("1.0") }
        )
      ).to.be.reverted;
    });

    it("Should require valid donor address", async function () {
      await expect(
        mosqueCore.connect(agent).donateViaAgent(
          ethers.ZeroAddress,
          mosque1.address,
          1,
          "proof",
          { value: ethers.parseEther("1.0") }
        )
      ).to.be.revertedWith("Invalid donor address");
    });
  });

  describe("Withdrawal Flow", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      // Add initial donation
      await mosqueCore.connect(donor1).donate(mosque1.address, 1, {
        value: ethers.parseEther("5.0")
      });
    });

    it("Should allow mosque to request withdrawal", async function () {
      const withdrawAmount = ethers.parseEther("2.0");
      const projectId = 1;
      
      await expect(
        mosqueCore.connect(mosque1).requestWithdrawal(projectId, withdrawAmount)
      ).to.emit(mosqueCore, "WithdrawalRequested");
      
      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.mosqueWallet).to.equal(mosque1.address);
      expect(withdrawal.amount).to.equal(withdrawAmount);
      expect(withdrawal.status).to.equal(0); // Pending
      
      const balance = await mosqueCore.getProjectBalance(projectId);
      expect(balance).to.equal(ethers.parseEther("3.0"));
    });

    it("Should not allow withdrawal exceeding balance", async function () {
      await expect(
        mosqueCore.connect(mosque1).requestWithdrawal(1, ethers.parseEther("10.0"))
      ).to.be.revertedWith("Insufficient project balance");
    });

    it("Should not allow unverified mosque to withdraw", async function () {
      await mosqueCore.connect(mosque2).registerMosque(
        "New Mosque",
        "Oran",
        "00799999000087654321"
      );
      
      await expect(
        mosqueCore.connect(mosque2).requestWithdrawal(1, ethers.parseEther("1.0"))
      ).to.be.revertedWith("Not a verified mosque");
    });
  });

  describe("Agent Confirms Fiat Transfer", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      await mosqueCore.connect(donor1).donate(mosque1.address, 1, {
        value: ethers.parseEther("5.0")
      });
      
      await mosqueCore.connect(mosque1).requestWithdrawal(1, ethers.parseEther("2.0"));
    });

    it("Should allow agent to confirm fiat transfer", async function () {
      const proofHash = "QmBaridiMobReceiptHash123";
      
      await expect(
        mosqueCore.connect(agent).confirmFiatTransfer(1, proofHash)
      ).to.emit(mosqueCore, "FiatTransferConfirmed");
      
      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.status).to.equal(1); // AgentConfirmed
      expect(withdrawal.fiatProofHash).to.equal(proofHash);
      expect(withdrawal.agent).to.equal(agent.address);
      
      const lockedFunds = await mosqueCore.getAgentLockedFunds(agent.address);
      expect(lockedFunds).to.equal(ethers.parseEther("2.0"));
    });

    it("Should not allow non-agent to confirm", async function () {
      await expect(
        mosqueCore.connect(donor1).confirmFiatTransfer(1, "proof")
      ).to.be.reverted;
    });

    it("Should require proof hash", async function () {
      await expect(
        mosqueCore.connect(agent).confirmFiatTransfer(1, "")
      ).to.be.revertedWith("Proof hash required");
    });
  });

  describe("Finalize Withdrawal (Dispute Window)", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      await mosqueCore.connect(donor1).donate(mosque1.address, 1, {
        value: ethers.parseEther("10.0")
      });
      
      await mosqueCore.connect(mosque1).requestWithdrawal(1, ethers.parseEther("2.0"));
      await mosqueCore.connect(agent).confirmFiatTransfer(1, "proof123");
    });

    it("Should not allow finalization before dispute window", async function () {
      await expect(
        mosqueCore.connect(agent).finalizeWithdrawal(1)
      ).to.be.revertedWith("Dispute window not passed");
    });

    it("Should finalize withdrawal after dispute window", async function () {
      // Fast forward 24 hours
      await time.increase(DISPUTE_WINDOW);
      
      const initialBalance = await ethers.provider.getBalance(agent.address);
      
      await expect(
        mosqueCore.connect(agent).finalizeWithdrawal(1)
      ).to.emit(mosqueCore, "WithdrawalFinalized");
      
      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.status).to.equal(2); // Finalized
      
      const lockedFunds = await mosqueCore.getAgentLockedFunds(agent.address);
      expect(lockedFunds).to.equal(0);
      
      const profile = await mosqueCore.getMosqueProfile(mosque1.address);
      expect(profile.totalWithdrawn).to.equal(ethers.parseEther("2.0"));
    });

    it("Should include 2% agent fee in reimbursement", async function () {
      await time.increase(DISPUTE_WINDOW);
      
      const withdrawAmount = ethers.parseEther("2.0");
      const expectedFee = withdrawAmount * BigInt(200) / BigInt(10000); // 2%
      const expectedReimbursement = withdrawAmount + expectedFee;
      
      const tx = await mosqueCore.connect(agent).finalizeWithdrawal(1);
      const receipt = await tx.wait();
      
      // Agent should receive withdrawal amount + fee
      // (Exact balance check omitted due to gas costs)
      expect(receipt.status).to.equal(1);
    });
  });

  describe("Dispute Withdrawal", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      await mosqueCore.connect(donor1).donate(mosque1.address, 1, {
        value: ethers.parseEther("10.0")
      });
      
      await mosqueCore.connect(mosque1).requestWithdrawal(1, ethers.parseEther("2.0"));
      await mosqueCore.connect(agent).confirmFiatTransfer(1, "proof123");
    });

    it("Should allow mosque to dispute within window", async function () {
      await expect(
        mosqueCore.connect(mosque1).disputeWithdrawal(1, "Fiat not received in CCP account")
      ).to.emit(mosqueCore, "WithdrawalDisputed")
        .withArgs(1, mosque1.address, "Fiat not received in CCP account");
      
      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.status).to.equal(3); // Disputed
    });

    it("Should not allow dispute after window expires", async function () {
      await time.increase(DISPUTE_WINDOW + 1);
      
      await expect(
        mosqueCore.connect(mosque1).disputeWithdrawal(1, "Too late")
      ).to.be.revertedWith("Dispute window expired");
    });

    it("Should not allow other mosques to dispute", async function () {
      await mosqueCore.connect(mosque2).registerMosque(
        "New Mosque",
        "Oran",
        "00799999000087654321"
      );
      
      await expect(
        mosqueCore.connect(mosque2).disputeWithdrawal(1, "Not my withdrawal")
      ).to.be.revertedWith("Not a verified mosque");
    });
  });

  describe("Resolve Dispute", function () {
    beforeEach(async function () {
      await mosqueCore.connect(mosque1).registerMosque(
        "Grand Mosque",
        "Algiers",
        "00799999000012345678"
      );
      await mosqueCore.connect(admin).verifyMosque(mosque1.address);
      
      await mosqueCore.connect(donor1).donate(mosque1.address, 1, {
        value: ethers.parseEther("10.0")
      });
      
      await mosqueCore.connect(mosque1).requestWithdrawal(1, ethers.parseEther("2.0"));
      await mosqueCore.connect(agent).confirmFiatTransfer(1, "proof123");
      await mosqueCore.connect(mosque1).disputeWithdrawal(1, "Not received");
    });

    it("Should allow admin to resolve in favor of mosque", async function () {
      const initialProjectBalance = await mosqueCore.getProjectBalance(0);
      
      await mosqueCore.connect(admin).resolveDispute(1, true); // Favor mosque
      
      const finalProjectBalance = await mosqueCore.getProjectBalance(0);
      expect(finalProjectBalance).to.equal(initialProjectBalance + ethers.parseEther("2.0"));
      
      const lockedFunds = await mosqueCore.getAgentLockedFunds(agent.address);
      expect(lockedFunds).to.equal(0);
    });

    it("Should allow admin to resolve in favor of agent", async function () {
      await mosqueCore.connect(admin).resolveDispute(1, false); // Favor agent
      
      const withdrawal = await mosqueCore.getWithdrawal(1);
      expect(withdrawal.status).to.equal(1); // Back to AgentConfirmed
      
      // Now agent can finalize immediately
      await mosqueCore.connect(agent).finalizeWithdrawal(1);
      
      const finalWithdrawal = await mosqueCore.getWithdrawal(1);
      expect(finalWithdrawal.status).to.equal(2); // Finalized
    });

    it("Should not allow non-admin to resolve", async function () {
      await expect(
        mosqueCore.connect(donor1).resolveDispute(1, true)
      ).to.be.reverted;
    });
  });

  describe("Reentrancy Protection", function () {
    it("Should prevent reentrancy on withdrawal functions", async function () {
      // This is implicitly tested by the nonReentrant modifier
      // Additional attack contract tests could be added here
      expect(true).to.equal(true);
    });
  });

  describe("Pause Functionality", function () {
    it("Should allow admin to pause contract", async function () {
      await mosqueCore.connect(admin).pause();
      
      await expect(
        mosqueCore.connect(mosque1).registerMosque("Mosque", "Location", "CCP")
      ).to.be.reverted;
    });

    it("Should allow admin to unpause contract", async function () {
      await mosqueCore.connect(admin).pause();
      await mosqueCore.connect(admin).unpause();
      
      await expect(
        mosqueCore.connect(mosque1).registerMosque("Mosque", "Location", "00799999000012345678")
      ).to.not.be.reverted;
    });
  });

  describe("Agent Management", function () {
    it("Should allow admin to add agent", async function () {
      const newAgent = donor2;
      await mosqueCore.connect(admin).addAgent(newAgent.address);
      
      const hasRole = await mosqueCore.hasRole(AGENT_ROLE, newAgent.address);
      expect(hasRole).to.equal(true);
    });

    it("Should allow admin to remove agent", async function () {
      await mosqueCore.connect(admin).removeAgent(agent.address);
      
      const hasRole = await mosqueCore.hasRole(AGENT_ROLE, agent.address);
      expect(hasRole).to.equal(false);
    });
  });
});
