// scripts/deploy.js
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [deployer, relayer] = await hre.ethers.getSigners();

  console.log("Deploying with account:", await deployer.getAddress());
  console.log("Relayer account:", await relayer.getAddress());

  // -------------------
  // SwapEth (temporalmente con 0x0 para Polygon)
  // -------------------
  const SwapEthFactory = await hre.ethers.getContractFactory("SwapEth");
  const swapEth = await SwapEthFactory.deploy(
    relayer.address,
    "0x0000000000000000000000000000000000000000"
  );
  await swapEth.waitForDeployment();
  const swapEthAddress = await swapEth.getAddress();
  console.log("SwapEth deployed at:", swapEthAddress);

  // -------------------
  // FakeMatic
  // -------------------
  const FakeMaticFactory = await hre.ethers.getContractFactory("FakeMatic");
  const initialSupply = hre.ethers.parseEther("1000"); // 1 millón de tokens
  const fakeMatic = await FakeMaticFactory.deploy(initialSupply);
  await fakeMatic.waitForDeployment();
  const fakeMaticAddress = await fakeMatic.getAddress();
  console.log("FakeMatic deployed at:", fakeMaticAddress);

  // -------------------
  // SwapPolygon
  // -------------------
  const SwapPolygonFactory = await hre.ethers.getContractFactory("SwapPolygon");
  const swapPolygon = await SwapPolygonFactory.deploy(
    fakeMaticAddress,
    relayer.address,
    swapEthAddress
  );
  await swapPolygon.waitForDeployment();
  const swapPolygonAddress = await swapPolygon.getAddress();
  console.log("SwapPolygon deployed at:", swapPolygonAddress);

  // -------------------
  // Actualizar SwapEth con la dirección de Polygon
  // -------------------
  const swapEthWithRelayer = swapEth.connect(relayer);
  const tx = await swapEthWithRelayer.setSwapPolygonContract(swapPolygonAddress);
  await tx.wait();
  console.log("SwapEth updated with SwapPolygon address");

  const currentPolygonAddress = await swapEth.swapPolygonContract();
console.log("Dirección actual de SwapPolygon en SwapEth:", currentPolygonAddress);

  // -------------------
  // Guardar info en deployed/
  // -------------------
  const outDir = path.join(__dirname, "..", "deployed");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  fs.writeFileSync(
    path.join(outDir, "SwapEth.json"),
    JSON.stringify(
      {
        address: swapEthAddress,
        abi: (await hre.artifacts.readArtifact("SwapEth")).abi,
        deployedAt: new Date().toISOString(),
        network: hre.network.name,
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    path.join(outDir, "SwapPolygon.json"),
    JSON.stringify(
      {
        address: swapPolygonAddress,
        abi: (await hre.artifacts.readArtifact("SwapPolygon")).abi,
        deployedAt: new Date().toISOString(),
        network: hre.network.name,
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    path.join(outDir, "FakeMatic.json"),
    JSON.stringify(
      {
        address: fakeMaticAddress,
        abi: (await hre.artifacts.readArtifact("FakeMatic")).abi,
        deployedAt: new Date().toISOString(),
        network: hre.network.name,
      },
      null,
      2
    )
  );

  console.log("Deployment info written to deployed/*.json");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
