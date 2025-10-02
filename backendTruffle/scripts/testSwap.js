const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    const [usuarioEth ,relayer, usuarioPolygon] = await ethers.getSigners();
    console.log("usuarioEth:", usuarioEth.address);
    console.log("usuarioPolygon:", usuarioPolygon.address);
    console.log("relayer:", relayer.address);

    

    // Cargar artefactos
    const swapEthJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployed/SwapEth.json")));
    const swapPolygonJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployed/SwapPolygon.json")));
    const fakeMaticJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployed/FakeMatic.json")));

    // Conectar contratos
    const swapEth = new ethers.Contract(swapEthJson.address, swapEthJson.abi, usuarioEth);
    const swapPolygon = new ethers.Contract(swapPolygonJson.address, swapPolygonJson.abi, usuarioPolygon);
    const fakeMatic = new ethers.Contract(fakeMaticJson.address, fakeMaticJson.abi, usuarioPolygon);

    // ------------------------------------------------------
    // Paso 1: Transferir FakeMATIC al usuarioPolygon
    // ------------------------------------------------------
    
   const fakeMaticFromDeployer = fakeMatic.connect((await ethers.getSigners())[0]); 
    const tx1 = await fakeMaticFromDeployer.transfer(usuarioPolygon.address, ethers.parseEther("100")); 
    await tx1.wait(); 
    console.log("✅ FakeMATIC transferido a usuarioPolygon");
    // ------------------------------------------------------
    // Paso 2: usuarioPolygon aprueba a SwapPolygon
    // ------------------------------------------------------
    const tx2 = await fakeMatic.approve(swapPolygon.target, ethers.parseEther("50"));
    await tx2.wait();
    console.log("✅ usuarioPolygon aprobó 50 FakeMATIC a SwapPolygon");

    const currentSwapPolygon = await swapEth.swapPolygonContract();
    console.log("SwapPolygon en SwapEth:", currentSwapPolygon);
    // ------------------------------------------------------
    // Paso 3: usuarioEth crea el swap en Ethereum
    // ------------------------------------------------------
    const swapEthUser = swapEth.connect(usuarioEth);
    console.log("🔍 Creando swap en ETH...");
    const tx3 = await swapEthUser.crearSwap(
        usuarioPolygon.address,
        ethers.parseEther("10"),            // este es _cantidadEth
        { value: ethers.parseEther("10") }  // este es msg.value
    );
    const receipt3 = await tx3.wait();

    const parsed = swapEth.interface.parseLog(receipt3.logs[0]);
    console.log("✅ Swap creado en ETH con ID:", parsed.args.swapId.toString());

    const swapId = parsed.args.swapId;
    const balance1 = await fakeMatic.balanceOf(swapPolygon.target);
    console.log("🔍 Balance de SwapPolygon (debería ser 50):", ethers.formatEther(balance1));
   
    // ------------------------------------------------------
    // Paso 4: usuarioPolygon deposita en SwapPolygon
    // ------------------------------------------------------
    const tx4 = await swapPolygon.depositarMatic(swapId);
    await tx4.wait();
    console.log("✅ usuarioPolygon depositó 50 FakeMATIC en SwapPolygon");

 
    const balance2 = await fakeMatic.balanceOf(swapPolygon.target);
    console.log("🔍 Balance de SwapPolygon (debería ser 50):", ethers.formatEther(balance2));
    // ------------------------------------------------------
    // Paso 5: relayer completa el swap en ETH
    // ------------------------------------------------------
    const swapPolygonData = await swapPolygon.swaps(swapId);
    console.log("🔍 swapPolygonData:", swapPolygonData);

    const balance3 = await fakeMatic.balanceOf(usuarioEth.address);
    console.log("usuario eth balance", ethers.formatEther(balance3));

    if (swapPolygonData.usuarioPolygonDeposito) {
        const swapEthRelayer = swapEth.connect(relayer);
        const tx5 = await swapEthRelayer.completarSwap(swapId, usuarioPolygon.address);
        await tx5.wait();
        console.log("✅ Relayer completó el swap en ETH");
    } else {
        console.log("❌ El swap aún no está listo para completarse");
    }

    const balance4 = await fakeMatic.balanceOf(usuarioEth.address);
    console.log("usuario eth balance", ethers.formatEther(balance4));
}

main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});