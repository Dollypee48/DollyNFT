import { ethers } from "hardhat";
import { DollyNFT } from "../typechain-types";

// Latest deployed DollyNFT contract (Sepolia via Ignition)
const contractAddress = "0x43eF4Cc9A52eDB92Da9e2593fAdECfD189E7A1a1";
const ipfsURI = "ipfs://bafybeiemju44lvoxyiom5zwtxhylr7iq7vcudmhu32fokrf2tzledgqj2y";
const maxSupply = 50;

async function deploy() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");

  const DollyNFTFactory = await ethers.getContractFactory("DollyNFT");
  const dollyNFT = await DollyNFTFactory.deploy();
  await dollyNFT.waitForDeployment();

  const address = await dollyNFT.getAddress();
  console.log("\n✅ Deployed to:", address);

  return address;
}

async function mint() {
  const [deployer] = await ethers.getSigners();

  console.log("Minting NFT...");
  console.log("Contract:", contractAddress);
  console.log("Minting to:", deployer.address);

  const DollyNFTFactory = await ethers.getContractFactory("DollyNFT");
  const dollyNFT = DollyNFTFactory.attach(contractAddress) as DollyNFT;

  const currentSupply = await dollyNFT.totalSupply();
  console.log("Current supply:", currentSupply.toString(), `/ ${maxSupply}`);

  if (currentSupply >= BigInt(maxSupply)) {
    console.log(`\n⚠️  Maximum supply reached (${maxSupply} NFTs)`);
    return;
  }

  console.log("\nMinting 1 NFT...");
  const tx = await dollyNFT.safeMint(deployer.address, ipfsURI);
  console.log("Tx hash:", tx.hash);

  console.log("Waiting for confirmation...");
  const receipt = await tx.wait();

  if (!receipt || receipt.status === 0) {
    throw new Error("Transaction reverted");
  }

  const totalSupplyAfter = await dollyNFT.totalSupply();
  const tokenId = totalSupplyAfter - 1n;

  console.log("\n✅ Minted!");
  console.log("Token ID:", tokenId.toString());
  console.log("Total supply:", totalSupplyAfter.toString(), `/ ${maxSupply}`);
  console.log("URI:", await dollyNFT.tokenURI(tokenId));
}

async function main() {
  const action = process.argv[2] || "mint";

  if (action === "deploy") {
    await deploy();
  } else {
    await mint();
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });
