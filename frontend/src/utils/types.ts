export interface Swap {
  id: number;
  usuario1: string;
  usuario2: string;
  cantidad1: number; // en ETH o MATIC según el contrato
  cantidad2: number; // solo usado en SwapEth si es necesario
  usuario1Deposito: boolean;
  usuario2Deposito?: boolean; // opcional para Polygon
  completado: boolean;
}

export interface Oferta {
  id: number;
  creador: string;
  cantidadEth: number;   // en SwapEth
  cantidadMatic: number; // en SwapPolygon
  aceptada: boolean;
  completada: boolean;
}

export interface ContractContextType {
  web3: any;
  cuenta: string;

  // --- Swaps ETH ---
  crearSwapEth: (usuarioPolygon: string, cantidadEth: number) => Promise<void>;
  depositarEth: (id: number, cantidad: number) => Promise<void>;
  getSwapsEth: () => Promise<Swap[]>;

  // --- Swaps Polygon ---
  crearSwapPolygon: (usuarioEth: string, cantidadMatic: number) => Promise<void>;
  depositarMatic: (id: number, cantidad: number) => Promise<void>;
  getSwapsPolygon: () => Promise<Swap[]>;

  // --- Ofertas ETH ---
  crearOfertaEth: (cantidadEth: number, cantidadMatic: number) => Promise<void>;
  aceptarOfertaEth: (ofertaId: number) => Promise<void>;
  getOfertasEth: () => Promise<Oferta[]>;

  // --- Ofertas Polygon ---
  crearOfertaPolygon: (cantidadMatic: number, cantidadEth: number) => Promise<void>;
  aceptarOfertaPolygon: (ofertaId: number) => Promise<void>;
  getOfertasPolygon: () => Promise<Oferta[]>;

  // --- ERC20 Fake MATIC ---
  balanceFakeMatic: () => Promise<string>;
  enviarFakeMatic: (to: string, amount: number) => Promise<void>;
}