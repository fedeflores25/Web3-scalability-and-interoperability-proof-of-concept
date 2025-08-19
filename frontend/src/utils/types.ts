export interface ContractContextType {
  web3: any;
  contrato: any;
  cuenta: string;
  mensaje: string;
  cargando: boolean;
  error: string;
  inicializarWeb3: () => Promise<void>;
  getMensaje: () => Promise<void>;
  setMensaje: (nuevoMensaje: string) => Promise<void>;
}