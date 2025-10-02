import Web3 from "web3";
import SwapEthArtifact from "../contracts/SwapEth.json";
import SwapPolygonArtifact from "../contracts/SwapPolygon.json";
import FakeMaticArtifact from "../contracts/FakeMatic.json";

let web3: Web3 | undefined;
let swapEthContrato: any;
let swapPolygonContrato: any;
let fakeMaticContrato: any;

/**
 * Inicializa Web3 usando MetaMask
 */
export const inicializarWeb3 = async (): Promise<{ web3: Web3 }> => {
  if (!window.ethereum) throw new Error("Necesitas instalar MetaMask");
  await (window.ethereum as any).request({ method: "eth_requestAccounts" });
  web3 = new Web3(window.ethereum as any);

  return { web3 };
};

/**
 * Retorna la cuenta actual conectada en MetaMask
 */
export const getCurrentAccount = async (): Promise<string> => {
  if (!web3) throw new Error("Web3 no inicializado");
  const accounts = await web3.eth.getAccounts();
  return accounts[0];
};

/**
 * Inicializa instancias de los contratos desplegados
 */
export const inicializarContratos = async () => {
  if (!web3) throw new Error("Web3 no inicializado");

  swapEthContrato = new web3.eth.Contract(
    SwapEthArtifact.abi as any,
    SwapEthArtifact.address
  );

  swapPolygonContrato = new web3.eth.Contract(
    SwapPolygonArtifact.abi as any,
    SwapPolygonArtifact.address
  );

  fakeMaticContrato = new web3.eth.Contract(
    FakeMaticArtifact.abi as any,
    FakeMaticArtifact.address
  );

  return { swapEthContrato, swapPolygonContrato, fakeMaticContrato };
};

/* ======================
   FUNCIONES DE SWAP ETH
   ====================== */

/**
 * Crear un swap en Ethereum
 */
export const crearSwapEth = async (usuarioPolygon: string, cantidadEth: string) => {
  const account = await getCurrentAccount();
  return swapEthContrato.methods.crearSwap(usuarioPolygon, cantidadEth).send({
    from: account,
  });
};



/* ==========================
   FUNCIONES DE SWAP POLYGON
   ========================== */



/**
 * Depositar MATIC en un swap (FakeMATIC ERC20)
 */
export const depositarMatic = async (swapId: number, cantidadMatic: string) => {
  const account = await getCurrentAccount();

  // primero aprobar al contrato SwapPolygon
  await fakeMaticContrato.methods
    .approve(SwapPolygonArtifact.address, cantidadMatic)
    .send({ from: account });

  // luego depositar en el swap
  return swapPolygonContrato.methods.depositarMatic(swapId).send({
    from: account,
  });
};

/* ======================
   FUNCIONES AUXILIARES
   ====================== */

/**
 * Obtener total de swaps en ETH
 */
export const getTotalSwapsEth = async (): Promise<number> => {
  return swapEthContrato.methods.getTotalSwaps().call();
};

/**
 * Obtener total de swaps en Polygon
 */
export const getTotalSwapsPolygon = async (): Promise<number> => {
  return swapPolygonContrato.methods.getTotalSwaps().call();
};

/* ======================
   FUNCIONES DE OFERTAS ETH
   ====================== */

/**
 * Crear una oferta en Ethereum
 */
export const crearOfertaEth = async (
  cantidadEth: string,
  cantidadMatic: string
) => {
  const account = await getCurrentAccount();
  return swapEthContrato.methods.crearOferta(cantidadEth, cantidadMatic).send({
    from: account,
    value: cantidadEth, // si la oferta requiere enviar ETH
  });
};

/**
 * Aceptar una oferta en Ethereum
 */
export const aceptarOfertaEth = async (ofertaId: number) => {
  const account = await getCurrentAccount();
  return swapEthContrato.methods.aceptarOferta(ofertaId).send({
    from: account,
  });
};

/**
 * Obtener total de ofertas en Ethereum
 */
export const getTotalOfertasEth = async (): Promise<number> => {
  return swapEthContrato.methods.getTotalOfertas().call();
};

/**
 * Obtener datos de una oferta en Ethereum
 */
export const getOfertaEth = async (ofertaId: number) => {
  return swapEthContrato.methods.ofertas(ofertaId).call();
};


/* ======================
   FUNCIONES DE OFERTAS POLYGON
   ====================== */

/**
 * Crear una oferta en Polygon
 */
export const crearOfertaPolygon = async (
  cantidadMatic: string,
  cantidadEth: string
) => {
  const account = await getCurrentAccount();

  // primero aprobar FakeMatic
  await fakeMaticContrato.methods
    .approve(SwapPolygonArtifact.address, cantidadMatic)
    .send({ from: account });

  // luego crear la oferta
  return swapPolygonContrato.methods
    .crearOferta(cantidadMatic, cantidadEth)
    .send({ from: account });
};

/**
 * Aceptar una oferta en Polygon
 */
export const aceptarOfertaPolygon = async (ofertaId: number) => {
  const account = await getCurrentAccount();
  return swapPolygonContrato.methods.aceptarOferta(ofertaId).send({
    from: account,
  });
};

/**
 * Obtener total de ofertas en Polygon
 */
export const getTotalOfertasPolygon = async (): Promise<number> => {
  return swapPolygonContrato.methods.getTotalOfertas().call();
};

/**
 * Obtener datos de una oferta en Polygon
 */
export const getOfertaPolygon = async (ofertaId: number) => {
  return swapPolygonContrato.methods.ofertas(ofertaId).call();
};