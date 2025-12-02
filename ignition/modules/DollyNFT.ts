// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://v2.hardhat.org/ignition

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DollyNFTModule = buildModule("DollyNFTModule", (m) => {
  const dollyNFT = m.contract("DollyNFT");

  return { dollyNFT };
});

export default DollyNFTModule;

