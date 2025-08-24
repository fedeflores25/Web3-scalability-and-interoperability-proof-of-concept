const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", await deployer.getAddress());

  const Contrato1 = await ethers.getContractFactory("Contrato1");
  const contract = await Contrato1.deploy();

  // wait for deployment (ethers v6)
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("Contrato1 deployed at:", address);

  // Get ABI from artifacts
  const artifact = await artifacts.readArtifact("Contrato1");

  // prepare output dir
  const outDir = path.join(__dirname, "..", "deployed");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  const out = {
    address,
    abi: artifact.abi,
    deployedAt: new Date().toISOString(),
    network: hre.network.name,
  };

  fs.writeFileSync(
    path.join(outDir, "Contrato1.json"),
    JSON.stringify(out, null, 2)
  );

  console.log("Wrote deployed/Contrato1.json (address + abi).");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
