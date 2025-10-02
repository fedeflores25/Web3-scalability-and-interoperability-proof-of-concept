const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");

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

  // --- OFERTAS ---
  async function verificarYCompletarOferta(ofertaId) {
    const id = ofertaId.toString();
    const ofertaEth = await swapEth.ofertas(id);
    const ofertaPolygon = await swapPolygon.ofertas(id);

    if (
      ofertaEth.aceptante !== ethers.ZeroAddress &&
      ofertaPolygon.aceptante !== ethers.ZeroAddress &&
      ofertaEth.activa &&
      ofertaPolygon.activa &&
      !ofertaEth.completada &&
      !ofertaPolygon.completada
    ) {
      console.log("✅ Oferta lista para completar:", id);

      // Completar en ETH
      const txEth = await swapEth.completarOferta(id);
      await txEth.wait();
      console.log("✅ Oferta completada en Ethereum:", id);

      // Completar en Polygon
      const txPolygon = await swapPolygon.completarOferta(id);
      await txPolygon.wait();
      console.log("✅ Oferta completada en Polygon:", id);
    }
  }

  // Escuchar creación de oferta en ETH
  swapEth.on("OfertaCreada", async (id, creador, cantidadEth, cantidadMaticDeseada) => {
    console.log("📢 Oferta creada en ETH:", id.toString(), "Creador:", creador, "ETH:", cantidadEth.toString(), "MATIC deseado:", cantidadMaticDeseada.toString());
    // replicar en Polygon
    const tx = await swapPolygon.registrarOfertaDesdeEth(id, creador, cantidadEth, cantidadMaticDeseada);
    await tx.wait();
    console.log("➡️ Oferta registrada en Polygon:", id.toString());
  });

  // Escuchar aceptación de oferta en Polygon
  swapPolygon.on("OfertaAceptada", async (id, aceptante) => {
    console.log("📢 Oferta aceptada en Polygon:", id.toString(), "Aceptante:", aceptante);
    // replicar en ETH
    const tx = await swapEth.marcarOfertaAceptada(id, aceptante);
    await tx.wait();
    console.log("➡️ Oferta marcada como aceptada en ETH:", id.toString());
    await verificarYCompletarOferta(id);
  });

  console.log("👂 Relayer escuchando swaps y ofertas en ETH y Polygon...");
}

main().catch((err) => {
  console.error("Relayer script error:", err);
  process.exitCode = 1;
});