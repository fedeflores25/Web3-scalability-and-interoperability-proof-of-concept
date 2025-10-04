const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

async function main() {
  const [deployer, relayer] = await ethers.getSigners();
  console.log("Relayer running with account:", await relayer.getAddress());

  // -------------------
  // Cargar ABI y direcciones de los contratos
  // -------------------
  const swapEthJson = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "deployed/SwapEth.json"))
  );
  const swapPolygonJson = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "deployed/SwapPolygon.json"))
  );

  const swapEth = new ethers.Contract(swapEthJson.address, swapEthJson.abi, relayer);
  const swapPolygon = new ethers.Contract(swapPolygonJson.address, swapPolygonJson.abi, relayer);

  const depositosEth = new Set();
  const depositosPolygon = new Set();
  const ofertasPolygonPendientes = new Set();

  // --- SWAPS ---
  async function verificarYCompletarSwap(swapId) {
    const id = swapId.toString();
    if (depositosEth.has(id) && depositosPolygon.has(id)) {
      console.log("✅ Ambos depósitos detectados, completando swap:", id);

      // Completar en ETH
      const swapInfoEth = await swapEth.swaps(id);
      if (!swapInfoEth.completado) {
        const txEth = await swapEth.completarSwap(id, swapInfoEth.usuarioPolygon);
        await txEth.wait();
        console.log("✅ Swap completado en Ethereum:", id);
      }

      // Completar en Polygon
      const swapInfoPolygon = await swapPolygon.swaps(id);
      if (!swapInfoPolygon.completado) {
        const txPolygon = await swapPolygon.completarSwap(id, swapInfoPolygon.usuarioEth);
        await txPolygon.wait();
        console.log("✅ Swap completado en Polygon:", id);
      }
    }
  }

  // --- OFERTAS ---
 async function verificarYCompletarOferta(ofertaId) {
  const id = ofertaId.toString();
  const ofertaPolygon = await swapPolygon.ofertas(id);
  if (!ofertaPolygon) return;

  if (ofertaPolygon.aceptante !== ZERO_ADDRESS && !ofertaPolygon.completada) {
    // Completar en Polygon
    const txPoly = await swapPolygon.completarOferta(id);
    await txPoly.wait();
    console.log(`✅ Oferta completada en Polygon: ${id}`);

    // Completar en ETH
    const txEth = await swapEth.completarOferta(id);
    await txEth.wait();
    console.log(`✅ Oferta completada en Ethereum: ${id}`);
  }
}
  // Escuchar depósitos en ETH
  swapEth.on("SwapCreado", async (swapId, usuarioEth, usuarioPolygon, cantidadEth) => {
    console.log("🔔 Swap creado en ETH:", swapId.toString(), usuarioEth, "->", usuarioPolygon, "ETH:", cantidadEth.toString());
    depositosEth.add(swapId.toString());
    await verificarYCompletarSwap(swapId);
  });

  // Escuchar depósitos en Polygon
  swapPolygon.on("DepositoMatic", async (swapId, usuarioPolygon, cantidadMatic) => {
    console.log("🔔 Depósito detectado en Polygon:", swapId.toString(), usuarioPolygon, "MATIC:", cantidadMatic.toString());
    depositosPolygon.add(swapId.toString());
    await verificarYCompletarSwap(swapId);
  });

  // Escuchar aceptación de ofertas en Polygon
  swapPolygon.on("OfertaAceptada", async (ofertaId, aceptante) => {
    console.log(`🔔 Oferta aceptada en Polygon: ${ofertaId.toString()} por ${aceptante}`);
    ofertasPolygonPendientes.add(ofertaId.toString());
    await verificarYCompletarOferta(ofertaId);
  });

}

main().catch((err) => {
  console.error("Relayer script error:", err);
  process.exitCode = 1;
});