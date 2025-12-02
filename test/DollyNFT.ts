import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import hre from "hardhat";
import { DollyNFT } from "../typechain-types";

describe("DollyNFT", function () {
  // We define a fixture to reuse the same setup in every test.
  // This deploys the contract and returns it along with test accounts
  async function deployDollyNFTFixture() {
    const [owner, addr1, addr2] = await hre.ethers.getSigners();

    const DollyNFTFactory = await hre.ethers.getContractFactory("DollyNFT");
    const dollyNFT = await DollyNFTFactory.deploy();

    await dollyNFT.waitForDeployment();

    return { dollyNFT, owner, addr1, addr2 };
  }

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      const { dollyNFT } = await loadFixture(deployDollyNFTFixture);

      expect(await dollyNFT.name()).to.equal("DollyNFT");
      expect(await dollyNFT.symbol()).to.equal("DNFT");
    });

    it("Should set the deployer as owner", async function () {
      const { dollyNFT, owner } = await loadFixture(deployDollyNFTFixture);

      expect(await dollyNFT.owner()).to.equal(owner.address);
    });

    it("Should start with zero total supply", async function () {
      const { dollyNFT } = await loadFixture(deployDollyNFTFixture);

      expect(await dollyNFT.totalSupply()).to.equal(0);
    });
  });

  describe("Minting", function () {
    const testURI = "ipfs://QmTest123";

    it("Should allow owner to mint NFT", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await expect(dollyNFT.safeMint(addr1.address, testURI))
        .to.emit(dollyNFT, "Transfer")
        .withArgs(hre.ethers.ZeroAddress, addr1.address, 0);

      expect(await dollyNFT.ownerOf(0)).to.equal(addr1.address);
      expect(await dollyNFT.balanceOf(addr1.address)).to.equal(1);
      expect(await dollyNFT.totalSupply()).to.equal(1);
    });

    it("Should not allow non-owner to mint", async function () {
      const { dollyNFT, addr1 } = await loadFixture(deployDollyNFTFixture);

      await expect(
        dollyNFT.connect(addr1).safeMint(addr1.address, testURI)
      ).to.be.revertedWithCustomError(dollyNFT, "OwnableUnauthorizedAccount");
    });

    it("Should mint multiple NFTs with auto-incrementing IDs", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, testURI);
      await dollyNFT.safeMint(addr1.address, testURI);
      await dollyNFT.safeMint(addr1.address, testURI);

      expect(await dollyNFT.totalSupply()).to.equal(3);
      expect(await dollyNFT.ownerOf(0)).to.equal(addr1.address);
      expect(await dollyNFT.ownerOf(1)).to.equal(addr1.address);
      expect(await dollyNFT.ownerOf(2)).to.equal(addr1.address);
      expect(await dollyNFT.balanceOf(addr1.address)).to.equal(3);
    });

    it("Should set token URI correctly", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      const customURI = "ipfs://QmCustomURI456";
      await dollyNFT.safeMint(addr1.address, customURI);

      expect(await dollyNFT.tokenURI(0)).to.equal(customURI);
    });
  });

  describe("Token Enumeration", function () {
    it("Should enumerate tokens by index", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");
      await dollyNFT.safeMint(addr1.address, "ipfs://2");
      await dollyNFT.safeMint(addr1.address, "ipfs://3");

      expect(await dollyNFT.tokenByIndex(0)).to.equal(0);
      expect(await dollyNFT.tokenByIndex(1)).to.equal(1);
      expect(await dollyNFT.tokenByIndex(2)).to.equal(2);
    });

    it("Should enumerate tokens owned by address", async function () {
      const { dollyNFT, owner, addr1, addr2 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");
      await dollyNFT.safeMint(addr2.address, "ipfs://2");
      await dollyNFT.safeMint(addr1.address, "ipfs://3");

      expect(await dollyNFT.tokenOfOwnerByIndex(addr1.address, 0)).to.equal(0);
      expect(await dollyNFT.tokenOfOwnerByIndex(addr1.address, 1)).to.equal(2);
      expect(await dollyNFT.tokenOfOwnerByIndex(addr2.address, 0)).to.equal(1);
    });

    it("Should return correct token count for owner", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");
      await dollyNFT.safeMint(addr1.address, "ipfs://2");

      expect(await dollyNFT.balanceOf(addr1.address)).to.equal(2);
    });
  });

  describe("Transfers", function () {
    it("Should transfer NFT from one address to another", async function () {
      const { dollyNFT, owner, addr1, addr2 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");
      expect(await dollyNFT.ownerOf(0)).to.equal(addr1.address);

      await dollyNFT.connect(addr1).transferFrom(addr1.address, addr2.address, 0);
      expect(await dollyNFT.ownerOf(0)).to.equal(addr2.address);
      expect(await dollyNFT.balanceOf(addr1.address)).to.equal(0);
      expect(await dollyNFT.balanceOf(addr2.address)).to.equal(1);
    });

    it("Should allow safeTransferFrom", async function () {
      const { dollyNFT, owner, addr1, addr2 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");

      await dollyNFT.connect(addr1).safeTransferFrom(addr1.address, addr2.address, 0);
      expect(await dollyNFT.ownerOf(0)).to.equal(addr2.address);
    });

    it("Should not allow transfer from non-owner", async function () {
      const { dollyNFT, owner, addr1, addr2 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");

      await expect(
        dollyNFT.connect(addr2).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.revertedWithCustomError(dollyNFT, "ERC721InsufficientApproval");
    });
  });

  describe("Burning", function () {
    it("Should allow token owner to burn NFT", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");
      expect(await dollyNFT.totalSupply()).to.equal(1);

      await expect(dollyNFT.connect(addr1).burn(0))
        .to.emit(dollyNFT, "Transfer")
        .withArgs(addr1.address, hre.ethers.ZeroAddress, 0);

      await expect(dollyNFT.ownerOf(0)).to.be.revertedWithCustomError(
        dollyNFT,
        "ERC721NonexistentToken"
      );
      expect(await dollyNFT.totalSupply()).to.equal(0);
    });

    it("Should not allow non-owner to burn", async function () {
      const { dollyNFT, owner, addr1, addr2 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.safeMint(addr1.address, "ipfs://1");

      await expect(dollyNFT.connect(addr2).burn(0)).to.be.revertedWithCustomError(
        dollyNFT,
        "ERC721InsufficientApproval"
      );
    });
  });

  describe("Ownership", function () {
    it("Should allow owner to transfer ownership", async function () {
      const { dollyNFT, owner, addr1 } = await loadFixture(deployDollyNFTFixture);

      await dollyNFT.transferOwnership(addr1.address);
      expect(await dollyNFT.owner()).to.equal(addr1.address);
    });

    it("Should not allow non-owner to transfer ownership", async function () {
      const { dollyNFT, addr1 } = await loadFixture(deployDollyNFTFixture);

      await expect(
        dollyNFT.connect(addr1).transferOwnership(addr1.address)
      ).to.be.revertedWithCustomError(dollyNFT, "OwnableUnauthorizedAccount");
    });
  });

  describe("Interface Support", function () {
    it("Should support ERC721 interface", async function () {
      const { dollyNFT } = await loadFixture(deployDollyNFTFixture);

      // ERC721 interface ID: 0x80ac58cd
      expect(await dollyNFT.supportsInterface("0x80ac58cd")).to.be.true;
    });

    it("Should support ERC721Enumerable interface", async function () {
      const { dollyNFT } = await loadFixture(deployDollyNFTFixture);

      // ERC721Enumerable interface ID: 0x780e9d63
      expect(await dollyNFT.supportsInterface("0x780e9d63")).to.be.true;
    });

    it("Should support ERC165 interface", async function () {
      const { dollyNFT } = await loadFixture(deployDollyNFTFixture);

      // ERC165 interface ID: 0x01ffc9a7
      expect(await dollyNFT.supportsInterface("0x01ffc9a7")).to.be.true;
    });
  });
});

