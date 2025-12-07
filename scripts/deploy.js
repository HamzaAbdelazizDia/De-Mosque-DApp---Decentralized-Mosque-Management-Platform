const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...\n");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH\n");
  
  // Deploy MosqueCore
  console.log("Deploying MosqueCore...");
  const MosqueCore = await ethers.getContractFactory("MosqueCore");
  const mosqueCore = await MosqueCore.deploy();
  await mosqueCore.waitForDeployment();
  const mosqueCoreAddress = await mosqueCore.getAddress();
  console.log("MosqueCore deployed to:", mosqueCoreAddress);
  
  // Deploy WaqfVoting
  console.log("\nDeploying WaqfVoting...");
  const WaqfVoting = await ethers.getContractFactory("WaqfVoting");
  const waqfVoting = await WaqfVoting.deploy();
  await waqfVoting.waitForDeployment();
  const waqfVotingAddress = await waqfVoting.getAddress();
  console.log("WaqfVoting deployed to:", waqfVotingAddress);
  
  // Get agent address from environment or use deployer
  const agentAddress = process.env.AGENT_ADDRESS || deployer.address;
  
  // Grant agent role if different from deployer
  if (agentAddress !== deployer.address && agentAddress !== "0x0000000000000000000000000000000000000000") {
    console.log("\nGranting AGENT_ROLE to:", agentAddress);
    await mosqueCore.addAgent(agentAddress);
    console.log("Agent role granted");
  } else {
    console.log("\nAgent address not configured, skipping agent role assignment");
  }
  
  // Prepare deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    deployer: deployer.address,
    contracts: {
      MosqueCore: {
        address: mosqueCoreAddress,
        deploymentBlock: await ethers.provider.getBlockNumber()
      },
      WaqfVoting: {
        address: waqfVotingAddress,
        deploymentBlock: await ethers.provider.getBlockNumber()
      }
    },
    timestamp: new Date().toISOString(),
    agentAddress: agentAddress !== "0x0000000000000000000000000000000000000000" ? agentAddress : "NOT_SET"
  };
  
  // Save deployment info to JSON file
  const deploymentPath = path.join(__dirname, "../deployment-info.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\n✅ Deployment info saved to:", deploymentPath);
  
  // Copy ABIs to frontend (if frontend directory exists)
  const frontendContractsDir = path.join(__dirname, "../frontend/src/contracts");
  if (fs.existsSync(path.join(__dirname, "../frontend"))) {
    if (!fs.existsSync(frontendContractsDir)) {
      fs.mkdirSync(frontendContractsDir, { recursive: true });
    }
    
    // Copy MosqueCore ABI
    const mosqueCoreArtifact = path.join(
      __dirname,
      "../artifacts/contracts/MosqueCore.sol/MosqueCore.json"
    );
    const waqfVotingArtifact = path.join(
      __dirname,
      "../artifacts/contracts/WaqfVoting.sol/WaqfVoting.json"
    );
    
    if (fs.existsSync(mosqueCoreArtifact)) {
      fs.copyFileSync(
        mosqueCoreArtifact,
        path.join(frontendContractsDir, "MosqueCore.json")
      );
      console.log("✅ MosqueCore ABI copied to frontend");
    }
    
    if (fs.existsSync(waqfVotingArtifact)) {
      fs.copyFileSync(
        waqfVotingArtifact,
        path.join(frontendContractsDir, "WaqfVoting.json")
      );
      console.log("✅ WaqfVoting ABI copied to frontend");
    }
    
    // Copy deployment info to frontend
    fs.copyFileSync(
      deploymentPath,
      path.join(frontendContractsDir, "deployment-info.json")
    );
    console.log("✅ Deployment info copied to frontend");
  }
  
  // Print summary
  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Network:", deploymentInfo.network);
  console.log("Chain ID:", deploymentInfo.chainId);
  console.log("Deployer:", deployer.address);
  console.log("\nContract Addresses:");
  console.log("  MosqueCore:", mosqueCoreAddress);
  console.log("  WaqfVoting:", waqfVotingAddress);
  console.log("\nNext Steps:");
  console.log("1. Update frontend/.env.local with contract addresses");
  console.log("2. Verify contracts on block explorer (if applicable)");
  console.log("3. Configure agent address if not already set");
  console.log("4. Start the frontend: cd frontend && npm start");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
