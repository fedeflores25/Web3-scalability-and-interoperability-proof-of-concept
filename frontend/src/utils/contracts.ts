import Web3 from "web3";
import Contrato1 from "../contracts/Contrato1.json"; // ensure this file is the artifact you want to use

let web3: Web3 | undefined;
let contrato: any;

/**
 * Initialize web3 + contract.
 * Supports two artifact shapes:
 * 1) Truffle artifact: { abi, networks: { "<networkId>": { address: "0x..." } } }
 * 2) Hardhat-style deployed artifact: { abi, address: "0x..." }
 */
export const inicializarWeb3 = async (): Promise<{
  web3: Web3;
  contrato: any;
}> => {
  if (!window.ethereum) {
    throw new Error("Necesitas instalar MetaMask para usar esta aplicación");
  }

  const hardhatChainId = "0x7A69"; // 31337 in hex

  async function switchToHardhatNetwork() {
    try {
      await (window.ethereum as any).request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: hardhatChainId }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        // Network not found in MetaMask → add it
        await (window.ethereum as any).request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: hardhatChainId,
              chainName: "Hardhat Localhost",
              rpcUrls: ["http://127.0.0.1:8545"],
              nativeCurrency: {
                name: "Ethereum",
                symbol: "ETH",
                decimals: 18,
              },
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  // 🔹 First ask MetaMask to switch network
  await switchToHardhatNetwork();

  try {
    // Request accounts & create web3 provider
    await window.ethereum.request({ method: "eth_requestAccounts" });
    web3 = new Web3(window.ethereum as any);

    // Get numeric network id (for Truffle artifact lookup)
    const networkId = await web3.eth.net.getId(); // e.g. 31337, 1337, 1, 4...
    const networkIdStr = networkId.toString();

    // inside inicializarWeb3()
    let chainIdHex: string | undefined;
    try {
      const chainIdRes = (await (window.ethereum as any).request({
        method: "eth_chainId",
      })) as string | null;
      chainIdHex = chainIdRes ?? undefined;
    } catch (e) {
      // ignore if provider doesn't support eth_chainId
    }

    // Resolve ABI + address from artifact (supports both shapes)
    const artifact: any = Contrato1 as any;
    let abi = artifact.abi;
    let address: string | undefined;

    // 1) Truffle style: artifact.networks[networkId].address
    if (
      artifact.networks &&
      artifact.networks[networkIdStr] &&
      artifact.networks[networkIdStr].address
    ) {
      address = artifact.networks[networkIdStr].address;
    }

    // 2) Hardhat/deployed style: artifact.address
    if (!address && artifact.address) {
      address = artifact.address;
    }

    if (!address || !abi) {
      console.error("Artifact contents:", artifact);
      throw new Error(
        "Contrato no encontrado en el artifact importado. Asegúrate de copiar el archivo desplegado (contiene 'address' y 'abi') en src/contracts/Contrato1.json"
      );
    }

    // instantiate contract
    contrato = new web3.eth.Contract(abi, address);

    // optional friendly console logs for debugging
    console.log(
      "Web3 initialized. networkId:",
      networkId,
      "chainId(hex):",
      chainIdHex
    );
    console.log("Using contract address:", address);

    return { web3, contrato };
  } catch (error) {
    console.error("Error al inicializar Web3:", error);
    throw error;
  }
};

export const getMensaje = async (): Promise<string> => {
  if (!contrato)
    throw new Error("Contrato no inicializado. Llama a inicializarWeb3()");
  return await contrato.methods.getMensaje().call();
};

export const setMensaje = async (
  nuevoMensaje: string,
  cuenta: string
): Promise<void> => {
  if (!contrato)
    throw new Error("Contrato no inicializado. Llama a inicializarWeb3()");
  await contrato.methods.setMensaje(nuevoMensaje).send({ from: cuenta });
};

export const getCurrentAccount = async (): Promise<string> => {
  if (!web3) throw new Error("Web3 no inicializado. Llama a inicializarWeb3()");
  const accounts = await web3.eth.getAccounts();
  return accounts[0];
};
