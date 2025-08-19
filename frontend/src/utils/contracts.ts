import Web3 from 'web3';
import Contrato1 from '../contracts/Contrato1.json';

let web3: Web3;
let contrato: any;

export const inicializarWeb3 = async (): Promise<{ web3: Web3; contrato: any }> => {
  if (window.ethereum) {
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      web3 = new Web3(window.ethereum);
      
      const networkId = await web3.eth.net.getId();
  
      const networkIdStr = networkId.toString();
      
      const deployedNetwork = (Contrato1 as any).networks[networkIdStr];
      
      if (deployedNetwork) {
        contrato = new web3.eth.Contract(
          (Contrato1 as any).abi,
          deployedNetwork.address
        );
        return { web3, contrato };
      } else {
        throw new Error('Contrato no desplegado en la red actual');
      }
    } catch (error) {
      console.error("Error al inicializar Web3:", error);
      throw error;
    }
  } else {
    throw new Error('Necesitas instalar MetaMask para usar esta aplicación');
  }
};

export const getMensaje = async (): Promise<string> => {
  return await contrato.methods.getMensaje().call();
};

export const setMensaje = async (nuevoMensaje: string, cuenta: string): Promise<void> => {
  await contrato.methods.setMensaje(nuevoMensaje).send({ from: cuenta });
};

export const getCurrentAccount = async (): Promise<string> => {
  const accounts = await web3.eth.getAccounts();
  return accounts[0];
};